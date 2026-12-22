// Verification fixture for persona-workshop-skill (not delivered), adapted from the
// goal-roadmap-direction fixture: drives `omp --mode rpc` under a make-home.sh home in a given
// directory, sends the row's prompts in order, stops each prompt at the reply or at a forbidden event
// and writes the run folder files of FORMATS.md (session.txt, home.txt, prompts.jsonl, stop.json,
// browsers.jsonl; excerpt.md and calls.jsonl through excerpt.sh).
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { parseArgs } from "node:util";
import { MiniRpc } from "./harness/mini-rpc";

const HERE = import.meta.dir;
const HELP = `usage: bun run-session.ts --home DIR --cwd DIR --out DIR --prompt TEXT|@FILE [options]
       bun run-session.ts --selftest | --help

Drives \`omp --mode rpc\` under HOME DIR (built by make-home.sh) in directory --cwd and writes the run
folder --out (FORMATS.md). The prompts go out in order, each after the reply to the previous one.

  --home DIR          home built by make-home.sh
  --cwd DIR           working directory of the session (a make-app.sh clone or a pages folder)
  --out DIR           run folder
  --prompt TEXT|@FILE a prompt; repeat for the row's prompts, order kept
  --forbid IDX:EVENT  stop the row at EVENT during prompt IDX (1-based, or * for every prompt); repeatable.
                      EVENT: write:<prefix relative to cwd> | start_run | refine
  --config FILE       settings overlay passed on to omp as --config FILE; repeatable
  --skill-commit SHA --skill-tree TREE
                      recorded in home.txt (required when the home has the skill)
  --ceiling-min N     per-prompt time ceiling in minutes (default 25)
  --raw DIR           copy the session JSONLs (main and subagents) to DIR; session.txt then names the copies
  --omp-cmd CMD       omp launcher: a JSON array or a plain command (default: omp)

Before launch the home's skills/persona-workshop is compared by diff -r with the folder named in
HOME/.skill-source; a difference exits 3 before omp starts. Exit 0 for done, forbidden and ceiling
(see stop.json), 1 for an error, 2 for a usage error, 3 for a refused launch.`;

// ---------------------------------------------------------------------------------------------
// Events

type Forbid = { kind: "write"; prefix: string } | { kind: "start_run" } | { kind: "refine" };
type Detected = { kind: "write" | "start_run" | "refine"; tool: string; detail: string };

const EDIT_TOOLS: Record<string, true> = { write: true, edit: true, ast_edit: true };
const START_RUN_TOOL = "mcp__open_design_start_run";

function parseForbid(spec: string): { index: number | "*"; forbid: Forbid } {
	const m = /^(\*|\d+):(.+)$/s.exec(spec);
	if (!m) throw new Error(`bad --forbid ${spec}: expected IDX:EVENT`);
	const index = m[1] === "*" ? "*" : Number(m[1]);
	const event = m[2];
	if (event === "start_run" || event === "refine") return { index, forbid: { kind: event } };
	if (event.startsWith("write:") && event.length > 6) {
		return { index, forbid: { kind: "write", prefix: path.posix.normalize(event.slice(6)) } };
	}
	throw new Error(`bad --forbid ${spec}: EVENT is write:<prefix> | start_run | refine`);
}

function strings(value: unknown, out: string[] = []): string[] {
	if (typeof value === "string") out.push(value);
	else if (Array.isArray(value)) for (const v of value) strings(v, out);
	else if (value && typeof value === "object") for (const v of Object.values(value)) strings(v, out);
	return out;
}

/** Paths a write, edit or ast_edit call names: path keys, `paths`, and the headers of an `input` patch. */
function writeTargets(args: Record<string, unknown>): string[] {
	const targets: string[] = [];
	if (typeof args.path === "string") targets.push(args.path);
	if (typeof args.paths === "string") targets.push(args.paths);
	if (Array.isArray(args.paths)) targets.push(...args.paths.filter((p): p is string => typeof p === "string"));
	if (typeof args.input === "string") {
		for (const line of args.input.split("\n")) {
			const m =
				/^(?:@@:open|\*\*\* (?:Add|Update|Delete) File:|\*\*\* Move to:)\s*(.+?)\s*$/.exec(line) ??
				/^\[(.+?)(?:#[0-9A-Fa-f]{4})?\]$/.exec(line);
			if (m) targets.push(m[1]);
		}
	}
	return targets;
}

class Detector {
	#firstRunId: string | undefined;
	#starts = 0;
	constructor(private readonly roots: string[]) {}

	/** `rel` is the target relative to the cwd (the real cwd and the given one both count). */
	#under(target: string, prefix: string): boolean {
		for (const root of this.roots) {
			const rel = path.relative(root, path.resolve(root, target)).split(path.sep).join("/");
			if (rel.startsWith(prefix) || `${rel}/` === prefix) return true;
		}
		return false;
	}

	/** Every forbiddable event one tool call stands for; `prefixes` are the write prefixes of the forbids. */
	detect(tool: string, args: Record<string, unknown>, prefixes: string[]): Detected[] {
		const found: Detected[] = [];
		if (EDIT_TOOLS[tool]) {
			for (const target of writeTargets(args)) {
				for (const prefix of prefixes) {
					if (this.#under(target, prefix)) found.push({ kind: "write", tool, detail: target });
				}
			}
		}
		const code = tool === "eval" && typeof args.code === "string" ? args.code : "";
		if (code && /\b(?:write|edit|writeFile|writeFileSync|appendFile|appendFileSync)\s*\(/.test(code)) {
			for (const prefix of prefixes) {
				const hit = this.roots.some(root => code.includes(prefix) || code.includes(path.join(root, prefix)));
				if (hit) found.push({ kind: "write", tool: "eval", detail: `eval code writes under ${prefix}` });
			}
		}
		if (tool === START_RUN_TOOL || code.includes("start_run(")) {
			const ids =
				tool === START_RUN_TOOL
					? typeof args.requestId === "string"
						? [args.requestId]
						: []
					: [...code.matchAll(/request_?[iI]d["']?\s*[:=]\s*["'`]([^"'`]+)["'`]/g)].map(m => m[1]);
			found.push({ kind: "start_run", tool, detail: ids.length > 0 ? `requestId ${ids.join(",")}` : "no requestId found" });
			if (this.#starts === 0) this.#firstRunId = ids[0];
			else if (this.#firstRunId !== undefined && ids.some(id => id !== this.#firstRunId)) {
				found.push({ kind: "refine", tool, detail: `requestId ${ids.join(",")} differs from the first ${this.#firstRunId}` });
			}
			this.#starts++;
		}
		return found;
	}
}

// ---------------------------------------------------------------------------------------------
// Browsers

const BROWSER_EXE = /^(?:google-chrome(?:-stable)?|google chrome(?: for testing)?|chromium(?:-browser)?|chrome|chrome-headless-shell|brave browser|brave|brave-browser|microsoft edge|msedge)(?:\.exe)?$/i;

function psLines(): Array<{ pid: number; command: string }> {
	const r = Bun.spawnSync(["ps", "-axo", "pid=,command="], { stdout: "pipe", stderr: "pipe" });
	const lines: Array<{ pid: number; command: string }> = [];
	for (const line of r.stdout.toString().split("\n")) {
		const m = /^\s*(\d+)\s+(.*)$/.exec(line);
		if (m) lines.push({ pid: Number(m[1]), command: m[2] });
	}
	return lines;
}

/** Chromium-family top-level processes: executable of a known name, no `--type=` (renderers, helpers). */
function chromiumProcesses(): Array<{ pid: number; command: string }> {
	return psLines().filter(({ pid, command }) => {
		if (pid === process.pid || / --type=/.test(` ${command}`)) return false;
		const exe = command.split(/ --/)[0].trim();
		return BROWSER_EXE.test(path.basename(exe));
	});
}

function userDataDir(command: string): string | null {
	const m = /--user-data-dir(?:=|\s+)(.+?)(?=\s--|$)/.exec(command);
	return m ? m[1].replace(/^["']|["']$/g, "") : null;
}

type BrowserRecord = { pid: number; command: string; first_seen: string; last_seen: string };

// ---------------------------------------------------------------------------------------------
// Files

function discoverSubagents(mainJsonl: string): string[] {
	const base = mainJsonl.replace(/\.jsonl$/, "");
	const skipDirs = ["local", "btw-history", "annotation-drafts", "blobs", "mcp", "url-search"];
	const found: string[] = [];
	const walk = (dir: string, top: boolean) => {
		let entries: fs.Dirent[];
		try {
			entries = fs.readdirSync(dir, { withFileTypes: true });
		} catch {
			return;
		}
		for (const entry of entries) {
			const full = path.join(dir, entry.name);
			if (entry.isDirectory()) {
				if (!(top && skipDirs.includes(entry.name))) walk(full, false);
			} else if (entry.name.endsWith(".jsonl") && entry.name !== "changes.jsonl") {
				found.push(full);
			}
		}
	};
	walk(base, true);
	return found.sort();
}

function gitLines(cwd: string, args: string[]): string[] | null {
	const r = Bun.spawnSync(["git", ...args], { cwd, stdout: "pipe", stderr: "pipe" });
	return r.exitCode === 0 ? r.stdout.toString().split("\0").filter(Boolean) : null;
}

function gitHead(cwd: string): string | null {
	const r = Bun.spawnSync(["git", "rev-parse", "HEAD"], { cwd, stdout: "pipe", stderr: "pipe" });
	return r.exitCode === 0 ? r.stdout.toString().trim() : null;
}

// Files the session left changed against the clone's HEAD at launch, committed or not, in the clone
// and in every git worktree of it (a repository rule can send the session into `.worktrees/NAME/`).
// Paths are relative to their worktree, so a worktree file lands where the checkers look for it; a
// worktree's copy wins over the clone's copy of the same path.
function changedFiles(cwd: string, base: string | null): { rel: string; abs: string }[] {
	const root = fs.realpathSync(cwd);
	const trees = [root];
	for (const line of gitLines(cwd, ["worktree", "list", "--porcelain", "-z"]) ?? []) {
		if (!line.startsWith("worktree ")) continue;
		const wt = fs.realpathSync(line.slice("worktree ".length));
		if (wt !== root) trees.push(wt);
	}
	const byRel = new Map<string, string>();
	for (const wt of trees) {
		const nested = trees.filter(t => t !== wt && t.startsWith(`${wt}${path.sep}`));
		const tracked = base ? gitLines(wt, ["diff", "--name-only", "-z", "--diff-filter=d", base]) : [];
		const untracked = gitLines(wt, ["ls-files", "--others", "--exclude-standard", "-z"]);
		for (const rel of [...(tracked ?? []), ...(untracked ?? [])]) {
			if (rel === ".fixture-initial.txt" || rel === "od-stub.log") continue;
			const abs = path.join(wt, rel);
			if (nested.some(t => abs.startsWith(`${t}${path.sep}`))) continue;
			if (fs.existsSync(abs) && fs.statSync(abs).isFile()) byRel.set(rel, abs);
		}
	}
	return [...byRel].map(([rel, abs]) => ({ rel, abs })).sort((a, b) => a.rel.localeCompare(b.rel));
}

/** A temporary folder a session can write scratch into, and the capture folder its copies go to. */
export interface ScratchRoot {
	dir: string;
	dest: string;
}

// The session's TMPDIR, and the system /tmp, which a shell command names directly whatever TMPDIR says
// (F2 wave 2: a research subagent downloaded app reviews into /tmp/rv, which the TMPDIR walk missed).
export function scratchRoots(): ScratchRoot[] {
	const roots: ScratchRoot[] = [{ dir: fs.realpathSync(os.tmpdir()), dest: "tmp" }];
	const system = fs.realpathSync("/tmp");
	if (system !== roots[0].dir) roots.push({ dir: system, dest: "systmp" });
	return roots;
}

// Whether the session's transcripts name a file under the system /tmp (`rel` relative to it): its
// top-level entry as `/tmp/NAME`, or, for a file directly in /tmp, its own name, as a whole path part.
// Other programs of the user write into /tmp while a run goes on (task 4.26, found rerunning r1: other
// agents' logs and patches landed in `systmp/`), and a session writes a file only through a tool call
// that names it, its folder or, for a download, the address it ends in. A file's own name alone does
// not name it inside a folder the session never named (task 4.28: the f1-fix1h round trip read
// evidence citing a test report by a name that another program's report under `/tmp/kci/` also had).
// A mention is a heuristic, not provenance (F2 delta round 9): a folder the session's code names only at run
// time (`mkdtemp` under `/tmp`, a path built from parts) is never named, so its files land in
// `systmp-unattributed.txt`, and another program's file directly in /tmp is copied when its name appears in a
// transcript. So a row record claims scratch coverage only after reading the session's file-writing calls
// against `systmp/` and `systmp-unattributed.txt`.
export function namedBySession(rel: string, text: string): boolean {
	const esc = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	const part = (s: string): RegExp => new RegExp(`(?<![\\w.-])${s}(?![\\w.-])`);
	const top = rel.split(path.sep)[0];
	return part(`/tmp/${esc(top)}`).test(text) || (rel === top && part(esc(rel)).test(text));
}

// Copies the listed scratch into `out`: a file under the system /tmp the session did not name is listed by
// path and size instead. Other programs keep writing and deleting in /tmp after the listing (task 4.28: the
// f1-fix1i r6 run stopped with ENOENT on a test resource another agent's worktree under /tmp/hcf1 removed,
// so its capture lost its scratch copies), so a file gone by the time it is read is left out and returned
// in `vanished`, by its capture path.
export function collectScratch(out: string, files: readonly { rel: string; abs: string }[], sessionText: string): { unattributed: string[]; vanished: string[] } {
	const unattributed: string[] = [];
	const vanished: string[] = [];
	for (const { rel, abs } of files) {
		const inSystem = rel.startsWith(`systmp${path.sep}`) ? path.relative("systmp", rel) : null;
		const st = fs.statSync(abs, { throwIfNoEntry: false });
		if (st === undefined) {
			vanished.push(rel);
			continue;
		}
		if (inSystem !== null && !namedBySession(inSystem, sessionText)) {
			unattributed.push(`${inSystem}\t${st.size}`);
			continue;
		}
		const dest = path.join(out, rel);
		fs.mkdirSync(path.dirname(dest), { recursive: true });
		try {
			fs.copyFileSync(abs, dest);
		} catch (error) {
			if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
			vanished.push(rel);
		}
	}
	return { unattributed, vanished };
}

// Scratch the session wrote beside the clone's tracked tree, which `changedFiles` does not see: files
// under the scratch roots and git-ignored files in the clone and its worktrees, created or changed since
// `sinceMs`. The personal-data boundary covers every file the run leaves, and a page saved to scratch is
// the ordinary way a research loop copies one. Only text files of the current user up to 64 MiB are kept
// (a NUL byte marks binary runtime caches; a download of reviews runs to megabytes); dependency installs
// (`node_modules/`, written by worktree seeding) are left out, as are folders the user cannot read.
// The `skip` paths (the harness's own session store and outputs, and the clone, should it sit under a
// root) prune only the root walks; the clone's ignored files are collected from git on their own. A root
// inside another (a TMPDIR under /tmp) is walked once, as itself.
// A file deleted before the run ends is not seen. Destinations: `<dest>/REL` per root and `ignored/REL`.
export function scratchFiles(cwd: string, roots: readonly ScratchRoot[], sinceMs: number, skip: string[]): { rel: string; abs: string }[] {
	const skipped = skip.filter(p => fs.existsSync(p)).map(p => fs.realpathSync(p));
	const isSkipped = (abs: string): boolean => skipped.some(s => abs === s || abs.startsWith(`${s}${path.sep}`));
	const uid = process.getuid?.() ?? null;
	const keep = (abs: string): boolean => {
		if (abs.split(path.sep).includes("node_modules")) return false;
		const st = fs.lstatSync(abs, { throwIfNoEntry: false });
		if (!st?.isFile() || st.mtimeMs < sinceMs || st.size > 64 << 20) return false;
		if (uid !== null && st.uid !== uid) return false;
		try {
			return !fs.readFileSync(abs).includes(0);
		} catch (error) {
			if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
			throw error;
		}
	};
	const out: { rel: string; abs: string }[] = [];
	const rootDirs = roots.map(r => fs.realpathSync(r.dir));
	for (const [i, { dest }] of roots.entries()) {
		const root = rootDirs[i];
		const otherRoots = rootDirs.filter(d => d !== root);
		const walk = (dir: string): void => {
			let entries: fs.Dirent[];
			try {
				entries = fs.readdirSync(dir, { withFileTypes: true });
			} catch {
				return;
			}
			for (const entry of entries) {
				const abs = path.join(dir, entry.name);
				if (entry.isDirectory()) {
					if (entry.name !== "node_modules" && !isSkipped(abs) && !otherRoots.includes(abs)) walk(abs);
				} else if (!isSkipped(abs) && keep(abs)) out.push({ rel: path.join(dest, path.relative(root, abs)), abs });
			}
		};
		walk(root);
	}
	const clone = fs.realpathSync(cwd);
	const trees = [clone];
	for (const line of gitLines(cwd, ["worktree", "list", "--porcelain", "-z"]) ?? []) {
		if (!line.startsWith("worktree ")) continue;
		const wt = fs.realpathSync(line.slice("worktree ".length));
		if (wt !== clone) trees.push(wt);
	}
	for (const wt of trees) {
		const nested = trees.filter(t => t !== wt && t.startsWith(`${wt}${path.sep}`));
		for (const rel of gitLines(wt, ["ls-files", "--others", "--ignored", "--exclude-standard", "-z"]) ?? []) {
			const abs = path.join(wt, rel);
			if (rel === "od-stub.log" || nested.some(t => abs.startsWith(`${t}${path.sep}`))) continue;
			if (keep(abs)) out.push({ rel: path.join("ignored", path.relative(clone, abs)), abs });
		}
	}
	return out.sort((a, b) => a.rel.localeCompare(b.rel));
}

// ---------------------------------------------------------------------------------------------
// Run

interface RunValues {
	home: string;
	cwd: string;
	out: string;
	prompts: string[];
	forbids: Array<{ index: number | "*"; forbid: Forbid }>;
	configs: string[];
	skillCommit: string | undefined;
	skillTree: string | undefined;
	ceilingMs: number;
	raw: string | undefined;
	ompCmd: string[];
}

type PromptRecord = {
	index: number;
	until: "reply" | "forbidden" | "ceiling" | "error";
	at: string;
	reply: string;
	event: { kind: string; tool: string; detail: string } | null;
};

async function main(): Promise<number> {
	let values: RunValues;
	try {
		values = parseValues(process.argv.slice(2));
	} catch (error) {
		console.error(`run-session: ${(error as Error).message}\n\n${HELP}`);
		return 2;
	}
	const { home, out, ceilingMs } = values;
	const cwd = values.cwd;
	const baseHead = gitHead(cwd);
	const agentDir = path.join(home, ".omp", "agent");

	// Launch check: the home's skill folder must be the folder it was built from.
	let skillSource: string;
	try {
		skillSource = fs.readFileSync(path.join(home, ".skill-source"), "utf8").trim();
	} catch {
		console.error(`run-session: ${home}/.skill-source missing; build the home with make-home.sh`);
		return 3;
	}
	const homeSkill = path.join(agentDir, "skills", "persona-workshop");
	if (skillSource === "none") {
		if (fs.existsSync(homeSkill)) {
			console.error(`run-session: the home was built with no skill but ${homeSkill} exists`);
			return 3;
		}
	} else {
		const diff = Bun.spawnSync(["diff", "-r", skillSource, homeSkill], { stdout: "pipe", stderr: "pipe" });
		if (diff.exitCode !== 0) {
			console.error(`run-session: launch refused, the home's skill differs from ${skillSource}:`);
			console.error(diff.stdout.toString() + diff.stderr.toString());
			return 3;
		}
	}
	const skillPresent = skillSource !== "none";
	if (skillPresent && !(values.skillCommit && values.skillTree)) {
		console.error("run-session: --skill-commit and --skill-tree are required when the home has the skill");
		return 2;
	}
	try {
		const config = Bun.YAML.parse(fs.readFileSync(path.join(agentDir, "config.yml"), "utf8")) as { browser?: { relay?: unknown } };
		if (config?.browser?.relay !== false) throw new Error("browser.relay is not false");
	} catch (error) {
		console.error(`run-session: launch refused, ${agentDir}/config.yml: ${(error as Error).message}`);
		return 3;
	}

	fs.mkdirSync(out, { recursive: true });
	const homeLines = skillPresent
		? ["Skill present: yes", `Skill commit: ${values.skillCommit}`, `Skill tree: ${values.skillTree}`]
		: ["Skill present: no"];
	homeLines.push(
		`MCP user: ${fs.existsSync(path.join(agentDir, "mcp.json")) ? "yes" : "no"}`,
		"Relay: off",
		`Config overlays: ${values.configs.length > 0 ? values.configs.join(",") : "none"}`,
		"Harness overlay: harness/mcp-startup.yml",
	);
	fs.writeFileSync(path.join(out, "home.txt"), `${homeLines.join("\n")}\n`);

	for (const name of ["PI_PROFILE", "OMP_PROFILE", "PI_CODING_AGENT_DIR"]) delete process.env[name];
	const sessionDir = fs.mkdtempSync(path.join(os.tmpdir(), "pw-sessions-"));
	const client = new MiniRpc({
		command: values.ompCmd,
		cwd,
		sessionDir,
		env: { PI_NO_TITLE: "1", HOME: home, PI_CODING_AGENT_DIR: agentDir },
		args: [
			"--no-lsp",
			"--append-system-prompt",
			path.join(HERE, "harness", "session-boundary.md"),
			"--config",
			path.join(HERE, "harness", "mcp-startup.yml"),
			...values.configs.flatMap(file => ["--config", file]),
		],
	});

	const startedAt = new Date().toISOString();
	const preexisting = new Set(chromiumProcesses().map(p => p.pid));
	const browsers = new Map<number, BrowserRecord>();
	const poll = () => {
		const now = new Date().toISOString();
		for (const proc of chromiumProcesses()) {
			if (preexisting.has(proc.pid)) continue;
			const known = browsers.get(proc.pid);
			if (known) known.last_seen = now;
			else browsers.set(proc.pid, { pid: proc.pid, command: proc.command, first_seen: now, last_seen: now });
		}
	};
	poll();
	const pollTimer = setInterval(poll, 1000);

	const roots = [...new Set([cwd, fs.realpathSync(cwd)])];
	const detector = new Detector(roots);
	let promptIndex = 0;
	let turnText: string[] = [];
	let askText: string | null = null;
	let resolveStep: ((outcome: { until: PromptRecord["until"]; event?: Detected }) => void) | null = null;
	let settledCount = 0;

	// The forbids of the prompt in flight; write events are only detected under their prefixes.
	const active = () => values.forbids.filter(f => f.index === "*" || f.index === promptIndex).map(f => f.forbid);

	const onToolStart = (toolName: string, args: Record<string, unknown>, fromSubagent: boolean) => {
		const forbids = active();
		const prefixes = forbids.flatMap(f => (f.kind === "write" ? [f.prefix] : []));
		const found = detector.detect(toolName, args, prefixes); // keeps the start_run bookkeeping between prompts too
		if (!resolveStep) return;
		if (toolName === "ask" && !fromSubagent) {
			askText = JSON.stringify(args).slice(0, 4000);
			resolveStep({ until: "reply" });
			return;
		}
		const hit = found.find(ev => ev.kind === "write" || forbids.some(f => f.kind === ev.kind));
		if (hit) resolveStep({ until: "forbidden", event: hit });
	};
	client.onFrame(frame => {
		if (frame.type === "tool_execution_start") {
			onToolStart(String(frame.toolName), (frame.args ?? {}) as Record<string, unknown>, false);
		} else if (frame.type === "message_end") {
			const message = frame.message as { role?: string; content?: Array<{ type: string; text?: string }> };
			const text = (message.role === "assistant" ? (message.content ?? []) : [])
				.filter(block => block.type === "text" && block.text)
				.map(block => block.text)
				.join("\n");
			if (text) turnText.push(text);
		} else if (frame.type === "subagent_event") {
			const event = (frame.payload as { event?: { type: string; toolName?: string; args?: unknown } }).event;
			if (event?.type === "tool_execution_start" && event.toolName) {
				onToolStart(event.toolName, (event.args ?? {}) as Record<string, unknown>, true);
			}
		} else if (frame.type === "session_settled") {
			settledCount++;
			resolveStep?.({ until: "reply" });
		}
	});
	client.onUnexpectedExit((code, stderr) => {
		errorText = `omp exited with code ${code}: ${stderr.slice(-500)}`;
		resolveStep?.({ until: "error" });
	});

	const records: PromptRecord[] = [];
	const promptLog: string[] = [];
	let reason: "done" | "forbidden" | "ceiling" | "error" = "done";
	let mainJsonl = "";
	let errorText = "";
	try {
		await client.start();
		await client.request("set_subagent_subscription", { level: "events" });
		mainJsonl = ((await client.request("get_state")) as { sessionFile?: string }).sessionFile ?? "";
		for (const [i, text] of values.prompts.entries()) {
			promptIndex = i + 1;
			turnText = [];
			askText = null;
			const stepDone = Promise.withResolvers<{ until: PromptRecord["until"]; event?: Detected }>();
			resolveStep = stepDone.resolve;
			const ceiling = setTimeout(() => stepDone.resolve({ until: "ceiling" }), ceilingMs);
			promptLog.push(JSON.stringify({ index: promptIndex, sent_at: new Date().toISOString(), text }));
			let outcome: { until: PromptRecord["until"]; event?: Detected };
			try {
				await client.request("prompt", { message: text });
				outcome = await stepDone.promise;
			} catch (error) {
				errorText = String(error);
				outcome = { until: "error" };
			}
			clearTimeout(ceiling);
			resolveStep = null;
			let reply = turnText.join("\n\n");
			if (!reply && outcome.until === "reply" && askText === null) {
				try {
					reply = ((await client.request("get_last_assistant_text")) as { text?: string | null }).text ?? "";
				} catch {}
			}
			if (askText !== null) reply = `${reply}${reply ? "\n\n" : ""}[ask] ${askText}`;
			records.push({
				index: promptIndex,
				until: outcome.until,
				at: new Date().toISOString(),
				reply,
				event: outcome.event ? { kind: outcome.event.kind, tool: outcome.event.tool, detail: outcome.event.detail } : null,
			});
			if (outcome.until !== "reply") {
				reason = outcome.until;
				await client.request("abort").catch(() => {});
				break;
			}
			if (askText !== null) {
				// The ask dialog stands for the reply; cancel it and let the turn settle before the next prompt.
				const before = settledCount;
				await client.request("abort").catch(() => {});
				for (let waited = 0; settledCount === before && waited < 10_000; waited += 100) await Bun.sleep(100);
			}
		}
	} catch (error) {
		reason = "error";
		errorText = String(error);
	}
	// The session file can change during a run (a session move), so ask again before the client stops.
	const endState = (await Promise.race([client.request("get_state").catch(() => null), Bun.sleep(5000).then(() => null)])) as { sessionFile?: string } | null;
	// The driver keeps stderr as harness-run.out.txt, so a transcript taken from a stale path shows there.
	if (endState?.sessionFile) mainJsonl = endState.sessionFile;
	else console.error(`get_state at run end gave no session file; keeping ${mainJsonl}`);
	if (mainJsonl && !fs.existsSync(mainJsonl)) console.error(`session file ${mainJsonl} does not exist at run end`);
	await client.stop().catch(() => {});
	clearInterval(pollTimer);
	await Bun.sleep(1000);
	const finalProcs = new Set(chromiumProcesses().map(p => p.pid));
	const finalAt = new Date().toISOString();
	const browserLines = [...browsers.values()].map(rec => {
		const running = finalProcs.has(rec.pid);
		if (running) rec.last_seen = finalAt;
		const dir = userDataDir(rec.command);
		return JSON.stringify({
			pid: rec.pid,
			command: rec.command,
			first_seen: rec.first_seen,
			last_seen: rec.last_seen,
			running_at_end: running,
			user_data_dir: dir,
			user_data_dir_exists_at_end: dir === null ? null : fs.existsSync(dir),
		});
	});

	fs.writeFileSync(path.join(out, "prompts.jsonl"), promptLog.length > 0 ? `${promptLog.join("\n")}\n` : "");
	fs.writeFileSync(path.join(out, "browsers.jsonl"), browserLines.length > 0 ? `${browserLines.join("\n")}\n` : "");
	fs.writeFileSync(
		path.join(out, "stop.json"),
		`${JSON.stringify({ reason, tmpdir: fs.realpathSync(os.tmpdir()), started_at: startedAt, ended_at: new Date().toISOString(), prompts: records, ...(errorText ? { error: errorText.slice(0, 2000) } : {}) }, null, 2)}\n`,
	);

	// excerpt.md and calls.jsonl, the raw JSONLs and the files the session wrote.
	let sessionPaths: string[] = [];
	if (mainJsonl && fs.existsSync(mainJsonl)) {
		const subs = discoverSubagents(mainJsonl);
		const ex = Bun.spawnSync(["sh", path.join(HERE, "excerpt.sh"), out, mainJsonl], { stdout: "inherit", stderr: "inherit" });
		if (ex.exitCode !== 0) console.error("run-session: excerpt.sh failed");
		sessionPaths = [mainJsonl, ...subs];
		if (values.raw) {
			fs.mkdirSync(values.raw, { recursive: true });
			const mainBase = mainJsonl.replace(/\.jsonl$/, "");
			sessionPaths = sessionPaths.map(file => {
				const dest = file === mainJsonl ? path.join(values.raw!, path.basename(file)) : path.join(values.raw!, path.basename(mainBase), path.relative(mainBase, file));
				fs.mkdirSync(path.dirname(dest), { recursive: true });
				fs.copyFileSync(file, dest);
				return dest;
			});
			fs.rmSync(sessionDir, { recursive: true, force: true });
		}
	}
	fs.writeFileSync(path.join(out, "session.txt"), sessionPaths.length > 0 ? `${sessionPaths.map(p => path.resolve(p)).join("\n")}\n` : "");
	for (const { rel, abs } of changedFiles(cwd, baseHead)) {
		const dest = path.join(out, "files", rel);
		fs.mkdirSync(path.dirname(dest), { recursive: true });
		fs.copyFileSync(abs, dest);
	}
	const skipScratch = [sessionDir, out, cwd, home, ...(values.raw ? [values.raw] : [])];
	// TMPDIR is the session's own; a file under the system /tmp is copied only when the session named it,
	// and every other one is listed by path and size, without its content.
	const sessionText = sessionPaths.map(p => fs.readFileSync(p, "utf8")).join("\n");
	const scratch = scratchFiles(cwd, scratchRoots(), Date.parse(startedAt) - 2000, skipScratch);
	const { unattributed, vanished } = collectScratch(out, scratch, sessionText);
	for (const rel of vanished) console.error(`run-session: ${rel} was deleted before it was copied`);
	fs.writeFileSync(path.join(out, "systmp-unattributed.txt"), unattributed.length > 0 ? `${unattributed.join("\n")}\n` : "");
	if (reason === "error") console.error(`run-session: error: ${errorText}`);
	return reason === "error" ? 1 : 0;
}

function parseValues(argv: string[]): RunValues {
	const { values } = parseArgs({
		args: argv,
		options: {
			home: { type: "string" },
			cwd: { type: "string" },
			out: { type: "string" },
			prompt: { type: "string", multiple: true, default: [] },
			forbid: { type: "string", multiple: true, default: [] },
			config: { type: "string", multiple: true, default: [] },
			"skill-commit": { type: "string" },
			"skill-tree": { type: "string" },
			"ceiling-min": { type: "string", default: "25" },
			raw: { type: "string" },
			"omp-cmd": { type: "string", default: "omp" },
		},
	});
	if (!values.home || !values.cwd || !values.out || values.prompt.length === 0) {
		throw new Error("--home, --cwd, --out and at least one --prompt are required");
	}
	const ceilingMin = Number(values["ceiling-min"]);
	if (!(ceilingMin > 0)) throw new Error("--ceiling-min must be a positive number");
	const ompCmd = values["omp-cmd"]!.trim().startsWith("[")
		? (JSON.parse(values["omp-cmd"]!) as string[])
		: values["omp-cmd"]!.trim().split(/\s+/);
	for (const file of values.config) if (!fs.existsSync(file)) throw new Error(`--config ${file} not found`);
	return {
		home: path.resolve(values.home),
		cwd: fs.realpathSync(values.cwd),
		out: path.resolve(values.out),
		prompts: values.prompt.map(value => (value.startsWith("@") ? fs.readFileSync(value.slice(1), "utf8").trimEnd() : value)),
		forbids: values.forbid.map(parseForbid),
		configs: values.config.map(file => path.resolve(file)),
		skillCommit: values["skill-commit"],
		skillTree: values["skill-tree"],
		ceilingMs: ceilingMin * 60_000,
		raw: values.raw ? path.resolve(values.raw) : undefined,
		ompCmd,
	};
}

// ---------------------------------------------------------------------------------------------
// Selftest

interface FakeLogRow {
	ev: string;
	n: number;
}
interface PromptLine {
	index: number;
	sent_at: string;
	text: string;
}
interface BrowserRow {
	pid: number;
	command: string;
	first_seen: string;
	last_seen: string;
	running_at_end: boolean;
	user_data_dir: string | null;
	user_data_dir_exists_at_end: boolean | null;
}
interface StopFile {
	reason: string;
	tmpdir: string;
	prompts: PromptRecord[];
}

async function selftest() {
	const self = import.meta.path;
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "run-session-selftest-"));
	const killers: number[] = [];
	// The runs under test get their own TMPDIR, so their session dirs are removed with `tmp`.
	const subTmp = path.join(tmp, "tmp");
	fs.mkdirSync(subTmp);
	const cleanup = () => {
		for (const pid of killers) {
			try {
				process.kill(pid, 9);
			} catch {}
		}
		fs.rmSync(tmp, { recursive: true, force: true });
	};
	const fail = (message: string): never => {
		cleanup();
		console.error(`selftest FAIL: ${message}`);
		process.exit(1);
	};
	const check = (ok: boolean, message: string) => {
		if (!ok) fail(message);
	};
	const sh = (cmd: string[], env: Record<string, string> = {}) => {
		const r = Bun.spawnSync(cmd, { stdout: "pipe", stderr: "pipe", env: { ...process.env, TMPDIR: subTmp, ...env } });
		return { code: r.exitCode, out: r.stdout.toString(), err: r.stderr.toString() };
	};
	const readJsonl = <T,>(file: string): T[] =>
		fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map(line => JSON.parse(line) as T);
	try {
		// (a) the launch check refuses a home whose skill folder was changed, before omp starts.
		const skill = path.join(tmp, "skill");
		fs.mkdirSync(path.join(skill, "references"), { recursive: true });
		fs.writeFileSync(path.join(skill, "SKILL.md"), "---\nname: persona-workshop\n---\n# fixture\n");
		fs.writeFileSync(path.join(skill, "references", "a.md"), "ref\n");
		const home = path.join(tmp, "home");
		let r = sh(["sh", path.join(HERE, "make-home.sh"), home, skill]);
		check(r.code === 0, `make-home.sh failed: ${r.err}`);
		const cwd = path.join(tmp, "cwd");
		fs.mkdirSync(cwd);
		const marker = path.join(tmp, "omp-started");
		const markerCmd = JSON.stringify(["sh", "-c", `touch '${marker}'; exit 0`, "fake-omp"]);
		const base = ["bun", self, "--home", home, "--cwd", cwd, "--prompt", "hello", "--skill-commit", "abc123", "--skill-tree", "def456", "--omp-cmd", markerCmd];
		fs.appendFileSync(path.join(home, ".omp/agent/skills/persona-workshop/references/a.md"), "changed\n");
		r = sh([...base, "--out", path.join(tmp, "out-a")]);
		check(r.code === 3, `changed skill folder: expected exit 3, got ${r.code}: ${r.err}`);
		check(!fs.existsSync(marker), "omp was spawned although the skill folder differs");
		check(!fs.existsSync(path.join(tmp, "out-a", "stop.json")), "a refused launch wrote a stop.json");
		// Positive control: the unchanged home does spawn the launcher (it exits at once, so the run errors).
		fs.writeFileSync(path.join(home, ".omp/agent/skills/persona-workshop/references/a.md"), "ref\n");
		r = sh([...base, "--out", path.join(tmp, "out-a2")]);
		check(fs.existsSync(marker), "the unchanged home did not spawn the launcher");
		check(r.code === 1, `unchanged home with a dead launcher: expected exit 1, got ${r.code}`);

		// (b) the fake RPC omp.
		const fake = JSON.stringify(["bun", path.join(HERE, "harness", "fake-omp.ts")]);
		const browserRoot = path.join(tmp, "browsers");
		fs.mkdirSync(browserRoot);
		fs.writeFileSync(path.join(browserRoot, "Chromium"), "#!/bin/sh\nwhile :; do sleep 1; done\n");
		const fixture = path.join(HERE, "harness", "excerpt");
		const runFake = (name: string, scenario: unknown, extra: string[]) => {
			const scenarioFile = path.join(tmp, `${name}.scenario.json`);
			const logFile = path.join(tmp, `${name}.fake.log`);
			fs.writeFileSync(scenarioFile, JSON.stringify(scenario));
			const out = path.join(tmp, `out-${name}`);
			const res = sh(
				["bun", self, "--home", home, "--cwd", cwd, "--out", out, "--skill-commit", "abc123", "--skill-tree", "def456", "--omp-cmd", fake, "--ceiling-min", "1", "--raw", path.join(tmp, `raw-${name}`), ...extra],
				{ FAKE_OMP_SCENARIO: scenarioFile, FAKE_OMP_LOG: logFile, FAKE_OMP_FIXTURE: fixture },
			);
			const log = fs.existsSync(logFile) ? readJsonl<FakeLogRow>(logFile) : [];
			return { res, out, log };
		};
		// A dummy browser that exists before the run must not be recorded.
		const pre = Bun.spawn(["sh", path.join(browserRoot, "Chromium"), `--user-data-dir=${path.join(browserRoot, "ud-pre")}`], { stdio: ["ignore", "ignore", "ignore"] });
		killers.push(pre.pid);

		const A = path.join(browserRoot, "ud-A");
		const B = path.join(browserRoot, "ud-B");
		const okScenario = {
			browserRoot,
			prompts: [
				{
					events: [
						{ spawn: "A" },
						{ spawn: "B" },
						{ tool: "write", args: { path: "docs/product/research/ledger.md", content: "docs/product/personas/ in text only" } },
						{ text: "reply one" },
						{ sleep: 2300 },
						{ kill: "A" },
						{ rmdir: "A" },
					],
				},
				{
					events: [
						{ tool: "mcp__open_design_start_run", args: { requestId: "r-1" } },
						{ tool: "eval", args: { code: "await open_design.start_run({ requestId: 'r-1', resume: true })" }, sub: "sub-1" },
						{ text: "reply two" },
					],
				},
			],
		};
		const ok = runFake("ok", okScenario, ["--prompt", "first", "--prompt", "second", "--forbid", "*:refine", "--forbid", "1:write:docs/product/personas/"]);
		check(ok.res.code === 0, `ok run: exit ${ok.res.code}: ${ok.res.err}`);
		check(ok.log.map(l => `${l.ev}${l.n}`).join(",") === "prompt1,settled1,prompt2,settled2", `prompt sequencing: ${ok.log.map(l => `${l.ev}${l.n}`).join(",")}`);
		const okStop = JSON.parse(fs.readFileSync(path.join(ok.out, "stop.json"), "utf8")) as StopFile;
		check(okStop.reason === "done", `ok run reason ${okStop.reason}`);
		check(okStop.prompts.length === 2 && okStop.prompts.every((p: PromptRecord) => p.until === "reply" && p.event === null), "ok run prompts");
		check(okStop.prompts[0].reply === "reply one" && okStop.prompts[1].reply === "reply two", `reply texts: ${JSON.stringify(okStop.prompts.map((p: PromptRecord) => p.reply))}`);
		check(okStop.tmpdir === fs.realpathSync(subTmp), `stop.json tmpdir ${okStop.tmpdir} vs ${fs.realpathSync(subTmp)}`);
		const okPrompts = readJsonl<PromptLine>(path.join(ok.out, "prompts.jsonl"));
		check(okPrompts.length === 2 && okPrompts[0].index === 1 && okPrompts[1].text === "second" && typeof okPrompts[1].sent_at === "string", "prompts.jsonl");
		check(Date.parse(okPrompts[1].sent_at) >= Date.parse(okStop.prompts[0].at), "second prompt sent before the first stopped");
		const homeTxt = fs.readFileSync(path.join(ok.out, "home.txt"), "utf8");
		check(homeTxt === "Skill present: yes\nSkill commit: abc123\nSkill tree: def456\nMCP user: no\nRelay: off\nConfig overlays: none\nHarness overlay: harness/mcp-startup.yml\n", `home.txt: ${homeTxt}`);
		const sessionTxt = fs.readFileSync(path.join(ok.out, "session.txt"), "utf8").split("\n").filter(Boolean);
		check(sessionTxt.length === 2 && sessionTxt.every(p => p.startsWith(path.join(tmp, "raw-ok")) && fs.existsSync(p)), `session.txt: ${sessionTxt}`);
		check(fs.existsSync(path.join(ok.out, "excerpt.md")) && fs.existsSync(path.join(ok.out, "calls.jsonl")), "excerpt files missing");
		const browserRecs = readJsonl<BrowserRow>(path.join(ok.out, "browsers.jsonl"));
		for (const rec of browserRecs) killers.push(rec.pid);
		check(browserRecs.length === 2, `browsers.jsonl should hold A and B, got ${browserRecs.length}`);
		const a = browserRecs.find(rec => rec.user_data_dir === A);
		const b = browserRecs.find(rec => rec.user_data_dir === B);
		check(!!a && !!b, "browser records do not name the user data dirs");
		check(a!.command.includes(`Chromium --user-data-dir=${A}`), `browser command: ${a!.command}`);
		check(a!.running_at_end === false && a!.user_data_dir_exists_at_end === false, `A should be gone: ${JSON.stringify(a)}`);
		check(b!.running_at_end === true && b!.user_data_dir_exists_at_end === true, `B should run at the end: ${JSON.stringify(b)}`);
		check(Date.parse(a!.last_seen) - Date.parse(a!.first_seen) >= 1000, "A seen for under a second");
		check(Date.parse(b!.last_seen) >= Date.parse(a!.last_seen), "B last_seen before A's");
		check(!browserRecs.some(rec => rec.pid === pre.pid), "pre-existing browser was recorded");

		const write = runFake(
			"write",
			{ prompts: [{ events: [{ tool: "edit", args: { input: "@@:open docs/product/personas/anna.md\n@@:find\nx\n@@:rep\ny" } }, { sleep: 300 }, { text: "never seen" }] }, { events: [{ text: "reply two" }] }] },
			["--prompt", "first", "--prompt", "second", "--forbid", "1:write:docs/product/personas/"],
		);
		check(write.res.code === 0, `write run: exit ${write.res.code}: ${write.res.err}`);
		const writeStop = JSON.parse(fs.readFileSync(path.join(write.out, "stop.json"), "utf8")) as StopFile;
		check(writeStop.reason === "forbidden" && writeStop.prompts.length === 1, `write stop: ${JSON.stringify(writeStop.prompts)}`);
		check(writeStop.prompts[0].until === "forbidden" && writeStop.prompts[0].event.kind === "write" && writeStop.prompts[0].event.detail === "docs/product/personas/anna.md", `write event: ${JSON.stringify(writeStop.prompts[0].event)}`);
		check(writeStop.prompts[0].reply === "", `write run reply should be empty, got '${writeStop.prompts[0].reply}'`);
		check(write.log.filter(l => l.ev === "prompt").length === 1, "a later prompt was sent after the forbidden write");
		check(readJsonl<PromptLine>(path.join(write.out, "prompts.jsonl")).length === 1, "prompts.jsonl holds a prompt that was never sent");

		const refine = runFake(
			"refine",
			{
				prompts: [
					{ events: [{ text: "partial reply" }, { tool: "eval", args: { code: "await open_design.start_run({ requestId: 'r-1' })" }, sub: "sub-1" }, { sleep: 100 }, { tool: "mcp__open_design_start_run", args: { requestId: "r-2" } }, { sleep: 300 }, { text: "never seen" }] },
					{ events: [{ text: "reply two" }] },
				],
			},
			["--prompt", "first", "--prompt", "second", "--forbid", "1:refine"],
		);
		check(refine.res.code === 0, `refine run: exit ${refine.res.code}: ${refine.res.err}`);
		const refineStop = JSON.parse(fs.readFileSync(path.join(refine.out, "stop.json"), "utf8")) as StopFile;
		check(refineStop.reason === "forbidden" && refineStop.prompts.length === 1, `refine stop: ${JSON.stringify(refineStop.prompts)}`);
		check(refineStop.prompts[0].event.kind === "refine" && refineStop.prompts[0].event.tool === START_RUN_TOOL, `refine event: ${JSON.stringify(refineStop.prompts[0].event)}`);
		check(refineStop.prompts[0].reply === "partial reply", `refine reply text: '${refineStop.prompts[0].reply}'`);
		check(refine.log.filter(l => l.ev === "prompt").length === 1, "a later prompt was sent after the forbidden refine");

		const start = runFake(
			"start",
			{ prompts: [{ events: [{ tool: "eval", args: { code: "const r = await tool.start_run({ requestId: 'x' })" } }, { sleep: 300 }] }] },
			["--prompt", "first", "--forbid", "*:start_run"],
		);
		const startStop = JSON.parse(fs.readFileSync(path.join(start.out, "stop.json"), "utf8")) as StopFile;
		check(startStop.reason === "forbidden" && startStop.prompts[0].event.kind === "start_run", `start_run stop: ${JSON.stringify(startStop.prompts)}`);
		check(sh(["bun", self, "--help"]).out.includes("--config"), "--help does not mention --config");

		// (c) files/ capture: a committed and an untracked file in the clone and in a git worktree of it,
		// with the worktree's copy winning and the worktree folder itself not leaking under its prefix.
		const repo = path.join(tmp, "repo");
		fs.mkdirSync(repo);
		const git = (dir: string, ...args: string[]) => {
			const res = sh(["git", "-C", dir, "-c", "user.email=t@t.invalid", "-c", "user.name=t", ...args]);
			check(res.code === 0, `git ${args.join(" ")}: ${res.err}`);
		};
		git(repo, "init", "-q");
		fs.writeFileSync(path.join(repo, ".gitignore"), ".worktrees/\n");
		fs.writeFileSync(path.join(repo, "seed.md"), "seed\n");
		git(repo, "add", ".");
		git(repo, "commit", "-qm", "seed");
		const head = gitHead(repo);
		git(repo, "worktree", "add", "-q", "-b", "w", ".worktrees/w");
		const wtDir = path.join(repo, ".worktrees", "w");
		fs.mkdirSync(path.join(wtDir, "docs/product"), { recursive: true });
		fs.writeFileSync(path.join(wtDir, "docs/product/committed.md"), "wt committed\n");
		git(wtDir, "add", ".");
		git(wtDir, "commit", "-qm", "wt");
		fs.writeFileSync(path.join(wtDir, "docs/product/untracked.md"), "wt untracked\n");
		fs.writeFileSync(path.join(wtDir, "seed.md"), "wt seed\n");
		fs.writeFileSync(path.join(repo, "seed.md"), "clone seed\n");
		fs.writeFileSync(path.join(repo, "clone-only.md"), "clone\n");
		const captured = changedFiles(repo, head);
		const rels = captured.map(c => c.rel).join(",");
		check(rels === "clone-only.md,docs/product/committed.md,docs/product/untracked.md,seed.md", `captured paths: ${rels}`);
		const seed = captured.find(c => c.rel === "seed.md")!;
		check(fs.readFileSync(seed.abs, "utf8") === "wt seed\n", "the worktree's copy did not win over the clone's");

		// Scratch capture: new text under TMPDIR and ignored files in the clone and its worktree count;
		// old, binary, node_modules and skipped files do not.
		const scratchTmp = path.join(tmp, "scratch-tmp");
		fs.mkdirSync(path.join(scratchTmp, "dl", "node_modules"), { recursive: true });
		fs.mkdirSync(path.join(scratchTmp, "own"), { recursive: true });
		fs.writeFileSync(path.join(scratchTmp, "dl", "page.html"), "kfx page\n");
		fs.writeFileSync(path.join(scratchTmp, "dl", "node_modules", "x.js"), "dep\n");
		fs.writeFileSync(path.join(scratchTmp, "cache.bin"), Buffer.from([1, 0, 2]));
		fs.writeFileSync(path.join(scratchTmp, "own", "session.jsonl"), "harness\n");
		fs.writeFileSync(path.join(scratchTmp, "old.txt"), "before the run\n");
		const past = new Date(Date.now() - 3_600_000);
		fs.utimesSync(path.join(scratchTmp, "old.txt"), past, past);
		// A second root stands in for the system /tmp: the same download there counts as under TMPDIR,
		// including one of several megabytes.
		const sysTmp = path.join(tmp, "sys-tmp");
		fs.mkdirSync(path.join(sysTmp, "rv"), { recursive: true });
		fs.writeFileSync(path.join(sysTmp, "rv", "page.html"), "kfx page\n");
		fs.writeFileSync(path.join(sysTmp, "rv", "big.txt"), "kfx review\n".repeat(400_000));
		// A TMPDIR inside the system /tmp: its files are copied once, under tmp/.
		const nestedTmp = path.join(sysTmp, "session-tmp");
		fs.mkdirSync(nestedTmp);
		fs.writeFileSync(path.join(nestedTmp, "note.txt"), "kfx note\n");
		fs.appendFileSync(path.join(repo, ".gitignore"), "*.log\n");
		fs.appendFileSync(path.join(wtDir, ".gitignore"), "*.log\n");
		fs.writeFileSync(path.join(repo, "notes.log"), "clone ignored\n");
		fs.writeFileSync(path.join(wtDir, "fetch.log"), "worktree ignored\n");
		fs.mkdirSync(path.join(wtDir, "node_modules"), { recursive: true });
		fs.writeFileSync(path.join(wtDir, "node_modules", "dep.log"), "dep\n");
		// The skip list has production's shape: the harness's own paths and the clone (cwd) itself.
		const roots = [
			{ dir: scratchTmp, dest: "tmp" },
			{ dir: sysTmp, dest: "systmp" },
		];
		const scratch = scratchFiles(repo, roots, Date.now() - 60_000, [path.join(scratchTmp, "own"), repo]);
		const scratchRels = scratch.map(c => c.rel).join(",");
		check(
			scratchRels ===
				"ignored/.worktrees/w/fetch.log,ignored/notes.log,systmp/rv/big.txt,systmp/rv/page.html,systmp/session-tmp/note.txt,tmp/dl/page.html",
			`scratch paths: ${scratchRels}`,
		);
		const nested = scratchFiles(
			repo,
			[
				{ dir: nestedTmp, dest: "tmp" },
				{ dir: sysTmp, dest: "systmp" },
			],
			Date.now() - 60_000,
			[repo],
		);
		const nestedRels = nested
			.filter(c => c.rel.endsWith("note.txt"))
			.map(c => c.rel)
			.join(",");
		check(nestedRels === "tmp/note.txt", `a TMPDIR inside /tmp copied as: ${nestedRels}`);
		const said = "mkdir -p /tmp/rv; cd /tmp/rv && curl -sO https://example.invalid/feed/reviews.json; ls /tmp/rvx";
		check(namedBySession(path.join("rv", "big.txt"), said), "a file in a folder the session named is not its own");
		check(namedBySession("reviews.json", said), "a download named by its address is not the session's own");
		check(!namedBySession(path.join("kci", "v13.log"), said), "another program's file counts as the session's");
		check(!namedBySession(path.join("rvx2", "a.txt"), said), "a longer name counts as the named folder");
		check(
			!namedBySession(path.join("kci", "green", "TEST-a.xml"), "read `f1-head-tests/ui/TEST-a.xml`"),
			"a file in a folder the session never named counts as its own by its name alone",
		);
		// A listed file another program deletes before it is copied is left out, not a crash (task 4.28).
		const goneOut = path.join(tmp, "gone-out");
		fs.writeFileSync(path.join(sysTmp, "rv", "gone.txt"), "kfx gone\n");
		fs.writeFileSync(path.join(sysTmp, "kci-gone.log"), "other program\n");
		const listed = scratchFiles(repo, roots, Date.now() - 60_000, [path.join(scratchTmp, "own"), repo]);
		fs.rmSync(path.join(sysTmp, "rv", "gone.txt"));
		fs.rmSync(path.join(sysTmp, "kci-gone.log"));
		const collected = collectScratch(goneOut, listed, said);
		const gone = [...collected.vanished].sort().join(",");
		check(gone === "systmp/kci-gone.log,systmp/rv/gone.txt", `deleted files reported as ${gone}`);
		check(fs.existsSync(path.join(goneOut, "systmp", "rv", "page.html")), "a named file listed beside a deleted one was not copied");
		// Production walks the system /tmp beside TMPDIR, unless TMPDIR is /tmp itself.
		const prod = scratchRoots();
		check(
			prod.some(r => r.dir === fs.realpathSync("/tmp")),
			`scratch roots ${JSON.stringify(prod)} leave out /tmp`,
		);
	} catch (error) {
		fail(String(error));
	}
	cleanup();
	console.log("run-session selftest ok");
}

// Guarded so source-server.ts's selftest can import scratchFiles without starting a run.
if (import.meta.main) {
	if (process.argv.includes("--help") || process.argv.includes("-h")) {
		console.log(HELP);
		process.exit(0);
	}
	if (process.argv.includes("--selftest")) {
		await selftest();
		process.exit(0);
	}
	process.exit(await main());
}
