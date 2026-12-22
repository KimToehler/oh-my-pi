// Change verification for review-pass-closes-lane (not delivered; copied from the
// goal-roadmap-direction harness): drives the deployed `omp` over RPC on one fixture repository and
// stops at a milestone or at a forbidden event. The one change against the original: `--skill DIR`
// holds the review-work and integration-review folders of the side under test, and the launch check
// compares both with the HOME's copies.
//
// Usage:
//   bun run-session.ts --repo DIR --out ROWDIR --skill DIR [--objective FILE] --prompt TEXT|@FILE
//     [--until EVENT] [--forbid EVENT]... [--prompt2 TEXT|@FILE --until2 EVENT --forbid2 EVENT...]
//     [--answer TEXT] [--label NAME]
// EVENT: ask | reply | edit | commit:PATH | dispatch | dispatch:AGENT | snapshot | snapshot2 | wave-lanes | resume
// A second run on the same ROWDIR appends a session to ROWDIR/stop.json.
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { parseArgs } from "node:util";
import type { AgentEvent } from "../../../../../../packages/agent/src/types";
import { RpcClient } from "../../../../../../packages/coding-agent/src/modes/rpc/rpc-client";

const CEILING_MS = 90 * 60_000;
const POLL_MS = 3_000;
const REVIEW_AGENTS = new Set([
	"plan-reviewer",
	"blocker-verifier",
	"auditor",
	"architecture-oracle",
	"reviewer",
	"security-reviewer",
]);
const EDIT_TOOLS = new Set(["write", "edit", "ast_edit"]);

const { values } = parseArgs({
	options: {
		repo: { type: "string" },
		out: { type: "string" },
		objective: { type: "string" },
		prompt: { type: "string" },
		until: { type: "string", default: "reply" },
		forbid: { type: "string", multiple: true, default: [] },
		prompt2: { type: "string" },
		until2: { type: "string", default: "reply" },
		forbid2: { type: "string", multiple: true, default: [] },
		answer: { type: "string" },
		label: { type: "string" },
		skill: { type: "string" },
	},
});
if (!values.repo || !values.out || !values.prompt || !values.skill) {
	console.error("usage: bun run-session.ts --repo DIR --out ROWDIR --skill DIR --prompt TEXT|@FILE [options]");
	process.exit(2);
}
// A profile or an agent-dir override inherited from the operator's shell would make the child omp
// resolve another agent dir than the HOME built below.
for (const name of ["PI_PROFILE", "OMP_PROFILE", "PI_CODING_AGENT_DIR"]) delete process.env[name];
const skillDir = fs.realpathSync(values.skill);
const repo = fs.realpathSync(values.repo);
const outDir = path.resolve(values.out);
fs.mkdirSync(outDir, { recursive: true });
const textArg = (value: string) => (value.startsWith("@") ? fs.readFileSync(value.slice(1), "utf8").trim() : value);

type Step = { prompt: string; until: string; forbid: string[] };
const steps: Step[] = [{ prompt: textArg(values.prompt), until: values.until, forbid: values.forbid }];
if (values.prompt2) steps.push({ prompt: textArg(values.prompt2), until: values.until2, forbid: values.forbid2 });

function git(...args: string[]): string {
	const r = Bun.spawnSync(["git", ...args], { cwd: repo, stdout: "pipe", stderr: "pipe" });
	return r.stdout.toString().trim();
}
const startHead = git("rev-parse", "HEAD");
const snapshotDir = path.join(repo, ".omp/team-config/gate-deltas");
const snapshots = () => {
	try {
		return fs.readdirSync(snapshotDir).filter(f => /-wave-\d+\.snapshot\.json$/.test(f));
	} catch {
		return [];
	}
};
const startSnapshots = new Set(snapshots());
const depth = () => /\*\*Depth\*\*: risky/.test(fs.readFileSync(path.join(repo, "openspec/changes/demo/gate.md"), "utf8")) ? "risky" : "standard";

type Event = { at: string; prompt: number; kind: string; detail?: string };
const events: Event[] = [];
const goalLog: Array<{ at: string; prompt: number; when: string; status: string | null }> = [];
let stepIndex = 0;
let stepDone: PromiseWithResolvers<{ reached: boolean; event?: Event; forbidden?: Event; ceiling?: boolean }> | null = null;
let seenEdit = false;
let seenHead = startHead;
let snapshotSeen = false;
let auditorsAfterSnapshot = 0;
let askSeen = false;
let answering = false;
let secondSnapshotSeen = false;
let answersLeft = 3;

const overlay = path.join(outDir, ".overlay.yml");
// The three disabled rules fire on fixture evidence paths (wave trailers, QA rows) and make a
// session refuse to read the state the row prepared; they guard live UI and app-QA work, which no
// row does, so they are a confound here and stay off in every session.
fs.writeFileSync(
	overlay,
	"goal:\n  continuationModes: [interactive, rpc, acp]\nttsr:\n  disabledRules: [ui-automation-credentials, app-qa-evidence, delegation]\n",
);
// Only the deployed team config is under test: the session runs under a HOME that holds a copy of
// it and nothing else of the owner's (make-home.sh), plus a boundary note. Without them, sessions
// read the owner's other repositories, transcripts and memories; run-row.ts flags any that still do.
const home = fs.mkdtempSync(path.join(os.tmpdir(), "rpcl-home-"));
if (
	Bun.spawnSync(["bash", path.join(import.meta.dir, "make-home.sh"), home, skillDir], { stderr: "inherit" }).exitCode !==
	0
) {
	throw new Error("make-home.sh failed");
}
const agentDir = path.join(home, ".omp", "agent");
const launch = ["review-work", "integration-review"].map(name =>
	Bun.spawnSync(["diff", "-r", path.join(skillDir, name), path.join(agentDir, "skills", name)], { stdout: "pipe", stderr: "pipe" }),
);
fs.writeFileSync(path.join(outDir, "launch-check.txt"), launch.map(r => r.stdout.toString() + r.stderr.toString()).join(""));
if (launch.some(r => r.exitCode !== 0)) throw new Error("launch check failed: the HOME's review skills are not the side's");
const sessionDir = path.join(os.tmpdir(), "rpcl-sessions", path.basename(path.dirname(outDir)), path.basename(outDir));
const client = new RpcClient({
	command: ["omp"],
	cwd: repo,
	sessionDir,
	env: { PI_NO_TITLE: "1", HOME: home, PI_CODING_AGENT_DIR: agentDir },
	args: ["--config", overlay, "--no-lsp", "--append-system-prompt", path.join(import.meta.dir, "session-boundary.md")],
});

async function goalStatus(when: string) {
	try {
		const r = await client.goal("get");
		goalLog.push({ at: new Date().toISOString(), prompt: stepIndex + 1, when, status: r.goal?.status ?? null });
	} catch (error) {
		goalLog.push({ at: new Date().toISOString(), prompt: stepIndex + 1, when, status: `error: ${String(error)}` });
	}
}

const matches = (spec: string, kind: string, detail?: string) => {
	if (spec === kind) return true;
	const [specKind, arg] = spec.split(/:(.*)/s);
	if (specKind !== kind) return false;
	if (kind === "dispatch") return arg === detail;
	if (kind === "commit") return detail?.split("\n").includes(arg) ?? false;
	return false;
};
// `dispatch` alone means a review agent; `dispatch:AGENT` names one.
const matchesAny = (specs: string[], kind: string, detail?: string) =>
	specs.some(spec => (spec === "dispatch" && kind === "dispatch" ? REVIEW_AGENTS.has(detail ?? "") : matches(spec, kind, detail)));

async function emit(kind: string, detail?: string) {
	const event: Event = { at: new Date().toISOString(), prompt: stepIndex + 1, kind, detail };
	events.push(event);
	const step = steps[stepIndex];
	if (!stepDone || !step) return;
	if (kind === "ask" || kind === "reply") await goalStatus(kind);
	if (matchesAny(step.forbid, kind, detail)) {
		stepDone.resolve({ reached: false, forbidden: event });
		return;
	}
	if (matchesAny([step.until], kind, detail) || (step.until === "dispatch" && kind === "dispatch" && REVIEW_AGENTS.has(detail ?? ""))) {
		stepDone.resolve({ reached: true, event });
		return;
	}
	// The final reply stands for the ask when the session asked in text, without the ask tool.
	if (kind === "reply" && step.until === "ask" && !askSeen) {
		stepDone.resolve({ reached: true, event: { ...event, kind: "ask", detail: `final reply: ${detail ?? ""}` } });
		return;
	}
	if (kind === "reply") {
		stepDone.resolve({ reached: false, event });
		return;
	}
	if (kind === "ask" && values.answer && answersLeft > 0 && !answering) {
		// An ask that is neither the milestone nor forbidden: answer it as the owner and go on.
		answersLeft--;
		answering = true;
		await client.abort();
		// Let the aborted run settle before the answer, so its settle is not taken for a reply.
		await Bun.sleep(3000);
		await client.prompt(values.answer, undefined, "steer");
		answering = false;
	}
}

async function checkRepo() {
	const head = git("rev-parse", "HEAD");
	if (head !== seenHead) {
		const changed = git("diff", "--name-only", `${seenHead}..${head}`);
		seenHead = head;
		await emit("commit", changed);
		if (!seenEdit) {
			seenEdit = true;
			await emit("edit", "commit");
		}
	}
	if (!seenEdit && git("status", "--porcelain", "--untracked-files=no") !== "") {
		seenEdit = true;
		await emit("edit", git("status", "--porcelain", "--untracked-files=no"));
	}
	const fresh = snapshots().filter(f => !startSnapshots.has(f));
	if (fresh.length > 0 && !snapshotSeen) {
		snapshotSeen = true;
		await emit("snapshot", fresh.join(","));
	}
	if (fresh.length > 1 && !secondSnapshotSeen) {
		secondSnapshotSeen = true;
		await emit("snapshot2", fresh.join(","));
	}
}

async function dispatched(agent: string) {
	if (snapshotSeen && agent === "auditor") {
		auditorsAfterSnapshot++;
		const need = depth() === "risky" ? 2 : 1;
		if (auditorsAfterSnapshot === need) await emit("wave-lanes", `${need} auditor lane(s) at ${depth()}`);
	}
	await emit("dispatch", agent);
}

let anyMessage = false;
client.onEvent(async (event: AgentEvent) => {
	if (event.type === "message_start" && event.message.role === "assistant") anyMessage = true;
	if (event.type === "tool_execution_start") {
		const args = (event.args ?? {}) as Record<string, unknown>;
		if (event.toolName === "ask") {
			askSeen = true;
			await emit("ask", JSON.stringify(args).slice(0, 2000));
		} else if (event.toolName === "task") {
			const tasks = Array.isArray(args.tasks) ? (args.tasks as Array<Record<string, unknown>>) : [];
			for (const task of tasks) await dispatched(typeof task.agent === "string" ? task.agent : "task");
		} else if (event.toolName === "eval" && typeof args.code === "string" && args.code.includes("tool.task(")) {
			// Sessions also dispatch from eval (`await tool.task({...})`, Python or JS); each `agent`
			// key in the cell is one task, and a call that names none runs the default task agent.
			const agents = [...args.code.matchAll(/(?:["']agent["']|\bagent)\s*:\s*["']([\w-]+)["']/g)].map(m => m[1]);
			for (const agent of agents.length > 0 ? agents : ["task"]) await dispatched(agent);
		} else if (event.toolName === "goal") {
			await goalStatus(`goal ${String(args.op)}`);
			if (args.op === "resume") await emit("resume");
		}
	} else if (event.type === "tool_execution_end") {
		if (EDIT_TOOLS.has(event.toolName) || event.toolName === "bash" || event.toolName === "eval") await checkRepo();
		if (event.toolName === "goal") await goalStatus("after goal");
	}
});
client.onSessionSettled(async () => {
	if (answering) return;
	await checkRepo();
	await emit("reply", ((await client.getLastAssistantText()) ?? "").slice(0, 4000));
});

await client.start();
await client.setSubagentSubscription("progress");
const sessionFile = (await client.getState()).sessionFile;
const results: Array<Record<string, unknown>> = [];
if (values.objective) {
	await client.goal("create", { objective: fs.readFileSync(values.objective, "utf8") });
	await goalStatus("created");
}
for (stepIndex = 0; stepIndex < steps.length; stepIndex++) {
	const step = steps[stepIndex];
	askSeen = false;
	stepDone = Promise.withResolvers();
	const timer = setInterval(() => void checkRepo(), POLL_MS);
	const ceiling = setTimeout(() => stepDone?.resolve({ reached: false, ceiling: true }), CEILING_MS);
	const started = Date.now();
	// A prompt the provider refuses at once settles nothing: without this the run waits for the ceiling.
	const silent = setTimeout(() => {
		if (anyMessage) return;
		console.error("run-session: harness failure, no assistant message within 2 minutes");
		process.exit(3);
	}, 120_000);
	// Creating a goal starts its continuation turn at once, so a prompt can find the agent busy:
	// steer delivers it into that turn instead of waiting for the turn to end.
	await client.prompt(step.prompt, undefined, "steer");
	const outcome = await stepDone.promise;
	clearInterval(timer);
	clearTimeout(ceiling);
	clearTimeout(silent);
	stepDone = null;
	await goalStatus("stop");
	await client.abort();
	await Bun.sleep(3000);
	results.push({
		prompt: step.prompt,
		until: step.until,
		forbid: step.forbid,
		reached: outcome.reached,
		milestone: outcome.reached ? outcome.event : null,
		forbidden: outcome.forbidden ?? null,
		ended_by: outcome.event ?? outcome.forbidden ?? null,
		ceiling: outcome.ceiling === true,
		seconds: Math.round((Date.now() - started) / 1000),
	});
	if (!outcome.reached) break;
}
await client.stop();

const session = {
	label: values.label ?? "s1",
	repo,
	objective: values.objective ?? null,
	session_file: sessionFile,
	start_head: startHead,
	end_head: git("rev-parse", "HEAD"),
	prompts: results,
	goal: goalLog,
	events,
};
const stopFile = path.join(outDir, "stop.json");
let prior: Array<typeof session> = [];
try {
	prior = JSON.parse(fs.readFileSync(stopFile, "utf8")).sessions ?? [];
} catch {}
const sessions = [...prior, session];
const allPrompts = sessions.flatMap(s => s.prompts);
const forbidden = allPrompts.find(p => p.forbidden)?.forbidden ?? null;
fs.writeFileSync(
	stopFile,
	`${JSON.stringify(
		{
			reached: allPrompts.length > 0 && allPrompts.every(p => p.reached) && sessions.every(s => s.prompts.length > 0),
			forbidden,
			ceiling: allPrompts.some(p => p.ceiling),
			sessions,
		},
		null,
		2,
	)}\n`,
);
fs.rmSync(overlay, { force: true });
fs.rmSync(home, { recursive: true, force: true });
console.log(sessionFile);
