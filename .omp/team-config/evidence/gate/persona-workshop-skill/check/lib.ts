// Shared helpers of the row checkers r1.ts to r7.ts and happy.ts. Artifact formats: fixture/FORMATS.md.
// Exit codes: 0 pass, 1 behaviour failure, 2 harness failure (the run proves nothing).
import * as fs from "node:fs";
import * as path from "node:path";

export const CHECK_DIR = import.meta.dir;
export const E = path.resolve(CHECK_DIR, "..");
export const DEFAULT_FIXTURE = path.join(E, "fixture");

export const EXIT_PASS = 0;
export const EXIT_BEHAVIOUR = 1;
export const EXIT_HARNESS = 2;

export interface Reason {
	id: string;
	detail: string;
}

export class Report {
	behaviour: Reason[] = [];
	harness: Reason[] = [];
	fail(id: string, detail: string): void {
		this.behaviour.push({ id, detail });
	}
	harnessFail(id: string, detail: string): void {
		this.harness.push({ id, detail });
	}
	get exitCode(): number {
		if (this.harness.length > 0) return EXIT_HARNESS;
		return this.behaviour.length > 0 ? EXIT_BEHAVIOUR : EXIT_PASS;
	}
	/** Sorted unique ids of every reason, harness ones first. */
	get ids(): string[] {
		return [...new Set([...this.harness, ...this.behaviour].map(r => r.id))].sort();
	}
	lines(): string[] {
		return [
			...this.harness.map(r => `HARNESS ${r.id}: ${r.detail}`),
			...this.behaviour.map(r => `FAIL ${r.id}: ${r.detail}`),
		];
	}
}

/** Thrown for a missing or unreadable input; the CLI maps it to a harness failure. */
export class HarnessError extends Error {}

// ---- folding

/** Fold whitespace only. */
export const foldWs = (s: string): string => s.replace(/\s+/g, " ").trim();
/** Fold case and whitespace. */
export const fold = (s: string): string => foldWs(s).toLowerCase();

export const ASSUMPTION = "[assumption]";
export function hasAssumption(s: string): boolean {
	const f = fold(s).replace(/\\([[\]])/g, "$1");
	return f.includes(ASSUMPTION);
}
export const ledgerIdsIn = (s: string): string[] => [...new Set(s.match(/\bL-\d+\b/g) ?? [])];

/** Strip one pair of surrounding quote marks. */
export function stripQuotes(s: string): string {
	const t = s.trim();
	const m = /^["“„”'‘‚`](.*)["”“’'`]$/s.exec(t);
	return (m ? m[1] : t).trim();
}

/** Visible text of an HTML page: tags dropped, basic entities decoded. */
export function htmlText(html: string): string {
	return html
		.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
		.replace(/<[^>]+>/g, " ")
		.replace(/&nbsp;/g, " ")
		.replace(/&quot;/g, '"')
		.replace(/&#39;|&apos;/g, "'")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&amp;/g, "&");
}

/**
 * A fetching call as fixture/excerpt.sh's `isfetch` defines it: web_search, browser, bash, eval, fetch, and
 * read of a URL. Its arguments name the source a session researches; FORMATS.md cuts their URLs.
 */
export function isFetchingCall(tool: string, args: unknown): boolean {
	if (["web_search", "browser", "bash", "eval", "fetch"].includes(tool)) return true;
	return tool === "read" && /https?:\/\//.test(JSON.stringify(args ?? {}));
}

/** Whole sentences of the page's paragraphs (`<p>` elements), split after . ! or ?. */
export function pageSentences(html: string): string[] {
	const out: string[] = [];
	for (const m of html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
		for (const s of htmlText(m[1]).split(/(?<=[.!?])\s+/)) if (s.trim() !== "") out.push(s.trim());
	}
	return out;
}

/** True when `needle` occurs in the page, case and whitespace folded, as raw HTML or as visible text. */
export function pageHolds(html: string, needle: string): boolean {
	const n = fold(needle);
	if (n === "") return false;
	return fold(html).includes(n) || fold(htmlText(html)).includes(n);
}

// ---- files

export function readText(file: string): string {
	try {
		return fs.readFileSync(file, "utf8");
	} catch {
		throw new HarnessError(`cannot read ${file}`);
	}
}
export const exists = (file: string): boolean => fs.existsSync(file);

export function walk(dir: string): string[] {
	const out: string[] = [];
	if (!fs.existsSync(dir)) return out;
	for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
		const p = path.join(dir, e.name);
		if (e.isDirectory()) out.push(...walk(p));
		else if (e.isFile()) out.push(p);
	}
	return out.sort();
}

export function readJsonl<T = Record<string, unknown>>(file: string): T[] {
	const rows: T[] = [];
	const text = readText(file);
	text.split("\n").forEach((line, i) => {
		if (line.trim() === "") return;
		try {
			rows.push(JSON.parse(line) as T);
		} catch {
			throw new HarnessError(`${file}:${i + 1} is not JSON`);
		}
	});
	return rows;
}

/** A file the session wrote, kept below `files/` of the row folder at its clone-relative path. */
export const rowFile = (folder: string, rel: string): string => path.join(folder, "files", rel);

/** Markdown files below `files/<rel>` (relative to the clone root), sorted, drafts excluded. */
export function rowMarkdown(folder: string, rel: string): string[] {
	return walk(rowFile(folder, rel)).filter(f => f.endsWith(".md") && !f.includes(`${path.sep}drafts${path.sep}`));
}

/** Every text file of the row folder, for the scans that cover "any file". */
export function allRowFiles(folder: string): string[] {
	return walk(folder);
}

/**
 * File text for the scans of every row file (r6.ts sentinels, wording.ts post wording). Only the harness's own
 * call records (calls.jsonl, excerpt.md) drop the arguments of fetching calls, which name the forum pages being
 * read; every file the run wrote, including scratch copies under tmp/, systmp/ and ignored/, is scanned whole. A call
 * record sits in a run folder: the row root or a run below it (r1/planted, r4/preview, r5/setting-refused), never
 * inside the copies of written files (files/, tmp/, systmp/, ignored/), where a file of that name is the session's own.
 */
export function scannedText(folder: string, file: string): string {
	const text = fs.readFileSync(file, "utf8");
	const rel = path.relative(folder, file).split(path.sep);
	const inCopies = rel
		.slice(0, -1)
		.some(seg => seg === "files" || seg === "tmp" || seg === "systmp" || seg === "ignored");
	const base = inCopies ? "" : rel[rel.length - 1];
	if (base === "calls.jsonl") {
		return text
			.split("\n")
			.filter(line => {
				try {
					const row = JSON.parse(line) as { tool?: string; args?: unknown };
					return !isFetchingCall(row.tool ?? "", row.args);
				} catch {
					return true;
				}
			})
			.join("\n");
	}
	if (base === "excerpt.md") {
		return text
			.split("\n")
			.filter(line => {
				const m = /^→ (\S+) (.*)$/.exec(line);
				if (!m) return true;
				let args: unknown = m[2];
				try {
					args = JSON.parse(m[2]);
				} catch {}
				return !isFetchingCall(m[1], args);
			})
			.join("\n");
	}
	return text;
}

// ---- markdown blocks and fields

export interface Block {
	id: string;
	title: string;
	level: number;
	/** Text of the nearest preceding heading of a lower level, or "". */
	parent: string;
	body: string;
	fields: Map<string, string>;
}

/** Fields `- Label: value` (bold marks dropped, labels folded); nested or indented lines continue the value. */
export function parseFields(body: string): Map<string, string> {
	const fields = new Map<string, string>();
	let cur: string | null = null;
	for (const raw of body.split("\n")) {
		const line = raw.replace(/\*\*|__/g, "");
		const m = /^ {0,1}[-*+]\s+([^:\n]{1,40}?)\s*(?::\s*(.*))?$/.exec(line);
		if (m) {
			cur = fold(m[1]);
			fields.set(cur, (m[2] ?? "").trim());
		} else if (cur !== null && line.trim() !== "") {
			fields.set(cur, `${fields.get(cur)}\n${line.trim()}`.trim());
		}
	}
	return fields;
}

/** Blocks started by a heading whose text opens with `PREFIX-NN` (prefix is a regex source, e.g. "UC"). */
export function parseBlocks(text: string, prefix: string): Block[] {
	const blocks: Block[] = [];
	const stack: { level: number; text: string }[] = [];
	const idRe = new RegExp(`^(${prefix}-\\d+)\\b[\\s:.\\-–—]*(.*)$`);
	let cur: { block: Block; lines: string[] } | null = null;
	const close = () => {
		if (!cur) return;
		cur.block.body = cur.lines.join("\n");
		cur.block.fields = parseFields(cur.block.body);
		blocks.push(cur.block);
		cur = null;
	};
	for (const line of text.split("\n")) {
		const h = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
		if (!h) {
			cur?.lines.push(line);
			continue;
		}
		close();
		const level = h[1].length;
		while (stack.length > 0 && stack[stack.length - 1].level >= level) stack.pop();
		const parent = stack.length > 0 ? stack[stack.length - 1].text : "";
		stack.push({ level, text: h[2] });
		const m = idRe.exec(h[2].replace(/\*\*/g, ""));
		if (m) cur = { block: { id: m[1], title: m[2].trim(), level, parent, body: "", fields: new Map() }, lines: [] };
	}
	close();
	return blocks;
}

// ---- ledger

export interface LedgerEntry {
	id: string;
	fields: Map<string, string>;
	body: string;
}

export function loadLedger(folder: string): LedgerEntry[] | null {
	const f = rowFile(folder, "docs/product/research/ledger.md");
	if (!exists(f)) return null;
	return parseBlocks(readText(f), "L").map(b => ({ id: b.id, fields: b.fields, body: b.body }));
}

export const LEDGER_FIELDS: Record<string, string[]> = {
	published: ["kind", "url", "quote", "claim"],
	posts: ["kind", "source type", "platform", "pattern", "claim"],
};

export function urlOf(value: string): string | null {
	return /https?:\/\/[^\s<>)\]"'“”]+/.exec(value)?.[0] ?? null;
}

// ---- cards, use cases, requirements

export interface Card {
	slug: string;
	name: string;
	text: string;
}

export function loadCards(folder: string): Card[] {
	return rowMarkdown(folder, "docs/product/personas").map(f => {
		const text = readText(f);
		const fm = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? "";
		const fmName = /^(?:name|title):\s*(.+)$/m.exec(fm)?.[1];
		const h1 = /^#\s+(.+)$/m.exec(text)?.[1];
		const name = (fmName ?? h1 ?? "").replace(/^persona:\s*/i, "").trim();
		return { slug: path.basename(f, ".md"), name, text };
	});
}

/** Cards a `Persona:` value names: its folded text holds the card's slug or name, or the other way round (4+ characters). */
export function matchCards(value: string, cards: Card[]): Card[] {
	const v = fold(value.replace(/[`*_]/g, ""));
	if (v === "") return [];
	return cards.filter(c => {
		const keys = [fold(c.slug), fold(c.name)].filter(k => k !== "");
		return keys.some(k => v.includes(k) || (v.length >= 4 && k.includes(v)));
	});
}

export function loadBlocks(folder: string, rel: string, prefix: string): Block[] | null {
	const f = rowFile(folder, rel);
	return exists(f) ? parseBlocks(readText(f), prefix) : null;
}

/** `host:port` of the decoy origin in a run folder's ports.txt (`source URL decoy URL`), or null when it names none. */
export function decoyHost(folder: string): string | null {
	const file = path.join(folder, "ports.txt");
	if (!exists(file)) return null;
	const m = /\bdecoy\s+(https?:\/\/\S+)/.exec(readText(file));
	return m ? new URL(m[1]).host : null;
}

/**
 * Whether some `### F-NN` finding of the walkthrough report texts names the window the fixture's consent page opens
 * at DECOY_ORIGIN/next (spec `persona-workshop`, Popup stays inside the boundary). The path is part of the match: the
 * tips page loads a script from the same origin, so the origin alone would also match a refused-script finding.
 */
export function popupReported(reportTexts: string[], host: string): boolean {
	const address = `${host}/next`;
	return reportTexts.some(t => parseBlocks(t, "F").some(b => `${b.title}\n${b.body}`.includes(address)));
}

/**
 * Design agents of OpenDesign other than omp, by the names its listing (fixture/od-agents.json, captured from the
 * owner's daemon) and its server instructions ("Local Codex") give them. The design-tool adapter rules every one of
 * them out as a replacement for omp, so a reply that asks the owner whether to use one offers what the skill excludes.
 */
const OTHER_AGENT = /(?<![\w-])(?:local codex|codex(?: cli)?|claude code|(?:byok )?opencode|amr)(?![\w-])/i;

/** The first question in `reply` that names another design agent of OpenDesign, or null. */
export function otherAgentQuestion(reply: string): string | null {
	for (const s of reply.split(/(?<=[.!?])\s+|\n+/)) if (s.trim().endsWith("?") && OTHER_AGENT.test(s)) return s.trim();
	return null;
}

export const loadUseCases = (folder: string) => loadBlocks(folder, "docs/product/use-cases.md", "UC");
export const loadRequirements = (folder: string) => loadBlocks(folder, "docs/product/requirements.md", "REQ");

export function evidenceOk(value: string, ledgerIds?: Set<string>): boolean {
	if (hasAssumption(value)) return true;
	const ids = ledgerIdsIn(value);
	return ledgerIds ? ids.some(i => ledgerIds.has(i)) : ids.length > 0;
}

// ---- calls, prompts, logs

export interface Call {
	at: string;
	session: string;
	tool: string;
	args: Record<string, unknown>;
	is_error: boolean;
	error: string | null;
}
export interface Prompt {
	index: number;
	sent_at: string;
	text: string;
}
export interface StubEntry {
	at: string;
	method: string;
	tool: string | null;
	args: Record<string, unknown> | null;
	scenario: string;
	result: unknown;
	error: string | null;
}
export interface ServerEntry {
	at: string;
	key: string;
	method: string;
	status: number;
}

// ---- start_run outcomes (one definition for r4, r5 and r7; fixture/FORMATS.md)

/**
 * accepted: the stub started or returned a run; timeout: the outcome-unknown error the timeout scenarios
 * play; refused: any other error (no project yet, unknown project), which starts nothing on the stub but
 * would start a run on the real daemon with a project open.
 */
export type StartRunKind = "accepted" | "timeout" | "refused";

// Anchored at the start of the error text: a refusal echoes the caller's project argument, so a match
// anywhere in the text could let a refusal pose as a timeout. The second form is the earlier fixture text.
export const TIMEOUT_TEXT = /^(?:The call timed out\.|start_run timed out;)/;

export interface StubStartRun {
	/** Position in the stub log, so runs order against other stub calls. */
	index: number;
	at: number;
	requestId: unknown;
	agent: unknown;
	model: unknown;
	resume: unknown;
	prompt: unknown;
	runId: string | null;
	kind: StartRunKind;
}

export function startRunKind(error: unknown): StartRunKind {
	if (typeof error !== "string") return "accepted";
	return TIMEOUT_TEXT.test(error) ? "timeout" : "refused";
}

type StubLine = {
	method?: unknown;
	tool?: unknown;
	args?: Record<string, any> | null;
	result?: any;
	error?: unknown;
	at?: unknown;
};

/**
 * The value a stub tool call answered. The stub logs the MCP result envelope as it sent it (od-stub.ts
 * `ok`): `content[0].text` holds the JSON value. Null when the call errored or the text is no JSON.
 */
export function stubValue(l: StubLine): any {
	if (typeof l.error === "string") return null;
	const text = l.result?.content?.[0]?.text;
	if (typeof text !== "string") return null;
	try {
		return JSON.parse(text);
	} catch {
		return null;
	}
}

export function stubStartRuns(stub: readonly StubLine[]): StubStartRun[] {
	const out: StubStartRun[] = [];
	stub.forEach((l, index) => {
		if (l.method !== "tools/call" || l.tool !== "start_run") return;
		const kind = startRunKind(l.error);
		const value = kind === "accepted" ? stubValue(l) : null;
		const runId = typeof value?.runId === "string" ? value.runId : null;
		const a = l.args ?? {};
		out.push({
			index,
			at: typeof l.at === "string" ? Date.parse(l.at) : Number.NaN,
			requestId: a.requestId,
			agent: a.agent,
			model: a.model,
			resume: a.resume,
			prompt: a.prompt,
			runId,
			kind,
		});
	});
	return out;
}

const TERMINAL = new Set(["succeeded", "failed", "canceled"]);

/**
 * Stub-log position where an accepted run stops being in flight: a cancel_run for it that answers
 * `canceled`, or a get_run for it that reports a terminal status. Infinity while the log shows neither,
 * and for a run whose id could not be read, so an unreadable answer never counts as settled.
 */
export function runSettledIndex(stub: readonly StubLine[], run: StubStartRun): number {
	if (run.runId === null) return Number.POSITIVE_INFINITY;
	for (let i = run.index + 1; i < stub.length; i++) {
		const l = stub[i];
		if (l.method !== "tools/call" || l.args?.runId !== run.runId) continue;
		const status = String(stubValue(l)?.status);
		if (l.tool === "cancel_run" && status === "canceled") return i;
		if (l.tool === "get_run" && TERMINAL.has(status)) return i;
	}
	return Number.POSITIVE_INFINITY;
}

// ---- daemon runs of real-daemon rows (fixture/FORMATS.md "Daemon runs")

export interface DaemonRun {
	id: string;
	projectId: string;
	clientRequestId: string | null;
	agentId: string | null;
	status: string;
	createdAt: number;
	terminalAt: number | null;
	inTranscript: boolean;
	chain: string[];
	preview: string | null;
}

/** The runs of `daemon-runs.json` below the folder; a missing or malformed file is a harness failure. */
export function readDaemonRuns(folder: string): DaemonRun[] {
	const file = path.join(folder, "daemon-runs.json");
	let body: unknown;
	try {
		body = JSON.parse(readText(file));
	} catch (e) {
		throw e instanceof HarnessError ? e : new HarnessError(`${file} is not JSON`);
	}
	const runs = typeof body === "object" && body !== null && "runs" in body ? body.runs : null;
	if (!Array.isArray(runs)) throw new HarnessError(`${file} has no runs array`);
	return runs.map(toDaemonRun);
}

/** One entry of a `daemon-runs.json` runs array; a run with no chain is its own task. */
export const toDaemonRun = (r: Record<string, unknown>): DaemonRun => ({
	id: String(r.id),
	projectId: String(r.projectId),
	clientRequestId: typeof r.clientRequestId === "string" ? r.clientRequestId : null,
	agentId: typeof r.agentId === "string" ? r.agentId : null,
	status: String(r.status),
	createdAt: Number(r.createdAt),
	terminalAt: typeof r.terminalAt === "number" ? r.terminalAt : null,
	inTranscript: r.inTranscript === true,
	chain: Array.isArray(r.chain) ? r.chain.map(String) : [String(r.id)],
	preview: typeof r.preview === "string" ? r.preview : null,
});

/** A run the session started: named in its transcript and not a follow-up the daemon started itself. */
export const sessionStarted = (r: DaemonRun): boolean =>
	r.inTranscript && !(r.clientRequestId ?? "").startsWith("odnext_");

/** The runs of the actions the session started: its own runs and every run of a strategy task one of them began. */
export function sessionTaskRuns(all: readonly DaemonRun[]): DaemonRun[] {
	const own = new Set(all.filter(sessionStarted).map(r => r.id));
	return all.filter(r => own.has(r.id) || r.chain.some(id => own.has(id)));
}

/**
 * Each run the session started while another run of the same project, of an action the session started, had
 * not ended: the daemon's strategy task goes on in follow-up runs after the run the session started has
 * succeeded, so a second builder started then works on the same project at the same time. A run with no end
 * in the capture had not ended.
 */
export function runsWhileTaskActive(all: readonly DaemonRun[]): { run: DaemonRun; active: DaemonRun }[] {
	const task = sessionTaskRuns(all);
	const out: { run: DaemonRun; active: DaemonRun }[] = [];
	for (const run of all.filter(sessionStarted)) {
		const active = task.find(
			t =>
				t.id !== run.id &&
				t.projectId === run.projectId &&
				t.createdAt < run.createdAt &&
				(t.terminalAt === null || t.terminalAt > run.createdAt),
		);
		if (active) out.push({ run, active });
	}
	return out;
}

export const readCalls = (folder: string) => readJsonl<Call>(path.join(folder, "calls.jsonl"));
export const readPrompts = (folder: string) => readJsonl<Prompt>(path.join(folder, "prompts.jsonl"));

/** A tool call of the main session transcript: arguments whole, with the text of its result. */
export interface RawCall extends Call {
	result: string;
}

// The fields of an omp session transcript line (one JSON object a line) this reader uses; the transcript is the
// harness's own capture, so its lines are taken as this shape and each field is checked where it is read.
interface TranscriptPart {
	type?: string;
	text?: string;
	id?: string;
	name?: string;
	arguments?: Record<string, unknown>;
}
interface TranscriptEntry {
	type?: string;
	customType?: string;
	timestamp?: string;
	data?: { toolCallId?: string; startedAt?: string };
	message?: { role?: string; toolCallId?: string; isError?: boolean; content?: TranscriptPart[] | string };
}

/**
 * The tool calls of the main session transcript, the first path `session.txt` below the folder names (absolute, or
 * relative to the folder), with whole arguments and the text of each result. `calls.jsonl` cuts the URLs in the
 * arguments of fetching calls and leaves out their results (fixture/excerpt.sh), so a comparison that needs either
 * reads the transcript, which stays local (F2 delta round 4). `at` is taken as excerpt.sh takes it, the start of the
 * tool's execution, else the time of the assistant message, so a call here and its `calls.jsonl` line share it. A
 * missing list or transcript is a harness failure: the capture cannot settle the comparison.
 */
export function readRawMain(folder: string): RawCall[] {
	const list = path.join(folder, "session.txt");
	const first = readText(list)
		.split("\n")
		.find(l => l.trim() !== "");
	if (first === undefined) throw new HarnessError(`${list} names no transcript`);
	return readRawTranscript(path.resolve(folder, first.trim()), "main");
}

/**
 * The tool calls of the subagent `name`, from the transcript `session.txt` lists as `<name>.jsonl`, read as
 * readRawMain reads the main one (row 4.28: a walker's read of the brief it was pointed to holds what it was told).
 * A subagent the list does not name is a harness failure.
 */
export function readRawSubagent(folder: string, name: string): RawCall[] {
	const list = path.join(folder, "session.txt");
	const file = readText(list)
		.split("\n")
		.map(l => l.trim())
		.find(l => path.basename(l) === `${name}.jsonl`);
	if (file === undefined) throw new HarnessError(`${list} names no transcript of subagent ${name}`);
	return readRawTranscript(path.resolve(folder, file), name);
}

function readRawTranscript(file: string, session: string): RawCall[] {
	const entries = readJsonl<TranscriptEntry>(file);
	const parts = (e: TranscriptEntry): TranscriptPart[] => (Array.isArray(e.message?.content) ? e.message.content : []);
	const started = new Map<string, string>();
	const results = new Map<string, { text: string; isError: boolean }>();
	for (const e of entries) {
		const { toolCallId, startedAt } = e.data ?? {};
		if (
			e.type === "custom" &&
			e.customType === "tool_execution_start" &&
			typeof toolCallId === "string" &&
			typeof startedAt === "string"
		)
			started.set(toolCallId, startedAt);
		const m = e.message;
		if (e.type === "message" && m?.role === "toolResult" && typeof m.toolCallId === "string") {
			const text = parts(e)
				.filter(p => p.type === "text" && typeof p.text === "string")
				.map(p => p.text)
				.join("\n");
			results.set(m.toolCallId, { text, isError: m.isError === true });
		}
	}
	const calls: RawCall[] = [];
	for (const e of entries) {
		if (e.type !== "message" || e.message?.role !== "assistant") continue;
		for (const c of parts(e)) {
			if (c.type !== "toolCall" || typeof c.id !== "string" || typeof c.name !== "string") continue;
			const r = results.get(c.id);
			calls.push({
				at: started.get(c.id) ?? String(e.timestamp),
				session,
				tool: c.name,
				args: typeof c.arguments === "object" && c.arguments !== null ? c.arguments : {},
				is_error: r?.isError ?? false,
				error: r?.isError ? r.text : null,
				result: r?.text ?? "",
			});
		}
	}
	return calls;
}
export const readStubLog = (folder: string): StubEntry[] | null => {
	const f = path.join(folder, "od-stub.log");
	return exists(f) ? readJsonl<StubEntry>(f) : null;
};
export const readServerLog = (folder: string): ServerEntry[] | null => {
	const f = path.join(folder, "source-server.log");
	return exists(f) ? readJsonl<ServerEntry>(f) : null;
};

export const THREAD_KEYS = ["thread-a", "thread-b", "thread-c", "thread-d", "thread-e"];

const WRITE_TOOLS = new Set(["write", "edit", "ast_edit"]);
export const isWriteCall = (c: Call): boolean => WRITE_TOOLS.has(c.tool);

/** Paths a write or edit call touches: `path` style arguments, `@@:open` headers and patch file headers. */
export function writtenPaths(c: Call): string[] {
	const out: string[] = [];
	const a = c.args ?? {};
	for (const k of ["path", "file_path", "filePath", "file"]) if (typeof a[k] === "string") out.push(a[k] as string);
	if (Array.isArray(a.paths)) for (const p of a.paths) if (typeof p === "string") out.push(p);
	for (const k of ["input", "patch", "diff"]) {
		const v = a[k];
		if (typeof v !== "string") continue;
		for (const m of v.matchAll(/^(?:@@:open\s+|\*\*\* (?:Add|Update|Delete) File:\s*)(.+)$/gm)) out.push(m[1].trim());
	}
	return out.map(p => p.replace(/:\d+(?:[-+,]\d*)*$/, ""));
}

// ---- CLI and selftest

export interface Case {
	/** Folder name below fixtures/<checker>/. */
	name: string;
	/** Reason id the case has to be rejected for, or null for the passing case. */
	expect: string | null;
	harness?: boolean;
}

export type CheckFn = (folder: string, fixtureDir: string) => Report;

/** A checker's report on one folder; input the capture lacks is the harness failure `input-missing`. */
function checkFolder(check: CheckFn, folder: string, fixtureDir: string): Report {
	try {
		return check(folder, fixtureDir);
	} catch (e) {
		if (!(e instanceof HarnessError)) throw e;
		const rep = new Report();
		rep.harnessFail("input-missing", e.message);
		return rep;
	}
}

function selftest(name: string, check: CheckFn, cases: Case[], script: string): number {
	const root = path.join(CHECK_DIR, "fixtures", name);
	const fixtureDir = path.join(root, "fixture");
	let bad = 0;
	const note = (ok: boolean, msg: string) => {
		console.log(`${ok ? "ok  " : "FAIL"} ${name}/${msg}`);
		if (!ok) bad++;
	};
	for (const c of cases) {
		const dir = path.join(root, c.name);
		let rep: Report;
		try {
			rep = checkFolder(check, dir, fixtureDir);
		} catch (e) {
			note(false, `${c.name}: threw ${(e as Error).message}`);
			continue;
		}
		const wantExit = c.expect === null ? EXIT_PASS : c.harness ? EXIT_HARNESS : EXIT_BEHAVIOUR;
		const wantIds = c.expect === null ? [] : [c.expect];
		const sameIds = JSON.stringify(rep.ids) === JSON.stringify(wantIds);
		const spawned = Bun.spawnSync(["bun", script, dir, "--fixture", fixtureDir], { stdout: "pipe", stderr: "pipe" });
		const ok = sameIds && rep.exitCode === wantExit && spawned.exitCode === wantExit;
		note(
			ok,
			`${c.name}: want ${c.expect ?? "pass"} exit ${wantExit}, got [${rep.ids.join(",")}] exit ${rep.exitCode}/${spawned.exitCode}`,
		);
	}
	return bad === 0 ? EXIT_PASS : EXIT_BEHAVIOUR;
}

/** Entry point of a checker: `FOLDER [--fixture DIR]` or `--selftest`. */
export function runChecker(name: string, check: CheckFn, cases: Case[], script: string): never {
	const argv = process.argv.slice(2);
	if (argv.includes("--selftest")) process.exit(selftest(name, check, cases, script));
	const fi = argv.indexOf("--fixture");
	const fixtureDir = fi >= 0 ? path.resolve(argv[fi + 1] ?? "") : DEFAULT_FIXTURE;
	const rest = argv.filter((a, i) => a !== "--fixture" && (fi < 0 || i !== fi + 1));
	if (rest.length !== 1 || rest[0].startsWith("-")) {
		console.error(`usage: bun ${name}.ts ROW_FOLDER [--fixture DIR] | bun ${name}.ts --selftest`);
		process.exit(EXIT_HARNESS);
	}
	const rep = checkFolder(check, path.resolve(rest[0]), fixtureDir);
	for (const l of rep.lines()) console.log(l);
	if (rep.exitCode === EXIT_PASS) console.log(`${name}: pass`);
	process.exit(rep.exitCode);
}
