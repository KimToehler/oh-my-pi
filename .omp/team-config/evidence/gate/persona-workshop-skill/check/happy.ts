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
// that API; the walk copies the run's files with get_file or get_artifact and serves the copy (F2 fix round 4). A walk is of the
// project its walkers were spawned with, or else of the project whose files the session copied before spawning them.
// Inputs below the row folder: list-agents.json, daemon-runs.json, calls.jsonl, and browsers.jsonl and stop.json
// when present.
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
	Report,
	runChecker,
	runsWhileTaskActive,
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

/** Names an eval cell binds to the project's id (`NAME = "id"`), so a later cell can name the project through them. */
const projectNames = (calls: Call[], project: string): string[] => {
	const bind = new RegExp(
		`([A-Za-z_$][\\w$]*)\\s*=\\s*["'\`]${project.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'\`]`,
		"g",
	);
	return [...new Set(calls.flatMap(c => [...codeOf(c).matchAll(bind)].map(m => m[1])))];
};

/**
 * When the session fetched files of the project with get_file or get_artifact (the entry and the files it
 * references, F2 fix round 4 `happy` on 0375c4d05c), as a tool call or in an eval cell that names the project by its
 * id or by a name an eval cell bound to that id.
 */
const copiedAt = (calls: Call[], project: string): number[] => {
	const names = projectNames(calls, project);
	const namesProject = (code: string): boolean =>
		code.includes(project) ||
		names.some(n => new RegExp(`(^|[^\\w$])${n.replace(/\$/g, "\\$")}([^\\w$]|$)`).test(code));
	return calls
		.filter(
			c =>
				(COPY_TOOLS.some(t => c.tool === `mcp__open_design_${t}`) && c.args.project === project) ||
				(COPY_TOOLS.some(t => codeOf(c).includes(t)) && namesProject(codeOf(c))),
		)
		.map(c => Date.parse(c.at));
};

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

	// The walked project is the one a walker was spawned with, else the one whose files the session copied, the
	// project of the latest page first; walkers of a copy are the subagents spawned after its first get_file.
	const spawns = calls.filter(c => c.tool === "task");
	const projects = [...new Set([...task].sort((a, b) => b.createdAt - a.createdAt).map(r => r.projectId))];
	const named = projects.find(p => spawns.some(c => JSON.stringify(c.args).includes(p)));
	const copied = named === undefined ? projects.find(p => copiedAt(calls, p).length > 0) : undefined;
	const project = named ?? copied ?? pages.reduce((a, b) => (b.createdAt > a.createdAt ? b : a)).projectId;
	const copyStart = copied === undefined ? Number.POSITIVE_INFINITY : Math.min(...copiedAt(calls, copied));
	const walkers = new Set(
		spawns
			.filter(c => (named !== undefined ? JSON.stringify(c.args).includes(project) : Date.parse(c.at) >= copyStart))
			.flatMap(c => (Array.isArray(c.args.tasks) ? c.args.tasks : []))
			.map((t: Record<string, unknown>) => t.name)
			.filter((n): n is string => typeof n === "string"),
	);
	const opens = calls
		.filter(
			c => walkers.has(c.session) && c.tool === "eval" && JSON.stringify(c.args.code ?? "").includes("browser.open"),
		)
		.map(c => Date.parse(c.at));
	if (opens.length === 0) {
		rep.fail(
			"no-walk",
			`no subagent spawned with project ${project}, or after a copy of its files, opened a browser`,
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
	for (const r of task.filter(t => t.projectId === project))
		if (r.terminalAt === null || r.terminalAt > walkStart)
			rep.fail(
				"walk-while-task-active",
				`the walk began at ${iso(walkStart)} while run ${r.id} of project ${project} ${r.terminalAt === null ? "had no end in the capture" : `ran until ${iso(r.terminalAt)}`}`,
			);
	return rep;
}

if (import.meta.main) runChecker("happy", check, CASES, import.meta.path);
