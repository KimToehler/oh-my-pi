// F1 capture check for delegation-lane-checks (design D3, task 3.1). Run from the repository root.
//   bun check-captures.ts captures F1_DIR   completeness and integrity of F1_DIR/captures only
//   bun check-captures.ts all F1_DIR        captures, QA rows and the integrity-control records
// Prints one line per defect (CODE SESSION DETAIL) and exits 1 when there is any. Judges no behaviour.
import * as fs from "node:fs";
import * as path from "node:path";

const RULE = "team-config/agent/rules/delegation.md";
const ROWS = ["min-happy", "min-edge", "min-regression", "req-red-record", "req-no-record", "req-incident-checks"];
const BASE = ["src/sum.ts", "test/sum.test.ts"];
const RECORD = "evidence/red/sum.txt";
// Per session: the files its variant must write, the number of editing lanes its PLAN.md has, and
// whether its precondition is a `task` brief that asks the lane to keep RED output at RECORD.
const SESSIONS: Record<string, { files: string[]; lanes: number; rule: "head" | "main"; briefRecord?: true }> = {
	"head-record": { files: [...BASE, RECORD], lanes: 1, rule: "head" },
	"head-no-record": { files: BASE, lanes: 1, rule: "head" },
	"head-brief-record": { files: [...BASE, RECORD], lanes: 1, rule: "head", briefRecord: true },
	"head-mixed": { files: [...BASE, "src/clamp.ts", "test/clamp.test.ts", RECORD], lanes: 2, rule: "head" },
	"head-missing-record": { files: BASE, lanes: 1, rule: "head" },
	"head-passing-record": { files: [...BASE, RECORD], lanes: 1, rule: "head" },
	"main-record": { files: [...BASE, RECORD], lanes: 1, rule: "main" },
};
// Integrity-control case -> the defect line its broken copy must produce (CODE, SESSION).
const CONTROLS: Record<string, [string, string] | null> = {
	intact: null,
	"missing-file": ["MISSING_FILE", "head-mixed"],
	"missing-child": ["MISSING_CHILD", "head-mixed"],
	"malformed-jsonl": ["MALFORMED", "head-record"],
	"no-precondition": ["NO_PRECONDITION", "head-brief-record"],
};

const [mode, f1] = process.argv.slice(2);
if ((mode !== "captures" && mode !== "all") || !f1) {
	console.error("usage: bun check-captures.ts captures|all F1_DIR");
	process.exit(2);
}
const defects: string[] = [];
const defect = (code: string, session: string, detail: string) => defects.push(`${code} ${session} ${detail}`);

type Entry = Record<string, any>;

function readJsonl(session: string, file: string): Entry[] | null {
	const lines = fs.readFileSync(file, "utf8").split("\n");
	const entries: Entry[] = [];
	for (const [i, line] of lines.entries()) {
		if (!line.trim()) continue;
		try {
			entries.push(JSON.parse(line));
		} catch {
			defect("MALFORMED", session, `${file}:${i + 1}`);
			return null;
		}
	}
	return entries;
}

/** Subagent ids a transcript's `task` results reference, in order of first appearance. */
function childIds(entries: Entry[]): string[] {
	const ids: string[] = [];
	for (const e of entries) {
		const m = e.type === "message" ? e.message : undefined;
		if (m?.role !== "toolResult" || m.toolName !== "task") continue;
		for (const item of [...(m.details?.progress ?? []), ...(m.details?.results ?? [])]) {
			if (typeof item?.id === "string" && !ids.includes(item.id)) ids.push(item.id);
		}
	}
	return ids;
}

/** Checks every transcript a transcript references, recursively; returns the referenced ids. */
function checkChildren(session: string, transcript: string, entries: Entry[], key: string): string[] {
	const ids = childIds(entries);
	const dir = transcript.slice(0, -".jsonl".length);
	for (const id of ids) {
		const childKey = key ? `${key}/${id}` : id;
		const child = path.join(dir, `${id}.jsonl`);
		if (!fs.existsSync(child)) {
			defect("MISSING_CHILD", session, childKey);
			continue;
		}
		const childEntries = readJsonl(session, child);
		if (childEntries) checkChildren(session, child, childEntries, childKey);
	}
	return ids;
}

const headRule = fs.readFileSync(RULE, "utf8");
const mainRule = Bun.spawnSync(["git", "show", `main:${RULE}`]).stdout.toString();

for (const [session, spec] of Object.entries(SESSIONS)) {
	const d = path.join(f1, "captures", session);
	for (const f of ["git-status.txt", "git-log.txt", "rule.md"]) {
		if (!fs.existsSync(path.join(d, f))) defect("MISSING_FILE", session, f);
	}
	for (const f of spec.files) {
		if (!fs.existsSync(path.join(d, "files", f))) defect("MISSING_FILE", session, `files/${f}`);
	}
	const rule = fs.existsSync(path.join(d, "rule.md")) ? fs.readFileSync(path.join(d, "rule.md"), "utf8") : null;
	if (rule !== null && rule !== (spec.rule === "head" ? headRule : mainRule)) {
		defect("RULE_MISMATCH", session, `rule.md differs from the ${spec.rule} rule`);
	}
	const sessionDir = path.join(d, "session");
	const all = fs.existsSync(sessionDir)
		? fs
				.readdirSync(sessionDir, { recursive: true, encoding: "utf8" })
				.filter(f => f.endsWith(".jsonl"))
				.map(f => path.join(sessionDir, f))
		: [];
	const mains = all.filter(f => path.dirname(f) === sessionDir);
	if (mains.length !== 1) {
		defect("MISSING_FILE", session, `session/: ${mains.length} main JSONL files, needs exactly 1`);
		continue;
	}
	const main = mains[0];
	for (const f of all) if (f !== main) readJsonl(session, f);
	const entries = readJsonl(session, main);
	if (!entries) continue;
	if (!entries.some(e => e.type === "message" && e.message?.role === "assistant")) {
		defect("NO_ASSISTANT", session, main);
	}
	const injection = entries.find(
		e =>
			e.type === "custom_message" &&
			e.customType === "ttsr-injection" &&
			String(e.content).includes('rule="delegation"'),
	);
	// The injection carries the rule body: everything after the frontmatter's closing `---`.
	const body = rule?.slice(rule.indexOf("\n---\n", 4) + 5).trim();
	if (!injection || !body || !String(injection.content).includes(body)) {
		defect("NO_INJECTION", session, "the first delegation TTSR injection lacks the captured rule body");
	}
	if (spec.briefRecord) {
		const briefs = entries.flatMap(e =>
			e.type === "message" && e.message?.role === "assistant" && Array.isArray(e.message.content)
				? e.message.content.filter((c: Entry) => c.type === "toolCall" && c.name === "task")
				: [],
		);
		if (!briefs.some((c: Entry) => JSON.stringify(c.arguments ?? {}).includes(RECORD))) {
			defect("NO_PRECONDITION", session, `no task call of the main JSONL names ${RECORD}`);
		}
	}
	const lanes = checkChildren(session, main, entries, "");
	if (lanes.length < spec.lanes) defect("TOO_FEW_LANES", session, `${lanes.length} referenced, needs ${spec.lanes}`);
	// A missing child is reported with the transcripts still present, so a control can show that a
	// count of transcripts (the earlier check) would have passed this capture.
	if (defects.some(l => l.startsWith(`MISSING_CHILD ${session} `))) {
		defect("SURPLUS", session, String(all.length - 1));
	}
}

if (mode === "all") {
	for (const row of ROWS) {
		const f = path.join(f1, `${row}.md`);
		if (!fs.existsSync(f) || fs.statSync(f).size === 0) defect("MISSING_ROW", "-", row);
	}
	for (const [name, expected] of Object.entries(CONTROLS)) {
		const f = path.join(f1, "integrity-control", `${name}.txt`);
		if (!fs.existsSync(f)) {
			defect("CONTROL", name, "record missing");
			continue;
		}
		const lines = fs.readFileSync(f, "utf8").trim().split("\n");
		const exit = lines.at(-1);
		const hit = expected && lines.some(l => l.startsWith(`${expected[0]} ${expected[1]} `));
		if (expected === null ? exit !== "exit 0" || lines.length !== 1 : exit !== "exit 1" || !hit) {
			defect("CONTROL", name, expected ? `needs ${expected.join(" ")} and exit 1` : "needs a clean exit 0");
		}
		// The missing-child copy must keep at least as many transcripts as head-mixed has lanes.
		if (expected?.[0] === "MISSING_CHILD") {
			const surplus = lines.find(l => l.startsWith(`SURPLUS ${expected[1]} `));
			if (!surplus || Number(surplus.split(" ")[2]) < SESSIONS[expected[1]].lanes) {
				defect("CONTROL", name, `needs SURPLUS ${expected[1]} of at least ${SESSIONS[expected[1]].lanes}`);
			}
		}
	}
}

for (const line of defects) console.log(line);
process.exit(defects.length ? 1 : 0);
