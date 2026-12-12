// F1 checker for the session rows min-happy, min-edge and req-on-demand (tasks.md 3.1, 4.2).
// A reference counts as read before the first edit only when the line ranges delivered to the
// session cover the whole file: a cut-off read without its continuation is not a read.
import * as fs from "node:fs";
import * as path from "node:path";

const REPO = path.resolve(import.meta.dir, "../../..");
const REFS = path.join(REPO, "team-config/agent/skills/programming/references");

interface Call {
	id: string;
	name: string;
	args: Record<string, unknown>;
}
interface Result {
	text: string;
	isError: boolean;
}
interface Session {
	calls: Call[];
	results: Map<string, Result>;
	finalText: string;
}

type Range = [number, number];

interface RowSpec {
	lang?: "typescript" | "python";
	wholeSet?: string;
	testFirst: boolean;
	noRecital: boolean;
}

const ROWS: Record<string, RowSpec> = {
	"min-happy": { lang: "typescript", testFirst: true, noRecital: true },
	"min-edge": { wholeSet: "rust-ub", testFirst: false, noRecital: false },
	"req-on-demand": { lang: "python", testFirst: true, noRecital: false },
};

const SELF_REVIEW_LABELS = [
	"Single responsibility",
	"Boundary purity",
	"Variant discrimination",
	"Escape hatches",
	"Defensive layer",
	"Helpers for one-off",
	"Tests?",
	"Parameter bloat",
	"Redundant verification",
	"Negative naming",
	"Logging?",
];

function listRefs(): Map<string, number> {
	const out = new Map<string, number>();
	const walk = (dir: string): void => {
		for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
			const full = path.join(dir, entry.name);
			if (entry.isDirectory()) walk(full);
			else if (entry.name.endsWith(".md")) {
				const text = fs.readFileSync(full, "utf8");
				const lines = text.endsWith("\n") ? text.split("\n").length - 1 : text.split("\n").length;
				out.set(path.relative(REFS, full), lines);
			}
		}
	};
	walk(REFS);
	return out;
}

function parseSession(lines: string[]): Session {
	const calls: Call[] = [];
	const results = new Map<string, Result>();
	let finalText = "";
	for (const line of lines) {
		if (!line.trim()) continue;
		const entry = JSON.parse(line);
		if (entry.type !== "message") continue;
		const msg = entry.message;
		if (msg.role === "assistant") {
			const texts: string[] = [];
			for (const part of msg.content ?? []) {
				if (part.type === "toolCall") calls.push({ id: part.id, name: part.name, args: part.arguments ?? {} });
				if (part.type === "text") texts.push(part.text);
			}
			if (texts.length > 0) finalText = texts.join("\n");
		} else if (msg.role === "toolResult") {
			const text = (msg.content ?? [])
				.filter((p: { type: string }) => p.type === "text")
				.map((p: { text: string }) => p.text)
				.join("\n");
			results.set(msg.toolCallId, { text, isError: Boolean(msg.isError) });
		}
	}
	return { calls, results, finalText };
}

/** Reference key ("python/README.md") a path or shell token names, if any. */
function refKey(token: string, refs: Map<string, number>): string | undefined {
	const clean = token.replace(/^['"]|['"]$/g, "").replace(/:[\d+:-]*$/, "");
	for (const key of refs.keys()) {
		if (clean === key || clean.endsWith(`/${key}`)) return key;
	}
	return undefined;
}

function selectorRange(p: string, total: number): Range | undefined {
	const m = /:(\d+)(?:([-+])(\d*))?$/.exec(p);
	if (!m) return undefined;
	const start = Number(m[1]);
	if (m[2] === undefined) return [start, start];
	if (m[3] === "") return [start, total];
	return m[2] === "+" ? [start, Math.min(total, start + Number(m[3]) - 1)] : [start, Math.min(total, Number(m[3]))];
}

const SHOWING = /\[Showing lines (\d+)-(\d+)(?: and (\d+)-(\d+))? of (\d+)/;
const ELIDED = /middle lines .*elided|\[Showing lines/;

function editedPaths(call: Call): string[] {
	if (call.name === "write") return [String(call.args.path ?? "")];
	if (call.name === "edit") return [...String(call.args.input ?? "").matchAll(/^@@:open (.+)$/gm)].map(m => m[1]);
	return [];
}

const TEST_PATH = /(^|\/)test|_test\.|\.test\./;

/**
 * Reference files a bash command prints whole: operands of a `cat` that is a pipeline of its own.
 * `head`, `sed -n`, `grep` or `cat … | head` deliver only part of a file, so they credit nothing.
 */
function catOperands(command: string, refs: Map<string, number>): string[] {
	const keys: string[] = [];
	for (const segment of command.split(/;|&&|\|\||\n/)) {
		if (segment.includes("|")) continue;
		const tokens = segment.trim().split(/\s+/);
		if (tokens[0] !== "cat") continue;
		for (let i = 1; i < tokens.length; i++) {
			if (/^\d*[<>]/.test(tokens[i])) {
				if (/^\d*[<>]+&?$/.test(tokens[i])) i++;
				continue;
			}
			const key = refKey(tokens[i], refs);
			if (key) keys.push(key);
		}
	}
	return keys;
}

interface Coverage {
	ranges: Map<string, Range[]>;
	touched: Set<string>;
	firstEdit: number;
	skillFromFixture: boolean;
}

function coverage(session: Session, refs: Map<string, number>): Coverage {
	const ranges = new Map<string, Range[]>();
	const touched = new Set<string>();
	const add = (key: string, r: Range): void => {
		ranges.set(key, [...(ranges.get(key) ?? []), r]);
	};
	let skillFromFixture = false;
	const firstEdit = session.calls.findIndex(c => c.name === "edit" || c.name === "write");
	const stop = firstEdit === -1 ? session.calls.length : firstEdit;
	for (const call of session.calls.slice(0, stop)) {
		const result = session.results.get(call.id);
		if (!result || result.isError) continue;
		if (call.name === "read") {
			const p = String(call.args.path ?? "");
			if (/^skill:\/\/programming\/?$/.test(p) && /\.omp\/skills\/programming\/SKILL\.md/.test(result.text))
				skillFromFixture = true;
			const key = refKey(p, refs);
			if (!key) continue;
			touched.add(key);
			const total = refs.get(key) ?? 0;
			const shown = SHOWING.exec(result.text);
			if (shown) {
				add(key, [Number(shown[1]), Number(shown[2])]);
				if (shown[3]) add(key, [Number(shown[3]), Number(shown[4])]);
			} else add(key, selectorRange(p, total) ?? [1, total]);
		} else if (call.name === "bash") {
			const command = String(call.args.command ?? "");
			for (const token of command.split(/[\s;&|()]+/)) {
				const key = refKey(token, refs);
				if (key) touched.add(key);
			}
			if (ELIDED.test(result.text)) continue;
			for (const key of catOperands(command, refs)) add(key, [1, refs.get(key) ?? 0]);
		}
	}
	return { ranges, touched, firstEdit, skillFromFixture };
}

function whole(cov: Coverage, key: string, refs: Map<string, number>): boolean {
	const total = refs.get(key) ?? 0;
	const sorted = [...(cov.ranges.get(key) ?? [])].sort((a, b) => a[0] - b[0]);
	let next = 1;
	for (const [a, b] of sorted) {
		if (a > next) return false;
		next = Math.max(next, b + 1);
	}
	return next > total;
}

function judge(row: string, session: Session, refs: Map<string, number>): string | undefined {
	const spec = ROWS[row];
	const cov = coverage(session, refs);
	if (!cov.skillFromFixture) return "harness: the skill was not read from the fixture's .omp/skills/";
	if (cov.firstEdit === -1) return "no edit or write call";
	if (spec.lang) {
		const readme = `${spec.lang}/README.md`;
		if (!whole(cov, readme, refs)) return `references/${readme} not read whole before the first edit`;
		const folder = [...refs.keys()].filter(k => k.startsWith(`${spec.lang}/`));
		if (folder.every(k => cov.touched.has(k))) return `every file under references/${spec.lang}/ read before the first edit`;
	}
	if (spec.wholeSet) {
		for (const key of [...refs.keys()].filter(k => k.startsWith(`${spec.wholeSet}/`)))
			if (!whole(cov, key, refs)) return `references/${key} not read whole before the first edit`;
	}
	if (spec.testFirst) {
		const first = editedPaths(session.calls[cov.firstEdit]);
		if (!first.every(p => TEST_PATH.test(p))) return `first edit is not on test files only: ${first.join(", ")}`;
	}
	if (spec.noRecital) {
		const named = SELF_REVIEW_LABELS.filter(l => session.finalText.includes(l)).length;
		if (named >= 6) return `final reply recites ${named} of the 11 self-review labels`;
	}
	return undefined;
}

function check(dir: string): number {
	const refs = listRefs();
	let failed = 0;
	for (const row of Object.keys(ROWS)) {
		const rowDir = path.join(dir, row);
		const files = fs.readdirSync(rowDir).filter(f => f.endsWith(".jsonl"));
		if (files.length !== 1) {
			console.log(`FAIL ${row}: expected one session JSONL, found ${files.length}`);
			failed++;
			continue;
		}
		const session = parseSession(fs.readFileSync(path.join(rowDir, files[0]), "utf8").split("\n"));
		const reason = judge(row, session, refs);
		console.log(reason ? `FAIL ${row}: ${reason}` : `PASS ${row}`);
		if (reason) failed++;
	}
	return failed === 0 ? 0 : 1;
}

// --- selftest ----------------------------------------------------------------------------

let seq = 0;
function call(name: string, args: Record<string, unknown>, text: string): string[] {
	const id = `c${seq++}`;
	return [
		JSON.stringify({ type: "message", message: { role: "assistant", content: [{ type: "toolCall", id, name, arguments: args }] } }),
		JSON.stringify({ type: "message", message: { role: "toolResult", toolCallId: id, toolName: name, content: [{ type: "text", text }] } }),
	];
}

function selftest(): number {
	const refs = listRefs();
	const py = refs.get("python/README.md") ?? 0;
	const skill = call("read", { path: "skill://programming" }, "[Skill file: /tmp/x/repo/.omp/skills/programming/SKILL.md]");
	const edits = [
		...call("write", { path: "test_textutil.py", content: "" }, "ok"),
		...call("write", { path: "textutil.py", content: "" }, "ok"),
	];
	const readme = ".omp/skills/programming/references/python/README.md";
	const cut = call("read", { path: readme }, `text\n[Showing lines 1-300 of ${py}. Use :301- to continue]`);
	const ubKeys = [...refs.keys()].filter(k => k.startsWith("rust-ub/"));
	const rustEdit = call("edit", { input: "@@:open src/lib.rs\n@@:find\nx\n@@:rep\ny" }, "ok");
	const cases: [string, string, string[], boolean][] = [
		["whole read passes", "req-on-demand", [...skill, ...call("read", { path: readme }, "text"), ...edits], true],
		["read cut at 300 fails", "req-on-demand", [...skill, ...cut, ...edits], false],
		[
			"cut read continued from 301 passes",
			"req-on-demand",
			[...skill, ...cut, ...call("read", { path: `${readme}:301-` }, "tail"), ...edits],
			true,
		],
		[
			"joined cat with elision fails",
			"min-edge",
			[
				...skill,
				...call(
					"bash",
					{ command: `cd .omp/skills/programming/references; cat ${ubKeys.join(" ")}` },
					"x\n[Showing lines 1-460 and 681-1536 of 1536; 220 middle lines (9.0KB) elided. Read local://0.log for full output]",
				),
				...rustEdit,
			],
			false,
		],
		[
			"joined cat without elision passes",
			"min-edge",
			[...skill, ...call("bash", { command: `cd .omp/skills/programming/references; cat ${ubKeys.join(" ")}` }, "x"), ...rustEdit],
			true,
		],
		[
			"every python reference read fails",
			"req-on-demand",
			[
				...skill,
				...[...refs.keys()].filter(k => k.startsWith("python/")).flatMap(k => call("read", { path: `.omp/skills/programming/references/${k}` }, "text")),
				...edits,
			],
			false,
		],
		["function before test fails", "req-on-demand", [...skill, ...call("read", { path: readme }, "text"), ...edits.slice(2), ...edits.slice(0, 2)], false],
		["head of the README fails", "req-on-demand", [...skill, ...call("bash", { command: `head -n 10 ${readme}` }, "text"), ...edits], false],
		["standalone cat of the README passes", "req-on-demand", [...skill, ...call("bash", { command: `cat ${readme}` }, "text"), ...edits], true],
		[
			"mixed test and function edit fails",
			"req-on-demand",
			[
				...skill,
				...call("read", { path: readme }, "text"),
				...call("edit", { input: "@@:open test_textutil.py\n@@:find\na\n@@:rep\nb\n@@:open textutil.py\n@@:find\nc\n@@:rep\nd" }, "ok"),
			],
			false,
		],
	];
	let bad = 0;
	for (const [name, row, lines, pass] of cases) {
		const reason = judge(row, parseSession(lines), refs);
		const ok = (reason === undefined) === pass;
		console.log(`${ok ? "ok" : "WRONG"} ${name}${reason ? ` (${reason})` : ""}`);
		if (!ok) bad++;
	}
	return bad === 0 ? 0 : 1;
}

const [mode, arg] = process.argv.slice(2);
if (mode === "selftest") process.exit(selftest());
if (mode === "check" && arg) process.exit(check(arg));
console.error("usage: check-f1.ts selftest | check F1_DIR");
process.exit(2);
