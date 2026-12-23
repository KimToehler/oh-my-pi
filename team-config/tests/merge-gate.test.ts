/**
 * Hook-level tests for agent/extensions/merge-gate.ts: the real extension factory is registered against an
 * in-memory ExtensionAPI and its handlers are driven with real event shapes. The validator is the
 * fake `pi.exec`; its `--plan` argument shows which plan file the gate checked.
 *
 * Lives outside agent/ so the installer never ships it into ~/.omp/agent. Run: bun run test:team-config
 */
import { afterEach, beforeEach, describe, expect, it, spyOn } from "bun:test";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import type {
	ExecOptions,
	ExecResult,
	ExtensionAPI,
	ExtensionContext,
	SessionStopEventResult,
	ToolCallEventResult,
} from "@oh-my-pi/pi-coding-agent";
import mergeGate from "../agent/extensions/merge-gate";
import * as planFile from "../agent/extensions/lib/plan-file";

type Handler = (event: unknown, ctx: ExtensionContext) => unknown;

interface Harness {
	dir: string;
	localRoot: string;
	handlers: Map<string, Handler[]>;
	execCalls: { command: string; args: string[] }[];
	validator: ExecResult;
	pi: ExtensionAPI;
}

let h: Harness;

const VALID: ExecResult = { stdout: "", stderr: "", code: 0, killed: false };
const INVALID: ExecResult = { stdout: "", stderr: "plan has no ## Merge gate section\nline2", code: 1, killed: false };
const NOT_A_REPOSITORY: ExecResult = {
	stdout: "",
	stderr: "fatal: not a git repository (or any of the parent directories): .git\n",
	code: 128,
	killed: false,
};
const GOOD_PLAN =
	"# Plan\n## Merge gate\n- Mandatory class: none\n- Accepted residual risks: none (fixture)\n- Out of scope for blocking: none (fixture)\n";
const OPT_OUT_PLAN = "# Plan\n- Merge gate: not applicable (qa)\n";
const NEW_TEXT = "# x v2\n- Merge gate: not applicable (qa)\n";

const PROPOSE_ALONE = {
	block: true,
	reason: "Propose the plan alone: run `propose <slug>` in its own message, after the plan file has been written.",
};
const AFTER_PROPOSE = {
	block: true,
	reason:
		"The plan was proposed earlier in this same message and nothing may change after its check. Send this call in a later message.",
};
const NO_SLUG_PLAN = {
	block: true,
	reason: "Write the plan to local://<slug>-plan.md, then run `propose <slug>` with exactly that <slug>.",
};

function context(sessionId: string): ExtensionContext {
	const ctx = {
		cwd: h.dir,
		hasUI: false,
		sessionManager: { getSessionId: () => sessionId },
		localProtocolOptions: { getArtifactsDir: () => h.dir, getSessionId: () => sessionId },
	};
	return ctx as unknown as ExtensionContext;
}

async function emit(name: string, event: unknown, sessionId = "sess-A"): Promise<unknown> {
	let last: unknown;
	for (const handler of h.handlers.get(name) ?? []) {
		const result = await handler(event, context(sessionId));
		if ((result as ToolCallEventResult | undefined)?.block) return result;
		last = result ?? last;
	}
	return last;
}

const tool = (toolName: string, toolCallId: string, input: Record<string, unknown>, sessionId = "sess-A") =>
	emit("tool_call", { type: "tool_call", toolName, toolCallId, input }, sessionId) as Promise<
		ToolCallEventResult | undefined
	>;

const write = (target: string, content: string, sessionId = "sess-A", toolCallId = "t") =>
	tool("write", toolCallId, { path: target, content }, sessionId);

/** A hashline plan edit as the host delivers it to `tool_call` (path/paths from the `[PATH#TAG]` header). */
const editPlan = (toolCallId: string, target = "local://x-plan.md", sessionId = "sess-A") =>
	tool(
		"edit",
		toolCallId,
		{ input: `[${target}#AB12]\nPUT 2.=2:\n+## Merge gate`, path: target, paths: [target] },
		sessionId,
	);

const toolResult = (toolName: string, toolCallId: string, sessionId = "sess-A") =>
	emit(
		"tool_result",
		{ type: "tool_result", toolName, toolCallId, input: {}, content: [], isError: false },
		sessionId,
	);

const turnEnd = (sessionId = "sess-A") =>
	emit(
		"turn_end",
		{ type: "turn_end", turnIndex: 0, message: { role: "assistant", content: [] }, toolResults: [] },
		sessionId,
	);

/** A `propose` call as its `tool_call` fires inside the current message (no turn end). */
const proposeCall = (toolCallId: string, slug = "x", sessionId = "sess-A") =>
	tool("propose", toolCallId, { title: slug }, sessionId);

/** One whole message that only proposes: the propose's `tool_call`, then the turn ends. */
async function propose(sessionId = "sess-A", slug = "x"): Promise<ToolCallEventResult | undefined> {
	const result = await proposeCall("t", slug, sessionId);
	await turnEnd(sessionId);
	return result;
}

async function planOnDisk(text: string, slug = "x"): Promise<string> {
	const file = path.join(h.localRoot, `${slug}-plan.md`);
	await Bun.write(file, text);
	return file;
}

async function execProcess(command: string, args: readonly string[], cwd: string): Promise<ExecResult> {
	const child = Bun.spawn([command, ...args], { cwd, stdout: "pipe", stderr: "pipe" });
	const [stdout, stderr, code] = await Promise.all([
		new Response(child.stdout).text(),
		new Response(child.stderr).text(),
		child.exited,
	]);
	return { stdout, stderr, code, killed: false };
}

async function git(cwd: string, ...args: readonly string[]): Promise<string> {
	const result = await execProcess("git", args, cwd);
	if (result.code !== 0) throw new Error(`git ${args.join(" ")} failed: ${result.stderr}`);
	return result.stdout.trim();
}

function useRealGit(): void {
	h.pi.exec = async (command: string, args: string[], options?: ExecOptions): Promise<ExecResult> => {
		h.execCalls.push({ command, args });
		if (command === "node") return h.validator;
		return execProcess(command, args, options?.cwd ?? h.dir);
	};
}

interface WorktreeGateFixture {
	readonly main: string;
	readonly record: string;
	readonly reviewedSha: string;
	readonly worktree: string;
}

async function worktreeGateFixture(
	options: { readonly record?: string; readonly schema?: string } = {},
): Promise<WorktreeGateFixture> {
	await git(h.dir, "init", "-q", "-b", "main");
	await git(h.dir, "config", "user.email", "gate@test");
	await git(h.dir, "config", "user.name", "Gate Test");
	await Bun.write(path.join(h.dir, ".gitignore"), "worktrees/\n");
	await Bun.write(path.join(h.dir, "source.txt"), "base\n");
	await git(h.dir, "add", ".gitignore", "source.txt");
	await git(h.dir, "commit", "-q", "-m", "base");
	const worktreePath = path.join(h.dir, "worktrees", "feature");
	await git(h.dir, "worktree", "add", "-q", "-b", "feature", worktreePath);
	const main = await git(h.dir, "rev-parse", "--show-toplevel");
	const worktree = await git(worktreePath, "rev-parse", "--show-toplevel");
	await Bun.write(path.join(worktree, "source.txt"), "reviewed\n");
	await git(worktree, "add", "source.txt");
	await git(worktree, "commit", "-q", "-m", "reviewed change");
	const reviewedSha = await git(worktree, "rev-parse", "HEAD");
	const record = options.record ?? ".omp/team-config/evidence/gate/worktree.json";
	await Bun.write(
		path.join(worktree, record),
		JSON.stringify({
			schema: options.schema ?? "team-config.merge-gate/v3",
			plan: "openspec/changes/worktree-gate",
			reviewed_sha: reviewedSha,
		}),
	);
	await git(worktree, "add", record);
	await git(worktree, "commit", "-q", "-m", "gate record");
	return { main, record, reviewedSha, worktree };
}

function gateProof(reviewedSha: string, record = ".omp/team-config/evidence/gate/worktree.json"): string {
	return [
		"Gate proof",
		"- integration-review: not needed (one gate mechanism)",
		"- review-work: RAN",
		`  reviewed_sha ${reviewedSha} · plan_sha256 ${"b".repeat(64)}`,
		`  record ${record} · validate-gate-record.mjs exit 0 at ${reviewedSha}`,
		"- code committed after reviewed_sha: none",
	].join("\n");
}

const validatorRuns = (): number => h.execCalls.filter(call => call.args.includes("--plan-only")).length;

const recordRuns = () => h.execCalls.filter(call => call.command === "node" && call.args.includes("--record"));

const stop = (text: string) =>
	emit("session_stop", {
		type: "session_stop",
		messages: [],
		turn_id: 1,
		last_assistant_message: { role: "assistant", content: [{ type: "text", text }] },
	}) as Promise<SessionStopEventResult | undefined>;

const SHA = "a".repeat(40);
const CLAIM_RECORD = ".omp/team-config/evidence/gate/r.json";
/** A filled Gate proof block citing {@link CLAIM_RECORD} for {@link SHA}. */
const FILLED = [
	"Gate proof",
	"- integration-review: RAN",
	`  range ${SHA}...${SHA} · report docs/r.md · Must-fix: 0 open / 0 fixed in ${SHA}`,
	"- review-work: RAN",
	`  reviewed_sha ${SHA} · plan_sha256 ${"b".repeat(64)}`,
	`  record ${CLAIM_RECORD} · validate-gate-record.mjs exit 0 at ${SHA}`,
	`- code committed after reviewed_sha: none`,
	"",
	"Work is done.",
].join("\n");

/**
 * A repository at h.dir holding {@link CLAIM_RECORD} for {@link SHA}, answered by an exec stub: git reports h.dir as
 * the only checkout and a default branch that does not contain SHA, so a claim reaches the record validator.
 */
async function fakeClaimRepo(): Promise<void> {
	await Bun.write(
		path.join(h.dir, CLAIM_RECORD),
		JSON.stringify({ schema: "team-config.merge-gate/v3", plan: ".omp/plans/x.md", reviewed_sha: SHA }),
	);
	const ok = (stdout: string): ExecResult => ({ stdout, stderr: "", code: 0, killed: false });
	h.pi.exec = async (command: string, args: string[]): Promise<ExecResult> => {
		h.execCalls.push({ command, args });
		if (command === "node") return h.validator;
		if (args[0] === "worktree" && args[1] === "list") return ok(`worktree ${h.dir}\n`);
		if (args[0] === "rev-parse") return ok(`${h.dir}\n`);
		if (args[0] === "symbolic-ref") return ok("origin/main\n");
		if (args[0] === "merge-base") return { stdout: "", stderr: "", code: 1, killed: false };
		return { stdout: "", stderr: "unexpected", code: 128, killed: false };
	};
}

/** A rejecting validator result with `count` lines of output, `rule 1` to `rule <count>`. */
const rejection = (count: number): ExecResult => ({
	stdout: "",
	stderr: Array.from({ length: count }, (_, index) => `rule ${index + 1}`).join("\n"),
	code: 1,
	killed: false,
});

/** The plan files the validator was asked to check, in order. */
const checkedPlans = (): (string | undefined)[] =>
	h.execCalls
		.filter(call => call.args.includes("--plan-only"))
		.map(call => call.args[call.args.indexOf("--plan") + 1]);

beforeEach(async () => {
	const dir = await fs.mkdtemp(path.join(os.tmpdir(), "mg-test-"));
	const handlers = new Map<string, Handler[]>();
	const pi = {
		setLabel: () => {},
		on: (name: string, handler: Handler) => handlers.set(name, [...(handlers.get(name) ?? []), handler]),
		exec: async (command: string, args: string[], _options?: ExecOptions): Promise<ExecResult> => {
			h.execCalls.push({ command, args });
			return command === "node" ? h.validator : NOT_A_REPOSITORY;
		},
		logger: { warn: () => {}, debug: () => {}, error: () => {} },
	};
	h = {
		dir,
		localRoot: path.join(dir, "local"),
		handlers,
		execCalls: [],
		validator: VALID,
		pi: pi as unknown as ExtensionAPI,
	};
	mergeGate(h.pi);
});

afterEach(async () => {
	await fs.rm(h.dir, { recursive: true, force: true });
});

describe("plan-only validator", () => {
	it("allows a plan the --plan-only validator accepts, checking the slug's plan file", async () => {
		const file = await planOnDisk(GOOD_PLAN);
		expect(await propose()).toBeUndefined();
		expect(checkedPlans()).toEqual([file]);
	});

	it("blocks with the validator detail when the validator rejects", async () => {
		await planOnDisk(GOOD_PLAN);
		h.validator = INVALID;
		const result = await propose();
		expect(result?.block).toBe(true);
		expect(result?.reason).toStartWith(
			"Plan local://x-plan.md is not ready for approval: validate-gate-record.mjs --plan-only says\nplan has no ## Merge gate section\nline2\n",
		);
	});

	it("offers the opt-out line only to a small change outside a merge gate", async () => {
		// Given
		await planOnDisk(GOOD_PLAN);
		h.validator = INVALID;
		// When
		const result = await propose();
		// Then: the opt-out is limited to a spike or a light-path change, not any refused plan
		expect(result?.block).toBe(true);
		expect(result?.reason).toContain(
			"Only a small change that will not go through a merge gate (a spike, or a change the light path of rule://plan-merge-gate allows) opts out",
		);
		expect(result?.reason).toContain("`- Merge gate: not applicable (<reason>)`");
		expect(result?.reason).not.toContain("If this work will not go through a merge gate");
	});

	it("blocks an opt-out plan the validator refuses: the validator owns the opt-out decision", async () => {
		const file = await planOnDisk(OPT_OUT_PLAN);
		h.validator = INVALID;
		const result = await propose();
		expect(result?.block).toBe(true);
		expect(checkedPlans()).toEqual([file]);
	});

	it("blocks with a reason, not a throw, when the validator cannot be run", async () => {
		await planOnDisk(GOOD_PLAN);
		h.pi.exec = async () => {
			throw new Error("spawn node ENOENT");
		};
		const result = await proposeCall("p1");
		expect(result?.block).toBe(true);
		expect(result?.reason).toContain("spawn node ENOENT");
	});

	it("never deletes or rewrites the plan file it checks", async () => {
		const file = await planOnDisk(GOOD_PLAN);
		h.validator = INVALID;
		await propose();
		expect(await Bun.file(file).text()).toBe(GOOD_PLAN);
	});
});

describe("propose-alone rule", () => {
	it("refuses a plan write prepared after an allowed propose in the same message", async () => {
		// Given: the plan on disk; one message proposes it, then rewrites it
		await planOnDisk(GOOD_PLAN);
		// When
		const proposed = await proposeCall("p1");
		const later = await write("local://x-plan.md", NEW_TEXT, "sess-A", "w1");
		// Then: the write that would land after the checked plan is refused
		expect(proposed).toBeUndefined();
		expect(later).toEqual(AFTER_PROPOSE);
	});

	it("refuses every file-changing kind after an allowed propose, but never a read", async () => {
		await planOnDisk(GOOD_PLAN);
		await proposeCall("p1");
		expect(await editPlan("e1")).toMatchObject({ block: true });
		expect(
			await tool("ast_edit", "a1", { ops: [{ pat: "a", out: "b" }], paths: ["local://x-plan.md"] }),
		).toMatchObject({ block: true });
		expect(await tool("resolve", "d1", { reason: "apply" })).toMatchObject({ block: true });
		expect(await tool("read", "r1", { path: "local://x-plan.md" })).toBeUndefined();
	});

	it("keeps refusing after another call's tool_result; only the propose's own result ends the window", async () => {
		await planOnDisk(GOOD_PLAN);
		await tool("read", "r1", { path: "local://x-plan.md" });
		await proposeCall("p1");
		await toolResult("read", "r1");
		expect((await write("local://x-plan.md", NEW_TEXT, "sess-A", "w1"))?.block).toBe(true);
		await toolResult("propose", "p1");
		expect(await write("local://x-plan.md", NEW_TEXT, "sess-A", "w2")).toBeUndefined();
	});

	it("refuses a second propose in the message after one the validator refused, checking nothing again", async () => {
		// Given: the first propose of the message was refused
		await planOnDisk(GOOD_PLAN);
		h.validator = INVALID;
		expect((await proposeCall("p1"))?.block).toBe(true);
		const validated = validatorRuns();
		// When
		const second = await proposeCall("p2");
		// Then: no second check in one message; the next message proposes normally
		expect(second).toEqual(AFTER_PROPOSE);
		expect(validatorRuns()).toBe(validated);
		await turnEnd();
		h.validator = VALID;
		expect(await proposeCall("p3")).toBeUndefined();
	});

	it("refuses a second propose in the message after an allowed one, checking once", async () => {
		await planOnDisk(GOOD_PLAN);
		expect(await proposeCall("p1")).toBeUndefined();
		expect(await proposeCall("p2")).toEqual(AFTER_PROPOSE);
		expect(validatorRuns()).toBe(1);
	});

	it("allows changes after a propose the validator refused: nothing was approved", async () => {
		await planOnDisk(GOOD_PLAN);
		h.validator = INVALID;
		expect((await proposeCall("p1"))?.block).toBe(true);
		expect(await write("local://x-plan.md", NEW_TEXT, "sess-A", "w1")).toBeUndefined();
	});

	it("refuses a propose sent with a plan write, checking nothing", async () => {
		await planOnDisk(GOOD_PLAN);
		await write("local://x-plan.md", NEW_TEXT, "sess-A", "w1");
		expect(await proposeCall("p1")).toEqual(PROPOSE_ALONE);
		expect(validatorRuns()).toBe(0);
	});

	it("refuses a propose sent with an edit", async () => {
		await planOnDisk(GOOD_PLAN);
		await editPlan("e1");
		expect(await proposeCall("p1")).toEqual(PROPOSE_ALONE);
		expect(validatorRuns()).toBe(0);
	});

	it("refuses a propose sent with a write of a file that is not a plan", async () => {
		await planOnDisk(GOOD_PLAN);
		await write("local://notes.md", "scratch", "sess-A", "w1");
		expect(await proposeCall("p1")).toEqual(PROPOSE_ALONE);
	});

	it("refuses a propose sent with an ast_edit, which a later resolve could apply", async () => {
		await planOnDisk(GOOD_PLAN);
		await tool("ast_edit", "a1", { ops: [{ pat: "a", out: "b" }], paths: ["local://x-plan.md"] });
		expect(await proposeCall("p1")).toEqual(PROPOSE_ALONE);
	});

	it("refuses a propose sent with a resolve, which applies a staged preview", async () => {
		await planOnDisk(GOOD_PLAN);
		await tool("resolve", "d1", { reason: "apply" });
		expect(await proposeCall("p1")).toEqual(PROPOSE_ALONE);
	});

	it("checks a propose run inside bash on its own tool_call, never on the enclosing bash call", async () => {
		// Given: the loop prepares the bash call; running it emits the propose under its command id
		await planOnDisk(GOOD_PLAN);
		expect(await tool("bash", "b1", { command: "propose x" })).toBeUndefined();
		expect(validatorRuns()).toBe(0);
		// When
		const inner = await tool("propose", "b1:cmd:0", { title: "x" });
		// Then
		expect(inner).toBeUndefined();
		expect(validatorRuns()).toBe(1);
		expect(await editPlan("e1")).toEqual(AFTER_PROPOSE);
	});

	it("refuses a propose run inside bash while a same-message edit is pending", async () => {
		await planOnDisk(GOOD_PLAN);
		await tool("bash", "b1", { command: "propose x" });
		await editPlan("e1");
		expect(await tool("propose", "b1:cmd:0", { title: "x" })).toEqual(PROPOSE_ALONE);
		expect(validatorRuns()).toBe(0);
	});

	it("allows a propose sent with read-only calls and checks the plan on disk", async () => {
		const file = await planOnDisk(GOOD_PLAN);
		for (const [name, id] of [
			["read", "r1"],
			["grep", "g1"],
			["glob", "g2"],
			["lsp", "l1"],
			["web_search", "s1"],
		] as const) {
			expect(await tool(name, id, { path: "local://x-plan.md", pattern: "x", query: "x" })).toBeUndefined();
		}
		expect(await proposeCall("p1")).toBeUndefined();
		expect(checkedPlans()).toEqual([file]);
	});

	it("proposes normally in the next message once the edit's tool_result and the turn end arrived", async () => {
		await planOnDisk(GOOD_PLAN);
		await editPlan("e1");
		await toolResult("edit", "e1");
		await turnEnd();
		expect(await proposeCall("p1")).toBeUndefined();
	});

	it("forgets a change once its tool_result arrived", async () => {
		await planOnDisk(GOOD_PLAN);
		await editPlan("e1");
		await toolResult("edit", "e1");
		expect(await proposeCall("p1")).toBeUndefined();
	});

	it("proposes normally after the turn ended even when the change never reported a result", async () => {
		await planOnDisk(GOOD_PLAN);
		await editPlan("e1");
		await turnEnd();
		expect(await proposeCall("p1")).toBeUndefined();
	});

	it("allows changes in the next message after an allowed propose", async () => {
		await planOnDisk(GOOD_PLAN);
		await propose();
		expect(await write("local://x-plan.md", NEW_TEXT, "sess-A", "w1")).toBeUndefined();
	});

	it("stays per session: another session's change does not refuse this session's propose, nor its propose this change", async () => {
		await planOnDisk(GOOD_PLAN);
		await editPlan("e2", "local://x-plan.md", "sess-B");
		expect(await proposeCall("p1", "x", "sess-A")).toBeUndefined();
		expect(await write("local://x-plan.md", NEW_TEXT, "sess-B", "w1")).toBeUndefined();
	});
});

describe("plan slug resolution", () => {
	/** An older plan `old` and the newer plan `x` on disk. */
	async function twoPlans(): Promise<string> {
		const older = await planOnDisk(OPT_OUT_PLAN, "old");
		const past = new Date(Date.now() - 60_000);
		await fs.utimes(older, past, past);
		return planOnDisk(GOOD_PLAN, "x");
	}

	it("checks the slug's plan on disk over a newer plan", async () => {
		const older = await planOnDisk(GOOD_PLAN, "y");
		const past = new Date(Date.now() - 60_000);
		await fs.utimes(older, past, past);
		await planOnDisk(GOOD_PLAN, "x");
		expect(await propose("sess-A", "y")).toBeUndefined();
		expect(checkedPlans()).toEqual([older]);
	});

	it("refuses, checking nothing, when the title maps to no slug file while plan.md and a newer plan exist", async () => {
		// Given: a lowercase plan.md draft (the host's state plan PLAN.md on a case-insensitive volume) and a
		// newer feature-plan.md; the propose title "Feature rollout" names neither
		const draft = path.join(h.localRoot, "plan.md");
		await Bun.write(draft, "# OLD DRAFT\n## Merge gate\n");
		const past = new Date(Date.now() - 60_000);
		await fs.utimes(draft, past, past);
		await planOnDisk(GOOD_PLAN, "feature");
		// When
		const result = await proposeCall("p1", "Feature rollout");
		// Then: no plan the host might approve instead is checked
		expect(result).toEqual(NO_SLUG_PLAN);
		expect(validatorRuns()).toBe(0);
		// And: proposing the existing slug in the next message checks exactly that file
		await turnEnd();
		expect(await proposeCall("p2", "feature")).toBeUndefined();
		expect(checkedPlans()).toEqual([path.join(h.localRoot, "feature-plan.md")]);
	});

	it("checks the slug file, not a newer plan.md the host's state path could name", async () => {
		const slugFile = await planOnDisk(GOOD_PLAN, "feature");
		const past = new Date(Date.now() - 60_000);
		await fs.utimes(slugFile, past, past);
		await Bun.write(path.join(h.localRoot, "plan.md"), GOOD_PLAN);
		expect(await propose("sess-A", "feature-plan")).toBeUndefined();
		expect(checkedPlans()).toEqual([slugFile]);
	});

	it("refuses, checking nothing, when the slug names no plan file, even with plans on disk", async () => {
		await twoPlans();
		expect(await propose("sess-A", "Final rollout")).toEqual(NO_SLUG_PLAN);
		expect(validatorRuns()).toBe(0);
	});

	it("refuses, checking nothing, when the host derives no slug from the text", async () => {
		// Given: the host's title check rejects path separators, so it reads no slug from `old/x`
		await twoPlans();
		await planOnDisk(GOOD_PLAN, "oldx");
		// When
		const result = await propose("sess-A", "old/x");
		// Then
		expect(result).toEqual(NO_SLUG_PLAN);
		expect(validatorRuns()).toBe(0);
	});

	it("refuses a propose with no plan file on disk, checking nothing", async () => {
		expect(await proposeCall("p1", "y")).toEqual(NO_SLUG_PLAN);
		expect(validatorRuns()).toBe(0);
	});
});

describe("validator detail", () => {
	it("shows a short rejection whole, without a marker", async () => {
		// Given: rejections exactly as long as each hook shows, 4 lines at propose and 6 at stop
		await planOnDisk(GOOD_PLAN);
		await fakeClaimRepo();
		h.validator = rejection(4);
		// When
		const proposed = await propose();
		h.validator = rejection(6);
		const stopped = await stop(FILLED);
		// Then: every line is shown, followed by the reason's own text, and no marker
		expect(proposed?.reason).toContain(`${rejection(4).stderr}\n`);
		expect(proposed?.reason).not.toContain("more lines not shown");
		expect(stopped?.decision).toBe("block");
		expect(stopped?.reason).toContain(`${rejection(6).stderr}\n`);
		expect(stopped?.reason).not.toContain("more lines not shown");
	});

	it("marks the lines not shown in a stop refusal", async () => {
		// Given
		await fakeClaimRepo();
		h.validator = rejection(10);
		// When
		const result = await stop(FILLED);
		// Then: the first 6 lines, then the count of the 4 left out
		expect(result?.decision).toBe("block");
		expect(result?.reason).toContain(`${rejection(6).stderr}\n(4 more lines not shown)\n`);
		expect(result?.reason).not.toContain("rule 7");
	});

	it("marks the lines not shown in a plan refusal", async () => {
		// Given
		await planOnDisk(GOOD_PLAN);
		h.validator = rejection(7);
		// When
		const result = await propose();
		// Then: the first 4 lines, then the count of the 3 left out
		expect(result?.block).toBe(true);
		expect(result?.reason).toContain(`${rejection(4).stderr}\n(3 more lines not shown)\n`);
		expect(result?.reason).not.toContain("rule 5");
	});
});

describe("fail-closed claim check", () => {
	beforeEach(fakeClaimRepo);

	it("refuses the stop with the read error when the cited record path is a directory", async () => {
		// Given
		const record = ".omp/team-config/evidence/gate/d.json";
		await fs.mkdir(path.join(h.dir, record), { recursive: true });
		// When
		const result = await stop(gateProof(SHA, record));
		// Then
		expect(result?.decision).toBe("block");
		expect(result?.reason).toContain("EISDIR");
		expect(recordRuns()).toHaveLength(0);
	});

	it("refuses the stop with the error when a command of the check rejects", async () => {
		// Given: the extension API cannot start the worktree listing
		const fake = h.pi.exec;
		h.pi.exec = async (command: string, args: string[], options?: ExecOptions): Promise<ExecResult> => {
			if (args[0] === "worktree") throw new Error("spawn git EMFILE");
			return fake(command, args, options);
		};
		// When
		const result = await stop(FILLED);
		// Then
		expect(result?.decision).toBe("block");
		expect(result?.reason).toContain("spawn git EMFILE");
	});

	it("refuses the stop when the cited record file cannot be read (EACCES)", async () => {
		// Given
		await fs.chmod(path.join(h.dir, CLAIM_RECORD), 0o000);
		// When
		const result = await stop(FILLED);
		// Then
		expect(result?.decision).toBe("block");
		expect(result?.reason).toContain("EACCES");
		expect(recordRuns()).toHaveLength(0);
	});
});

describe("repository answer", () => {
	beforeEach(fakeClaimRepo);

	/** Answers `git rev-parse --show-toplevel` with `answer`; every other command as the fake repository does. */
	function topLevelAnswers(answer: ExecResult): void {
		const fake = h.pi.exec;
		h.pi.exec = async (command: string, args: string[], options?: ExecOptions): Promise<ExecResult> =>
			args[0] === "rev-parse" ? answer : fake(command, args, options);
	}

	it("refuses the stop when git rev-parse was killed", async () => {
		// Given: the host's report of a process its timeout or signal ended
		topLevelAnswers({ stdout: "", stderr: "", code: -1, killed: true });
		// When
		const result = await stop(FILLED);
		// Then
		expect(result?.decision).toBe("block");
		expect(result?.reason).toContain("did not finish");
		expect(recordRuns()).toHaveLength(0);
	});

	it("refuses the stop on another fatal git error with exit 128", async () => {
		// Given
		topLevelAnswers({
			stdout: "",
			stderr: `fatal: detected dubious ownership in repository at '${h.dir}'\n`,
			code: 128,
			killed: false,
		});
		// When
		const result = await stop(FILLED);
		// Then
		expect(result?.decision).toBe("block");
		expect(result?.reason).toContain("dubious ownership");
		expect(recordRuns()).toHaveLength(0);
	});
});

describe("check deadline", () => {
	/** A validator run that never exits by itself: it ends only when its signal aborts, reporting itself killed. */
	function stalledValidator(): { readonly signals: (AbortSignal | undefined)[] } {
		const signals: (AbortSignal | undefined)[] = [];
		const fake = h.pi.exec;
		h.pi.exec = async (command: string, args: string[], options?: ExecOptions): Promise<ExecResult> => {
			if (command !== "node") return fake(command, args, options);
			h.execCalls.push({ command, args });
			signals.push(options?.signal);
			const { promise, resolve } = Promise.withResolvers<ExecResult>();
			// Without a signal the run would hang the test; end it as a pass after 1 s so the old path shows.
			const fallback = setTimeout(() => resolve(VALID), 1_000);
			options?.signal?.addEventListener(
				"abort",
				() => {
					clearTimeout(fallback);
					resolve({ stdout: "", stderr: "", code: -1, killed: true });
				},
				{ once: true },
			);
			return promise;
		};
		return { signals };
	}

	/** Registers the extension again with a 50 ms check deadline; `AbortSignal.timeout` runs on the real clock, so fake timers cannot drive it. */
	function shortDeadline(): void {
		h.handlers.clear();
		mergeGate(h.pi, { checkDeadlineMs: 50 });
	}

	it("refuses the stop when the claim check passes its deadline and aborts the running validator", async () => {
		// Given
		await fakeClaimRepo();
		shortDeadline();
		const validator = stalledValidator();
		// When
		const result = await stop(FILLED);
		// Then
		expect(result?.decision).toBe("block");
		expect(result?.reason).toContain("the claim check did not finish within");
		expect(validator.signals).toHaveLength(1);
		expect(validator.signals[0]?.aborted).toBeTrue();
	});

	it("blocks the propose when the plan check passes its deadline", async () => {
		// Given
		await planOnDisk(GOOD_PLAN);
		shortDeadline();
		const validator = stalledValidator();
		// When
		const result = await proposeCall("p1");
		// Then: the extension's own reason, not the host's timeout
		expect(result?.block).toBe(true);
		expect(result?.reason).toContain("the plan check did not finish within");
		expect(validator.signals).toHaveLength(1);
		expect(validator.signals[0]?.aborted).toBeTrue();
	});

	it("counts the plan lookup against the plan check's deadline", async () => {
		// Given: a plan lookup that ends 150 ms after the 50 ms deadline starts
		await planOnDisk(GOOD_PLAN);
		shortDeadline();
		const validator = stalledValidator();
		const lookup = planFile.proposedPlan;
		let lookupEnded = false;
		const slow = spyOn(planFile, "proposedPlan").mockImplementation(async (body, scope) => {
			await Bun.sleep(150);
			lookupEnded = true;
			return lookup(body, scope);
		});
		try {
			// When
			const result = await proposeCall("p1");
			const endedBeforeResult = lookupEnded;
			await Bun.sleep(250);
			// Then: refused by the extension while the lookup still ran, and no validator started after it
			expect(result?.block).toBe(true);
			expect(result?.reason).toContain("the plan check did not finish within");
			expect(endedBeforeResult).toBeFalse();
			expect(lookupEnded).toBeTrue();
			expect(validator.signals).toHaveLength(0);
		} finally {
			slow.mockRestore();
		}
	});
});

describe("refusal causes", () => {
	it("blocks a propose whose plan file cannot be read with the read error", async () => {
		// Given: the slug's plan path is a directory
		await fs.mkdir(path.join(h.localRoot, "x-plan.md"), { recursive: true });
		// When
		const result = await proposeCall("p1");
		// Then
		expect(result?.block).toBe(true);
		expect(result?.reason).toContain("could not read the proposed plan");
		expect(result?.reason).toContain("EISDIR");
		expect(result).not.toEqual(NO_SLUG_PLAN);
		expect(validatorRuns()).toBe(0);
	});

	it("names a cited record that is not valid JSON", async () => {
		// Given: the cited record file holds truncated JSON
		await fakeClaimRepo();
		await Bun.write(path.join(h.dir, CLAIM_RECORD), '{"schema": "team-config.merge-gate/v3", "plan"');
		// When
		const result = await stop(FILLED);
		// Then
		expect(result?.decision).toBe("block");
		expect(result?.reason).toContain(path.join(h.dir, CLAIM_RECORD));
		expect(result?.reason).toContain("not valid JSON");
		expect(result?.reason).not.toContain("exists in this repository");
		expect(recordRuns()).toHaveLength(0);
	});
});

describe("session_stop", () => {
	it("ignores a reply that makes no merge claim", async () => {
		const result = await emit("session_stop", {
			type: "session_stop",
			messages: [],
			turn_id: 1,
			last_assistant_message: { role: "assistant", content: [{ type: "text", text: "Status: still working." }] },
		});
		expect(result).toBeUndefined();
		expect(h.execCalls).toHaveLength(0);
	});

	it("checks the repository for a merge claim", async () => {
		const result = await emit("session_stop", {
			type: "session_stop",
			messages: [],
			turn_id: 1,
			last_assistant_message: { role: "assistant", content: [{ type: "text", text: "Ready to merge." }] },
		});
		expect(h.execCalls[0]).toEqual({ command: "git", args: ["rev-parse", "--show-toplevel"] });
		expect(result).toBeUndefined();
	});

	it("lets a light-path report ask for a merge without a record", async () => {
		// Given: a repository, so that a claim would be checked
		await fakeClaimRepo();
		// When: the report carries the line rule://plan-merge-gate asks for
		const result = await stop(
			"Light merge: bug fix, restores cart / Rounding; test failed without the fix, one review, checks green; the merge gate did not run.\n\nShall I merge?",
		);
		// Then
		expect(result).toBeUndefined();
	});

	it("refuses a merge question that says nothing about the gate", async () => {
		// Given
		await fakeClaimRepo();
		// When
		const result = await stop("Bug fix, restores cart / Rounding; one review, checks green.\n\nShall I merge?");
		// Then
		expect(result).toMatchObject({ decision: "block" });
		expect(result?.reason).toContain("no single Gate proof binding");
	});
});

describe("merge-gate-proof rule contract", () => {
	beforeEach(fakeClaimRepo);

	it("sends a filled Gate proof block without a merge phrase to the record validator", async () => {
		expect(await stop(FILLED)).toBeUndefined();
		expect(recordRuns()).toEqual([
			{
				command: "node",
				args: [expect.any(String), "--repo", h.dir, "--record", CLAIM_RECORD, "--plan", ".omp/plans/x.md"],
			},
		]);
	});

	it("treats legitimately skipped review lines as a claim, not as NOT RUN", async () => {
		const text = FILLED.replace(
			"- integration-review: RAN",
			"- integration-review: not needed (change spans 2 modules)\n- strategic-risk-review: not run (depth rule: mechanical change)",
		);
		expect(await stop(text)).toBeUndefined();
		expect(recordRuns()).toHaveLength(1);
	});

	it("blocks a filled Gate proof block when the record validator fails", async () => {
		h.validator = INVALID;
		const result = await stop(FILLED);
		expect(recordRuns()).toHaveLength(1);
		expect(result).toMatchObject({ decision: "block" });
		const reason = JSON.stringify(result);
		expect(reason).toContain("rejected .omp/team-config/evidence/gate/r.json");
		expect(reason).toContain("plan has no ## Merge gate section");
	});

	it("does not treat a Gate proof block with a NOT RUN line as a claim", async () => {
		h.validator = INVALID;
		const text = FILLED.replace("- integration-review: RAN", "- integration-review: NOT RUN (small diff)");
		expect(await stop(text)).toBeUndefined();
		expect(h.execCalls).toHaveLength(0);
	});

	it("leaves a plain completion report ungated; the rule makes the agent emit the block", async () => {
		h.validator = INVALID;
		expect(await stop("The requested work is complete.")).toBeUndefined();
		expect(h.execCalls).toHaveLength(0);
	});
});

describe("worktree gate binding", () => {
	it("validates only the reviewed_sha record in its linked worktree", async () => {
		// Given
		const fixture = await worktreeGateFixture();
		const unrelatedSha = await git(fixture.main, "rev-parse", "HEAD");
		await Bun.write(
			path.join(fixture.main, fixture.record),
			JSON.stringify({
				schema: "team-config.merge-gate/v3",
				plan: ".omp/plans/unrelated.md",
				reviewed_sha: unrelatedSha,
			}),
		);
		await git(fixture.main, "add", fixture.record);
		await git(fixture.main, "commit", "-q", "-m", "unrelated gate record");
		useRealGit();

		// When
		const result = await stop(gateProof(fixture.reviewedSha, fixture.record));

		// Then
		expect(result).toBeUndefined();
		expect(recordRuns()).toEqual([
			{
				command: "node",
				args: [
					expect.any(String),
					"--repo",
					fixture.worktree,
					"--record",
					fixture.record,
					"--plan",
					"openspec/changes/worktree-gate",
				],
			},
		]);
	});

	it("refuses different record bytes at the same path and reviewed_sha", async () => {
		// Given
		const fixture = await worktreeGateFixture();
		await Bun.write(
			path.join(fixture.main, fixture.record),
			JSON.stringify({
				schema: "team-config.merge-gate/v3",
				plan: ".omp/plans/conflict.md",
				reviewed_sha: fixture.reviewedSha,
			}),
		);
		await git(fixture.main, "add", fixture.record);
		await git(fixture.main, "commit", "-q", "-m", "conflicting gate record");
		useRealGit();

		// When
		const result = await stop(gateProof(fixture.reviewedSha, fixture.record));

		// Then
		expect(result).toMatchObject({ decision: "block" });
		expect(JSON.stringify(result)).toContain("ambiguous");
		expect(recordRuns()).toHaveLength(0);
	});

	it("accepts a claim when one worktree holds a matching record and another a broken copy", async () => {
		// Given: the feature worktree holds the record; the main checkout holds truncated JSON at the same path
		const fixture = await worktreeGateFixture();
		await Bun.write(path.join(fixture.main, fixture.record), '{"schema": "team-config.merge-gate/v3", "plan"');
		useRealGit();

		// When
		const result = await stop(gateProof(fixture.reviewedSha, fixture.record));

		// Then: the matching record was validated, and its verdict decides
		expect(result).toBeUndefined();
		expect(recordRuns()).toHaveLength(1);
	});

	it("refuses a binding when linked-worktree discovery fails", async () => {
		// Given
		const fixture = await worktreeGateFixture();
		await Bun.write(
			path.join(fixture.main, fixture.record),
			JSON.stringify({
				schema: "team-config.merge-gate/v3",
				plan: ".omp/plans/local.md",
				reviewed_sha: fixture.reviewedSha,
			}),
		);
		useRealGit();
		const realExec = h.pi.exec;
		h.pi.exec = async (command: string, args: string[], options?: ExecOptions): Promise<ExecResult> => {
			if (command === "git" && args[0] === "worktree" && args[1] === "list") {
				h.execCalls.push({ command, args });
				return { stdout: "", stderr: "worktree discovery failed", code: 1, killed: false };
			}
			return realExec(command, args, options);
		};

		// When
		const result = await stop(gateProof(fixture.reviewedSha, fixture.record));

		// Then
		expect(result).toMatchObject({ decision: "block" });
		expect(recordRuns()).toHaveLength(0);
	});

	it("refuses a merge claim without a Gate proof reviewed_sha", async () => {
		// Given
		const fixture = await worktreeGateFixture();
		await Bun.write(
			path.join(fixture.main, fixture.record),
			JSON.stringify({
				schema: "team-config.merge-gate/v3",
				plan: ".omp/plans/unrelated.md",
				reviewed_sha: await git(fixture.main, "rev-parse", "HEAD"),
			}),
		);
		useRealGit();

		// When
		const result = await stop("Ready to merge.");

		// Then
		expect(result).toMatchObject({ decision: "block" });
		expect(JSON.stringify(result)).toContain("reviewed_sha");
		expect(recordRuns()).toHaveLength(0);
	});

	it("settles a matching record merged into local main without revalidating merged HEAD", async () => {
		// Given
		const fixture = await worktreeGateFixture();
		const remoteMain = await git(fixture.main, "rev-parse", "HEAD");
		await git(fixture.main, "update-ref", "refs/remotes/origin/main", remoteMain);
		await git(fixture.main, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
		await git(fixture.main, "merge", "--no-ff", "-q", "-m", "merge feature", "feature");
		h.validator = INVALID;
		useRealGit();

		// When
		const result = await stop(gateProof(fixture.reviewedSha, fixture.record));

		// Then
		expect(result).toBeUndefined();
		expect(recordRuns()).toHaveLength(0);
	});

	it("keeps a merged record settled after a later comment commit on the default branch", async () => {
		// Given
		const fixture = await worktreeGateFixture();
		const remoteMain = await git(fixture.main, "rev-parse", "HEAD");
		await git(fixture.main, "update-ref", "refs/remotes/origin/main", remoteMain);
		await git(fixture.main, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
		await git(fixture.main, "merge", "--no-ff", "-q", "-m", "merge feature", "feature");
		await Bun.write(path.join(fixture.worktree, "source.txt"), "reviewed\n# informative note\n");
		await git(fixture.worktree, "commit", "-q", "-am", "docs: informative comment only");
		await git(fixture.main, "merge", "--no-ff", "-q", "-m", "merge comment", "feature");
		h.validator = INVALID;
		useRealGit();

		// When
		const result = await stop(gateProof(fixture.reviewedSha, fixture.record));

		// Then
		expect(result).toBeUndefined();
		expect(recordRuns()).toHaveLength(0);
	});

	it("does not settle when only the reviewed commit reached the default branch", async () => {
		// Given
		const fixture = await worktreeGateFixture();
		const remoteMain = await git(fixture.main, "rev-parse", "HEAD");
		await git(fixture.main, "update-ref", "refs/remotes/origin/main", remoteMain);
		await git(fixture.main, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
		await git(fixture.main, "merge", "--no-ff", "-q", "-m", "merge reviewed code only", fixture.reviewedSha);
		h.validator = INVALID;
		useRealGit();

		// When
		const result = await stop(gateProof(fixture.reviewedSha, fixture.record));

		// Then
		expect(result).toMatchObject({ decision: "block" });
		expect(recordRuns()).toHaveLength(1);
	});

	it("does not settle from a non-default conventional branch", async () => {
		// Given
		const fixture = await worktreeGateFixture();
		const remoteMain = await git(fixture.main, "rev-parse", "HEAD");
		await git(fixture.main, "update-ref", "refs/remotes/origin/main", remoteMain);
		await git(fixture.main, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
		await git(fixture.main, "branch", "master", fixture.reviewedSha);
		h.validator = INVALID;
		useRealGit();

		// When
		const result = await stop(gateProof(fixture.reviewedSha, fixture.record));

		// Then
		expect(result).toMatchObject({ decision: "block" });
		expect(recordRuns()).toHaveLength(1);
	});

	it("pins the default ref before classifying a settled record", async () => {
		// Given
		const fixture = await worktreeGateFixture();
		const remoteMain = await git(fixture.main, "rev-parse", "HEAD");
		await git(fixture.main, "update-ref", "refs/remotes/origin/main", remoteMain);
		await git(fixture.main, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
		await git(fixture.main, "merge", "--no-ff", "-q", "-m", "merge feature", "feature");
		h.validator = INVALID;
		useRealGit();
		const realExec = h.pi.exec;
		let moved = false;
		h.pi.exec = async (command: string, args: string[], options?: ExecOptions): Promise<ExecResult> => {
			const result = await realExec(command, args, options);
			if (!moved && command === "git" && args[0] === "merge-base" && result.code === 0) {
				moved = true;
				await git(fixture.main, "update-ref", "refs/heads/main", remoteMain);
			}
			return result;
		};

		// When
		const result = await stop(gateProof(fixture.reviewedSha, fixture.record));

		// Then
		expect(moved).toBeTrue();
		expect(result).toBeUndefined();
		expect(recordRuns()).toHaveLength(0);
	});

	const settleOnDefault = async (fixture: WorktreeGateFixture) => {
		const remoteMain = await git(fixture.main, "rev-parse", "HEAD");
		await git(fixture.main, "update-ref", "refs/remotes/origin/main", remoteMain);
		await git(fixture.main, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
		await git(fixture.main, "merge", "--no-ff", "-q", "-m", "merge feature", "feature");
	};

	it("stop hook: retired record id refuses an unmerged v2 record in a linked worktree", async () => {
		// Given
		const fixture = await worktreeGateFixture({
			schema: "omo.merge-gate/v2",
			record: ".omp/team-config/evidence/gate/demo.json",
		});
		useRealGit();

		// When
		const result = await stop(gateProof(fixture.reviewedSha, fixture.record));

		// Then
		expect(result).toMatchObject({ decision: "block" });
		expect(JSON.stringify(result)).toContain("team-config.merge-gate/v3");
		expect(JSON.stringify(result)).not.toContain("exists in this repository");
		expect(recordRuns()).toHaveLength(0);
	});

	it("stop hook: retired record id refuses a merged v2 record at the old .omo path", async () => {
		// Given
		const fixture = await worktreeGateFixture({
			schema: "omo.merge-gate/v2",
			record: ".omo/evidence/gate/demo.json",
		});
		await settleOnDefault(fixture);
		useRealGit();

		// When
		const result = await stop(gateProof(fixture.reviewedSha, fixture.record));

		// Then
		expect(result).toMatchObject({ decision: "block" });
		expect(JSON.stringify(result)).toContain("team-config.merge-gate/v3");
		expect(JSON.stringify(result)).not.toContain("exists in this repository");
		expect(recordRuns()).toHaveLength(0);
	});

	it("stop hook: retired record id refuses a merged v2 record moved unchanged to the new path", async () => {
		// Given
		const fixture = await worktreeGateFixture({
			schema: "omo.merge-gate/v2",
			record: ".omp/team-config/evidence/gate/demo.json",
		});
		await settleOnDefault(fixture);
		useRealGit();

		// When
		const result = await stop(gateProof(fixture.reviewedSha, fixture.record));

		// Then
		expect(result).toMatchObject({ decision: "block" });
		expect(JSON.stringify(result)).toContain("team-config.merge-gate/v3");
		expect(JSON.stringify(result)).not.toContain("exists in this repository");
		expect(recordRuns()).toHaveLength(0);
	});

	it("stop hook: retired record id refuses a v2 record beside a matching v3 record in another worktree", async () => {
		// Given: the feature worktree holds the v3 record; main holds a v2 record at the same cited path
		const fixture = await worktreeGateFixture();
		await Bun.write(
			path.join(fixture.main, fixture.record),
			JSON.stringify({
				schema: "omo.merge-gate/v2",
				plan: ".omp/plans/local.md",
				reviewed_sha: fixture.reviewedSha,
			}),
		);
		await git(fixture.main, "add", fixture.record);
		await git(fixture.main, "commit", "-q", "-m", "historical v2 gate record");
		useRealGit();

		// When
		const result = await stop(gateProof(fixture.reviewedSha, fixture.record));

		// Then
		expect(result).toMatchObject({ decision: "block" });
		expect(JSON.stringify(result)).toContain("team-config.merge-gate/v3");
		expect(recordRuns()).toHaveLength(0);
	});

	it("stop hook: a merged v3 record at the default path is allowed by the settled shortcut", async () => {
		// Given
		const fixture = await worktreeGateFixture({ record: ".omp/team-config/evidence/gate/demo.json" });
		await settleOnDefault(fixture);
		h.validator = INVALID;
		useRealGit();

		// When
		const result = await stop(gateProof(fixture.reviewedSha, fixture.record));

		// Then
		expect(result).toBeUndefined();
		expect(recordRuns()).toHaveLength(0);
	});

	it("refuses a claimed reviewed_sha with no matching record", async () => {
		// Given
		await git(h.dir, "init", "-q", "-b", "main");
		await git(h.dir, "config", "user.email", "gate@test");
		await git(h.dir, "config", "user.name", "Gate Test");
		await Bun.write(path.join(h.dir, "source.txt"), "base\n");
		await git(h.dir, "add", "source.txt");
		await git(h.dir, "commit", "-q", "-m", "base");
		useRealGit();
		const missingSha = "c".repeat(40);

		// When
		const result = await stop(gateProof(missingSha));

		// Then
		expect(result).toMatchObject({ decision: "block" });
		expect(JSON.stringify(result)).toContain(missingSha);
		expect(recordRuns()).toHaveLength(0);
	});
});
