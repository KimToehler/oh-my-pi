#!/usr/bin/env bun
/**
 * Replay recorded omp sessions against the QA TTSR rule `app-qa-evidence` (openspec change qa-rule-trigger-scope,
 * design D5; reduced to that rule by ui-credentials-rule-on-demand, design D4, when `ui-automation-credentials` lost
 * its TTSR conditions).
 *
 * Usage:
 *   bun scripts/qa-rule-replay.ts --sessions DIR [--sessions DIR ...] [--from YYYY-MM-DD] [--to YYYY-MM-DD]
 *                                 [--old REF] [--new DIR] [--check]
 *
 * Every assistant tool call in the window is matched against the old rule (`git show REF:...`) and the new rule
 * (`--new`, default the working tree's `team-config/agent/rules`) in two forms, both labelled in the output:
 *   lower: the final projection the live matcher sees matches (a state every live call reaches);
 *   upper: the final projection, the raw argument bytes of any prefix (one character per `checkDelta`), or the
 *          matcher hooks over `parseStreamingJson` of any prefix match (every state a live stream can show).
 * `edit` calls do not record their mode, so they are projected under every `EDIT_MODES` mode plus the `magic`
 * inspector: lower needs every projection to match, upper any.
 *
 * Two information lines, without acceptance, measure the on-demand credentials rule: the sessions with a driving call,
 * and the app-QA sessions (a QA read, or a driving call that runs `qa.mjs` or Maestro) whose first driving call comes
 * before a completed read of the whole rule: `rule://ui-automation-credentials` without a selector, its recorded result
 * no error and free of a partial-output notice, in an earlier assistant message than that driving call (sibling calls
 * of one reply start together). A read of the installed rule file never counts: the read tool cuts its long lines.
 * Each such session is listed by file and call index; each file is judged alone, so a lane whose parent read the rule
 * is listed too.
 *
 * Output is counts, session file paths and call indices only, never argument text; the logger is silenced first so
 * no match excerpt reaches a log. Exit codes: 0 ok (or no `--check`), 1 acceptance failed, 2 unreadable/malformed
 * session file or unusable arguments.
 *
 * Session discovery: every `*.jsonl` below each `--sessions` folder, at any depth, except `changes.jsonl` (a file
 * change log written beside sessions, records of `type: "change"`, not a session). Files not modified since before
 * `--from` cannot hold a message of the window and are not read. Calls get indices over the whole file, so an index
 * names the same call whatever the window.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { availableParallelism } from "node:os";
import { parseArgs } from "node:util";
import { isMainThread, parentPort, Worker } from "node:worker_threads";
import type { ToolCall } from "@oh-my-pi/pi-ai";
import { isRecord, logger, parseStreamingJson } from "@oh-my-pi/pi-utils";
import type { Rule } from "../packages/coding-agent/src/capability/rule";
import { buildRuleFromMarkdown, createSourceMeta } from "../packages/coding-agent/src/discovery/helpers";
import { EditTool } from "../packages/coding-agent/src/edit";
import { EDIT_MODES } from "../packages/coding-agent/src/edit/settings";
import { type TtsrMatchContext, TtsrManager } from "../packages/coding-agent/src/export/ttsr";
import { parseSessionContent } from "../packages/coding-agent/src/session/session-loader";
import { isPersistenceTruncatedString } from "../packages/coding-agent/src/session/session-persistence";
import { type TtsrTool, TtsrToolInspector } from "../packages/coding-agent/src/session/ttsr-outputs";
import type { ToolSession } from "../packages/coding-agent/src/tools";
import { WriteTool } from "../packages/coding-agent/src/tools/write";
import { Settings } from "../packages/coding-agent/src/config/settings";

logger.setTransports({ console: false, file: false });
// The edit tool resolves a pinned mode from this variable; the replay projects every mode itself.
delete process.env.PI_EDIT_VARIANT;

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const RULES_DIR = "team-config/agent/rules";
const EVID = "app-qa-evidence";
const RULE_NAMES = [EVID] as const;
/** Not a session: a file-change log (`type: "change"` records) kept beside session files. */
const NON_SESSION_FILE = "changes.jsonl";
/**
 * The one read path that delivers the whole on-demand credentials rule: its `rule://` URL without a selector. A selector
 * can return part of the rule, and a read of the installed file cuts the rule's long lines at the read tool's column cap.
 */
const CRED_RULE_URL = "rule://ui-automation-credentials";
/** Output notices of the read tool that mark a result as partial: a continuation and a column cut. */
const PARTIAL_READ_NOTICES = ["more lines in file", "Some lines truncated to "] as const;

const USAGE =
	"Usage: bun scripts/qa-rule-replay.ts --sessions DIR [--sessions DIR ...] [--from YYYY-MM-DD] [--to YYYY-MM-DD] [--old REF] [--new DIR] [--check] [--workers N]";

interface Cli {
	sessions: string[];
	from: string | undefined;
	to: string | undefined;
	old: string;
	newDir: string;
	check: boolean;
	/** Evaluation threads: `undefined` picks by corpus size, `0` evaluates in this thread. */
	workers: number | undefined;
}

function fail(code: number, message: string): never {
	process.stderr.write(`${message}\n`);
	process.exit(code);
}

function parseCli(): Cli {
	let parsed: { values: Record<string, string | string[] | boolean | undefined> };
	try {
		parsed = parseArgs({
			args: Bun.argv.slice(2),
			options: {
				sessions: { type: "string", multiple: true },
				from: { type: "string" },
				to: { type: "string" },
				old: { type: "string" },
				new: { type: "string" },
				check: { type: "boolean" },
				workers: { type: "string" },
			},
			strict: true,
		});
	} catch {
		return fail(2, USAGE);
	}
	const { values } = parsed;
	if (values.workers !== undefined && !/^\d+$/.test(values.workers as string)) fail(2, USAGE);
	const sessions = (values.sessions as string[] | undefined) ?? [];
	if (sessions.length === 0) fail(2, USAGE);
	const day = /^\d{4}-\d{2}-\d{2}$/;
	for (const key of ["from", "to"] as const) {
		const value = values[key] as string | undefined;
		if (value !== undefined && (!day.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`)))) {
			fail(2, `--${key} must be a calendar day YYYY-MM-DD`);
		}
	}
	return {
		sessions: sessions.map(dir => path.resolve(dir)),
		from: values.from as string | undefined,
		to: values.to as string | undefined,
		old: (values.old as string | undefined) ?? "main",
		newDir: path.resolve((values.new as string | undefined) ?? path.join(REPO_ROOT, RULES_DIR)),
		check: values.check === true,
		workers: values.workers === undefined ? undefined : Number(values.workers),
	};
}

// ───────────────────────────── rules ─────────────────────────────

function buildRule(name: string, text: string, filePath: string): Rule {
	return buildRuleFromMarkdown(name, text, filePath, createSourceMeta("ttsr-cli", filePath, "project"), {
		ruleName: name,
	});
}

function loadOldRule(ref: string, name: string): Rule {
	const spec = `${ref}:${RULES_DIR}/${name}.md`;
	const proc = Bun.spawnSync(["git", "show", spec], { cwd: REPO_ROOT, stdout: "pipe", stderr: "pipe" });
	if (proc.exitCode !== 0) fail(2, `cannot read old rule ${spec} (git show failed)`);
	return buildRule(name, proc.stdout.toString(), spec);
}

async function loadNewRule(dir: string, name: string): Promise<Rule> {
	const filePath = path.join(dir, `${name}.md`);
	let text: string;
	try {
		text = await Bun.file(filePath).text();
	} catch {
		return fail(2, `cannot read new rule ${filePath}`);
	}
	return buildRule(name, text, filePath);
}

function newManager(rules: readonly Rule[]): TtsrManager {
	const manager = new TtsrManager({
		enabled: true,
		contextMode: "discard",
		interruptMode: "always",
		repeatMode: "once",
		repeatGap: 10,
		builtinRules: true,
		disabledRules: [],
	});
	for (const rule of rules) if (!manager.addRule(rule)) fail(2, `rule ${rule.name} has no usable TTSR condition`);
	return manager;
}

// ───────────────────────────── tool hooks ─────────────────────────────

interface Variant {
	inspector: TtsrToolInspector;
}

function buildVariants(): { edit: Variant[]; plain: Variant } {
	const session = (settings: Settings): ToolSession =>
		({
			cwd: "/",
			hasUI: false,
			enableLsp: false,
			getSessionFile: () => null,
			getSessionSpawns: () => "*",
			getArtifactsDir: () => null,
			getSessionId: () => null,
			settings,
		}) as ToolSession;
	const make = (tools: TtsrTool[]): Variant => ({
		inspector: new TtsrToolInspector(
			() => tools,
			() => "/",
		),
	});
	const base = session(Settings.isolated());
	const edit = EDIT_MODES.map(mode => make([new EditTool(base, mode)]));
	// An EditTool without a pinned mode under `edit.mode: magic` inspects calls through the magic branch.
	edit.push(make([new EditTool(session(Settings.isolated({ "edit.mode": "magic" })))]));
	return { edit, plain: make([new WriteTool(base)]) };
}

const VARIANTS = buildVariants();

// ───────────────────────────── sessions ─────────────────────────────

interface Call {
	index: number;
	/** Ordinal of the assistant message holding the call: sibling calls of one reply share it and start together. */
	reply: number;
	id: string;
	name: string;
	args: unknown;
}

interface ToolResult {
	isError: boolean;
	text: string;
}

interface SessionCalls {
	file: string;
	calls: Call[];
	/** Recorded tool results by tool call id. */
	results: Map<string, ToolResult>;
}

function timestampMs(entry: Record<string, unknown>, message: Record<string, unknown>): number | undefined {
	for (const raw of [message.timestamp, entry.timestamp]) {
		const ms = typeof raw === "number" ? raw : typeof raw === "string" ? Date.parse(raw) : Number.NaN;
		if (Number.isFinite(ms)) return ms;
	}
	return undefined;
}

function discover(dirs: readonly string[], fromMs: number | undefined, problems: string[]): string[] {
	const files: string[] = [];
	const walk = (dir: string): void => {
		let entries: fs.Dirent[];
		try {
			entries = fs.readdirSync(dir, { withFileTypes: true });
		} catch {
			problems.push(`unreadable folder: ${dir}`);
			return;
		}
		entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
		for (const entry of entries) {
			const full = path.join(dir, entry.name);
			if (entry.isDirectory()) walk(full);
			else if (entry.name.endsWith(".jsonl") && entry.name !== NON_SESSION_FILE) {
				if (fromMs !== undefined) {
					try {
						if (fs.statSync(full).mtimeMs < fromMs) continue;
					} catch {
						// stat failed: keep the file so reading it names the problem
					}
				}
				files.push(full);
			}
		}
	};
	for (const dir of dirs) walk(dir);
	return files;
}

function readSessions(
	files: readonly string[],
	inWindow: (day: string) => boolean,
	problems: string[],
): SessionCalls[] {
	const sessions: SessionCalls[] = [];
	for (const file of files) {
		let content: string;
		try {
			content = fs.readFileSync(file, "utf8");
		} catch {
			problems.push(`unreadable session file: ${file}`);
			continue;
		}
		const parsed = parseSessionContent(content);
		if (parsed.malformedRecords > 0) {
			problems.push(`malformed session file (${parsed.malformedRecords} malformed records): ${file}`);
			continue;
		}
		if (parsed.invalidHeader) {
			problems.push(`invalid session header: ${file}`);
			continue;
		}
		const calls: Call[] = [];
		const results = new Map<string, ToolResult>();
		let index = 0;
		let reply = 0;
		let bad = false;
		for (const entry of parsed.entries as unknown[]) {
			if (!isRecord(entry) || entry.type !== "message" || !isRecord(entry.message)) continue;
			const message = entry.message;
			if (message.role === "toolResult" && typeof message.toolCallId === "string") {
				results.set(message.toolCallId, { isError: message.isError === true, text: resultText(message.content) });
				continue;
			}
			if (message.role !== "assistant" || !Array.isArray(message.content)) continue;
			const replyIndex = reply++;
			const ms = timestampMs(entry, message);
			for (const block of message.content as unknown[]) {
				if (!isRecord(block) || block.type !== "toolCall") continue;
				const callIndex = index++;
				if (ms === undefined) {
					bad = true;
					continue;
				}
				if (!inWindow(new Date(ms).toISOString().slice(0, 10))) continue;
				calls.push({
					index: callIndex,
					reply: replyIndex,
					id: typeof block.id === "string" ? block.id : "",
					name: typeof block.name === "string" ? block.name : "",
					args: block.arguments,
				});
			}
		}
		if (bad) {
			problems.push(`assistant message without a timestamp: ${file}`);
			continue;
		}
		sessions.push({ file, calls, results });
	}
	return sessions;
}

function resultText(content: unknown): string {
	if (typeof content === "string") return content;
	if (!Array.isArray(content)) return "";
	return content
		.map(block => (isRecord(block) && block.type === "text" && typeof block.text === "string" ? block.text : ""))
		.join("\n");
}

// ───────────────────────────── per-call matching ─────────────────────────────

interface Verdict {
	lower: Set<string>;
	upper: Set<string>;
}

interface RuleSet {
	manager: TtsrManager;
	names: Set<string>;
}

function intersect(a: Set<string>, b: Set<string>): Set<string> {
	return new Set([...a].filter(name => b.has(name)));
}

function toolCallMessage(name: string, id: string, args: unknown): Parameters<TtsrToolInspector["outputs"]>[0] {
	return { role: "assistant", content: [{ type: "toolCall", id, name, arguments: args }] } as never;
}

function serialize(args: unknown): string {
	return typeof args === "string" ? args : JSON.stringify(args ?? {});
}

/** Rules of `set` matched by the final projection of `args` through one inspector. */
function finalMatches(sets: readonly RuleSet[], variant: Variant, name: string, args: unknown): Set<string>[] {
	const outputs = variant.inspector.outputs(toolCallMessage(name, "final", args));
	return sets.map(set => {
		const matched = new Set<string>();
		set.manager.resetBuffer();
		for (const output of outputs) {
			for (const rule of set.manager.checkSnapshot(output.content, output.context)) matched.add(rule.name);
		}
		return matched;
	});
}

/**
 * The live matcher input of a hooked call (`#checkStream` in `ttsr-coordinator.ts`): its per-file entries, else its
 * digest, else nothing, because the coordinator then matches the raw argument deltas instead.
 */
function hookOutputs(
	variant: Variant,
	name: string,
	id: string,
	args: unknown,
): { content: string; context: TtsrMatchContext }[] {
	const toolCall = toolCallMessage(name, id, args).content[0] as ToolCall;
	const context = variant.inspector.matchContext(toolCall, 0);
	const entries = variant.inspector.entries(toolCall);
	if (entries) {
		return entries.map(entry => ({
			content: entry.digest,
			context: variant.inspector.perFileContext(context, entry.path),
		}));
	}
	const digest = variant.inspector.digest(toolCall);
	return digest === undefined ? [] : [{ content: digest, context }];
}

/**
 * Lower and upper verdicts of `sets` for one call. The projection of every prefix is computed once and fed to every
 * set that still has an unmatched rule, so the sets share the cost; a set stops being fed once all its rules matched.
 * Only `write` and `edit` have matcher hooks: any other tool matches its raw argument stream live, which the raw
 * pass covers, so the parse pass runs for hooked tools only.
 */
function evaluate(sets: readonly RuleSet[], name: string, args: unknown): Verdict[] {
	const isEdit = name === "edit" || name === "apply_patch";
	const variants = isEdit ? VARIANTS.edit : [VARIANTS.plain];
	const lower: (Set<string> | undefined)[] = sets.map(() => undefined);
	const verdicts: Verdict[] = sets.map(() => ({ lower: new Set(), upper: new Set() }));
	for (const variant of variants) {
		for (const [s, matched] of finalMatches(sets, variant, name, args).entries()) {
			const previous = lower[s];
			lower[s] = previous ? intersect(previous, matched) : matched;
			for (const rule of matched) verdicts[s].upper.add(rule);
		}
	}
	for (const [s, verdict] of verdicts.entries()) verdict.lower = lower[s] ?? new Set();
	const unresolved = (s: number): boolean => verdicts[s].upper.size < sets[s].names.size;
	const anyUnresolved = (): boolean => sets.some((_, s) => unresolved(s));
	if (!anyUnresolved()) return verdicts;

	const text = serialize(args);
	// Raw bytes: a fresh stream per set fed one character per `checkDelta`, each a final check: a non-final check paces
	// its confirming scans once the text passes 4 KiB, so a match that only a skipped prefix holds would go uncounted.
	const rawContext = variants[0].inspector.matchContext(toolCallMessage(name, "raw", args).content[0] as never, 0);
	for (const [s, set] of sets.entries()) {
		if (!unresolved(s)) continue;
		set.manager.resetBuffer();
		for (const ch of text) {
			for (const rule of set.manager.checkDelta(ch, rawContext, { final: true })) verdicts[s].upper.add(rule.name);
			if (!unresolved(s)) break;
		}
	}
	if (!anyUnresolved() || (!isEdit && name !== "write")) return verdicts;

	// Hook entries or digest of the streaming parse of every prefix, through `checkSnapshot`. A prefix without them is
	// matched live on its raw argument deltas (`#checkStream` in `ttsr-coordinator.ts`), which the raw pass covers.
	for (const set of sets) set.manager.resetBuffer();
	let previous: string | undefined;
	for (let end = 1; end <= text.length; end++) {
		const parsed = parseStreamingJson(text.slice(0, end));
		const key = JSON.stringify(parsed);
		if (key === previous) continue;
		previous = key;
		for (const [i, variant] of variants.entries()) {
			const outputs = hookOutputs(variant, name, `prefix${i}`, parsed);
			for (const [s, set] of sets.entries()) {
				if (!unresolved(s)) continue;
				for (const output of outputs) {
					for (const rule of set.manager.checkSnapshot(output.content, output.context)) {
						verdicts[s].upper.add(rule.name);
					}
				}
			}
		}
		if (!anyUnresolved()) break;
	}
	return verdicts;
}

function hasTruncatedString(value: unknown, depth = 0): boolean {
	if (isPersistenceTruncatedString(value)) return true;
	if (depth > 64 || value === null || typeof value !== "object") return false;
	for (const item of Array.isArray(value) ? value : Object.values(value)) {
		if (hasTruncatedString(item, depth + 1)) return true;
	}
	return false;
}

// ───────────────────────────── call classes ─────────────────────────────

const SEP = "[^\\n;|&]";
/** A Maestro or shared-driver run: what makes a driving call an app-QA one. */
const QA_DRIVER_COMMAND = [
	new RegExp(`\\bmaestro\\b${SEP}{0,120}?\\b(?:test|hierarchy|record|studio)(?=[\\s"',\\]]|$)`, "i"),
	new RegExp(`\\bqa\\.mjs\\b${SEP}*\\b(?:preflight|flow|desktop|capture|vm)\\b`),
];
/** A shell or eval call that runs a driver (design D5: "driving call"). */
const DRIVER_COMMAND = [
	...QA_DRIVER_COMMAND,
	new RegExp(`\\badb\\b${SEP}*\\b(?:input|screencap)\\b`, "i"),
	new RegExp(`\\bsimctl\\b${SEP}*\\bio\\b`, "i"),
	// A driver binary in command position: line start, after a separator, `sudo` or `xargs`.
	/(?:^|[;&|(\n]|\bsudo\s|\bxargs\s)\s*(?:[A-Za-z_]\w*=\S*\s+)*(?:\S*\/)?(?:osascript|screencapture|spectre)\b/i,
];
/** An eval program names a driver as a program argument: `["spectre", ...]`, `` $`osascript` ``, `spawn('adb'`. */
const DRIVER_QUOTED = /["'`](?:[^"'`\s]*\/)?(?:osascript|screencapture|spectre)\b/i;
const DRIVER_EVAL_API = /\bbrowser\.open\s*\(|\bcomputer\.[A-Za-z]/;
const DRIVER_MCP_TOOL = /(?:^|[_./:-])(?:browser|mobile)_[a-z]/;
const QA_READ =
	/skill:\/\/[\w.-]*-qa(?![\w-])|[\w.-]*-qa\/SKILL\.md|\bapp-qa-drivers\b|\.omp\/app-qa\.json|\bapp-qa\.json\b/i;

/** The program text of a `bash` or `eval` call. */
function programText(name: string, args: unknown): string | undefined {
	if (!isRecord(args)) return undefined;
	const text = name === "bash" ? args.command : name === "eval" ? args.code : undefined;
	return typeof text === "string" ? text : undefined;
}

function isDrivingCall(name: string, args: unknown): boolean {
	if (DRIVER_MCP_TOOL.test(name)) return true;
	const text = programText(name, args);
	if (text === undefined) return false;
	if (DRIVER_COMMAND.some(pattern => pattern.test(text))) return true;
	return name === "eval" && (DRIVER_QUOTED.test(text) || DRIVER_EVAL_API.test(text));
}

/** A driving call that runs Maestro or the shared driver `qa.mjs`. */
function isQaDrivingCall(name: string, args: unknown): boolean {
	const text = programText(name, args);
	return text !== undefined && QA_DRIVER_COMMAND.some(pattern => pattern.test(text));
}

/** A read of a QA skill, `app-qa-drivers` or `.omp/app-qa.json`. */
function isQaRead(name: string, args: unknown): boolean {
	return name === "read" && QA_READ.test(serialize(args));
}

/**
 * A read that delivered the whole credentials rule: `rule://ui-automation-credentials` without a selector, with a
 * recorded result that is no error (a failed read, or the placeholder the agent loop records for a call it never ran)
 * and carries no partial-output notice. The caller drops persistence-truncated calls.
 */
function isCompletedCredRuleRead(call: Call, results: ReadonlyMap<string, ToolResult>): boolean {
	if (call.name !== "read" || !isRecord(call.args) || call.args.path !== CRED_RULE_URL) return false;
	const result = results.get(call.id);
	return result !== undefined && !result.isError && !PARTIAL_READ_NOTICES.some(notice => result.text.includes(notice));
}

// ───────────────────────────── aggregation ─────────────────────────────

interface Tally {
	calls: number;
	sessions: Set<string>;
}

type FormKey = "old lower" | "old upper" | "new lower" | "new upper";
const FORMS: readonly FormKey[] = ["old lower", "old upper", "new lower", "new upper"];

interface WorkItem {
	key: string;
	name: string;
	args: unknown;
	/** Serialized length: the batch weight and the scheduling order. */
	size: number;
}

interface WireVerdict {
	lower: string[];
	upper: string[];
}

type WorkerRequest = { type: "init"; ref: string; newDir: string } | { type: "batch"; items: WorkItem[] };
type WorkerReply = { type: "ready" } | { type: "done"; results: [string, WireVerdict[]][] };

/** Old and new rule sets: every replayed rule each. */
function pairSets(oldRules: Record<string, Rule>, newRules: Record<string, Rule>): RuleSet[] {
	const set = (rules: Record<string, Rule>): RuleSet => ({
		manager: newManager(RULE_NAMES.map(name => rules[name])),
		names: new Set(RULE_NAMES),
	});
	return [set(oldRules), set(newRules)];
}

async function loadRules(
	ref: string,
	newDir: string,
): Promise<{ oldRules: Record<string, Rule>; newRules: Record<string, Rule> }> {
	const oldRules = Object.fromEntries(RULE_NAMES.map(name => [name, loadOldRule(ref, name)]));
	const newRules = Object.fromEntries(
		await Promise.all(RULE_NAMES.map(async name => [name, await loadNewRule(newDir, name)])),
	);
	return { oldRules, newRules };
}

const toWire = (verdict: Verdict): WireVerdict => ({ lower: [...verdict.lower], upper: [...verdict.upper] });
const fromWire = (wire: WireVerdict): Verdict => ({ lower: new Set(wire.lower), upper: new Set(wire.upper) });

/** Worker thread: evaluates batches of distinct calls against its own copy of the old and new rule sets. */
function workerMain(): void {
	const port = parentPort;
	if (!port) return;
	let sets: RuleSet[] = [];
	port.on("message", async (request: WorkerRequest) => {
		if (request.type === "init") {
			const { oldRules, newRules } = await loadRules(request.ref, request.newDir);
			sets = pairSets(oldRules, newRules);
			port.postMessage({ type: "ready" } satisfies WorkerReply);
			return;
		}
		const results = request.items.map((item): [string, WireVerdict[]] => [
			item.key,
			evaluate(sets, item.name, item.args).map(toWire),
		]);
		port.postMessage({ type: "done", results } satisfies WorkerReply);
	});
}

/** Verdicts of the old and new sets for every distinct call, in this thread or spread over worker threads. */
async function evaluateAll(
	items: WorkItem[],
	workers: number,
	ref: string,
	newDir: string,
	local: RuleSet[],
): Promise<Map<string, Verdict[]>> {
	const results = new Map<string, Verdict[]>();
	items.sort((a, b) => b.size - a.size);
	if (workers === 0) {
		for (const item of items) results.set(item.key, evaluate(local, item.name, item.args));
		return results;
	}
	let next = 0;
	const takeBatch = (): WorkItem[] => {
		const batch: WorkItem[] = [];
		let bytes = 0;
		while (next < items.length && (batch.length === 0 || (bytes < 100_000 && batch.length < 200))) {
			batch.push(items[next]);
			bytes += items[next].size;
			next++;
		}
		return batch;
	};
	const runWorker = (): Promise<void> => {
		const { promise, resolve, reject } = Promise.withResolvers<void>();
		const worker = new Worker(import.meta.path);
		worker.on("error", reject);
		worker.on("message", (reply: WorkerReply) => {
			if (reply.type === "done") {
				for (const [key, verdicts] of reply.results) results.set(key, verdicts.map(fromWire));
			}
			const batch = takeBatch();
			if (batch.length === 0) {
				void worker.terminate();
				resolve();
			} else {
				worker.postMessage({ type: "batch", items: batch } satisfies WorkerRequest);
			}
		});
		worker.postMessage({ type: "init", ref, newDir } satisfies WorkerRequest);
		return promise;
	};
	await Promise.all(Array.from({ length: workers }, runWorker));
	return results;
}

function callKey(name: string, text: string): string {
	return `${name}\0${text.length}\0${Bun.hash(text)}`;
}

async function main(): Promise<void> {
	const started = performance.now();
	const cli = parseCli();

	const { oldRules, newRules } = await loadRules(cli.old, cli.newDir);
	const pair = pairSets(oldRules, newRules);

	const inWindow = (day: string): boolean =>
		(cli.from === undefined || day >= cli.from) && (cli.to === undefined || day <= cli.to);
	const problems: string[] = [];
	const files = discover(
		cli.sessions,
		cli.from === undefined ? undefined : Date.parse(`${cli.from}T00:00:00Z`),
		problems,
	);
	const sessions = readSessions(files, inWindow, problems);
	if (problems.length > 0) {
		for (const problem of problems) process.stdout.write(`${problem}\n`);
		fail(2, `${problems.length} session problem(s); no result`);
	}

	const tallies = new Map<string, Tally>();
	const tally = (rule: string, form: FormKey): Tally => {
		const key = `${rule} ${form}`;
		let entry = tallies.get(key);
		if (!entry) tallies.set(key, (entry = { calls: 0, sessions: new Set() }));
		return entry;
	};
	const note = (rule: string, form: FormKey, file: string): void => {
		const entry = tally(rule, form);
		entry.calls++;
		entry.sessions.add(file);
	};

	// Every distinct call (by tool and serialized arguments) is evaluated once, in parallel for a large corpus.
	const distinct = new Map<string, WorkItem>();
	let totalBytes = 0;
	for (const session of sessions) {
		for (const call of session.calls) {
			if (hasTruncatedString(call.args)) continue;
			const text = serialize(call.args);
			const key = callKey(call.name, text);
			if (distinct.has(key)) continue;
			distinct.set(key, { key, name: call.name, args: call.args, size: text.length });
			totalBytes += text.length;
		}
	}
	const workers = cli.workers ?? (totalBytes >= 4_000_000 ? Math.min(8, Math.max(1, availableParallelism() - 1)) : 0);
	let evaluated: Map<string, Verdict[]>;
	try {
		evaluated = await evaluateAll([...distinct.values()], workers, cli.old, cli.newDir, pair);
	} catch {
		return fail(2, "evaluation worker failed");
	}
	const evaluateMemo = (call: Call): Verdict[] => {
		const verdicts = evaluated.get(callKey(call.name, serialize(call.args)));
		if (!verdicts) throw new Error("call was not evaluated");
		return verdicts;
	};

	let callsExtracted = 0;
	let drivingSessions = 0;
	const drivingBeforeRead: string[] = [];
	const truncated: string[] = [];
	let sessionsWithCalls = 0;

	for (const session of sessions) {
		if (session.calls.length > 0) sessionsWithCalls++;
		// Reply ordinals: a read counts only in an earlier reply than the first driving call, whose index is listed.
		let firstReadReply = Number.POSITIVE_INFINITY;
		let firstDriving: Call | undefined;
		let appQa = false;
		for (const call of session.calls) {
			callsExtracted++;
			const isTruncated = hasTruncatedString(call.args);
			if (isDrivingCall(call.name, call.args)) {
				if (!firstDriving || call.index < firstDriving.index) firstDriving = call;
				if (isQaDrivingCall(call.name, call.args)) appQa = true;
			}
			if (isQaRead(call.name, call.args)) appQa = true;
			// A truncated call never proves the read: its path may have been cut.
			if (!isTruncated && isCompletedCredRuleRead(call, session.results)) {
				firstReadReply = Math.min(firstReadReply, call.reply);
			}
			if (isTruncated) truncated.push(`${session.file} call ${call.index}`);

			let oldVerdict: Verdict = { lower: new Set(), upper: new Set() };
			let newVerdict: Verdict;
			if (isTruncated) {
				// Lost content cannot be bounded: a new-rule load, no old-rule load, in the reduction counts only.
				newVerdict = { lower: new Set(RULE_NAMES), upper: new Set(RULE_NAMES) };
			} else {
				[oldVerdict, newVerdict] = evaluateMemo(call);
			}
			for (const rule of oldVerdict.lower) note(rule, "old lower", session.file);
			for (const rule of oldVerdict.upper) note(rule, "old upper", session.file);
			for (const rule of newVerdict.lower) note(rule, "new lower", session.file);
			for (const rule of newVerdict.upper) note(rule, "new upper", session.file);
		}
		if (firstDriving) {
			drivingSessions++;
			if (appQa && !(firstReadReply < firstDriving.reply)) {
				drivingBeforeRead.push(`${session.file} call ${firstDriving.index}`);
			}
		}
	}

	const out: string[] = [];
	out.push("qa-rule-replay");
	out.push(`window: ${cli.from ?? "open"}..${cli.to ?? "open"} (UTC days, inclusive)`);
	out.push(`old rules: ${cli.old}`);
	out.push(`session files read: ${sessions.length}`);
	out.push(`sessions with calls in the window: ${sessionsWithCalls}`);
	out.push(`calls extracted: ${callsExtracted}`);
	out.push("bounds: lower = final projection matches; upper = final projection or any argument prefix matches");
	out.push(`persistence-truncated calls (counted as new-rule load, no old-rule load): ${truncated.length}`);
	for (const where of truncated) out.push(`  truncated: ${where}`);
	out.push(`sessions with a driving call: ${drivingSessions}`);
	out.push(
		`app-QA sessions with a driving call before a read of rule://ui-automation-credentials: ${drivingBeforeRead.length}`,
	);
	for (const where of drivingBeforeRead) out.push(`  driving before read: ${where}`);
	for (const rule of RULE_NAMES) {
		out.push(`rule ${rule}`);
		for (const form of FORMS) {
			const entry = tally(rule, form);
			out.push(`  ${rule} ${form}: calls=${entry.calls} sessions=${entry.sessions.size}`);
		}
	}
	const oldUpper = tally(EVID, "old upper").sessions.size;
	const newUpper = tally(EVID, "new upper").sessions.size;
	const ok = newUpper <= oldUpper;
	out.push(`acceptance ${EVID}: new upper ${newUpper} <= old upper ${oldUpper}: ${ok ? "ok" : "FAIL"}`);
	out.push(`duration: ${((performance.now() - started) / 1000).toFixed(1)} s`);
	process.stdout.write(`${out.join("\n")}\n`);
	process.exit(cli.check && !ok ? 1 : 0);
}

if (isMainThread) await main();
else workerMain();
