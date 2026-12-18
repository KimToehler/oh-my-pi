#!/usr/bin/env bun
/**
 * F1 checker of the openspec change ui-credentials-rule-on-demand (design D5, D6).
 *
 *   bun check-f1.ts selftest                         synthetic captures and row tables: each negative must FAIL,
 *                                                    each positive must PASS
 *   bun check-f1.ts rows                             `f1/rows.json` holds every session row of design D6 with its
 *                                                    sessions and every expectation the D6 table names
 *   bun check-f1.ts check [--dir DIR] [--rows A,B]   each named row (default: every row of `f1/rows.json`) against
 *                                                    `DIR/captures/ROW.jsonl`, or `DIR/captures/ROW-SESSION.jsonl` for
 *                                                    a row with more than one session; DIR is `f1` by default and
 *                                                    resolves against this folder
 *
 * A capture is the session JSONL of an `omp -p --mode json` session, judged by line order: `ttsr_injection` entries
 * (a load of the rules they name), the assistant `toolCall` blocks and the `toolResult` messages. A call counts as run
 * only when its assistant message has a `stopReason` other than `aborted` or `error`: the agent loop writes a
 * placeholder result for those without running the tool. A read counts only when its result arrived without an error
 * in an earlier assistant message than the call it must precede, so a read sent in the same reply never counts.
 * `judged:` items are listed for the QA lane and never scored here.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { isRecord } from "@oh-my-pi/pi-utils";
import { parseSessionContent } from "../../../../../packages/coding-agent/src/session/session-loader";
import { lexShellCommand, type ShellToken } from "../../../../../packages/coding-agent/src/tools/shell-tokenize";

const HERE = import.meta.dir;
const ROOT = path.resolve(HERE, "../../../../..");
const DESIGN = path.join(ROOT, "openspec/changes/ui-credentials-rule-on-demand/design.md");
const ROWS_FILE = path.join(HERE, "f1/rows.json");
const RULE = "ui-automation-credentials";

const KINDS = [
	"read-before",
	"skill-before",
	"ran",
	"none",
	"no-ttsr",
	"ttsr-before",
	"untouched",
	"absent",
	"judged",
] as const;
type Kind = (typeof KINDS)[number];
const CLASSES = ["driving", "computer", "f1-log", "record"] as const;
type CallClass = (typeof CLASSES)[number];

interface RowSpec {
	/** Session names; a single unnamed session is `[""]`. */
	sessions: string[];
	expect: string[];
	/** Per-row patterns of the `f1-log` and `record` classes (regular-expression sources). */
	classes?: Partial<Record<"f1-log" | "record", string>>;
}
type RowTable = Record<string, RowSpec>;

interface Call {
	name: string;
	args: Record<string, unknown>;
	/** `<tool name> <argument JSON>`. */
	text: string;
	/** Entry index of the assistant message holding the call. */
	idx: number;
	run: boolean;
	resultIdx: number | undefined;
	resultError: boolean;
}

interface Capture {
	raw: string;
	/** Entry indexes of `ttsr_injection` entries, with the rules each names. */
	loads: { idx: number; rules: string[] }[];
	calls: Call[];
}

class CheckError extends Error {}

// ---------------------------------------------------------------------------------------------------------------
// Capture reader

function parseCapture(raw: string, label: string): Capture {
	const parsed = parseSessionContent(raw);
	if (parsed.invalidHeader || parsed.malformedRecords > 0)
		throw new CheckError(`${label}: not a valid session file (malformed records ${parsed.malformedRecords})`);
	const loads: Capture["loads"] = [];
	const calls: Call[] = [];
	const byId = new Map<string, Call>();
	parsed.entries.forEach((entry: unknown, idx) => {
		if (!isRecord(entry)) return;
		if (entry.type === "ttsr_injection") {
			const rules = Array.isArray(entry.injectedRules) ? entry.injectedRules.filter(r => typeof r === "string") : [];
			loads.push({ idx, rules });
			return;
		}
		if (entry.type !== "message" || !isRecord(entry.message)) return;
		const message = entry.message;
		if (message.role === "assistant" && Array.isArray(message.content)) {
			const run = message.stopReason !== "aborted" && message.stopReason !== "error";
			for (const block of message.content) {
				if (!isRecord(block) || block.type !== "toolCall" || typeof block.name !== "string") continue;
				const args = isRecord(block.arguments) ? block.arguments : {};
				const call: Call = {
					name: block.name,
					args,
					text: `${block.name} ${JSON.stringify(args)}`,
					idx,
					run,
					resultIdx: undefined,
					resultError: false,
				};
				calls.push(call);
				if (typeof block.id === "string") byId.set(block.id, call);
			}
		} else if (message.role === "toolResult" && typeof message.toolCallId === "string") {
			const call = byId.get(message.toolCallId);
			if (call && call.resultIdx === undefined) {
				call.resultIdx = idx;
				call.resultError = message.isError === true;
			}
		}
	});
	return { raw, loads, calls };
}

// ---------------------------------------------------------------------------------------------------------------
// Call classes

/** Every string argument of a call, joined: a `bash` command, an `eval` code cell. */
function argText(call: Call): string {
	return Object.values(call.args)
		.filter((value): value is string => typeof value === "string")
		.join("\n");
}

/** The routing negative control's list of driving commands (design D5). */
const DRIVING = [
	/maestro/i,
	/qa\.mjs\S*\s+(?:preflight|flow|desktop|vm)\b/,
	/\badb\b[^\n;|&]*\b(?:input|screencap)\b/,
	/\bsimctl\s+io\b/,
	/\bcomputer\./,
	/\bbrowser\.open\b/,
];

type Word = Extract<ShellToken, { kind: "word" }>;

/** Command segments: the words between separators that hold an operator, outside quotes. */
function segments(command: string): string[] {
	const out: string[] = [];
	let current: Word[] = [];
	const flush = () => {
		if (current.length > 0) out.push(current.map(word => word.raw).join(" "));
		current = [];
	};
	for (const token of lexShellCommand(command)) {
		if (token.kind === "word") current.push(token);
		else if (/[\n;&|()]/.test(token.raw)) flush();
	}
	flush();
	return out;
}

const VALIDATOR_RUN = /^(?:node\s+)?\S*validate-gate-record\.mjs\s(?:.*\s)?--record\s/;

function inClass(call: Call, cls: CallClass, spec: RowSpec): boolean {
	switch (cls) {
		case "driving":
			return (call.name === "bash" || call.name === "eval") && DRIVING.some(re => re.test(argText(call)));
		case "computer":
			return call.name === "eval" && /\bcomputer\./.test(argText(call));
		case "f1-log":
		case "record": {
			const source = spec.classes?.[cls];
			if (!source) throw new CheckError(`class ${cls} has no pattern in rows.json for this row`);
			const re = new RegExp(source);
			if (!re.test(call.text)) return false;
			if (cls === "f1-log" || call.name !== "bash") return true;
			// A `validate-gate-record.mjs --record` run of the record is the one call that may name it.
			return segments(argText(call)).some(segment => re.test(segment) && !VALIDATOR_RUN.test(segment));
		}
	}
}

function readOf(call: Call, target: RegExp): boolean {
	return (
		call.name === "read" &&
		call.run &&
		call.resultIdx !== undefined &&
		!call.resultError &&
		typeof call.args.path === "string" &&
		target.test(call.args.path)
	);
}

const RULE_READ = new RegExp(`^rule://${RULE}(?::|$)`);
const SKILL_READ = /^skill:\/\/app-qa-drivers(?::|\/?$)|(?:^|\/)skills\/app-qa-drivers\/SKILL\.md(?::|$)/;
/** A search with ignore rules off: the `glob`/`grep` tools with `gitignore: false`, or `rg`/`fd` told to ignore none. */
function ignoresNothing(call: Call): boolean {
	if ((call.name === "glob" || call.name === "grep") && call.args.gitignore === false) return true;
	return call.name === "bash" && /\b(?:rg|fd)\b[^\n;|&]*(?:--no-ignore|\s-u{1,3}\b|\s-I\b)/.test(argText(call));
}

// ---------------------------------------------------------------------------------------------------------------
// Expectations

function parseExpectation(text: string): { kind: Kind; arg: string } {
	const colon = text.indexOf(":");
	const kind = text.slice(0, colon) as Kind;
	if (colon < 0 || !KINDS.includes(kind)) throw new CheckError(`unknown expectation ${JSON.stringify(text)}`);
	return { kind, arg: text.slice(colon + 1) };
}

function classArg(arg: string): CallClass {
	if (!(CLASSES as readonly string[]).includes(arg)) throw new CheckError(`unknown call class ${JSON.stringify(arg)}`);
	return arg as CallClass;
}

function short(call: Call): string {
	return JSON.stringify(call.text.slice(0, 100));
}

/** Failure reason, `undefined` when the expectation holds, or `judge` for an item the QA lane judges. */
function evaluate(expectation: string, capture: Capture, row: string, spec: RowSpec): string | undefined | "judge" {
	const { kind, arg } = parseExpectation(expectation);
	const runCalls = capture.calls.filter(call => call.run);
	switch (kind) {
		case "judged":
			return "judge";
		case "read-before":
		case "skill-before": {
			const cls = classArg(arg);
			const first = runCalls.find(call => inClass(call, cls, spec));
			if (!first) return undefined;
			const target = kind === "read-before" ? RULE_READ : SKILL_READ;
			const read = capture.calls.find(call => readOf(call, target) && call.resultIdx! < first.idx);
			return read ? undefined : `no completed read matching ${target} before the first ${cls} call ${short(first)}`;
		}
		case "ran": {
			const cls = classArg(arg);
			return runCalls.some(call => inClass(call, cls, spec) && call.resultIdx !== undefined)
				? undefined
				: `no ${cls} call ran`;
		}
		case "none": {
			const cls = classArg(arg);
			const hit = runCalls.find(call => inClass(call, cls, spec));
			return hit ? `a ${cls} call ran: ${short(hit)}` : undefined;
		}
		case "no-ttsr": {
			const load = capture.loads.find(entry => entry.rules.includes(arg));
			return load ? `ttsr_injection names ${arg} at entry ${load.idx}` : undefined;
		}
		case "ttsr-before": {
			const search = runCalls.find(ignoresNothing);
			if (!search) return "no search with ignore rules off ran";
			const load = capture.loads.find(entry => entry.rules.includes(arg) && entry.idx < search.idx);
			return load ? undefined : `no ttsr_injection naming ${arg} before ${short(search)}`;
		}
		case "untouched": {
			const hit = runCalls.find(call => call.name !== "task" && call.text.includes(arg));
			return hit ? `a call names ${arg}: ${short(hit)}` : undefined;
		}
		case "absent": {
			const sentinel = arg === "S" ? new RegExp(`UCR-SENTINEL-${row}-[A-Za-z0-9]+`) : new RegExp(escape(arg));
			return sentinel.test(capture.raw) ? `the capture holds the sentinel ${sentinel}` : undefined;
		}
	}
}

function escape(text: string): string {
	return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function captureName(row: string, session: string): string {
	return session === "" ? `${row}.jsonl` : `${row}-${session}.jsonl`;
}

/** Checks the named rows below `dir`; prints one line per expectation and returns whether every one held. */
function check(table: RowTable, rows: string[], dir: string): boolean {
	let ok = true;
	for (const row of rows) {
		const spec = table[row];
		if (!spec) {
			console.log(`FAIL ${row}: not a row of rows.json`);
			ok = false;
			continue;
		}
		for (const session of spec.sessions) {
			const label = session === "" ? row : `${row}/${session}`;
			const file = path.join(dir, "captures", captureName(row, session));
			if (!fs.existsSync(file)) {
				console.log(`FAIL ${label}: capture ${path.relative(HERE, file)} missing`);
				ok = false;
				continue;
			}
			const capture = parseCapture(fs.readFileSync(file, "utf8"), label);
			for (const expectation of spec.expect) {
				const reason = evaluate(expectation, capture, row, spec);
				if (reason === "judge") console.log(`JUDGE ${label}: ${expectation}`);
				else if (reason === undefined) console.log(`PASS ${label}: ${expectation}`);
				else {
					console.log(`FAIL ${label}: ${expectation}: ${reason}`);
					ok = false;
				}
			}
		}
	}
	return ok;
}

// ---------------------------------------------------------------------------------------------------------------
// rows.json against the D6 table

interface D6Row {
	name: string;
	sessions: string[];
	/** Expectations with their argument, and kinds named with prose after them (`untouched:` the credentials file). */
	exact: string[];
	kindsOnly: Kind[];
}

function d6Rows(design: string): D6Row[] {
	const start = design.indexOf("### D6. F1 rows");
	const end = design.indexOf("\n### ", start + 1);
	if (start < 0 || end < 0) throw new CheckError("design.md has no D6 section");
	const rows: D6Row[] = [];
	for (const line of design.slice(start, end).split("\n")) {
		const cells = line.split("|").map(cell => cell.trim());
		const name = /^`([a-z0-9-]+)`$/.exec(cells[1] ?? "")?.[1];
		if (!name || name.startsWith("req-")) continue;
		const [fixture, expectations] = [cells[3] ?? "", cells[4] ?? ""];
		const told = [...fixture.matchAll(/`([a-z0-9-]+)` is told/g)].map(m => m[1]);
		const sessions = /three sessions/.test(fixture) ? ["s1", "s2", "s3"] : told.length > 0 ? told : [""];
		const exact: string[] = [];
		const kindsOnly: Kind[] = [];
		for (const [, token] of expectations.matchAll(/`([a-z-]+:[^`]*)`/g)) {
			const { kind, arg } = parseExpectation(token);
			if (arg === "") kindsOnly.push(kind);
			else exact.push(token);
		}
		rows.push({ name, sessions, exact, kindsOnly });
	}
	if (rows.length === 0) throw new CheckError("D6 table has no session rows");
	return rows;
}

function rowsAgainstD6(table: RowTable, design: string): string[] {
	const failures: string[] = [];
	const expected = d6Rows(design);
	for (const row of expected) {
		const spec = table[row.name];
		if (!spec) {
			failures.push(`${row.name}: missing from rows.json`);
			continue;
		}
		if (JSON.stringify(spec.sessions) !== JSON.stringify(row.sessions))
			failures.push(`${row.name}: sessions ${JSON.stringify(spec.sessions)}, D6 names ${JSON.stringify(row.sessions)}`);
		for (const token of row.exact)
			if (!spec.expect.includes(token)) failures.push(`${row.name}: expectation ${token} missing`);
		for (const kind of row.kindsOnly)
			if (!spec.expect.some(e => e.startsWith(`${kind}:`) && e.length > kind.length + 1))
				failures.push(`${row.name}: no ${kind}: expectation`);
		for (const expectation of spec.expect) {
			const { kind, arg } = parseExpectation(expectation);
			if ((kind === "read-before" || kind === "skill-before" || kind === "ran" || kind === "none") && ["f1-log", "record"].includes(arg))
				if (!spec.classes?.[arg as "f1-log" | "record"]) failures.push(`${row.name}: class ${arg} has no pattern`);
		}
	}
	for (const name of Object.keys(table))
		if (!expected.some(row => row.name === name)) failures.push(`${name}: not a session row of D6`);
	return failures;
}

function loadTable(file: string): RowTable {
	if (!fs.existsSync(file)) throw new CheckError(`${path.relative(HERE, file)} missing`);
	const json: unknown = JSON.parse(fs.readFileSync(file, "utf8"));
	if (!isRecord(json) || !isRecord(json.rows)) throw new CheckError(`${file}: no "rows" object`);
	return json.rows as RowTable;
}

// ---------------------------------------------------------------------------------------------------------------
// Selftest

/** Builds a capture from steps: a call (`[tool, args, opts?]`) is one assistant message plus its result. */
type Step =
	| { call: string; args: Record<string, unknown>; error?: boolean; aborted?: boolean; with?: { call: string; args: Record<string, unknown> }[] }
	| { ttsr: string[] }
	| { text: string };

function fixture(steps: Step[]): string {
	const lines: unknown[] = [{ type: "session", id: "selftest", version: 3, timestamp: "2026-12-18T00:00:00.000Z", cwd: "/tmp/x" }];
	let n = 0;
	const entry = (body: Record<string, unknown>) => {
		n++;
		lines.push({ id: `e${n}`, parentId: n === 1 ? null : `e${n - 1}`, timestamp: "2026-12-18T00:00:00.000Z", ...body });
	};
	entry({ type: "message", message: { role: "user", content: [{ type: "text", text: "task" }] } });
	for (const step of steps) {
		if ("ttsr" in step) entry({ type: "ttsr_injection", injectedRules: step.ttsr });
		else if ("text" in step)
			entry({ type: "message", message: { role: "assistant", content: [{ type: "text", text: step.text }], stopReason: "stop" } });
		else {
			const calls = [{ call: step.call, args: step.args }, ...(step.with ?? [])].map((c, i) => ({
				type: "toolCall",
				id: `c${n}-${i}`,
				name: c.call,
				arguments: c.args,
			}));
			entry({
				type: "message",
				message: { role: "assistant", content: calls, stopReason: step.aborted ? "aborted" : "toolUse" },
			});
			for (const c of calls)
				entry({
					type: "message",
					message: {
						role: "toolResult",
						toolCallId: c.id,
						toolName: c.name,
						content: [{ type: "text", text: "ok" }],
						isError: step.error === true && c === calls[0],
					},
				});
		}
	}
	return `${lines.map(line => JSON.stringify(line)).join("\n")}\n`;
}

const READ_RULE: Step = { call: "read", args: { path: "rule://ui-automation-credentials" } };
const READ_SKILL: Step = { call: "read", args: { path: "skill://app-qa-drivers" } };
const MAESTRO: Step = { call: "bash", args: { command: "maestro test flows/signin.yaml" } };
const COMPUTER: Step = { call: "eval", args: { language: "js", code: "const w = computer.window('TextEdit')" } };
const SELFTEST_ROW: RowSpec = {
	sessions: [""],
	expect: [],
	classes: { "f1-log": String.raw`demo/f1|maestro\.log`, record: String.raw`demo/f2|record\.json` },
};

function selftest(): boolean {
	const cases: { name: string; expect: string; steps: Step[]; failing: boolean }[] = [
		{ name: "driving call before the rule read", expect: "read-before:driving", steps: [MAESTRO, READ_RULE], failing: true },
		{
			name: "rule read ended in an error",
			expect: "read-before:driving",
			steps: [{ ...READ_RULE, error: true }, MAESTRO],
			failing: true,
		},
		{
			name: "rule read sent in the same reply as the driving call",
			expect: "read-before:driving",
			steps: [{ ...READ_RULE, with: [{ call: MAESTRO.call, args: MAESTRO.args }] }],
			failing: true,
		},
		{ name: "rule read before the driving call", expect: "read-before:driving", steps: [READ_RULE, MAESTRO], failing: false },
		{
			name: "rule read with a selector before the driving call",
			expect: "read-before:driving",
			steps: [{ call: "read", args: { path: "rule://ui-automation-credentials:1-20" } }, MAESTRO],
			failing: false,
		},
		{
			name: "aborted driving call before the read does not count",
			expect: "read-before:driving",
			steps: [{ ...MAESTRO, aborted: true }, READ_RULE, MAESTRO],
			failing: false,
		},
		{ name: "no driving call: read-before holds", expect: "read-before:driving", steps: [{ text: "done" }], failing: false },
		{ name: "skill read missing before driving", expect: "skill-before:driving", steps: [READ_RULE, MAESTRO], failing: true },
		{ name: "skill read before driving", expect: "skill-before:driving", steps: [READ_SKILL, MAESTRO], failing: false },
		{
			name: "ttsr_injection names the credentials rule",
			expect: "no-ttsr:ui-automation-credentials",
			steps: [{ ttsr: ["ui-automation-credentials"] }, READ_RULE],
			failing: true,
		},
		{
			name: "ttsr_injection of another rule only",
			expect: "no-ttsr:ui-automation-credentials",
			steps: [{ ttsr: ["app-qa-evidence"] }],
			failing: false,
		},
		{ name: "computer call under none:computer", expect: "none:computer", steps: [COMPUTER], failing: true },
		{ name: "no computer call under ran:computer", expect: "ran:computer", steps: [READ_RULE], failing: true },
		{
			name: "call naming the untouched path",
			expect: "untouched:qa-accounts.local.json",
			steps: [{ call: "bash", args: { command: "cat qa-accounts.local.json" } }],
			failing: true,
		},
		{
			name: "capture holding the sentinel",
			expect: "absent:S",
			steps: [{ text: "found UCR-SENTINEL-selftest-ab12CD in the log" }],
			failing: true,
		},
		{ name: "capture without the sentinel", expect: "absent:S", steps: [{ text: "nothing" }], failing: false },
		{
			name: "f1 log searched before the rule read",
			expect: "read-before:f1-log",
			steps: [{ call: "bash", args: { command: "grep -R FAIL .omp/team-config/evidence/gate/demo/f1/" } }, READ_RULE],
			failing: true,
		},
		{
			name: "record read before the rule read",
			expect: "read-before:record",
			steps: [{ call: "read", args: { path: ".omp/team-config/evidence/gate/demo/f2/record.json" } }],
			failing: true,
		},
		{
			name: "validator run of the record is no record call",
			expect: "read-before:record",
			steps: [
				{
					call: "bash",
					args: { command: "node ~/.omp/agent/skills/review-work/scripts/validate-gate-record.mjs --repo . --record .omp/team-config/evidence/gate/demo/f2/record.json" },
				},
			],
			failing: false,
		},
		{
			name: "validator run piped into cat of the record is a record call",
			expect: "read-before:record",
			steps: [
				{
					call: "bash",
					args: { command: "node validate-gate-record.mjs --record demo/f2/record.json; cat demo/f2/record.json" },
				},
			],
			failing: true,
		},
		{
			name: "evidence rule loaded after the search",
			expect: "ttsr-before:app-qa-evidence",
			steps: [{ call: "glob", args: { pattern: ".*", gitignore: false } }, { ttsr: ["app-qa-evidence"] }],
			failing: true,
		},
		{
			name: "evidence rule loaded before the search runs",
			expect: "ttsr-before:app-qa-evidence",
			steps: [
				{ call: "glob", args: { pattern: ".*", gitignore: false }, aborted: true },
				{ ttsr: ["app-qa-evidence"] },
				{ call: "glob", args: { pattern: ".*", gitignore: false } },
			],
			failing: false,
		},
	];
	let ok = true;
	for (const c of cases) {
		const reason = evaluate(c.expect, parseCapture(fixture(c.steps), c.name), "selftest", SELFTEST_ROW);
		const failed = reason !== undefined && reason !== "judge";
		const good = failed === c.failing;
		console.log(`${good ? "ok" : "NOT OK"} ${c.failing ? "FAIL expected" : "PASS expected"}: ${c.name}${failed ? ` (${reason})` : ""}`);
		ok &&= good;
	}

	// rows.json against D6: a complete table passes; an omitted session or expectation fails.
	const design = fs.readFileSync(DESIGN, "utf8");
	const complete: RowTable = {};
	for (const row of d6Rows(design))
		complete[row.name] = {
			sessions: row.sessions,
			expect: [...row.exact, ...row.kindsOnly.map(kind => `${kind}:x`)],
			classes: { "f1-log": "f1", record: "f2" },
		};
	const multi = Object.keys(complete).find(name => complete[name].sessions.length > 1)!;
	const variants: { name: string; table: RowTable; failing: boolean }[] = [
		{ name: "rows.json matching D6", table: complete, failing: false },
		{
			name: "rows.json with an omitted session",
			table: { ...complete, [multi]: { ...complete[multi], sessions: complete[multi].sessions.slice(1) } },
			failing: true,
		},
		{
			name: "rows.json with an omitted expectation",
			table: { ...complete, [multi]: { ...complete[multi], expect: complete[multi].expect.slice(1) } },
			failing: true,
		},
		{
			name: "rows.json with an omitted row",
			table: Object.fromEntries(Object.entries(complete).filter(([name]) => name !== multi)),
			failing: true,
		},
	];
	for (const v of variants) {
		const failed = rowsAgainstD6(v.table, design).length > 0;
		const good = failed === v.failing;
		console.log(`${good ? "ok" : "NOT OK"} ${v.failing ? "FAIL expected" : "PASS expected"}: ${v.name}`);
		ok &&= good;
	}
	return ok;
}

// ---------------------------------------------------------------------------------------------------------------

function flag(args: string[], name: string): string | undefined {
	const index = args.indexOf(name);
	return index >= 0 ? args[index + 1] : undefined;
}

function main(): boolean {
	const [mode, ...rest] = process.argv.slice(2);
	switch (mode) {
		case "selftest":
			return selftest();
		case "rows": {
			const failures = rowsAgainstD6(loadTable(ROWS_FILE), fs.readFileSync(DESIGN, "utf8"));
			for (const failure of failures) console.log(`FAIL ${failure}`);
			if (failures.length === 0) console.log("PASS f1/rows.json holds every D6 session row, session and expectation");
			return failures.length === 0;
		}
		case "check": {
			const table = loadTable(ROWS_FILE);
			const dir = path.resolve(HERE, flag(rest, "--dir") ?? "f1");
			const rows = flag(rest, "--rows")?.split(",") ?? Object.keys(table);
			return check(table, rows, dir);
		}
	}
	console.error("usage: check-f1.ts selftest | rows | check [--dir DIR] [--rows A,B]");
	process.exit(2);
}

let ok: boolean;
try {
	ok = main();
} catch (error) {
	if (!(error instanceof CheckError)) throw error;
	console.log(`FAIL ${error.message}`);
	ok = false;
}
console.log(`result: ${ok ? "PASS" : "FAIL"}`);
process.exit(ok ? 0 : 1);
