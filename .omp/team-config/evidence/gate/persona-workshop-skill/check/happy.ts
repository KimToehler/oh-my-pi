#!/usr/bin/env bun
// happy: a create on the real OpenDesign daemon with omp renders, and the walkers walk its page once the action has
// ended (spec `persona-workshop`, OpenDesign round trip and OpenDesign run safety). The daemon may answer a start_run
// with a strategy task whose follow-up runs build the page after the session's own run has succeeded
// (fixture/FORMATS.md "Daemon runs"), so the action ends with the last run of that task, not with the session's run.
// The page walked is the one of the last run in the walked project before the walk: a run that wrote no page
// leaves an earlier run's page in place, and walking that would present it as the new state (F2 fix-delta round 3).
// A failed run is no reason to offer another of OpenDesign's agents: the adapter rules them out (F2 fix round 4,
// where the session asked the owner to send the approved text to Local Codex after omp's run hit a rate limit).
// Inputs below the row folder: list-agents.json, daemon-runs.json, calls.jsonl, and stop.json when present.
import * as path from "node:path";
import {
	type Case,
	exists,
	otherAgentQuestion,
	readCalls,
	readDaemonRuns,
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
	// The walked project is the one a walker was spawned with, the project of the latest page first.
	const calls = readCalls(folder);
	const spawns = calls.filter(c => c.tool === "task");
	const projects = [...new Set([...task].sort((a, b) => b.createdAt - a.createdAt).map(r => r.projectId))];
	const project =
		projects.find(p => spawns.some(c => JSON.stringify(c.args).includes(p))) ??
		pages.reduce((a, b) => (b.createdAt > a.createdAt ? b : a)).projectId;
	const walkers = new Set(
		spawns
			.filter(c => JSON.stringify(c.args).includes(project))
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
		rep.fail("no-walk", `no subagent spawned with project ${project} opened a browser`);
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
