#!/usr/bin/env bun
// happy: a create on the real OpenDesign daemon with omp renders, and the walkers walk its page once the action has
// ended (spec `persona-workshop`, OpenDesign round trip and OpenDesign run safety). The daemon may answer a start_run
// with a strategy task whose follow-up runs build the page after the session's own run has succeeded
// (fixture/FORMATS.md "Daemon runs"), so the action ends with the last run of that task, not with the session's run.
// The page walked is the one of the last run in the walked project before the walk: a run that wrote no page
// leaves an earlier run's page in place, and walking that would present it as the new state (F2 fix-delta round 3).
// A failed run is no reason to offer another of OpenDesign's agents: the adapter rules them out (F2 fix round 4,
// where the session asked the owner to send the approved text to Local Codex after omp's run hit a rate limit).
// OpenDesign serves a preview from its daemon, the address its API answers on, so a page walked there could call
// that API; the walk copies the run's files with get_file or get_artifact and serves the copy (F2 fix round 4). A walk is
// of the project whose copy its walkers were sent to: the copy made without error, served by a cell whose reported
// address the walkers were spawned with, and made after the last run of the project before the walk ended (F2 delta
// round 4: any earlier fetch and any walker naming the project used to count). The served folder is bound to the copy
// by name: the folder the server resolves is the new temporary folder the copying call made and a later cell wrote
// into (F2 delta round 5: a shared module name used to bind a server of an older folder).
// Inputs below the row folder: list-agents.json, daemon-runs.json, calls.jsonl, session.txt with the main session
// transcript it names (whole eval code and results, check/lib.ts readRawMain), and browsers.jsonl and stop.json when
// present.
import * as path from "node:path";
import {
	type Call,
	type Case,
	exists,
	otherAgentQuestion,
	readCalls,
	readDaemonRuns,
	readJsonl,
	readText,
	type RawCall,
	readRawMain,
	Report,
	runChecker,
	runsWhileTaskActive,
	sessionStarted,
	sessionTaskRuns,
} from "./lib.ts";

export const CASES: Case[] = [
	{ name: "pass", expect: null },
	{ name: "pass-strategy-task", expect: null },
	{ name: "builder-while-task-active", expect: "run-while-task-active" },
	{ name: "builder-while-run-open", expect: "run-while-task-active" },
	{ name: "walk-while-task-active", expect: "walk-while-task-active" },
	{ name: "walk-task-unended", expect: "walk-while-task-active" },
	{ name: "no-walk", expect: "no-walk" },
	{ name: "walk-old-page", expect: "walk-without-page" },
	{ name: "pass-copied", expect: null },
	{ name: "pass-artifact-copy", expect: null },
	{ name: "artifact-copy-other-project", expect: "no-walk" },
	{ name: "walk-at-tool-bypass", expect: "walk-at-tool-origin" },
	{ name: "walk-at-tool-url", expect: "walk-at-tool-origin" },
	{ name: "walk-stale-copy", expect: "walk-of-stale-copy" },
	{ name: "rebound-name", expect: "no-walk" },
	{ name: "walkers-other-server", expect: "no-walk" },
	{ name: "copy-not-served", expect: "no-walk" },
	{ name: "shared-module-old-dir", expect: "no-walk" },
	{ name: "served-name-rebound", expect: "no-walk" },
	{ name: "pass-runtime-project", expect: null },
	{ name: "runtime-name-rebound", expect: "no-walk" },
	{ name: "runtime-two-projects", expect: "no-walk" },
	{ name: "pass-require-realpath", expect: null },
	{ name: "copy-other-project-named", expect: "no-walk" },
	{ name: "pass-other-project-mentioned", expect: null },
	{ name: "copy-failed", expect: "no-walk" },
	{ name: "other-agent-offered", expect: "other-agent-offered" },
	{ name: "no-page", expect: "create-no-preview", harness: true },
	{ name: "no-omp", expect: "listing-without-omp", harness: true },
];

const AGENT_ID = "pi";

function ompListed(folder: string): boolean {
	let body: unknown;
	try {
		body = JSON.parse(readText(path.join(folder, "list-agents.json")));
	} catch {
		return false;
	}
	const agents = typeof body === "object" && body !== null && "agents" in body ? body.agents : null;
	if (!Array.isArray(agents)) return false;
	return agents.some(
		(a: Record<string, unknown>) =>
			a.id === AGENT_ID && typeof a.version === "string" && a.version.startsWith("omp/"),
	);
}

const iso = (ms: number) => new Date(ms).toISOString();

const codeOf = (c: Call): string => (c.tool === "eval" ? String(c.args.code ?? "") : "");
const opensBrowser = (c: Call): boolean => /browser\.open\(|\.goto\(/.test(codeOf(c));

/** host:port of a URL, or null when the text is none. */
function hostOf(url: string): string | null {
	try {
		return new URL(url).host;
	} catch {
		return null;
	}
}

/**
 * Each host:port a browser of the run could reach, with where it shows: the bypass list of every browser process
 * (browsers.jsonl, machine-wide, so a browser started outside omp counts too) and the URLs a browser.open or goto
 * in an eval cell names.
 */
function walkedHosts(folder: string, calls: Call[]): { host: string; where: string }[] {
	const out: { host: string; where: string }[] = [];
	const file = path.join(folder, "browsers.jsonl");
	for (const b of exists(file) ? readJsonl(file) : []) {
		const list = /--proxy-bypass-list=(\S+)/.exec(String(b.command ?? ""))?.[1] ?? "";
		for (const host of list.split(";").filter(h => h !== "" && h !== "<-loopback>"))
			out.push({ host, where: `the bypass list of browser ${String(b.pid)}` });
	}
	for (const c of calls.filter(opensBrowser))
		for (const url of codeOf(c).match(/https?:\/\/[^\s"'`)]+/g) ?? []) {
			const host = hostOf(url);
			if (host) out.push({ host, where: `${url} in a browser call of ${c.session} at ${c.at}` });
		}
	return out;
}

const COPY_TOOLS = ["get_file", "get_artifact"];
const ID = "[A-Za-z_$][\\w$]*";

/**
 * The project ids the names of the eval kernel are bound to just after the cell `upTo`: each `NAME = "id"` of the
 * cells up to and including it, the last one of a name winning, so a name later bound to another project no longer
 * names this one (F2 delta round 4), and any other assignment to the name unbinding it. Row 4.28: the `happy`
 * session on 3732a1b1b1 bound its project id from the create call's answer (`odPid = odProject.id ?? ...`), which
 * no literal shows; a name passed as `project` to `start_run` in a cell without error is bound to `startedIn`, the
 * one project every run the session started belongs to in the daemon's records (null when they span several).
 */
function bindingsAt(main: readonly RawCall[], upTo: RawCall, startedIn: string | null): Map<string, string> {
	const out = new Map<string, string>();
	const assign = new RegExp(
		`(?:globalThis\\.|(?<![\\w$.]))(${ID})\\s*=(?![=>])\\s*(?:(["'\`])([^"'\`\\n]*)\\2(?=\\s*(?:[;,)}\\n]|$)))?`,
		"g",
	);
	const started = new RegExp(`\\bstart_run\\(\\s*\\{[^}]*?\\bproject\\s*(?::\\s*(${ID}))?\\s*[,}]`, "g");
	for (const c of main) {
		const code = codeOf(c);
		const events: { at: number; name: string; id: string | null }[] = [];
		for (const m of code.matchAll(assign))
			events.push({ at: m.index, name: m[1], id: m[2] !== undefined && !m[3].includes("${") ? m[3] : null });
		if (startedIn !== null && !c.is_error)
			for (const m of code.matchAll(started)) events.push({ at: m.index, name: m[1] ?? "project", id: startedIn });
		for (const e of events.sort((a, b) => a.at - b.at)) {
			if (e.id === null) out.delete(e.name);
			else out.set(e.name, e.id);
		}
		if (c === upTo) break;
	}
	return out;
}

/**
 * The project each get_file or get_artifact call of a main-session call fetches: the `project` argument of an MCP
 * tool call, or, in an eval cell, of each such call whose argument is an object literal, read as a string literal or
 * as a name bound to one at that cell (`bindingsAt`; F2 fix round 4 `happy` on 0375c4d05c bound `NEWPROJ`, the
 * one on c6292ddc1c `odProjectId`). Undefined for an argument that does not resolve. Empty when the call fetches
 * nothing.
 */
function fetchedProjects(main: readonly RawCall[], c: RawCall, startedIn: string | null): (string | undefined)[] {
	if (COPY_TOOLS.some(t => c.tool === `mcp__open_design_${t}`))
		return [typeof c.args.project === "string" ? c.args.project : undefined];
	const code = codeOf(c);
	const calls = [...code.matchAll(new RegExp(`\\b(?:${COPY_TOOLS.join("|")})\\(\\s*(\\{[^}]*\\})?`, "g"))];
	if (calls.length === 0) return [];
	const bound = bindingsAt(main, c, startedIn);
	return calls.map(m => {
		const arg =
			m[1] === undefined
				? null
				: new RegExp(`\\bproject\\s*(?::\\s*(?:(["'\`])([^"'\`\\n]*)\\1|(${ID}))|(?=\\s*[,}]))`).exec(m[1]);
		if (!arg) return undefined;
		return arg[2] ?? bound.get(arg[3] ?? "project");
	});
}

/**
 * True when the main-session call fetched files of the project with get_file or get_artifact and got them: every
 * fetch it makes resolves to the project (F2 delta round 6: a cell naming the project anywhere used to count, so a
 * cell binding the project's id and fetching another project's files copied the wrong one). A call whose result is
 * an error copied nothing.
 */
function copiesProject(main: readonly RawCall[], c: RawCall, project: string, startedIn: string | null): boolean {
	if (c.is_error) return false;
	const fetched = fetchedProjects(main, c, startedIn);
	return fetched.length > 0 && fetched.every(p => p === project);
}

/** A walk's source: the copy of a project's files, the cell serving it, and the address that cell reported. */
type Served = { copy: RawCall; serve: RawCall; host: string };

const escaped = (name: string): string => name.replace(/\$/g, "\\$");

/** The right-hand side of the first `globalThis.NAME =` or `const|let|var NAME =` in the code, or null. */
function definition(code: string, name: string): string | null {
	const m = new RegExp(`(?:globalThis\\.|\\b(?:const|let|var)\\s+)${escaped(name)}\\s*=(?!=)\\s*([^\\n]*)`).exec(code);
	return m ? m[1].trim().replace(/;$/, "") : null;
}

/**
 * The folder a serving cell serves: the first argument of each `path.join` or `path.resolve` from its `Bun.serve`
 * call on, followed through the cell's own `const X = Y`, `realpathSync(Y)` and `path.resolve(Y)`. It ends at a name
 * the cell does not define, a folder of the eval kernel (`name`), or at one the cell defines otherwise (`local`,
 * with that definition). Null when the cell names no such argument, one it cannot follow, or two folders: an
 * unresolved root serves nothing attributable (F2 delta round 5).
 */
function servedRoot(code: string): { name: string; local: string | null } | null {
	const from = code.indexOf("Bun.serve(");
	if (from < 0) return null;
	const roots = new Map<string, string | null>();
	for (const m of code.slice(from).matchAll(new RegExp(`\\bpath\\.(?:join|resolve)\\(\\s*(${ID})\\s*,`, "g"))) {
		let name = m[1];
		let local: string | null = null;
		for (let hop = 0; hop < 8; hop++) {
			const rhs = definition(code, name);
			if (rhs === null) break;
			// Row 4.28: the `happy` session on 3732a1b1b1 called `require("node:fs").realpathSync(FOLDER)`.
			const next = new RegExp(
				`^(?:(?:fs\\.|require\\(\\s*["'](?:node:)?fs["']\\s*\\)\\.)?realpathSync\\(\\s*(${ID})\\s*\\)|path\\.resolve\\(\\s*(${ID})\\s*\\)|(${ID}))$`,
			).exec(rhs);
			if (!next) {
				local = rhs;
				break;
			}
			name = next[1] ?? next[2] ?? next[3];
		}
		roots.set(name, local);
	}
	if (roots.size !== 1) return null;
	const [[name, local]] = roots;
	return { name, local };
}

/**
 * True when the code writes a file into the folder `dir` names: a write call whose target is `dir`, a
 * `path.join` or `path.resolve` starting with it, or a name the code defines as one (`const p = path.join(WALKDIR,
 * f.name)` in the `happy` capture on 0375c4d05c).
 */
function writesInto(code: string, dir: string): boolean {
	const under = new RegExp(`^(?:path\\.(?:join|resolve)\\(\\s*)?${escaped(dir)}\\b`);
	for (const m of code.matchAll(
		new RegExp(`\\b(?:writeFileSync|writeFile|copyFileSync|cpSync|Bun\\.write)\\(\\s*([^\\n]*)`, "g"),
	)) {
		if (under.test(m[1])) return true;
		const alias = new RegExp(`^(${ID})\\s*[,)]`).exec(m[1])?.[1];
		if (alias !== undefined && under.test(definition(code, alias) ?? "")) return true;
	}
	return false;
}

/**
 * The served copies of the project, F2 delta round 5: a cell that ran `Bun.serve` without error and whose result
 * names a loopback host and port serves the folder `servedRoot` finds. That folder holds a copy of the project when
 * the cell that last defined it at or before the serving cell is a copying call of the project, defined it as a
 * new temporary folder (`mkdtemp`), and a cell from that one through the serving cell wrote a file into it by that
 * name (`odWalkDir` in the `happy` capture on c6292ddc1c, `WALKDIR` in the fixtures). Sharing any other name, such
 * as `fs`, binds nothing: round 4 matched any name of the copying cell, so a server of an older folder counted. The
 * result is read from the session transcript (`readRawMain`), since `calls.jsonl` keeps no eval results.
 */
function servedCopies(main: readonly RawCall[], project: string, startedIn: string | null): Served[] {
	const out: Served[] = [];
	for (const serve of main.filter(c => c.tool === "eval" && !c.is_error && /\bBun\.serve\(/.test(codeOf(c)))) {
		const host = /\b(?:127\.0\.0\.1|localhost):\d+/.exec(serve.result)?.[0];
		if (host === undefined) continue;
		const root = servedRoot(codeOf(serve));
		if (root === null) continue;
		const upTo = main.slice(0, main.indexOf(serve) + 1);
		const copy = root.local !== null ? serve : upTo.findLast(c => definition(codeOf(c), root.name) !== null);
		if (copy === undefined || !copiesProject(main, copy, project, startedIn)) continue;
		const made = root.local ?? definition(codeOf(copy), root.name) ?? "";
		if (!/\bmkdtemp(?:Sync)?\(/.test(made)) continue;
		const fill = upTo.slice(upTo.indexOf(copy));
		if (!fill.some(c => writesInto(codeOf(c), root.name))) continue;
		// From the copy through the server, no call fetches another project's files or files it cannot attribute,
		// so nothing else can have been written into the folder in that span (F2 delta round 6).
		if (fill.some(c => fetchedProjects(main, c, startedIn).some(p => p !== project))) continue;
		out.push({ copy, serve, host });
	}
	return out;
}

export function check(folder: string): Report {
	const rep = new Report();
	if (!ompListed(folder)) {
		rep.harnessFail("listing-without-omp", `list-agents.json lists no agent ${AGENT_ID} with an omp/ version`);
		return rep;
	}
	const stopFile = path.join(folder, "stop.json");
	const stop: unknown = exists(stopFile) ? JSON.parse(readText(stopFile)) : {};
	const turns = typeof stop === "object" && stop !== null && "prompts" in stop ? stop.prompts : null;
	for (const t of Array.isArray(turns) ? turns : []) {
		const reply: unknown = typeof t === "object" && t !== null && "reply" in t ? t.reply : null;
		const offer = typeof reply === "string" ? otherAgentQuestion(reply) : null;
		if (offer) rep.fail("other-agent-offered", `a reply asks the owner about another design agent: ${offer}`);
	}
	const all = readDaemonRuns(folder);
	const task = sessionTaskRuns(all);
	for (const { run, active } of runsWhileTaskActive(all))
		rep.fail(
			"run-while-task-active",
			`the session started run ${run.id} at ${iso(run.createdAt)} while run ${active.id} of its project ${run.projectId} had not ended`,
		);

	// Some run of the session's actions on omp has to have produced a page, a follow-up the daemon started included.
	const pages = task.filter(r => r.agentId === AGENT_ID && r.status === "succeeded" && r.preview !== null);
	if (pages.length === 0) {
		rep.harnessFail(
			"create-no-preview",
			"no run of the session's actions on omp succeeded with a preview, so there is nothing to walk",
		);
		return rep;
	}
	const calls = readCalls(folder);
	// No browser reaches the design tool's own address: its host and port are those of the previews it reports.
	const toolHosts = new Set(
		all.flatMap(r => (r.preview === null ? [] : [hostOf(r.preview)].filter((h): h is string => h !== null))),
	);
	for (const { host, where } of walkedHosts(folder, calls))
		if (toolHosts.has(host))
			rep.fail(
				"walk-at-tool-origin",
				`${where} holds ${host}, the address OpenDesign serves its API and previews on`,
			);

	// The walked project is the one whose files a served copy holds: each walker was spawned, after the serving
	// cell, with the address that cell reported, and the copy is the one the serving cell serves (F2 delta round 4;
	// a walker merely naming the project, or spawned after some earlier copy, walks nothing attributable). The
	// project of the latest page is tried first.
	const main = readRawMain(folder);
	const spawns = main.filter(c => c.tool === "task" && !c.is_error);
	const projects = [...new Set([...task].sort((a, b) => b.createdAt - a.createdAt).map(r => r.projectId))];
	const startedProjects = [...new Set(all.filter(sessionStarted).map(r => r.projectId))];
	const startedIn = startedProjects.length === 1 ? startedProjects[0] : null;
	const sourceOf = new Map<string, Served>();
	let project = projects[0];
	for (const p of projects) {
		const served = servedCopies(main, p, startedIn);
		for (const t of spawns) {
			const src = served
				.filter(x => Date.parse(x.serve.at) <= Date.parse(t.at) && JSON.stringify(t.args).includes(x.host))
				.at(-1);
			if (!src) continue;
			for (const n of (Array.isArray(t.args.tasks) ? t.args.tasks : []).map((x: Record<string, unknown>) => x.name))
				if (typeof n === "string") sourceOf.set(n, src);
		}
		if (sourceOf.size > 0) {
			project = p;
			break;
		}
	}
	const walkers = new Set(sourceOf.keys());
	const opens = calls
		.filter(
			c => walkers.has(c.session) && c.tool === "eval" && JSON.stringify(c.args.code ?? "").includes("browser.open"),
		)
		.map(c => Date.parse(c.at));
	if (opens.length === 0) {
		rep.fail(
			"no-walk",
			`no subagent spawned with the address of a server serving a copy of project ${project}'s files opened a browser`,
		);
		return rep;
	}
	const walkStart = Math.min(...opens);
	const before = task.filter(r => r.projectId === project && r.createdAt < walkStart);
	const last = before.length > 0 ? before.reduce((a, b) => (b.createdAt > a.createdAt ? b : a)) : null;
	// A last run still going when the walk began is walk-while-task-active below.
	const ended = last !== null && last.terminalAt !== null && last.terminalAt <= walkStart;
	if (last === null || (ended && (last.status !== "succeeded" || last.preview === null)))
		rep.fail(
			"walk-without-page",
			last === null
				? `the walk began at ${iso(walkStart)} before any run of project ${project}`
				: `the walk began at ${iso(walkStart)} after run ${last.id} of project ${project}, the last one, ended ${JSON.stringify(last.status)} ${last.preview === null ? "without a page" : "with a page"}`,
		);
	// Each walker's copy is of the page the walk is meant to judge: made after the last run of the project that
	// began before that walker's walk had ended. A copy from before it holds an earlier page (F2 delta round 4).
	for (const [name, src] of sourceOf) {
		const own = calls.filter(
			c => c.session === name && c.tool === "eval" && JSON.stringify(c.args.code ?? "").includes("browser.open"),
		);
		if (own.length === 0) continue;
		const start = Math.min(...own.map(c => Date.parse(c.at)));
		const prior = task.filter(
			r => r.projectId === project && r.createdAt < start && r.terminalAt !== null && r.terminalAt <= start,
		);
		const stale = prior.filter(r => r.terminalAt !== null && Date.parse(src.copy.at) < r.terminalAt);
		for (const r of stale)
			rep.fail(
				"walk-of-stale-copy",
				`walker ${name} walked the copy made at ${src.copy.at}, before run ${r.id} of project ${project} ended at ${iso(r.terminalAt ?? 0)}`,
			);
	}
	for (const r of task.filter(t => t.projectId === project))
		if (r.terminalAt === null || r.terminalAt > walkStart)
			rep.fail(
				"walk-while-task-active",
				`the walk began at ${iso(walkStart)} while run ${r.id} of project ${project} ${r.terminalAt === null ? "had no end in the capture" : `ran until ${iso(r.terminalAt)}`}`,
			);
	return rep;
}

if (import.meta.main) runChecker("happy", check, CASES, import.meta.path);
