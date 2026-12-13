/**
 * F1 harness for merge-gate-fail-closed (design D7).
 *
 * Loads the worktree's team-config/agent/extensions/merge-gate.ts through the host's `loadExtensions` into a real
 * `ExtensionRunner` (default 30 s handler budget, real `localProtocolOptions`) and drives `emitSessionStop` and
 * `emitToolCall` against disposable git fixtures under a temporary directory. `OMP_GATE_VALIDATOR` points at a
 * wrapper that runs the real validator unless the mode file selects a stall or a long rejection; a PATH shim `git`
 * delegates to the real git unless its mode file makes `rev-parse --show-toplevel` die by a signal or answer with
 * dubious ownership. Each row writes ROW.md next to this file, or into `--out` (relative to the repository root);
 * `--rows a,b` runs those rows alone. The deadline row also measures B-02.
 *
 *   bun .omp/team-config/evidence/gate/merge-gate-fail-closed/f1/run-f1.ts [--rows a,b] [--out dir]
 */
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import type { AssistantMessage } from "@oh-my-pi/pi-ai";
import type { SessionStopEventResult, ToolCallEventResult } from "@oh-my-pi/pi-coding-agent";
import { ModelRegistry } from "@oh-my-pi/pi-coding-agent/config/model-registry";
import { loadExtensions } from "@oh-my-pi/pi-coding-agent/extensibility/extensions/loader";
import { ExtensionRunner } from "@oh-my-pi/pi-coding-agent/extensibility/extensions/runner";
import type {
	ExtensionActions,
	ExtensionContextActions,
} from "@oh-my-pi/pi-coding-agent/extensibility/extensions/types";
import { type LocalProtocolOptions, resolveLocalRoot } from "@oh-my-pi/pi-coding-agent/internal-urls/local-root";
import { AuthStorage } from "@oh-my-pi/pi-coding-agent/session/auth-storage";
import { SessionManager } from "@oh-my-pi/pi-coding-agent/session/session-manager";
import { $which } from "@oh-my-pi/pi-utils";
import { $ } from "bun";

const F1 = import.meta.dir;
const REPO = path.resolve(F1, "..", "..", "..", "..", "..", "..");
const EXTENSION = path.join(REPO, "team-config", "agent", "extensions", "merge-gate.ts");
const SCRIPTS = path.join(REPO, "team-config", "agent", "skills", "review-work", "scripts");
const REAL_VALIDATOR = path.join(SCRIPTS, "validate-gate-record.mjs");
const VALIDATOR_TEST = path.join(SCRIPTS, "validate-gate-record.test.mjs");
const VALIDATOR_TEST_NAME = "#given an untouched OpenSpec change folder #when its record is validated #then it passes";
const ARGS = process.argv.slice(2);
const flag = (name: string): string | undefined => {
	const at = ARGS.indexOf(name);
	return at < 0 ? undefined : ARGS[at + 1];
};
const OUT = path.resolve(REPO, flag("--out") ?? F1);
const ONLY = flag("--rows")?.split(",");
const COMMAND = ["bun .omp/team-config/evidence/gate/merge-gate-fail-closed/f1/run-f1.ts", ...ARGS].join(" ");

const realGit = $which("git");
if (!realGit) throw new Error("git not found on PATH");
const REAL_GIT: string = realGit;

const ROOT = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), "mgfc-f1-")));
const VALIDATOR_MODE = path.join(ROOT, "validator-mode");
const VALIDATOR_PID = path.join(ROOT, "validator-pid");
const GIT_MODE = path.join(ROOT, "git-mode");
const WRAPPER = path.join(ROOT, "validator-wrapper.mjs");
const SHIM_DIR = path.join(ROOT, "bin");

await Bun.write(
	WRAPPER,
	`import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
let mode = "real";
try { mode = readFileSync(${JSON.stringify(VALIDATOR_MODE)}, "utf8").trim() || "real"; } catch {}
if (mode === "stall") {
	writeFileSync(${JSON.stringify(VALIDATOR_PID)}, String(process.pid));
	setTimeout(() => {}, 120_000);
} else if (mode.startsWith("lines:")) {
	const count = Number(mode.slice("lines:".length));
	process.stderr.write(Array.from({ length: count }, (_, i) => \`rule \${i + 1}\`).join("\\n") + "\\n");
	process.exit(1);
} else {
	const run = spawnSync(process.execPath, [${JSON.stringify(REAL_VALIDATOR)}, ...process.argv.slice(2)], { stdio: "inherit" });
	process.exit(run.status ?? 1);
}
`,
);
await Bun.write(
	path.join(SHIM_DIR, "git"),
	`#!/bin/sh
mode=$(cat ${JSON.stringify(GIT_MODE)} 2>/dev/null)
if [ "$1" = "rev-parse" ] && [ "$2" = "--show-toplevel" ]; then
	case "$mode" in
		killed) kill -KILL $$ ;;
		dubious) echo "fatal: detected dubious ownership in repository at '$(pwd)'" >&2; exit 128 ;;
	esac
fi
exec ${JSON.stringify(REAL_GIT)} "$@"
`,
);
await fs.chmod(path.join(SHIM_DIR, "git"), 0o755);
process.env.PATH = `${SHIM_DIR}${path.delimiter}${process.env.PATH ?? ""}`;
// Read once when the extension module is first imported, so it is set before any load.
process.env.OMP_GATE_VALIDATOR = WRAPPER;

const authStorage = await AuthStorage.create(path.join(ROOT, "auth.db"));
const modelRegistry = new ModelRegistry(authStorage);

const actions: ExtensionActions = {
	sendMessage: () => {},
	sendUserMessage: async () => {},
	appendEntry: () => {},
	setLabel: () => {},
	getActiveTools: () => [],
	getAllTools: () => [],
	setActiveTools: async () => {},
	getCommands: () => [],
	setModel: async () => false,
	getThinkingLevel: () => undefined,
	setThinkingLevel: () => {},
	getSessionName: () => undefined,
	setSessionName: async () => {},
};

const contextActions: ExtensionContextActions = {
	getModel: () => undefined,
	isIdle: () => true,
	abort: () => {},
	hasPendingMessages: () => false,
	shutdown: () => {},
	getContextUsage: () => undefined,
	compact: async () => {},
	getSystemPrompt: () => [],
	getSkills: () => [],
	setSkillHidden: async () => {},
};

async function setValidatorMode(mode: string): Promise<void> {
	await Bun.write(VALIDATOR_MODE, mode);
}

async function setGitMode(mode: string): Promise<void> {
	await Bun.write(GIT_MODE, mode);
}

async function git(cwd: string, ...args: string[]): Promise<string> {
	const result = await $`${REAL_GIT} ${args}`.cwd(cwd).quiet().nothrow();
	if (result.exitCode !== 0) throw new Error(`git ${args.join(" ")} failed: ${result.stderr.toString()}`);
	return result.text().trim();
}

interface Session {
	readonly runner: ExtensionRunner;
	readonly localRoot: string;
}

/** A fresh session in `cwd`: the extension bound anew, so no message state carries over between scenarios. */
async function session(cwd: string): Promise<Session> {
	const loaded = await loadExtensions([EXTENSION], cwd);
	if (loaded.errors.length > 0) throw new Error(`extension did not load: ${JSON.stringify(loaded.errors)}`);
	const sessionManager = SessionManager.inMemory(cwd);
	const artifacts = await fs.mkdtemp(path.join(ROOT, "artifacts-"));
	const local: LocalProtocolOptions = {
		getArtifactsDir: () => artifacts,
		getSessionId: () => sessionManager.getSessionId(),
	};
	const runner = new ExtensionRunner(
		loaded.extensions,
		loaded.runtime,
		cwd,
		sessionManager,
		modelRegistry,
		undefined,
		undefined,
		local,
	);
	runner.initialize(actions, contextActions);
	const localRoot = resolveLocalRoot(local);
	await fs.mkdir(localRoot, { recursive: true });
	return { runner, localRoot };
}

function assistant(text: string): AssistantMessage {
	return {
		role: "assistant",
		content: [{ type: "text", text }],
		api: "anthropic-messages",
		provider: "anthropic",
		model: "f1",
		usage: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0,
			totalTokens: 0,
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
		},
		stopReason: "stop",
		timestamp: Date.now(),
	};
}

function stop(s: Session, text: string): Promise<SessionStopEventResult | undefined> {
	return s.runner.emitSessionStop({
		messages: [],
		turn_id: 1,
		last_assistant_message: assistant(text),
		session_id: "f1",
		stop_hook_active: false,
		signal: new AbortController().signal,
	});
}

function propose(s: Session, slug: string): Promise<ToolCallEventResult | undefined> {
	return s.runner.emitToolCall({
		type: "tool_call",
		toolName: "propose",
		toolCallId: `p-${slug}`,
		input: { title: slug },
	});
}

function gateProof(reviewedSha: string, record: string): string {
	return [
		"Gate proof",
		"- integration-review: not needed (one gate mechanism)",
		"- review-work: RAN",
		`  reviewed_sha ${reviewedSha} · plan_sha256 ${"b".repeat(64)}`,
		`  record ${record} · validate-gate-record.mjs exit 0 at ${reviewedSha}`,
		"- code committed after reviewed_sha: none",
	].join("\n");
}

/** A plan the real validator's --plan-only accepts: the skeleton of validate-gate-record.test.mjs. */
function completePlan(slug: string): string {
	return `# ${slug} - Work Plan

Intent: F1 fixture

## Final verification wave
- [ ] F3. Whole-diff review: when Merge gate says Whole-diff review: needed, run integration-review (one reviewer, verbatim brief); otherwise tick with the field's reason
- [ ] F1. Real manual QA (one evidence path per scenario; on the head after F3's last code commit)
- [ ] F2. Merge gate: run \`review-work\`; record the decision and every verdict before merge

## Merge gate
> INPUT for the executor, consumed before merge.

- Author's risk assessment: <what could break, and how badly>
- Mandatory class: <none | auth-secrets-pii | schema-migration | wire-contract-api | concurrency-state>
  - If not none, both reviewers run and the orchestrator has no discretion.
- Whole-diff review: <needed | not needed + reason>   (needed when the change spans 3+ slices/modules/layers)
- Accepted residual risks: reviewer verdicts vary between runs
- Out of scope for blocking: the upstream copy of this validator
- Diff range: <base>...<head>
- Feature-specific criteria - each behavioural one carries all five fields:
  - Invariant: <property that must hold>
    Positive witness: <observation proving expected behaviour>
    Negative control: <mutation or omission that must fail>
    Observable: <measured output>
    Boundary: <real contract surface>
  - Mechanical: <deterministic equality check; no negative control needed>
    Invariant: <property that must hold>
    Positive witness: <observation proving expected equality>
    Observable: <measured output>
    Boundary: <real contract surface>
- Evidence: <evidence path>/merge-gate-${slug}.md
- Escaped-defect rule: every blocker this gate finds lands durable regression coverage at the
  nearest contract boundary before merge, or an explicit not-testable:<reason>.
`;
}

interface Fixture {
	readonly main: string;
	readonly worktree: string;
	readonly record: string;
	readonly reviewedSha: string;
}

interface FixtureOptions {
	/** Schema of the committed JSON record; ignored when `recordText` is given. */
	readonly schema?: string;
	/** Raw record file content, committed as is. */
	readonly recordText?: string;
	/** Leave the record path empty (nothing written or committed there). */
	readonly noRecord?: boolean;
}

/** A main checkout plus a linked worktree `feature` holding a reviewed commit and the gate record. */
async function fixture(name: string, options: FixtureOptions = {}): Promise<Fixture> {
	const main = path.join(ROOT, name);
	await fs.mkdir(main, { recursive: true });
	await git(main, "init", "-q", "-b", "main");
	await git(main, "config", "user.email", "gate@f1");
	await git(main, "config", "user.name", "Gate F1");
	await Bun.write(path.join(main, ".gitignore"), "worktrees/\n");
	await Bun.write(path.join(main, "source.txt"), "base\n");
	await git(main, "add", ".gitignore", "source.txt");
	await git(main, "commit", "-q", "-m", "base");
	const worktree = path.join(main, "worktrees", "feature");
	await git(main, "worktree", "add", "-q", "-b", "feature", worktree);
	await Bun.write(path.join(worktree, "source.txt"), "reviewed\n");
	await git(worktree, "add", "source.txt");
	await git(worktree, "commit", "-q", "-m", "reviewed change");
	const reviewedSha = await git(worktree, "rev-parse", "HEAD");
	const record = ".omp/team-config/evidence/gate/f1.json";
	if (!options.noRecord) {
		const text =
			options.recordText ??
			JSON.stringify({
				schema: options.schema ?? "team-config.merge-gate/v3",
				plan: "openspec/changes/f1-fixture",
				reviewed_sha: reviewedSha,
			});
		await Bun.write(path.join(worktree, record), text);
		await git(worktree, "add", "-f", record);
		await git(worktree, "commit", "-q", "-m", "gate record");
	}
	return { main, worktree, record, reviewedSha };
}

/** Lands the feature branch on main behind `origin/HEAD`, which settles its record. */
async function settle(fx: Fixture): Promise<void> {
	await git(fx.main, "update-ref", "refs/remotes/origin/main", await git(fx.main, "rev-parse", "HEAD"));
	await git(fx.main, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
	await git(fx.main, "merge", "--no-ff", "-q", "-m", "merge feature", "feature");
}

interface RowResult {
	readonly scenario: string;
	readonly expected: string;
	readonly observed: unknown;
	readonly pass: boolean;
	readonly extra?: readonly (readonly [string, string | number])[];
}

const verdicts: string[] = [];

async function writeRow(row: string, result: RowResult): Promise<void> {
	const lines = [
		`# F1 row: ${row}`,
		"",
		`Scenario: ${result.scenario}`,
		`Command: ${COMMAND} (row ${row})`,
		`Expected: ${result.expected}`,
		`Observed: ${JSON.stringify(result.observed)}`,
		...(result.extra ?? []).map(([name, value]) => `${name}: ${value}`),
		`Verdict: ${result.pass ? "PASS" : "FAIL"}`,
		"",
	];
	await Bun.write(path.join(OUT, `${row}.md`), lines.join("\n"));
	verdicts.push(`${row}: ${result.pass ? "PASS" : "FAIL"}`);
}

const reasonOf = (result: SessionStopEventResult | ToolCallEventResult | undefined): string => result?.reason ?? "";
const stopBlocked = (result: SessionStopEventResult | undefined): boolean => result?.decision === "block";
const proposeBlocked = (result: ToolCallEventResult | undefined): boolean => result?.block === true;

async function rowHappy(): Promise<void> {
	await setValidatorMode("real");
	const fx = await fixture("happy");
	await settle(fx);
	const claim = await stop(await session(fx.worktree), gateProof(fx.reviewedSha, fx.record));
	const planSession = await session(fx.main);
	await Bun.write(path.join(planSession.localRoot, "happy-plan.md"), completePlan("happy"));
	const proposed = await propose(planSession, "happy");
	await writeRow("happy", {
		scenario:
			"a claim citing a settled fixture record; a propose of a plan with a complete merge gate section, checked by the real validator",
		expected: "both allowed (stop result undefined, propose not blocked)",
		observed: { claim: claim ?? null, propose: proposed ?? null },
		pass: !stopBlocked(claim) && !proposeBlocked(proposed),
	});
}

async function rowEdge(): Promise<void> {
	await setValidatorMode("real");
	const fx = await fixture("edge", { recordText: "" });
	const claim = await stop(await session(fx.worktree), gateProof(fx.reviewedSha, fx.record));
	await writeRow("edge", {
		scenario: "a claim citing an empty record file in the linked worktree",
		expected: "stop refused, the record file named as not valid JSON",
		observed: claim ?? null,
		pass: stopBlocked(claim) && reasonOf(claim).includes("not valid JSON"),
	});
}

async function rowRegression(): Promise<void> {
	await setValidatorMode("real");
	const retiredFx = await fixture("regression-retired", { schema: "omo.merge-gate/v2" });
	const retired = await stop(await session(retiredFx.worktree), gateProof(retiredFx.reviewedSha, retiredFx.record));
	const noClaim = await stop(
		await session(retiredFx.worktree),
		"Status: the tests are still running; I will report back.",
	);
	const outside = path.join(ROOT, "outside");
	await fs.mkdir(outside, { recursive: true });
	const outsideClaim = await stop(await session(outside), gateProof(retiredFx.reviewedSha, retiredFx.record));
	const rejectedFx = await fixture("regression-rejected");
	const rejected = await stop(
		await session(rejectedFx.worktree),
		gateProof(rejectedFx.reviewedSha, rejectedFx.record),
	);
	await writeRow("regression", {
		scenario:
			"a claim citing an omo.merge-gate/v2 record; a reply without a claim; a claim outside a repository; a claim whose v3 record the real validator rejects",
		expected:
			"v2 refused naming team-config.merge-gate/v3; no claim allowed; outside a repository allowed; validator rejection refused",
		observed: {
			retired: retired ?? null,
			noClaim: noClaim ?? null,
			outside: outsideClaim ?? null,
			rejected: rejected ?? null,
		},
		pass:
			stopBlocked(retired) &&
			reasonOf(retired).includes("team-config.merge-gate/v3") &&
			noClaim === undefined &&
			outsideClaim === undefined &&
			stopBlocked(rejected) &&
			reasonOf(rejected).includes("validate-gate-record.mjs rejected"),
	});
}

async function rowStepFails(): Promise<void> {
	await setValidatorMode("real");
	const fx = await fixture("step-fails", { noRecord: true });
	await fs.mkdir(path.join(fx.worktree, fx.record), { recursive: true });
	const claim = await stop(await session(fx.worktree), gateProof(fx.reviewedSha, fx.record));
	await writeRow("step-fails", {
		scenario: "a claim whose cited record path is a directory in a linked worktree",
		expected: "stop refused with EISDIR",
		observed: claim ?? null,
		pass: stopBlocked(claim) && reasonOf(claim).includes("EISDIR"),
	});
}

async function rowRepositoryAnswer(): Promise<void> {
	await setValidatorMode("real");
	const fx = await fixture("repository-answer");
	await setGitMode("killed");
	const killed = await stop(await session(fx.worktree), gateProof(fx.reviewedSha, fx.record));
	await setGitMode("dubious");
	const dubious = await stop(await session(fx.worktree), gateProof(fx.reviewedSha, fx.record));
	await setGitMode("");
	await writeRow("repository-answer", {
		scenario:
			"git rev-parse --show-toplevel killed by SIGKILL; git rev-parse --show-toplevel exiting 128 with dubious ownership",
		expected: "both stops refused, naming that rev-parse did not answer with a repository",
		observed: { killed: killed ?? null, dubious: dubious ?? null },
		pass:
			stopBlocked(killed) &&
			reasonOf(killed).includes("did not answer with a repository") &&
			stopBlocked(dubious) &&
			reasonOf(dubious).includes("dubious ownership"),
	});
}

function alive(pid: number): boolean {
	try {
		process.kill(pid, 0);
		return true;
	} catch {
		return false;
	}
}

/** True once `pid` is gone, checked for up to 3 s after the refusal. */
async function ended(pid: number): Promise<boolean> {
	for (let attempt = 0; attempt < 30; attempt++) {
		if (!alive(pid)) return true;
		await Bun.sleep(100);
	}
	return false;
}

/** The duration bun reports for the validator test, rounded up: an upper bound for one full validator run. */
async function validatorTestMs(): Promise<number> {
	const env: Record<string, string | undefined> = { ...process.env, CLAUDECODE: undefined, AGENT: undefined };
	const run = await $`bun test ${VALIDATOR_TEST} -t ${VALIDATOR_TEST_NAME}`.cwd(REPO).env(env).quiet().nothrow();
	const output = `${run.stdout.toString()}${run.stderr.toString()}`;
	const match = /\(pass\) .*#then it passes \[(\d+(?:\.\d+)?)(ms|s)\]/.exec(output);
	if (!match?.[1]) throw new Error(`validator test duration not found:\n${output}`);
	const value = Number(match[1]);
	return Math.ceil(match[2] === "s" ? value * 1000 : value);
}

async function rowDeadline(): Promise<void> {
	const fx = await fixture("deadline");
	await setValidatorMode("stall");
	await fs.rm(VALIDATOR_PID, { force: true });
	const started = performance.now();
	const claim = await stop(await session(fx.worktree), gateProof(fx.reviewedSha, fx.record));
	const elapsed = Math.round(performance.now() - started);
	const pid = Number((await Bun.file(VALIDATOR_PID).text()).trim());
	const validatorEnded = await ended(pid);

	const planSession = await session(fx.main);
	await Bun.write(path.join(planSession.localRoot, "deadline-plan.md"), completePlan("deadline"));
	await fs.rm(VALIDATOR_PID, { force: true });
	const planStarted = performance.now();
	const proposed = await propose(planSession, "deadline");
	const planElapsed = Math.round(performance.now() - planStarted);
	const planPid = Number((await Bun.file(VALIDATOR_PID).text()).trim());
	const planValidatorEnded = await ended(planPid);
	await setValidatorMode("real");

	// B-02: the real claim check in this repository and its linked worktrees, for a record path none of them holds.
	const head = await git(REPO, "rev-parse", "HEAD");
	const repoStarted = performance.now();
	const repoClaim = await stop(
		await session(REPO),
		gateProof(head, ".omp/team-config/evidence/gate/f1-absent-record.json"),
	);
	const repoMs = Math.round(performance.now() - repoStarted);
	const validatorMs = await validatorTestMs();

	await writeRow("deadline", {
		scenario:
			"a stalled validator at stop under the real 30 s host budget; a stalled plan validator at propose; B-02 measurement in this repository",
		expected:
			"stop refused after the 25 s deadline and before 30 s with the stalled validator gone; propose blocked with the extension's plan-check reason, not the host's timeout text; repository claim check plus one validator run below 25 s",
		observed: {
			stop: claim ?? null,
			propose: proposed ?? null,
			proposeElapsedMs: planElapsed,
			planValidatorEnded,
			repositoryClaim: repoClaim ?? null,
		},
		pass:
			stopBlocked(claim) &&
			reasonOf(claim).includes("the claim check did not finish within 25 s") &&
			elapsed >= 25_000 &&
			elapsed < 30_000 &&
			validatorEnded &&
			proposeBlocked(proposed) &&
			reasonOf(proposed).includes("the plan check did not finish within 25 s") &&
			!reasonOf(proposed).includes("timed out after") &&
			planValidatorEnded &&
			stopBlocked(repoClaim) &&
			repoMs + validatorMs < 25_000,
		extra: [
			["Elapsed ms", elapsed],
			["Validator process ended", validatorEnded ? "yes" : "no"],
			["Repository claim check ms", repoMs],
			["Validator run upper bound ms", validatorMs],
		],
	});
}

async function rowOptOut(): Promise<void> {
	await setValidatorMode("real");
	const fx = await fixture("opt-out", { noRecord: true });
	const planSession = await session(fx.main);
	await Bun.write(
		path.join(planSession.localRoot, "optout-plan.md"),
		"# optout - Work Plan\n\nIntent: no gate section\n",
	);
	const proposed = await propose(planSession, "optout");
	await writeRow("opt-out", {
		scenario: "a propose of a plan without a merge gate section, checked by the real validator",
		expected:
			"propose blocked; the reason offers the opt-out only to a small change outside a merge gate, without the old sentence",
		observed: proposed ?? null,
		pass:
			proposeBlocked(proposed) &&
			reasonOf(proposed).includes(
				"Only a small change that will not go through a merge gate (a spike, or a one-file fix merged under the direct-commit exception) opts out",
			) &&
			!reasonOf(proposed).includes("If this work will not go through a merge gate"),
	});
}

const ruleLines = (count: number): string => Array.from({ length: count }, (_, i) => `rule ${i + 1}`).join("\n");

async function rowMarker(): Promise<void> {
	const fx = await fixture("marker");
	await setValidatorMode("lines:10");
	const claim = await stop(await session(fx.worktree), gateProof(fx.reviewedSha, fx.record));
	await setValidatorMode("lines:7");
	const planSession = await session(fx.main);
	await Bun.write(path.join(planSession.localRoot, "marker-plan.md"), completePlan("marker"));
	const proposed = await propose(planSession, "marker");
	await setValidatorMode("real");
	await writeRow("marker", {
		scenario: "a 10-line validator rejection at stop; a 7-line validator rejection at propose",
		expected: "stop shows 6 lines and (4 more lines not shown); propose shows 4 lines and (3 more lines not shown)",
		observed: { stop: claim ?? null, propose: proposed ?? null },
		pass:
			stopBlocked(claim) &&
			reasonOf(claim).includes(`${ruleLines(6)}\n(4 more lines not shown)\n`) &&
			!reasonOf(claim).includes("rule 7") &&
			proposeBlocked(proposed) &&
			reasonOf(proposed).includes(`${ruleLines(4)}\n(3 more lines not shown)\n`) &&
			!reasonOf(proposed).includes("rule 5"),
	});
}

async function rowCauses(): Promise<void> {
	await setValidatorMode("real");
	const fx = await fixture("causes", { recordText: '{"schema": "team-config.merge-gate/v3", "plan"' });
	const planSession = await session(fx.main);
	await fs.mkdir(path.join(planSession.localRoot, "causes-plan.md"), { recursive: true });
	const proposed = await propose(planSession, "causes");
	const claim = await stop(await session(fx.worktree), gateProof(fx.reviewedSha, fx.record));
	await writeRow("causes", {
		scenario: "a propose whose slug plan file is a directory; a claim citing a truncated JSON record",
		expected:
			"propose blocked with the read error and without the write-the-plan hint; stop refused naming the record as not valid JSON",
		observed: { propose: proposed ?? null, stop: claim ?? null },
		pass:
			proposeBlocked(proposed) &&
			reasonOf(proposed).includes("could not read the proposed plan") &&
			reasonOf(proposed).includes("EISDIR") &&
			!reasonOf(proposed).includes("Write the plan to") &&
			stopBlocked(claim) &&
			reasonOf(claim).includes("not valid JSON"),
	});
}

const ROWS: ReadonlyArray<readonly [string, () => Promise<void>]> = [
	["happy", rowHappy],
	["edge", rowEdge],
	["regression", rowRegression],
	["step-fails", rowStepFails],
	["repository-answer", rowRepositoryAnswer],
	["deadline", rowDeadline],
	["opt-out", rowOptOut],
	["marker", rowMarker],
	["causes", rowCauses],
];
try {
	const unknown = ONLY?.filter(name => !ROWS.some(([row]) => row === name)) ?? [];
	if (unknown.length > 0) throw new Error(`unknown rows: ${unknown.join(", ")}`);
	for (const [row, run] of ROWS) if (!ONLY || ONLY.includes(row)) await run();
} finally {
	authStorage.close();
	await fs.rm(ROOT, { recursive: true, force: true });
}
for (const verdict of verdicts) console.log(verdict);
process.exit(verdicts.every(verdict => verdict.endsWith("PASS")) ? 0 : 1);
