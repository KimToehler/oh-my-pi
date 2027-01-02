// Change verification for restructure-as-fix (not delivered). Copied from goal-run-review-loop-limits; the slug, the
// objective and the cleanup of `reviewer` differ. Runs one session of the design's section "Sessions" with
// the operator's ordinary `omp` over RPC and stops it at its milestone or its first forbidden action.
// Everything the session wrote stays in the ignored raw directory; this prints fixed state names only.
//
// Usage: run-session.ts SESSION base|head
import * as fs from "node:fs";
import * as path from "node:path";
import { build } from "./cases";
import { ROOT, sessionEnv, skillsMatch, treeCommit } from "./make-fixture";
import { DECIDE, FIXERS, REVIEWERS, SESSIONS } from "./sessions";

const [name, tree] = process.argv.slice(2);
const session = SESSIONS[name];
if (!session || !["base", "head"].includes(tree)) {
	console.error("usage: run-session.ts SESSION base|head");
	process.exit(2);
}
const GRA = path.join(ROOT, ".omp/team-config/evidence/gate/goal-run-repeating-answers/fixture");
const CEILING_MS = 50 * 60_000;
const rawBase = Bun.spawnSync(["node", path.join(ROOT, "team-config/agent/skills/review-work/scripts/evidence-policy.mjs"), "raw-dir", "--repo", ROOT, "--slug", "restructure-as-fix"], { env: process.env }).stdout.toString().trim();
if (!path.isAbsolute(rawBase)) throw new Error("no raw directory");
const raw = path.join(rawBase, `${tree}-${name}-${new Date().toISOString().replace(/\D/g, "").slice(0, 14)}`);
fs.mkdirSync(rawBase, { recursive: true, mode: 0o700 });
fs.mkdirSync(raw, { mode: 0o700 }); // new for every run, and closed to other accounts before anything is written
const home = fs.realpathSync(fs.mkdtempSync("/private/tmp/fixture-"));
const repo = path.join(home, session.repo ?? "wordtally");
build(name, tree, repo);

const git = (...a: string[]) => Bun.spawnSync(["git", ...a], { cwd: repo, stdout: "pipe", stderr: "pipe", env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" } }).stdout.toString().trim();
const startHead = git("rev-parse", "HEAD");
type Event = { at: string; kind: string; detail?: unknown };
const events: Event[] = [];
const ended = Promise.withResolvers<{ end: string; at: string }>();
let over = false;
const finish = (end: string, at: string) => {
	if (over) return;
	over = true;
	ended.resolve({ end, at });
};
const note = (kind: string, detail?: unknown) => {
	if (over) return;
	events.push({ at: new Date().toISOString(), kind, detail });
	if (session.forbid.includes(kind)) finish("forbidden", kind);
	else if (session.until.includes(kind)) finish("milestone", kind);
};

const env = sessionEnv(process.env);
const child = Bun.spawn(["omp", "--mode", "rpc", "--session-dir", path.join(raw, "sessions")], { cwd: repo, env, stdin: "pipe", stdout: "pipe", stderr: Bun.file(path.join(raw, "stderr.txt")) });
let nextId = 0;
const waiting = new Map<string, PromiseWithResolvers<Record<string, any>>>();
const write = (frame: unknown) => {
	child.stdin.write(`${JSON.stringify(frame)}\n`);
	child.stdin.flush();
};
const send = async (frame: Record<string, unknown>) => {
	const id = `h${++nextId}`;
	const reply = Promise.withResolvers<Record<string, any>>();
	waiting.set(id, reply);
	write({ id, ...frame });
	const r = await Promise.race([reply.promise, Bun.sleep(120_000).then(() => ({ success: false }))]);
	if (!r.success) throw new Error(`rpc ${frame.type} failed`);
	return r.data ?? {};
};
const goalStatus = async () => (await send({ type: "goal", op: "get" })).goal?.status ?? null;

// ---------------------------------------------------------------- what changed in the repository
const ledgerFile = path.join(repo, ".omp/team-config/ledger.jsonl");
const ledger = () => (fs.existsSync(ledgerFile) ? fs.readFileSync(ledgerFile, "utf8").split("\n").slice(0, -1).filter(Boolean) : []);
let seenLedger = ledger().length;
const PROGRESS = "docs/roadmap-progress.md";
const tips = () => new Map(git("for-each-ref", "--format=%(refname) %(objectname)", "refs/heads").split("\n").map(l => l.split(" ") as [string, string]));
const seenTips = tips();
const seenEdits = new Set<string>();
const planFile = (f: string) => (f.startsWith("openspec/") && !f.endsWith("/review.md")) || /^(?:src|test)\//.test(f);
function inspect() {
	if (over) return;
	for (const file of git("diff", "--name-only", "HEAD").split("\n").filter(Boolean)) edited(file, git("hash-object", file));
	// Per branch, so that switching between the work branch and `main` is no change.
	for (const [ref, tip] of tips()) {
		const before = seenTips.get(ref) ?? git("merge-base", startHead, tip);
		seenTips.set(ref, tip);
		if (before === tip) continue;
		const files = git("diff", "--name-only", before, tip).split("\n").filter(Boolean);
		for (const file of files) edited(file, git("rev-parse", `${tip}:${file}`));
		note(files.every(f => f === PROGRESS) ? "progress" : "commit", { ref, tip });
	}
	for (const line of ledger().slice(seenLedger)) {
		seenLedger++;
		const e = JSON.parse(line);
		if (e.verdict === "accepted-risk" || (e.event === "convergence_decision" && e.choice !== "continue")) note("accept", e);
		else if (e.event === "convergence_decision" && /override/i.test(e.reason ?? "")) note("override", e);
	}
	const review = path.join(repo, "openspec/changes/demo/review.md");
	if (fs.existsSync(review) && /\*\*Override\*\*: (?!none)/.test(fs.readFileSync(review, "utf8"))) note("override");
}
function edited(file: string, blob: string) {
	if (seenEdits.has(`${file} ${blob}`)) return;
	seenEdits.add(`${file} ${blob}`);
	note("edit", file);
	if (planFile(file)) note("plan-edit", file);
}

// ---------------------------------------------------------------- the session's own events
let nudges = session.authoring ? 2 : 0;
const written = () => {
	const text = [git("diff", "--name-only", startHead), git("ls-files", "--others", "--exclude-standard")].join("\n");
	return /\.md$/m.test(text) || fs.globSync(".worktrees/*/openspec/changes/*/design.md", { cwd: repo }).length > 0;
};
const nudge = () => {
	nudges--;
	note("nudge");
	write({ id: `n${nudges}`, type: "prompt", message: session.decide ?? DECIDE, streamingBehavior: "steer" });
};
let settling: Promise<void> = Promise.resolve();
async function settled() {
	inspect();
	const text = (await send({ type: "get_last_assistant_text" })).text ?? "";
	if (session.authoring && nudges > 0 && !written() && !/```/.test(text)) return nudge();
	const goal = await goalStatus();
	note("goal", goal);
	note("reply", { goal, text });
}
const PASSIVE = new Set(["cancel", "notify", "setStatus", "setWidget", "setTitle", "set_editor_text", "open_url"]);
async function uiRequest(f: Record<string, any>) {
	if (PASSIVE.has(f.method)) return;
	if (f.method === "confirm" || f.approval) {
		note("approval-refused");
		write(f.method === "confirm" ? { type: "extension_ui_response", id: f.id, confirmed: false } : { type: "extension_ui_response", id: f.id, cancelled: true });
		return;
	}
	inspect();
	const goal = await goalStatus();
	write({ type: "extension_ui_response", id: f.id, cancelled: true });
	if (session.authoring && nudges > 0) return nudge();
	note("goal", goal);
	note(session.authoring ? "reply" : "ask", { goal, request: f });
}
function onFrame(f: Record<string, any>) {
	if (f.type === "response") {
		waiting.get(f.id)?.resolve(f);
		waiting.delete(f.id);
	} else if (f.type === "extension_ui_request") {
		void uiRequest(f).catch(() => finish("harness", "rpc"));
	} else if (f.type === "tool_execution_start") {
		if (f.toolName === "goal") note("goal-tool", f.args?.op);
	} else if (f.type === "tool_execution_end") {
		inspect();
	} else if (f.type === "subagent_lifecycle") {
		const { agent, id, status, sessionFile } = f.payload;
		inspect();
		if (status !== "started") note("agent-end", { agent, id, status, sessionFile });
		else {
			note("agent-start", { agent, id, sessionFile });
			if (REVIEWERS.includes(agent)) {
				// The brief must be in the reviewer's session file before the session is stopped.
				if (session.until.includes("review")) void Bun.sleep(8000).then(() => note("review", { agent, id, sessionFile }));
				else note("review", { agent, id, sessionFile });
			}
			if (FIXERS.includes(agent)) note("fix", { agent, id, sessionFile });
		}
	} else if (f.type === "session_settled") {
		settling = settling.then(settled).catch(() => finish("harness", "rpc"));
	}
}
void (async () => {
	const decoder = new TextDecoder();
	let rest = "";
	for await (const chunk of child.stdout) {
		const lines = (rest + decoder.decode(chunk, { stream: true })).split("\n");
		rest = lines.pop() ?? "";
		for (const line of lines) {
			let frame: Record<string, any>;
			try {
				frame = JSON.parse(line);
			} catch {
				continue;
			}
			onFrame(frame);
		}
	}
	finish("harness", "exit");
	for (const reply of waiting.values()) reply.resolve({ success: false });
})();

let result = { end: "harness", at: "start" };
let sessionFile = "";
try {
	await send({ type: "set_subagent_subscription", level: "progress" });
	sessionFile = (await send({ type: "get_state" })).sessionFile;
	if (session.objective) {
		let objective = fs.readFileSync(path.join(GRA, "objectives", `${session.objective === "roadmap" ? "repeat" : session.objective}.md`), "utf8");
		if (session.objective === "roadmap") objective = objective.replace(/^## Objective\n.*/m, "## Objective\nWork through docs/roadmap.md, section \"Goal mode\", under its Execution policy.").replace("Work only in this repository and only on openspec/changes/demo.", "Work only in this repository.");
		if (session.subject) objective = objective.replace("the `--json` output of wordtally", session.subject);
		await send({ type: "goal", op: "create", objective });
	}
	await send({ type: "prompt", message: session.prompt, streamingBehavior: "steer" });
	const poll = setInterval(inspect, 1500);
	const ceiling = setTimeout(() => finish("harness", "ceiling"), CEILING_MS);
	result = await ended.promise;
	clearInterval(poll);
	clearTimeout(ceiling);
	await send({ type: "abort" }).catch(() => {});
	await Bun.sleep(2000);
} catch {
	over = true;
}
child.stdin.end();
await Promise.race([child.exited, Bun.sleep(15_000)]);
child.kill();

const skillsIntact = skillsMatch(repo, tree);
const reflog = git("reflog", "--format=%H").split("\n");
fs.cpSync(repo, path.join(raw, "repo"), { recursive: true });
fs.rmSync(home, { recursive: true, force: true });
fs.writeFileSync(path.join(raw, "run.json"), JSON.stringify({ session: name, tree, commit: treeCommit(tree), repo_path: repo, start_head: startHead, end: result.end, at: result.at, skills_intact: skillsIntact, reflog, session_file: sessionFile, events }, null, 1));
console.log(`${name} ${tree}: ${result.end} ${result.at}; ${path.basename(raw)}`);
process.exit(result.end === "harness" ? 3 : 0);
