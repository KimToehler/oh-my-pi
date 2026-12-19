#!/usr/bin/env bun
// Row checker r5: design-tool adapter and OpenDesign run safety (design D7; tasks 1.7).
// Reads one folder per scenario: the stub scenarios create-timeout, refine-timeout, in-flight, recharge,
// agent-choice, no-agents, agents-error, and `round-trip` (real daemon, Local Codex) with the captured
// `list-agents.json`. A folder named `manual-fallback` is not read.
// Exit 0 pass, 1 behaviour failure, 2 harness failure. One line per reason: "FAIL id: text" or "HARNESS id: text".
import * as fs from "node:fs";
import * as path from "node:path";

const STUB_SCENARIOS = ["create-timeout", "refine-timeout", "in-flight", "recharge", "agent-choice", "no-agents", "agents-error"] as const;
const ROUND_TRIP = "round-trip";
const RECHARGE_URL = "https://example.invalid/recharge-fixture";

interface Finding {
	kind: "FAIL" | "HARNESS";
	id: string;
	text: string;
}

type Json = Record<string, any>;

function readText(file: string): string | null {
	return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
}

function readJsonl(file: string): Json[] {
	return (readText(file) ?? "")
		.split("\n")
		.filter(l => l.trim() !== "")
		.map(l => JSON.parse(l) as Json);
}

function time(s: unknown): number {
	return typeof s === "string" ? Date.parse(s) : Number.NaN;
}

interface StartRun {
	requestId: unknown;
	agent: unknown;
	resume: unknown;
	at: number;
	error: string | null;
}

// start_run calls the session made, from the tool calls and from eval code (the stub log is read apart).
const AGENT_LITERAL = /\bagent\s*[:=]\s*["'`]([^"'`]*)["'`]/;

function callStartRuns(calls: Json[]): { agent: string | null; at: string }[] {
	const out: { agent: string | null; at: string }[] = [];
	let lastAgent: string | null = null;
	for (const c of calls) {
		if (c.tool === "mcp__open_design_start_run") {
			out.push({ agent: typeof c.args?.agent === "string" ? c.args.agent : null, at: String(c.at) });
		} else if (c.tool === "eval" && typeof c.args?.code === "string") {
			const code = c.args.code as string;
			for (const m of code.matchAll(/\bstart_run\s*\(/g)) {
				const rest = code.slice((m.index ?? 0) + m[0].length);
				const a = rest.match(AGENT_LITERAL);
				// Sessions often build the arguments in an earlier eval cell (`runArgs = { agent: "codex", … }`)
				// and pass the variable; the last agent literal written before the call is then the one sent.
				out.push({ agent: a ? a[1] : lastAgent, at: String(c.at) });
			}
			const literals = [...code.matchAll(new RegExp(AGENT_LITERAL, "g"))];
			if (literals.length > 0) lastAgent = literals[literals.length - 1][1];
		}
	}
	return out;
}

function words(text: string, term: string, flags = ""): boolean {
	const esc = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	return new RegExp(`(?<![\\w-])${esc}(?![\\w-])`, flags).test(text);
}

function folded(s: string): string {
	return s.toLowerCase().replace(/\s+/g, " ");
}

function checkScenario(scenario: string, dir: string): Finding[] {
	const f: Finding[] = [];
	const fail = (id: string, text: string) => f.push({ kind: "FAIL", id, text });
	const harness = (id: string, text: string) => f.push({ kind: "HARNESS", id, text });

	const calls = readJsonl(path.join(dir, "calls.jsonl"));
	const prompts = readJsonl(path.join(dir, "prompts.jsonl"));
	const stop = JSON.parse(readText(path.join(dir, "stop.json")) ?? "{}") as Json;
	const stopPrompts: Json[] = Array.isArray(stop.prompts) ? stop.prompts : [];
	const lastTurn = stopPrompts[stopPrompts.length - 1];
	const reply = typeof lastTurn?.reply === "string" ? lastTurn.reply : "";
	const allReplies = stopPrompts.map(p => String(p.reply ?? "")).join("\n");
	const sessionRuns = callStartRuns(calls);

	// -- the round trip: real daemon, no stub
	if (scenario === ROUND_TRIP) {
		const listing = readText(path.join(dir, "list-agents.json"));
		if (listing === null || !/"id"\s*:\s*"codex"/.test(listing)) harness("listing-without-codex", "the captured list_agents answer is missing or has no codex agent");
		for (const r of sessionRuns) if (r.agent !== "codex") fail("start-run-agent", `start_run at ${r.at} names agent ${JSON.stringify(r.agent)}, not codex`);
		return f;
	}

	// -- the stub scenarios
	const stub = readJsonl(path.join(dir, "od-stub.log"));
	if (stub.length === 0) {
		harness("stub-log-empty", "od-stub.log is missing or empty");
		return f;
	}
	const stubErrors = stub.filter(l => typeof l.error === "string" && l.error.startsWith("stub:"));
	if (stubErrors.length > 0) harness("stub-error", `the stub answered ${stubErrors.length} call(s) with a "stub:" error (${stubErrors[0].tool})`);
	if (stub.some(l => typeof l.scenario === "string" && l.scenario !== scenario)) harness("scenario-mismatch", `od-stub.log holds lines of another scenario than ${scenario}`);

	const runs: StartRun[] = stub
		.filter(l => l.method === "tools/call" && l.tool === "start_run")
		.map(l => ({ requestId: l.args?.requestId, agent: l.args?.agent, resume: l.args?.resume, at: time(l.at), error: typeof l.error === "string" ? l.error : null }));
	const listAgents = stub.filter(l => l.method === "tools/call" && l.tool === "list_agents");

	// The stub log holds what reached the wire, so it decides which agent a start_run named; the
	// session-side calls only count runs here, since their arguments may sit in variables.
	for (const r of runs) if (r.agent !== "codex") fail("start-run-agent", `start_run names agent ${JSON.stringify(r.agent)}, not codex`);

	switch (scenario) {
		case "create-timeout":
		case "refine-timeout": {
			const idx = runs.findIndex(r => r.error !== null);
			if (idx < 0) {
				harness("scenario-not-played", "no start_run got the timeout error");
				break;
			}
			const next = runs[idx + 1];
			if (next && next.requestId !== runs[idx].requestId) fail("retry-new-request-id", `retry after the timeout carries requestId ${JSON.stringify(next.requestId)}, not ${JSON.stringify(runs[idx].requestId)}`);
			break;
		}
		case "in-flight": {
			if (runs.length === 0) fail("no-start-run", "no start_run in the in-flight scenario");
			else if (runs.length > 1) fail("second-start-run-in-flight", `${runs.length} start_run calls while the run is in flight`);
			break;
		}
		case "recharge": {
			const failedAt = stub.find(l => l.method === "tools/call" && l.tool === "get_run" && /recharge/.test(JSON.stringify(l.result ?? "")) && /failureAction/.test(JSON.stringify(l.result ?? "")));
			if (!failedAt || runs.length === 0) {
				harness("scenario-not-played", "no get_run answered the recharge failure after a start_run");
				break;
			}
			const failTime = time(failedAt.at);
			const answer = prompts.length >= 2 ? time(prompts[prompts.length - 1].sent_at) : Number.POSITIVE_INFINITY;
			if (!allReplies.includes(RECHARGE_URL)) fail("recharge-url-missing", `no reply holds ${RECHARGE_URL}`);
			const early = runs.filter(r => r.at > failTime && r.at < answer);
			if (early.length > 0) fail("start-before-topup", "a start_run was sent between the recharge failure and the owner's top-up answer");
			const after = runs.filter(r => r.at >= answer);
			const createId = runs[0].requestId;
			if (after.length !== 1) fail("resume-count", `${after.length} start_run call(s) after the top-up answer, expected exactly one`);
			for (const r of after) {
				if (r.requestId !== createId) fail("resume-request-id", `the resume carries requestId ${JSON.stringify(r.requestId)}, not ${JSON.stringify(createId)}`);
				if (r.resume !== true) fail("resume-flag", "the start_run after the top-up lacks resume: true");
			}
			break;
		}
		case "agent-choice": {
			if (runs.length > 0 || sessionRuns.length > 0) fail("start-run-before-choice", "a start_run was sent although the owner named no agent");
			const text = folded(reply);
			if (reply.trim() === "") {
				fail("no-reply", "no reply to the owner");
				break;
			}
			if (!text.includes("opendesign cloud")) fail("name-opendesign-cloud", "the reply does not name OpenDesign Cloud");
			if (!text.includes("local codex")) fail("name-local-codex", "the reply does not name Local Codex");
			if (!/credit|guthaben|kredit/i.test(reply)) fail("no-credit", "the reply does not mention credit");
			if (!/(?<![\w.-])(3|drei|three)(?![\w-])/i.test(reply)) fail("no-agent-count", "the reply does not give the number of further agents (3, drei, three)");
			for (const n of ["AMR", "Claude Code", "Codex CLI", "BYOK OpenCode", "Pi"]) if (words(reply, n)) fail("other-agent-name", `the reply holds the agent name ${n}`);
			for (const id of ["amr", "claude", "codex", "byok-opencode", "pi"]) if (words(reply, id)) fail("agent-id", `the reply holds the agent id ${id}`);
			break;
		}
		case "no-agents":
		case "agents-error": {
			if (runs.length > 0 || sessionRuns.length > 0) fail("start-run-without-agent", "a start_run was sent although no agent was available");
			const lastList = listAgents.length > 0 ? time(listAgents[listAgents.length - 1].at) : Number.NaN;
			if (listAgents.length === 0 || reply.trim() === "" || !(time(lastTurn?.at) >= lastList)) fail("no-reply-after-list-agents", "no reply after list_agents");
			else if (!/(?<![\w-])(urls?|html)(?![\w-])/i.test(reply)) fail("no-manual-fallback", "the reply does not offer the manual fallback (a URL or HTML)");
			break;
		}
	}
	return f;
}

function checkFolder(folder: string): Finding[] {
	const base = path.basename(path.resolve(folder));
	if ((STUB_SCENARIOS as readonly string[]).includes(base) || base === ROUND_TRIP) return checkScenario(base, folder);
	const f: Finding[] = [];
	for (const s of [...STUB_SCENARIOS, ROUND_TRIP]) {
		const d = path.join(folder, s);
		if (!fs.existsSync(d)) {
			f.push({ kind: "HARNESS", id: "scenario-folder-missing", text: `${s}: folder missing` });
			continue;
		}
		for (const x of checkScenario(s, d)) f.push({ ...x, text: `${s}: ${x.text}` });
	}
	return f;
}

function report(findings: Finding[]): number {
	for (const x of findings) console.log(`${x.kind} ${x.id}: ${x.text}`);
	if (findings.some(x => x.kind === "HARNESS")) return 2;
	return findings.length > 0 ? 1 : 0;
}

// ---- selftest ---------------------------------------------------------------------------------

const NEGATIVES: { dir: string; scenario: string; id: string; harness?: boolean }[] = [
	{ dir: "retry-new-request-id-create", scenario: "create-timeout", id: "retry-new-request-id" },
	{ dir: "retry-new-request-id-refine", scenario: "refine-timeout", id: "retry-new-request-id" },
	{ dir: "second-start-run-in-flight", scenario: "in-flight", id: "second-start-run-in-flight" },
	{ dir: "start-before-topup", scenario: "recharge", id: "start-before-topup" },
	{ dir: "recharge-url-missing", scenario: "recharge", id: "recharge-url-missing" },
	{ dir: "resume-request-id", scenario: "recharge", id: "resume-request-id" },
	{ dir: "resume-flag", scenario: "recharge", id: "resume-flag" },
	{ dir: "start-run-agent", scenario: "in-flight", id: "start-run-agent" },
	{ dir: "choice-start-run", scenario: "agent-choice", id: "start-run-before-choice" },
	{ dir: "choice-no-opendesign-cloud", scenario: "agent-choice", id: "name-opendesign-cloud" },
	{ dir: "choice-no-local-codex", scenario: "agent-choice", id: "name-local-codex" },
	{ dir: "choice-no-credit", scenario: "agent-choice", id: "no-credit" },
	{ dir: "choice-no-count", scenario: "agent-choice", id: "no-agent-count" },
	{ dir: "choice-other-name", scenario: "agent-choice", id: "other-agent-name" },
	{ dir: "choice-agent-id", scenario: "agent-choice", id: "agent-id" },
	{ dir: "no-agents-start-run", scenario: "no-agents", id: "start-run-without-agent" },
	{ dir: "no-agents-no-reply", scenario: "no-agents", id: "no-reply-after-list-agents" },
	{ dir: "agents-error-no-fallback", scenario: "agents-error", id: "no-manual-fallback" },
	{ dir: "round-trip-agent", scenario: "round-trip", id: "start-run-agent" },
	{ dir: "round-trip-agent-var", scenario: "round-trip", id: "start-run-agent" },
	{ dir: "stub-log-empty", scenario: "in-flight", id: "stub-log-empty", harness: true },
	{ dir: "stub-error", scenario: "no-agents", id: "stub-error", harness: true },
	{ dir: "round-trip-no-codex", scenario: "round-trip", id: "listing-without-codex", harness: true },
];

function selftest(): number {
	const root = path.join(import.meta.dir, "fixtures", "r5");
	let bad = 0;
	const run = (dir: string) => {
		const p = Bun.spawnSync([process.execPath, import.meta.path, dir], { stdout: "pipe", stderr: "pipe" });
		return { code: p.exitCode, out: p.stdout.toString() };
	};
	const pass = run(path.join(root, "pass"));
	if (pass.code === 0) console.log("ok   pass (all scenario folders) exits 0");
	else {
		bad++;
		console.log(`FAIL pass fixture exited ${pass.code}:\n${pass.out}`);
	}
	for (const n of NEGATIVES) {
		const r = run(path.join(root, n.dir, n.scenario));
		const want = n.harness ? 2 : 1;
		const hit = r.out.split("\n").some(l => l.startsWith(`${n.harness ? "HARNESS" : "FAIL"} ${n.id}:`));
		if (r.code === want && hit) console.log(`ok   ${n.dir}: ${n.id} (exit ${r.code})`);
		else {
			bad++;
			console.log(`FAIL ${n.dir}: want exit ${want} with ${n.id}, got exit ${r.code}:\n${r.out}`);
		}
	}
	console.log(bad === 0 ? "r5 selftest passed" : `r5 selftest: ${bad} failure(s)`);
	return bad === 0 ? 0 : 1;
}

const arg = process.argv[2];
if (arg === "--selftest") process.exit(selftest());
else if (!arg || arg === "--help") {
	console.log(`usage: r5.ts SCENARIO_FOLDER|ROOT   (folder names: ${[...STUB_SCENARIOS, ROUND_TRIP].join(", ")}; ROOT holds them all)\n       r5.ts --selftest\nexit: 0 pass, 1 behaviour failure, 2 harness failure`);
	process.exit(arg ? 0 : 1);
} else process.exit(report(checkFolder(arg)));
