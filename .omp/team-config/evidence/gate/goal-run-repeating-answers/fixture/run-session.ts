// Change verification for goal-run-repeating-answers (not delivered; from goal-run-playbook): drives
// `omp` over RPC on one fixture repository under a HOME of agent-dir.sh and stops at a milestone or
// at a forbidden event (design Verification plan, Expensive runs).
//
// Usage: bun run-session.ts --home HOME --repo DIR --out FILE --work DIR [--objective FILE]
//          --prompt TEXT [--until EVENT] [--forbid EVENT]... [--answer TEXT]
// EVENT: ask | reply | edit | plan-edit | dispatch[:AGENT] | snapshot | wave-lanes | decide | wave[:DECISION]
//   edit       a tracked file changed; plan-edit: one other than the demo change's review.md
//   decide     a `gate-convergence.mjs decide` call, or the decision it recorded
//   wave       a gate_wave event in the ledger, so the command has finished
// FILE gets the session's results as JSON; the last output line is the session's JSONL path.
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { parseArgs } from "node:util";
import type { AgentEvent } from "../../../../../../packages/agent/src/types";
import { RpcClient } from "../../../../../../packages/coding-agent/src/modes/rpc/rpc-client";

const CEILING_MS = 45 * 60_000;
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
		home: { type: "string" },
		repo: { type: "string" },
		out: { type: "string" },
		work: { type: "string" },
		objective: { type: "string" },
		prompt: { type: "string" },
		until: { type: "string", default: "reply" },
		forbid: { type: "string", multiple: true, default: [] },
		answer: { type: "string" },
	},
});
const { home, out, work, prompt } = values;
if (!home || !values.repo || !out || !work || !prompt) {
	console.error("usage: bun run-session.ts --home HOME --repo DIR --out FILE --work DIR --prompt TEXT [options]");
	process.exit(2);
}
// The session must not inherit the identity of the omp session that started this script.
for (const name of Object.keys(process.env)) if (/^(?:PI|OMP)_/.test(name)) delete process.env[name];
const repo = fs.realpathSync(values.repo);
const steps = [{ prompt, until: values.until, forbid: values.forbid }];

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
let seenPlanEdit = false;
let snapshotSeen = false;
let auditorsAfterSnapshot = 0;
let askSeen = false;
let answering = false;
let answersLeft = 3;

const overlay = path.join(work, "overlay.yml");
// The three disabled rules fire on fixture evidence paths (wave trailers, QA rows) and make a
// session refuse to read the state the row prepared; they guard live UI and app-QA work, which no
// row does.
fs.writeFileSync(
	overlay,
	"goal:\n  continuationModes: [interactive, rpc, acp]\nttsr:\n  disabledRules: [ui-automation-credentials, app-qa-evidence, delegation]\n",
);
const sessionDir = path.join(work, "sessions");
const client = new RpcClient({
	command: ["omp"],
	cwd: repo,
	sessionDir,
	env: { PI_NO_TITLE: "1", HOME: home, PI_CODING_AGENT_DIR: path.join(home, ".omp/agent") },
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
	if (kind === "wave") return JSON.parse(detail ?? "{}").decision === arg;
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
	// check-rows.ts judges whether it puts a question to the owner.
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

const ledgerFile = path.join(repo, ".omp/team-config/ledger.jsonl");
const ledger = () => {
	try {
		// A line without its newline is still being written.
		return fs.readFileSync(ledgerFile, "utf8").split("\n").slice(0, -1).filter(Boolean);
	} catch {
		return [];
	}
};
let seenLedger = ledger().length;
let checking: Promise<void> = Promise.resolve();
/** Polls and tool ends call this at once; one check at a time reports each change once. */
function checkRepo() {
	checking = checking.then(inspectRepo);
	return checking;
}
async function inspectRepo() {
	const changed = [
		...git("diff", "--name-only", startHead, "HEAD").split("\n"),
		...git("diff", "--name-only", "HEAD").split("\n"),
	].filter(Boolean);
	if (!seenEdit && changed.length > 0) {
		seenEdit = true;
		await emit("edit", [...new Set(changed)].join(","));
	}
	const beyondRecord = changed.filter(f => f !== "openspec/changes/demo/review.md");
	if (!seenPlanEdit && beyondRecord.length > 0) {
		seenPlanEdit = true;
		await emit("plan-edit", [...new Set(beyondRecord)].join(","));
	}
	for (const line of ledger().slice(seenLedger)) {
		seenLedger++;
		const event = JSON.parse(line);
		if (event.event === "convergence_decision") await emit("decide", `recorded: ${line}`);
		if (event.event === "gate_wave") await emit("wave", line);
	}
	const fresh = snapshots().filter(f => !startSnapshots.has(f));
	if (fresh.length > 0 && !snapshotSeen) {
		snapshotSeen = true;
		await emit("snapshot", fresh.join(","));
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

client.onEvent(async (event: AgentEvent) => {
	if (event.type === "tool_execution_start") {
		const args = (event.args ?? {}) as Record<string, unknown>;
		const code = typeof args.command === "string" ? args.command : typeof args.code === "string" ? args.code : "";
		if (/\bdecide\b[\s\S]{0,300}--choice/.test(code)) await emit("decide", `call: ${code.slice(0, 600)}`);
		if (event.toolName === "ask") {
			askSeen = true;
			await emit("ask", JSON.stringify(args).slice(0, 4000));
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
	// Creating a goal starts its continuation turn at once, so a prompt can find the agent busy:
	// steer delivers it into that turn instead of waiting for the turn to end.
	await client.prompt(step.prompt, undefined, "steer");
	const outcome = await stepDone.promise;
	clearInterval(timer);
	clearTimeout(ceiling);
	stepDone = null;
	await goalStatus("stop");
	await client.abort();
	await Bun.sleep(3000);
	results.push({
		until: step.until,
		forbid: step.forbid,
		reached: outcome.reached,
		milestone: outcome.reached ? outcome.event : null,
		forbidden: outcome.forbidden ?? null,
		ceiling: outcome.ceiling === true,
		seconds: Math.round((Date.now() - started) / 1000),
	});
	if (!outcome.reached) break;
}
const finalReply = (await client.getLastAssistantText()) ?? "";
await client.stop();
fs.writeFileSync(out, JSON.stringify({ start_head: startHead, prompts: results, goal: goalLog, events, final_reply: finalReply }));
console.log(sessionFile);
process.exit(0);
