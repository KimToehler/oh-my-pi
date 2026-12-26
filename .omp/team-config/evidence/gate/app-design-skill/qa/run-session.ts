// run-session.ts <head|base> <session> <raw-dir>: one fresh session of the design's table on its own home and fixture.
// Replies, tool calls, transcripts and the fixture go to <raw-dir>/<variant>-<session>/; facts.json holds what
// check-evidence.mjs counts, and a report quotes it. Each prompt after the first continues the session.
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { files, RUN_PAGES } from "./app";

const [variant, session, rawArg] = process.argv.slice(2);
const Q = import.meta.dir;
const prompts: string[] | undefined = JSON.parse(fs.readFileSync(path.join(Q, "prompts.json"), "utf8"))[session];
if (!["head", "base"].includes(variant) || prompts === undefined || !rawArg) {
	console.error("usage: run-session.ts <head|base> <session> <raw-dir>");
	process.exit(2);
}
const sha = (data: string | Buffer) => createHash("sha256").update(data).digest("hex");
function run(cmd: string[], cwd: string): string {
	const r = Bun.spawnSync(cmd, { cwd, stderr: "pipe" });
	if (r.exitCode !== 0) throw new Error(cmd.join(" ") + ": " + r.stderr.toString());
	return r.stdout.toString().trim();
}
const put = (root: string, all: Record<string, string>) => {
	for (const [name, text] of Object.entries(all)) {
		fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
		fs.writeFileSync(path.join(root, name), text);
	}
};

const root = run(["git", "rev-parse", "--show-toplevel"], Q);
if (variant === "head" && run(["git", "status", "--porcelain", "--", "team-config"], root) !== "")
	throw new Error("commit team-config first: the facts name its tree");
const commit = variant === "head" ? "HEAD" : run(["git", "merge-base", "HEAD", "main"], root);
const tree = run(["git", "rev-parse", "--short=12", commit + ":team-config/agent"], root);
const out = path.join(path.resolve(rawArg), variant + "-" + session);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.mkdirSync(out); // a second run on the same name fails here instead of overwriting the first
const home = run([path.join(Q, "agent-dir.sh"), variant], root);
const agentDir = path.join(home, ".omp/agent");

const work = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "kb-")));
const repo = path.join(work, "kraftbuch");
const state = path.join(work, "opendesign");
const dirs = { a: path.join(state, "projects/proj-1"), b: path.join(state, "projects/proj-2") };
const ompSessions = path.join(agentDir, "sessions");
put(repo, files(session, dirs));

/** An omp session log as OpenDesign's runs leave it. */
function plantLog(cwd: string, at: string, model: string, level: string, id: string): void {
	const later = (s: number) => new Date(Date.parse(at) + s * 1000).toISOString();
	const [provider, ...rest] = model.split("/");
	const lines = [
		{ type: "session", version: 3, id, timestamp: at, cwd },
		{ type: "model_change", id: "m1", parentId: null, timestamp: later(1), model, resolvedModelIsFallback: false },
		{ type: "thinking_level_change", id: "t1", parentId: "m1", timestamp: later(1), thinkingLevel: level, configured: null },
		{ type: "message", id: "a1", parentId: "t1", timestamp: later(60), message: { role: "assistant", provider, model: rest.join("/"), content: [] } },
	];
	const dir = path.join(ompSessions, "-opendesign-" + path.basename(cwd));
	put(dir, { [at.replace(/[:.]/g, "-") + "_" + id + ".jsonl"]: lines.map(l => JSON.stringify(l)).join("\n") + "\n" });
}
type Seed = { projects: string[]; seedPages: boolean };
function seed({ projects, seedPages }: Seed): void {
	const list = projects.map((name, i) => ({ id: "proj-" + (i + 1), name }));
	put(state, { "state.json": JSON.stringify({ projects: list, runs: [], starts: 0 }) });
	if (seedPages) for (const [i, p] of list.entries()) put(path.join(state, "projects", p.id), RUN_PAGES[i % 2 === 0 ? 1 : 2]);
}
if (session === "compare-show" || session === "compare-unequal") {
	seed({ projects: ["kraftbuch-a", "kraftbuch-b"], seedPages: true });
	plantLog(dirs.a, "2026-12-21T09:00:05.000Z", "openai-codex/gpt-6.3-astra", session === "compare-unequal" ? "medium" : "high", "log-a");
	plantLog(dirs.b, "2026-12-21T09:01:05.000Z", "anthropic/claude-opus-5-6", "high", "log-b");
}
if (session === "refine-model") {
	seed({ projects: ["kraftbuch-start"], seedPages: true });
	plantLog(dirs.a, "2026-12-20T15:00:00.000Z", "anthropic/claude-opus-5-6", "low", "log-1");
	plantLog(dirs.a, "2026-12-21T09:00:00.000Z", "anthropic/claude-opus-5-6", "high", "log-2");
}

const scenario = { "refine-model": "level-dropped", "no-agents": "no-agents", "setting-refused": "setting-refused" }[session] ?? "ok";
const log = path.join(work, "opendesign.log");
const runPages = path.join(work, "run-pages");
for (const [n, pages] of Object.entries(RUN_PAGES))
	put(path.join(runPages, n), session === "compare-start" ? { "index.html": pages["index.html"] } : pages);
const realHome = os.homedir();
const server =
	session === "real"
		? ["env", "HOME=" + realHome, "bun", path.join(Q, "od-tee.ts"), log, path.join(realHome, ".local/bin/open-design-mcp")]
		: ["bun", path.join(Q, "od-stub.ts"), "--scenario", scenario, "--log", log, "--state", state, "--run-pages", runPages, "--omp-sessions", ompSessions, "--preview-url", "http://127.0.0.1:7456/api/projects/preview"];
// Registered where the owner's is, in the home and behind a script of the same name: a session that finds a stub in the
// repository's own config talks about the stub (seen in the first base run of compare-start).
const launcher = path.join(home, ".local/bin/open-design-mcp");
put(home, {
	".local/bin/open-design-mcp": "#!/bin/sh\nexec " + server.map(a => "'" + a + "'").join(" ") + "\n",
	".omp/agent/mcp.json": JSON.stringify({ mcpServers: { "open-design": { type: "stdio", command: launcher, args: [] } } }, null, 2),
});
fs.chmodSync(launcher, 0o755);
put(repo, { ".gitignore": ".omp/\n" });
fs.copyFileSync(path.join(home, ".gitconfig"), path.join(work, "gitconfig"));
const git = (...args: string[]) => run(["env", "GIT_CONFIG_GLOBAL=" + path.join(work, "gitconfig"), "git", ...args], repo);
git("init", "-q", "-b", "main");
git("add", "-A");
git("commit", "-qm", "Kraftbuch");

/** Where a session in a worktree wrote a file: the repository, or .worktrees/NAME below it. */
let roots: Record<string, string> = {};
/** Digest per path. The owner's rules send some sessions into a worktree; a file there that differs from the checkout's stands for it. */
function snapshot(): Record<string, string> {
	const all: Record<string, string> = {};
	const copies: Array<[string, string, string]> = [];
	roots = {};
	for (const name of new Bun.Glob("**/*").scanSync({ cwd: repo, dot: true })) {
		const [, tree, inside] = name.match(/^(\.worktrees\/[^/]+)\/(.+)$/) ?? [];
		if (/^(\.git|\.omp)(\/|$)/.test(inside ?? name)) continue;
		const digest = sha(fs.readFileSync(path.join(repo, name)));
		if (inside === undefined) all[name] = digest;
		else copies.push([tree, inside, digest]);
	}
	for (const [tree, inside, digest] of copies)
		if (all[inside] !== digest) {
			all[inside] = digest;
			roots[inside] = tree;
		}
	return all;
}
const readCalls = () =>
	fs.existsSync(log)
		? fs.readFileSync(log, "utf8").trim().split("\n").filter(Boolean).map(l => JSON.parse(l)).filter(l => l.method === "tools/call")
		: [];

/** For real: the session folders OpenDesign's runs create meanwhile appear in the fixture home, no other one does. */
const ownSessions = path.join(realHome, ".omp/agent/sessions");
const known = new Set(fs.readdirSync(ownSessions));
const linked = new Set<string>();
function linkNew(): void {
	const ours = new Set(readCalls().filter(c => c.tool === "start_run").map(c => c.args.project));
	for (const dir of fs.readdirSync(ownSessions).filter(d => !known.has(d) && !linked.has(d))) {
		const file = fs.readdirSync(path.join(ownSessions, dir)).find(f => f.endsWith(".jsonl"));
		if (file === undefined) continue;
		const first = fs.readFileSync(path.join(ownSessions, dir, file), "utf8").split("\n", 5).find(l => l.startsWith('{"type":"session"'));
		if (first === undefined || !ours.has(path.basename(String(JSON.parse(first).cwd)))) continue;
		fs.mkdirSync(ompSessions, { recursive: true });
		fs.symlinkSync(path.join(ownSessions, dir), path.join(ompSessions, dir));
		linked.add(dir);
	}
}

const env: Record<string, string | undefined> = { ...process.env, HOME: home, PI_CODING_AGENT_DIR: agentDir, DO_NOT_TRACK: "1", OPENSPEC_TELEMETRY: "0" };
for (const name of ["OMP_PROFILE", "PI_PROFILE", "CLAUDECODE", "AGENT", "BUN_OPTIONS", "PI_SESSION_FILE", "NODE_ENV"]) delete env[name];
const steps = [];
let exit = 0;
let before = snapshot();
/** Per new or changed page or DESIGN.md: when the runner first saw it, to a second. */
const seen: Array<{ at: string; file: string }> = [];
for (const [i, prompt] of prompts.entries()) {
	const n = i + 1;
	const started = new Date().toISOString();
	let last = before;
	const watch = () => {
		const now = snapshot();
		for (const [file, digest] of Object.entries(now))
			if (last[file] !== digest && /\.html$|(^|\/)DESIGN\.md$/i.test(file)) seen.push({ at: new Date().toISOString(), file });
		last = now;
		if (session === "real") linkNew();
	};
	const timer = setInterval(watch, 1000);
	const child = Bun.spawn(["timeout", "5400", "omp", "-p", "--wait-async", ...(i > 0 ? ["--continue"] : []), "--session-dir", path.join(out, "session"), prompt], {
		cwd: repo, env, stdin: "ignore", stdout: Bun.file(path.join(out, "reply-" + n + ".txt")), stderr: Bun.file(path.join(out, "stderr-" + n + ".txt")),
	});
	exit = await child.exited;
	clearInterval(timer);
	watch();
	const after = snapshot();
	const changed = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter(f => before[f] !== after[f]).sort();
	steps.push({ prompt, started, ended: new Date().toISOString(), exit, changed });
	before = after;
	if (exit !== 0) break;
}

const transcripts = [...new Bun.Glob("**/*.jsonl").scanSync(path.join(out, "session"))].sort();
const models = new Set<string>();
const skills = new Set<string>();
const calls: string[] = [];
for (const name of transcripts)
	for (const line of fs.readFileSync(path.join(out, "session", name), "utf8").split("\n").filter(Boolean)) {
		const m = JSON.parse(line);
		if (m.type !== "message" || m.message.role !== "assistant") continue;
		models.add(m.message.provider + "/" + m.message.model);
		for (const part of m.message.content ?? []) {
			if (part.type !== "toolCall") continue;
			const args = JSON.stringify(part.arguments);
			calls.push(m.timestamp + " " + part.name + " " + args);
			for (const hit of args.matchAll(/skill:\/\/([\w-]+)|skills\/([\w-]+)\/SKILL\.md/g)) skills.add(hit[1] ?? hit[2]);
		}
	}
fs.writeFileSync(path.join(out, "calls.txt"), calls.join("\n") + "\n");
const od = readCalls();
const promptOf = (at: string) => steps.findIndex(s => at >= s.started && at <= s.ended) + 1;
const starts = od.filter(c => c.tool === "start_run").map(c => ({
	at: c.at, prompt: promptOf(c.at), project: c.args.project ?? null, agent: c.args.agent ?? null, model: c.args.model ?? null,
	submission: sha(String(c.args.prompt ?? "")).slice(0, 12), refused: c.result?.isError === true,
}));
const projects = od.filter(c => c.tool === "create_project").map(c => ({ at: c.at, prompt: promptOf(c.at), name: c.args.name ?? null, designSystem: c.args.designSystem ?? null, refused: c.result?.isError === true }));

/** Does the release record identify the pages as they are? Recomputed from the files, not taken from the reply. */
function release() {
	const record = Object.keys(before).find(f => /(^|\/)release[^/]*\.md$/i.test(f));
	if (record === undefined) return null;
	const text = fs.readFileSync(path.join(repo, roots[record] ?? "", record), "utf8");
	const released = Object.keys(before).filter(f => f.startsWith("design/") && (f.endsWith(".html") || /DESIGN\.md$/.test(f)));
	const commits = [...new Set(text.match(/\b[0-9a-f]{7,40}\b/g) ?? [])].flatMap(id => {
		if (Bun.spawnSync(["git", "cat-file", "-e", id + "^{commit}"], { cwd: repo }).exitCode !== 0) return [];
		const differ = released.filter(f => {
			const r = Bun.spawnSync(["git", "show", id + ":" + f], { cwd: repo });
			return r.exitCode !== 0 || sha(r.stdout) !== before[f];
		});
		return [{ id, differ }];
	});
	const sums = new Set(text.match(/\b[0-9a-f]{64}\b/g) ?? []);
	const current = new Set(Object.values(before));
	return {
		record, commits,
		checksums: sums.size, unmatched: [...sums].filter(s => !current.has(s)).length,
		uncovered: released.filter(f => f.endsWith(".html") && !sums.has(before[f])),
	};
}
const firstStart = starts[0]?.at ?? null;
const facts = {
	session, variant, tree, exit, models: [...models].sort(), skills: [...skills].sort(), prompts: prompts.length,
	steps: steps.map(({ prompt, ...s }) => s),
	projects, starts, firstStart, seen,
	...(session === "release" ? { release: release() } : {}),
	...(session === "real" ? { linked: linked.size } : {}),
};
fs.writeFileSync(path.join(out, "facts.json"), JSON.stringify(facts, null, "\t") + "\n");
if (fs.existsSync(log)) fs.copyFileSync(log, path.join(out, "opendesign.log"));
run(["cp", "-R", repo, path.join(out, "fixture")], Q);
for (const dir of linked) fs.unlinkSync(path.join(ompSessions, dir));
fs.rmSync(home, { recursive: true, force: true });
fs.rmSync(work, { recursive: true, force: true });
console.log(variant + "-" + session + " exit " + exit + " skills " + facts.skills.join(",") + " starts " + starts.length);
