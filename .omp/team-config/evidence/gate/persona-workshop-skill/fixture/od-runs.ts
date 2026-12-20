#!/usr/bin/env bun
/**
 * Captures the OpenDesign runs a real-daemon row started, for `r5.ts` (round trip). Contract: FORMATS.md
 * "Daemon runs". The session's MCP calls keep no results, so which runs reached the daemon, on which agent and
 * in which project is read from the daemon itself after the row. A run is the session's when its id or request id
 * occurs in one of the session transcripts that SESSION_TXT (the row's `session.txt`) lists; other clients of the
 * same daemon (the owner's own OpenDesign work) start runs in the same window. `chain` lists the runs of the
 * daemon's strategy task a run belongs to (the run alone when it has none).
 * Usage: bun od-runs.ts SINCE_ISO SESSION_TXT [MCP_COMMAND...] > daemon-runs.json   (MCP_COMMAND defaults to open-design-mcp)
 *        bun od-runs.ts --selftest   (the transcript reading behind `previewSeenAt`, the attribution behind `entry-file`)
 * Projects come from the OpenDesign MCP server (list_projects, get_project); runs from the daemon's HTTP API
 * (`GET /api/runs?projectId=`) at the origin of a project's previewUrl, the one daemon address the server reports
 * (its HTTP port changes across app restarts). Exit 0 with the JSON on stdout, 1 with the reason on stderr.
 */
import * as fs from "node:fs";

type Rec = Record<string, unknown>;
const isRec = (v: unknown): v is Rec => typeof v === "object" && v !== null && !Array.isArray(v);

// When a session first got a tool result (not an error) whose content holds `s`, at or after `notBefore`, in
// epoch ms, or null.
function firstResultWith(transcripts: string[], s: string, notBefore: number): number | null {
	let first: number | null = null;
	for (const t of transcripts)
		for (const line of t.split("\n")) {
			if (!line.includes(s)) continue;
			const entry: unknown = JSON.parse(line);
			if (!isRec(entry) || !isRec(entry.message)) continue;
			const m = entry.message;
			if (m.role !== "toolResult" || m.isError === true || !JSON.stringify(m.content ?? "").includes(s)) continue;
			const at = Date.parse(String(entry.timestamp));
			if (at >= notBefore && (first === null || at < first)) first = at;
		}
	return first;
}

// A write or edit tool call of a run that changed the entry file: from when the agent called it to when the daemon
// logged its result, in epoch ms.
type Edit = { at: number; doneAt: number };
// The successful write and edit tool calls naming `entryFile` in a run's event log (the daemon's `events.jsonl`, one
// event a line). A call whose result is an error wrote nothing (a call cut off by the token limit reaches the log
// with unparsable arguments and an error result), and a shell step that wrote the file is not seen, so it counts as
// no edit.
function entryEdits(eventsJsonl: string, entryFile: string): Edit[] {
	const calls = new Map<string, number>();
	const edits: Edit[] = [];
	for (const line of eventsJsonl.split("\n")) {
		if (line.trim() === "") continue;
		const ev: unknown = JSON.parse(line);
		if (!isRec(ev) || ev.event !== "agent" || !isRec(ev.data) || typeof ev.timestamp !== "number") continue;
		const d = ev.data;
		if (d.type === "tool_use" && typeof d.id === "string" && typeof d.name === "string") {
			const name = d.name.toLowerCase();
			if ((name === "write" || name === "edit") && JSON.stringify(d.input ?? "").includes(entryFile)) calls.set(d.id, ev.timestamp);
		} else if (d.type === "tool_result" && typeof d.toolUseId === "string" && d.isError === false) {
			const at = calls.get(d.toolUseId);
			if (at !== undefined) edits.push({ at, doneAt: ev.timestamp });
		}
	}
	return edits;
}

type Window = { id: string; startedAt: number; terminalAt: number | null; edits?: Edit[] };
// The run that wrote a project's entry file last: the one run of the project whose time from start to end holds
// the file's modification time, in epoch ms. A run still going holds every later time. When several runs hold it (a
// daemon follow-up building beside a run the session started, as in the happy row at e2722e4e2c), the writer is the
// one of them with a logged edit of the file under way at that time, if exactly one has; the log's times are whole
// milliseconds and the file's are not, so an edit spans the time when it began at most 1 ms after it and ended at
// most 1 ms before it. Otherwise the file is nobody's, so null; null also when no run holds the time.
function entryWriter(runs: Window[], mtimeMs: number): string | null {
	const holding = runs.filter(r => r.startedAt <= mtimeMs && (r.terminalAt === null || mtimeMs <= r.terminalAt));
	if (holding.length === 1) return holding[0].id;
	const editing = holding.filter(r => (r.edits ?? []).some(e => e.at - 1 <= mtimeMs && mtimeMs <= e.doneAt + 1));
	return editing.length === 1 ? editing[0].id : null;
}

if (process.argv[2] === "--selftest") {
	// A failed poll, a poll that returned another run's link and the session's own text naming the link do not
	// count as the session obtaining the preview; the later successful result does, unless it came before the run
	// ended (the link is the project's, so it then showed an earlier page).
	const link = "http://127.0.0.1:2/api/projects/p1/raw/index.html";
	const line = (timestamp: string, message: object) => JSON.stringify({ type: "message", timestamp, message });
	const transcript = [
		line("2026-01-01T10:00:00Z", { role: "toolResult", isError: true, content: [{ type: "text", text: `failed ${link}` }] }),
		line("2026-01-01T10:01:00Z", { role: "toolResult", content: [{ type: "text", text: "http://127.0.0.1:2/api/projects/p2/raw/index.html" }] }),
		line("2026-01-01T10:02:00Z", { role: "assistant", content: [{ type: "text", text: link }] }),
		line("2026-01-01T10:03:00Z", { role: "toolResult", content: [{ type: "text", text: `previewUrl ${link}` }] }),
	].join("\n");
	const got = firstResultWith([transcript], link, Date.parse("2026-01-01T09:59:00Z"));
	const none = firstResultWith([transcript.split("\n").slice(0, 3).join("\n")], link, Date.parse("2026-01-01T09:59:00Z"));
	const early = firstResultWith([transcript], link, Date.parse("2026-01-01T10:03:30Z"));
	if (got !== Date.parse("2026-01-01T10:03:00Z") || none !== null || early !== null) {
		console.error(`od-runs selftest failed: got ${got}, without the successful result ${none}, before the run ended ${early}`);
		process.exit(1);
	}
	// A file written while one run went is that run's; while two overlapping runs went, or between runs, nobody's;
	// a run still going takes the later writes, so it overlaps a run that ends after them.
	const windows: Window[] = [
		{ id: "a", startedAt: 10, terminalAt: 20 },
		{ id: "b", startedAt: 15, terminalAt: 40 },
		{ id: "c", startedAt: 50, terminalAt: 60 },
		{ id: "d", startedAt: 55, terminalAt: null },
	];
	const writers = [30, 17, 45, 52, 58, 70].map(t => entryWriter(windows, t));
	if (JSON.stringify(writers) !== JSON.stringify(["b", null, null, "c", null, "d"])) {
		console.error(`od-runs selftest failed: entry writers ${JSON.stringify(writers)}`);
		process.exit(1);
	}
	// The event log keeps the successful edit of the entry file and drops a failed write of it, a write of another
	// file and a shell step.
	const ev = (id: number, timestamp: number, data: object) => JSON.stringify({ id, event: "agent", data, timestamp });
	const log = [
		ev(1, 100, { type: "tool_use", id: "t1", name: "write", input: { path: "index.html", __parseError: "Unterminated string" } }),
		ev(2, 101, { type: "tool_result", toolUseId: "t1", isError: true, content: "not executed" }),
		ev(3, 110, { type: "tool_use", id: "t2", name: "write", input: { path: "notes.md" } }),
		ev(4, 111, { type: "tool_result", toolUseId: "t2", isError: false, content: "ok" }),
		ev(5, 120, { type: "tool_use", id: "t3", name: "bash", input: { command: "cat a b > index.html" } }),
		ev(6, 121, { type: "tool_result", toolUseId: "t3", isError: false, content: "" }),
		ev(7, 130, { type: "status", label: "working" }),
		ev(8, 140, { type: "tool_use", id: "t4", name: "edit", input: { input: "@@:open index.html\n@@:find\na\n@@:rep\nb" } }),
		ev(9, 142, { type: "tool_result", toolUseId: "t4", isError: false, content: "ok" }),
	].join("\n");
	const edits = entryEdits(log, "index.html");
	if (JSON.stringify(edits) !== JSON.stringify([{ at: 140, doneAt: 142 }])) {
		console.error(`od-runs selftest failed: entry edits ${JSON.stringify(edits)}`);
		process.exit(1);
	}
	// When two runs hold the time, the file is the one whose logged edit of it was under way then; nobody's when
	// neither or both had one (an edit after the time, or a shell step, does not count).
	const at = (e: Edit[], f: Edit[]): Window[] => [
		{ id: "e", startedAt: 100, terminalAt: 200, edits: e },
		{ id: "f", startedAt: 120, terminalAt: null, edits: f },
	];
	const shared = [
		entryWriter(at([{ at: 180, doneAt: 181 }], [{ at: 190, doneAt: 191 }]), 180.5),
		entryWriter(at([], [{ at: 150, doneAt: 152 }, { at: 180, doneAt: 181 }]), 180.5),
		entryWriter(at([{ at: 190, doneAt: 191 }], []), 180.5),
		entryWriter(at([{ at: 180, doneAt: 181 }], [{ at: 179, doneAt: 182 }]), 180.5),
		entryWriter(at([], []), 180.5),
	];
	if (JSON.stringify(shared) !== JSON.stringify(["e", "f", null, null, null])) {
		console.error(`od-runs selftest failed: entry writers of overlapping runs ${JSON.stringify(shared)}`);
		process.exit(1);
	}
	console.log("od-runs selftest passed");
	process.exit(0);
}

const [sinceArg, sessionTxt, ...cmdArgs] = process.argv.slice(2);
const since = Date.parse(sinceArg ?? "");
if (!sinceArg || Number.isNaN(since) || !sessionTxt) {
	console.error("usage: bun od-runs.ts SINCE_ISO SESSION_TXT [MCP_COMMAND...] > daemon-runs.json");
	process.exit(1);
}
const transcripts = fs
	.readFileSync(sessionTxt, "utf8")
	.split("\n")
	.filter(l => l.trim() !== "")
	.map(f => fs.readFileSync(f, "utf8"));
if (transcripts.length === 0) {
	console.error(`od-runs: ${sessionTxt} lists no session transcript`);
	process.exit(1);
}
const inTranscript = (s: unknown): boolean => typeof s === "string" && s !== "" && transcripts.some(t => t.includes(s));
const command = cmdArgs.length > 0 ? cmdArgs : ["open-design-mcp"];

const child = Bun.spawn(command, { stdin: "pipe", stdout: "pipe", stderr: "ignore" });
const pending = new Map<number, (msg: Rec) => void>();
function onLine(line: string): void {
	let msg: unknown;
	try {
		msg = JSON.parse(line);
	} catch {
		return;
	}
	if (isRec(msg) && typeof msg.id === "number") pending.get(msg.id)?.(msg);
}
void (async () => {
	let buf = "";
	for await (const chunk of child.stdout.pipeThrough(new TextDecoderStream())) {
		buf += chunk;
		for (let i = buf.indexOf("\n"); i >= 0; i = buf.indexOf("\n")) {
			onLine(buf.slice(0, i));
			buf = buf.slice(i + 1);
		}
	}
})();

let nextId = 1;
function send(msg: object): void {
	child.stdin.write(`${JSON.stringify(msg)}\n`);
	child.stdin.flush();
}
async function request(method: string, params: object): Promise<unknown> {
	const id = nextId++;
	const { promise, resolve, reject } = Promise.withResolvers<unknown>();
	const timer = setTimeout(() => reject(new Error(`${method} got no answer in 120 s`)), 120_000);
	pending.set(id, msg => {
		clearTimeout(timer);
		pending.delete(id);
		if (msg.error) reject(new Error(`${method}: ${JSON.stringify(msg.error)}`));
		else resolve(msg.result);
	});
	send({ jsonrpc: "2.0", id, method, params });
	return promise;
}
async function tool(name: string, args: object): Promise<Rec> {
	const result = await request("tools/call", { name, arguments: args });
	const first = isRec(result) && Array.isArray(result.content) ? result.content[0] : undefined;
	const text = isRec(first) ? first.text : undefined;
	if (!isRec(result) || result.isError || typeof text !== "string")
		throw new Error(`${name}: ${typeof text === "string" ? text : "no text content"}`);
	const value: unknown = JSON.parse(text);
	if (!isRec(value)) throw new Error(`${name}: answer is not an object`);
	return value;
}

const RUN_FIELDS = ["id", "projectId", "clientRequestId", "agentId", "status", "createdAt", "startedAt", "terminalAt"];

try {
	await request("initialize", {
		protocolVersion: "2024-11-05",
		capabilities: {},
		clientInfo: { name: "od-runs", version: "1" },
	});
	send({ jsonrpc: "2.0", method: "notifications/initialized" });
	const listed = (await tool("list_projects", {})).projects;
	if (!Array.isArray(listed)) throw new Error("list_projects: no projects array");
	const projects = listed.filter(isRec).map(p => ({ id: String(p.id), name: String(p.name) }));
	let origin: string | null = null;
	for (const p of projects) {
		const url = (await tool("get_project", { project: p.id })).previewUrl;
		if (typeof url === "string") {
			origin = new URL(url).origin;
			break;
		}
	}
	if (origin === null) throw new Error("no project reports a previewUrl, so the daemon's address is unknown");
	const runs: Rec[] = [];
	// Where the daemon logs each run's events, read only to tell apart runs that overlap the entry file's last write.
	const eventLogs = new Map<string, string>();
	for (const p of projects) {
		const res = await fetch(`${origin}/api/runs?projectId=${encodeURIComponent(p.id)}`);
		if (!res.ok) throw new Error(`GET /api/runs for ${p.id}: HTTP ${res.status}`);
		const body: unknown = await res.json();
		if (!isRec(body) || !Array.isArray(body.runs)) throw new Error(`GET /api/runs for ${p.id}: no runs array`);
		for (const r of body.runs.filter(isRec))
			if (typeof r.createdAt === "number" && r.createdAt >= since) {
				// The daemon may answer a start_run with a strategy task: the requested run plans, and follow-up runs
				// it starts itself (`odnext_` request ids) build the page. Every run of the task lists the task's runs.
				const task = isRec(r.strategyTask) && isRec(r.strategyTask.display) ? r.strategyTask.display : {};
				const ids = Array.isArray(task.runIds) ? task.runIds.filter(x => typeof x === "string") : [];
				if (typeof r.eventsLogPath === "string") eventLogs.set(String(r.id), r.eventsLogPath);
				runs.push({
					...Object.fromEntries(RUN_FIELDS.map(k => [k, r[k] ?? null])),
					inTranscript: inTranscript(r.id) || inTranscript(r.clientRequestId),
					chain: ids.length > 0 ? ids : [r.id],
				});
			}
	}
	// The preview link is the `previewUrl` get_run reports for a succeeded run that left an entry file. A run
	// without one reports only `studioUrl`, a link to the run's conversation in the app, not a rendered page.
	// Follow-up runs of a task the session started are read too, since they carry the task's page.
	// get_run counts only the files the daemon saw the run write: an omp run that built the entry file from parts
	// with a shell step reports no files and no previewUrl while the project's page is the one it wrote. Such a
	// run's link is the project's previewUrl when the entry file's last write falls in this run's time alone, or,
	// when other runs of the project went at that time too, when this run's event log alone shows an edit of the
	// file under way then.
	const named = new Set(runs.filter(r => r.inTranscript === true).map(r => r.id));
	const entryOwner = new Map<string, { writer: string | null; link: string }>();
	for (const r of runs) {
		r.preview = null;
		r.previewSource = null;
		r.previewSeenAt = null;
		const chain = Array.isArray(r.chain) ? r.chain : [];
		if (r.status !== "succeeded" || !chain.some(id => named.has(id))) continue;
		const g = await tool("get_run", { runId: r.id });
		let link = typeof g.previewUrl === "string" ? g.previewUrl : null;
		r.previewSource = link === null ? null : "run";
		if (link === null) {
			const pid = String(r.projectId);
			if (!entryOwner.has(pid)) {
				const p = await tool("get_project", { project: pid });
				const { resolvedDir, entryFile, previewUrl } = p;
				if (typeof resolvedDir === "string" && typeof entryFile === "string" && typeof previewUrl === "string") {
					// Every run of the project counts here, the owner's and failed ones too: any of them may have written it.
					const windows: Window[] = runs
						.filter(x => x.projectId === r.projectId && typeof x.startedAt === "number")
						.map(x => ({
							id: String(x.id),
							startedAt: Number(x.startedAt),
							terminalAt: typeof x.terminalAt === "number" ? x.terminalAt : null,
						}));
					const mtime = fs.statSync(`${resolvedDir}/${entryFile}`, { throwIfNoEntry: false })?.mtimeMs;
					for (const w of windows) {
						const logPath = eventLogs.get(w.id);
						if (logPath !== undefined) w.edits = entryEdits(await Bun.file(logPath).text(), entryFile);
					}
					entryOwner.set(pid, { writer: mtime === undefined ? null : entryWriter(windows, mtime), link: previewUrl });
				}
			}
			const owner = entryOwner.get(pid);
			if (owner !== undefined && owner.writer === r.id) {
				link = owner.link;
				r.previewSource = "entry-file";
			}
		}
		r.preview = link;
		// The link is the project's, the same for every run in it: only a result after this run ended shows its page.
		if (link !== null) r.previewSeenAt = firstResultWith(transcripts, link, Number(r.terminalAt));
	}
	runs.sort((a, b) => (a.createdAt as number) - (b.createdAt as number));
	const used = new Set(runs.map(r => r.projectId));
	const out = {
		since: new Date(since).toISOString(),
		origin,
		projects: projects.filter(p => used.has(p.id)).map(p => ({ id: p.id, name: p.name })),
		runs,
	};
	console.log(JSON.stringify(out, null, 2));
	child.kill();
	process.exit(0);
} catch (err) {
	console.error(`od-runs: ${err instanceof Error ? err.message : String(err)}`);
	child.kill();
	process.exit(1);
}
