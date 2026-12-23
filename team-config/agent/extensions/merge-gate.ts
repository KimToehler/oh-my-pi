/**
 * Merge-gate enforcement for omp (review-work / final verification wave F2 gate).
 *
 * On session stop, a merge/completion claim must name one full reviewed_sha and its record. The
 * extension resolves that exact pair across the repository's linked worktrees. Unmerged work runs
 * the validator in the checkout that owns the record; a tracked record already merged into the
 * local or pushed default branch is settled. Only `team-config.merge-gate/v3` records count; a file at the
 * claimed path with another record id is refused before the settled shortcut. Missing, ambiguous, or
 * rejected bindings refuse stop.
 *
 * The claim check fails closed: the host lets a session stop when a stop handler throws or outlives its 30 s budget,
 * so a failing, stalled or killed step of the check refuses the stop here, with its cause. Each check runs under its
 * own deadline (25 s) below that budget, which also ends the commands it still runs. Only git's own "not a git
 * repository" answer skips the claim check.
 *
 * Deterministic and stateless: no idle nudges, no continuation counters. A refusal stays in
 * force until the claim is backed or withdrawn; the operator can always interrupt.
 *
 * Plan time: a plan-mode proposal (the `propose` tool, top-level or as a `bash` command) is refused until the plan passes
 * `validate-gate-record.mjs --plan-only`. The validator owns every plan decision: the opt-out
 * declaration (`- Merge gate: not applicable (<reason>)` as a top-level bullet outside code fences),
 * the `## Merge gate` criteria, the abort-rule fields, the optional Risk tier field, and file-or-directory plan interpretation.
 * This hook treats the plan path as opaque and never reads plan content. The plan check runs under the same
 * deadline as the claim check, and a plan file that exists but cannot be read refuses the propose with the read error.
 *
 * Cross-family plan review is native in omp (`plan.review.enabled`); this extension does not review.
 *
 * omp prepares every top-level call of a message (firing `tool_call`) before running any, and a command run
 * inside `bash` fires its own `tool_call` when it runs, so every same-message change has announced itself
 * before the proposal is checked. Hence: a message gets at most one proposal checked; a second one in the
 * same message is refused. A proposal must stand alone in its message: one sent while a file-changing call
 * of the message is still pending is refused before either check, file-changing calls after an allowed
 * proposal in the same message are refused, and a proposal whose title names no existing `local://<slug>-plan.md` is
 * refused, so the checked plan is the plan on disk that is approved.
 */
import { existsSync } from "node:fs";
import path from "node:path";
import type {
	ExecResult,
	ExtensionAPI,
	ExtensionContext,
	SessionStopEvent,
	SessionStopEventResult,
	ToolCallEvent,
	ToolCallEventResult,
	ToolResultEvent,
	TurnEndEvent,
} from "@oh-my-pi/pi-coding-agent";
import { untilAborted } from "@oh-my-pi/pi-utils";
import { classifyCall, type PathScope, proposedPlan } from "./lib/plan-file";
import { type Git, gateBinding, RECORD_SCHEMA, recordIsSettled, recordsForBinding } from "./lib/gate-record";

// The validator ships in the same agent dir as this extension (skills/review-work), so resolve it
// from here: that stays correct under profiles and PI_CODING_AGENT_DIR, where ~/.omp/agent is wrong.
const VALIDATOR =
	process.env.OMP_GATE_VALIDATOR ??
	path.join(import.meta.dir, "..", "skills", "review-work", "scripts", "validate-gate-record.mjs");

// Phrases that turn a reply into a merge or completion claim. Kept narrow on purpose:
// a status update or a question must not trigger the gate.
const CLAIM_PATTERNS: RegExp[] = [
	/^\s*Gate proof\b/im,
	/\bready to merge\b/i,
	/\bbereit (?:zum|für den) merge\b/i,
	/\bmerge[- ]?(?:approval|freigabe|okay|ok)\b/i,
	/\b(?:shall|should|may|can) i merge\b/i,
	/\bsoll ich (?:\S+ )?mergen\b/i,
	/\bORCHESTRATION COMPLETE\b/,
	/\bF2\b[^\n]{0,40}\[x\]/i,
];

// The shipped merge-gate-proof rule (rules/merge-gate-proof.md) makes the agent print a `Gate proof` block with NOT RUN lines when the
// gate has not passed. Such an honest report is not a claim; treating it as one looped the stop
// check on every retraction.
const GATE_NOT_PASSED: RegExp[] = [
	/:\s*NOT RUN\b/,
	/\b(?:gate|review-work)\b[^\n]{0,40}\b(?:has not|hasn't|did not|didn't|not) (?:passed|run)\b/i,
	/\bnot asking for (?:a )?merge\b/i,
	/\bnicht (?:bestanden|gelaufen)\b/i,
];

/** Each check's deadline: below the host's 30 s extension handler budget, so the extension decides the outcome. */
const CHECK_DEADLINE_MS = 25_000;

export interface MergeGateOptions {
	/** Deadline of each claim check and plan check in ms. The host loads the extension without it; tests shorten it. */
	readonly checkDeadlineMs?: number;
}

/**
 * Runs `check` under a fresh deadline signal, which `check` passes to every command it starts, so the commands end
 * with it. Resolves to `onDeadline` once the deadline passes; any other failure of `check` rejects.
 */
async function withinDeadline<T>(
	deadlineMs: number,
	check: (signal: AbortSignal) => Promise<T>,
	onDeadline: T,
): Promise<T> {
	const signal = AbortSignal.timeout(deadlineMs);
	try {
		return await untilAborted(signal, () => check(signal));
	} catch (error) {
		if (signal.aborted) return onDeadline;
		throw error;
	}
}

/** The validator's output for a refusal: at most `limit` lines, then a marker counting the lines left out. */
function validatorDetail(result: ExecResult, limit: number): string {
	const lines = (result.stderr || result.stdout).trim().split("\n");
	if (lines.length <= limit) return lines.join("\n");
	return [...lines.slice(0, limit), `(${lines.length - limit} more lines not shown)`].join("\n");
}

const NOT_RUN = "or state plainly that the gate has NOT run and do not ask for merge approval.";

function isMergeClaim(text: string): boolean {
	return CLAIM_PATTERNS.some(pattern => pattern.test(text)) && !GATE_NOT_PASSED.some(pattern => pattern.test(text));
}

function lastAssistantText(message: unknown): string {
	if (!message || typeof message !== "object") return "";
	const content = (message as { content?: unknown }).content;
	if (typeof content === "string") return content;
	if (!Array.isArray(content)) return "";
	return content
		.filter(
			(block): block is { type: "text"; text: string } => block?.type === "text" && typeof block.text === "string",
		)
		.map(block => block.text)
		.join("\n");
}

const PROPOSE_ALONE: ToolCallEventResult = {
	block: true,
	reason: "Propose the plan alone: run `propose <slug>` in its own message, after the plan file has been written.",
};
const AFTER_PROPOSE: ToolCallEventResult = {
	block: true,
	reason:
		"The plan was proposed earlier in this same message and nothing may change after its check. Send this call in a later message.",
};

// The host approves the propose title's slug file when it exists, and otherwise falls back to its plan-mode state
// path or the newest plan, which this hook cannot pin down. So only a proposal whose slug file exists is checked.
const NO_SLUG_PLAN: ToolCallEventResult = {
	block: true,
	reason: "Write the plan to local://<slug>-plan.md, then run `propose <slug>` with exactly that <slug>.",
};

/** One assistant message's file-changing calls, whether it proposed already, and the proposal this hook allowed in it. */
interface MessageCalls {
	mutations: Set<string>;
	proposed: boolean;
	allowedPropose?: string;
}

export default function mergeGate(pi: ExtensionAPI, options: MergeGateOptions = {}) {
	pi.setLabel("Merge gate (review-work record)");
	const deadlineMs = options.checkDeadlineMs ?? CHECK_DEADLINE_MS;

	// omp prepares every top-level tool call of a message (firing `tool_call`) before executing any of them
	// (agent-loop prepareToolCallDispatch, then executeToolCalls); a `propose` run inside `bash` fires its
	// `tool_call` only when it runs. The gate cannot know which same-message changes apply before or after
	// the approval: a proposal must be the only pending file-changing call of its message. Calls leave on
	// their `tool_result`, everything at `turn_end` (one message and its results); per session id.
	const messages = new Map<string, MessageCalls>();
	const messageOf = (sid: string): MessageCalls => {
		const calls = messages.get(sid) ?? { mutations: new Set<string>(), proposed: false };
		messages.set(sid, calls);
		return calls;
	};
	pi.on("tool_result", (event: ToolResultEvent, ctx: ExtensionContext) => {
		const calls = messages.get(ctx.sessionManager.getSessionId());
		if (!calls) return;
		calls.mutations.delete(event.toolCallId);
		if (calls.allowedPropose === event.toolCallId) calls.allowedPropose = undefined;
	});
	pi.on(
		"turn_end",
		(_event: TurnEndEvent, ctx: ExtensionContext) => void messages.delete(ctx.sessionManager.getSessionId()),
	);

	async function checkPlan(body: string, ctx: ExtensionContext): Promise<ToolCallEventResult | undefined> {
		const local = ctx.localProtocolOptions;
		if (!local) return undefined;
		// One deadline for the whole check: the host's plan lookup reads the disk too.
		return withinDeadline(deadlineMs, signal => planVerdict(body, { local, cwd: ctx.cwd }, signal), {
			block: true,
			reason: `Merge gate: the plan check did not finish within ${deadlineMs / 1000} s; propose again in a later message.`,
		});
	}

	async function planVerdict(
		body: string,
		scope: PathScope,
		signal: AbortSignal,
	): Promise<ToolCallEventResult | undefined> {
		const found = await proposedPlan(body, scope);
		// A lookup that outlived the deadline was already refused: start no validator for it.
		signal.throwIfAborted();
		switch (found.kind) {
			case "missing":
				return NO_SLUG_PLAN;
			case "error":
				return { block: true, reason: `Merge gate: could not read the proposed plan (${found.message}).` };
			case "plan":
				break;
			default:
				found satisfies never;
		}
		if (!existsSync(VALIDATOR)) {
			return {
				block: true,
				reason: `Merge gate: validator not found at ${VALIDATOR}; cannot check the plan's ## Merge gate section.`,
			};
		}
		return validatePlan(found.plan.path, scope.cwd, signal);
	}

	async function validatePlan(
		planPath: string,
		cwd: string,
		signal: AbortSignal,
	): Promise<ToolCallEventResult | undefined> {
		let result: ExecResult;
		try {
			result = await pi.exec("node", [VALIDATOR, "--plan-only", "--plan", planPath], { cwd, signal });
		} catch (error) {
			if (!(error instanceof Error)) throw error;
			return {
				block: true,
				reason: `Merge gate: could not run validate-gate-record.mjs --plan-only (${error.message}).`,
			};
		}
		if (result.code === 0) return undefined;
		if (result.killed) {
			return {
				block: true,
				reason:
					"Merge gate: validate-gate-record.mjs --plan-only did not finish; propose again in a later message.",
			};
		}
		const slug = path.basename(planPath).replace(/-plan\.md$/i, "");
		return {
			block: true,
			reason:
				`Plan local://${slug}-plan.md is not ready for approval: validate-gate-record.mjs --plan-only says\n${validatorDetail(result, 4)}\n` +
				"Add or fix the `## Merge gate` section and the `## Final verification wave` (F1, F2) per rule://plan-merge-gate, " +
				"then propose again. Only a small change that will not go through a merge gate (a spike, or a change " +
				"the light path of rule://plan-merge-gate allows) opts out, with the line `- Merge gate: not applicable (<reason>)`.",
		};
	}

	pi.on("tool_call", async (event: ToolCallEvent, ctx: ExtensionContext) => {
		const call = classifyCall(event.toolName, event.input as Record<string, unknown>);
		if (!call) return;
		const calls = messageOf(ctx.sessionManager.getSessionId());
		if (calls.allowedPropose !== undefined) return AFTER_PROPOSE;
		if (call.kind === "mutation") {
			calls.mutations.add(event.toolCallId);
			return;
		}
		// One proposal per message, allowed or refused: a second one would be a second check of the same message.
		if (calls.proposed) return AFTER_PROPOSE;
		calls.proposed = true;
		if (calls.mutations.size > 0) return PROPOSE_ALONE;
		const result = await checkPlan(call.body, ctx);
		if (!result?.block) calls.allowedPropose = event.toolCallId;
		return result;
	});

	pi.on("session_stop", async (event: SessionStopEvent, ctx: ExtensionContext) => {
		const text = lastAssistantText(event.last_assistant_message);
		if (!isMergeClaim(text)) return;
		try {
			return await withinDeadline(deadlineMs, signal => checkClaim(text, ctx.cwd, signal), {
				decision: "block",
				reason: `Merge gate: the claim check did not finish within ${deadlineMs / 1000} s; the claim was not checked. Retry, ${NOT_RUN}`,
			});
		} catch (error) {
			// The host lets the session stop when this handler throws, so every failure of the check refuses here.
			const message = error instanceof Error ? error.message : String(error);
			return {
				decision: "block",
				reason: `Merge gate: the claim check failed (${message}). Fix the cause, ${NOT_RUN}`,
			};
		}
	});

	async function checkClaim(
		text: string,
		cwd: string,
		signal: AbortSignal,
	): Promise<SessionStopEventResult | undefined> {
		const git: Git = (args, dir) => pi.exec("git", args, { cwd: dir, signal });
		const top = await git(["rev-parse", "--show-toplevel"], cwd);
		if (top.code !== 0) {
			// Only git's own answer means "no repository, no gate"; a killed run or another fatal error proves nothing.
			if (!top.killed && top.code === 128 && top.stderr.includes("not a git repository")) return undefined;
			const firstLine = top.stderr.trim().split("\n")[0];
			const outcome = top.killed
				? "did not finish"
				: firstLine
					? `exit ${top.code}: ${firstLine}`
					: `exit ${top.code}`;
			return {
				decision: "block",
				reason: `Merge gate: git rev-parse --show-toplevel did not answer with a repository (${outcome}); the claim was not checked. Fix the cause, ${NOT_RUN}`,
			};
		}
		const repo = top.stdout.trim();

		if (!existsSync(VALIDATOR)) {
			return {
				decision: "block",
				reason: `Merge gate: validator not found at ${VALIDATOR}. Set OMP_GATE_VALIDATOR or restore the review-work skill's scripts/validate-gate-record.mjs before claiming completion.`,
			};
		}

		const binding = gateBinding(text);
		if (binding === undefined) {
			return {
				decision: "block",
				reason:
					"Merge gate: the claim has no single Gate proof binding. Include one full reviewed_sha and its record line (block format: rule://merge-gate-proof), " +
					"or state plainly that the gate has NOT run and do not ask for merge approval.",
			};
		}
		const found = await recordsForBinding(git, repo, binding);
		if (found === undefined) {
			return {
				decision: "block",
				reason:
					"Merge gate: could not enumerate this repository's linked worktrees; refusing an incomplete record search.",
			};
		}
		const { records, retired, malformed } = found;
		// Any checkout holding a retired id at the cited path refuses the claim before settlement or validation,
		// even when another checkout holds a matching current record.
		if (retired.length > 0) {
			return {
				decision: "block",
				reason:
					`Merge gate: record ${binding.record} carries a retired record id; only ${RECORD_SCHEMA} records are accepted, ` +
					"so it is neither settled nor validated. Re-run review-work to write a team-config.merge-gate/v3 record.",
			};
		}
		const [unparsable] = malformed;
		if (records.length === 0 && unparsable !== undefined) {
			return {
				decision: "block",
				reason: `Merge gate: record file ${unparsable} is not valid JSON, so it cannot back the claim. Repair or rewrite the record with review-work, ${NOT_RUN}`,
			};
		}
		if (records.length === 0) {
			return {
				decision: "block",
				reason:
					`Merge gate: no ${RECORD_SCHEMA} record ${binding.record} with reviewed_sha ${binding.reviewedSha} exists in this repository or its linked worktrees. ` +
					"Run review-work, or state plainly that the gate has NOT run and do not ask for merge approval.",
			};
		}
		if (new Set(records.map(record => record.content)).size !== 1) {
			return {
				decision: "block",
				reason:
					`Merge gate: record ${binding.record} with reviewed_sha ${binding.reviewedSha} is ambiguous across linked worktrees because its bytes differ. ` +
					"Keep one exact record version before claiming completion.",
			};
		}
		for (const record of records) {
			if (await recordIsSettled(git, repo, record)) return;
		}
		let firstFailure:
			| { readonly detail: string; readonly plan: string; readonly record: string; readonly repo: string }
			| undefined;
		for (const record of records) {
			const result = await pi.exec(
				"node",
				[VALIDATOR, "--repo", record.repo, "--record", record.record, "--plan", record.plan],
				{ cwd: record.repo, signal },
			);
			if (result.code === 0) return;
			if (result.killed) {
				return {
					decision: "block",
					reason: `Merge gate: validate-gate-record.mjs did not finish for ${record.record} in ${record.repo}; the claim was not checked. Retry, ${NOT_RUN}`,
				};
			}
			if (firstFailure === undefined) {
				firstFailure = {
					detail: validatorDetail(result, 6),
					plan: record.plan,
					record: record.record,
					repo: record.repo,
				};
			}
		}
		if (firstFailure === undefined) {
			return { decision: "block", reason: "Merge gate: no matching checkout produced a validator result." };
		}
		return {
			decision: "block",
			reason:
				`Merge gate: validate-gate-record.mjs rejected ${firstFailure.record} (plan ${firstFailure.plan}) in ${firstFailure.repo}:\n${firstFailure.detail}\n` +
				"Fix the cause (re-review after code commits, store trailers verbatim, stage the artifacts), or state plainly that the gate is " +
				"not passed and do not ask for merge approval.",
		};
	}
}
