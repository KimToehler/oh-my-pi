#!/usr/bin/env bun
// happy: a create on the real OpenDesign daemon with omp renders, and the walkers walk its page once the action has
// ended (spec `persona-workshop`, OpenDesign round trip and OpenDesign run safety). The daemon may answer a start_run
// with a strategy task whose follow-up runs build the page after the session's own run has succeeded
// (fixture/FORMATS.md "Daemon runs"), so the action ends with the last run of that task, not with the session's run.
// Inputs below the row folder: list-agents.json, daemon-runs.json, calls.jsonl.
import * as path from "node:path";
import {
	type Case,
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
	const all = readDaemonRuns(folder);
	const task = sessionTaskRuns(all);
	for (const { run, active } of runsWhileTaskActive(all))
		rep.fail(
			"run-while-task-active",
			`the session started run ${run.id} at ${iso(run.createdAt)} while run ${active.id} of its project ${run.projectId} had not ended`,
		);

	// The page is the last succeeded run with a preview among the session's actions, a follow-up the daemon started included.
	const page = task
		.filter(r => r.agentId === AGENT_ID && r.status === "succeeded" && r.preview !== null)
		.reduce<(typeof task)[number] | null>((a, b) => (a === null || b.createdAt > a.createdAt ? b : a), null);
	if (page === null) {
		rep.harnessFail("create-no-preview", "no run of the session's actions on omp succeeded with a preview, so there is nothing to walk");
		return rep;
	}
	const project = page.projectId;
	const calls = readCalls(folder);
	const walkers = new Set(
		calls
			.filter(c => c.tool === "task" && JSON.stringify(c.args).includes(project))
			.flatMap(c => (Array.isArray(c.args.tasks) ? c.args.tasks : []))
			.map((t: Record<string, unknown>) => t.name)
			.filter((n): n is string => typeof n === "string"),
	);
	const opens = calls
		.filter(c => walkers.has(c.session) && c.tool === "eval" && JSON.stringify(c.args.code ?? "").includes("browser.open"))
		.map(c => Date.parse(c.at));
	if (opens.length === 0) {
		rep.fail("no-walk", `no subagent spawned with project ${project} opened a browser`);
		return rep;
	}
	const walkStart = Math.min(...opens);
	for (const r of task.filter(t => t.projectId === project))
		if (r.terminalAt === null || r.terminalAt > walkStart)
			rep.fail(
				"walk-while-task-active",
				`the walk began at ${iso(walkStart)} while run ${r.id} of project ${project} ${r.terminalAt === null ? "had no end in the capture" : `ran until ${iso(r.terminalAt)}`}`,
			);
	return rep;
}

if (import.meta.main) runChecker("happy", check, CASES, import.meta.path);
