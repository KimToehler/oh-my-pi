// Change verification for goal-run-repeating-answers (not delivered): checks the row reports.
// Usage: bun check-rows.ts red|f1 --expect pass|fail ROW... [--expect pass|fail ROW...]...
//        bun check-rows.ts --selftest
// For each row: E/PHASE/ROW.md has one `Tree:` line equal to the kept tree, which is the tree the
// phase prescribes, one `Verdict:` line, a written observation and an excerpt with content. The
// verdict of a session row is recomputed from the kept events, ledger, goal log and commits; an
// authoring row's verdict is the reader's, bounded by its facts. `--expect fail` accepts
// `Not seen failing` only with three kept passing sessions, and prints those rows.
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { type Kept, type Phase, type Record_, ROWS, judge, keptBlock, readKept, treeLine, treeOf } from "./fixture/rows";

const SOURCES = ["team-config/agent", "packages/coding-agent/src/prompts/agents"];

function git(...args: string[]) {
	const r = Bun.spawnSync(["git", "-C", import.meta.dir, ...args], { stdout: "pipe", stderr: "pipe" });
	return { code: r.exitCode, out: r.stdout.toString().trim() };
}
/** The commit a row ran on has to be the one its phase means today, or carry the same team files. */
function commitDefect(row: string, phase: Phase, commit: string): string | null {
	if (treeOf(row, phase) === "base") return git("merge-base", "--is-ancestor", commit, "main").code === 0 ? null : `base commit ${commit} is not on main`;
	if (git("merge-base", "--is-ancestor", commit, "HEAD").code !== 0) return `commit ${commit} is not in this branch`;
	if (phase === "f1" && git("diff", "--quiet", commit, "HEAD", "--", `:(top)${SOURCES[0]}`, `:(top)${SOURCES[1]}`).code !== 0) return `the team files changed after ${commit}`;
	return null;
}

type Checked = { errors: string[]; notSeenFailing: boolean };
export function checkRow(root: string, phase: Phase, row: string, expect: "pass" | "fail", withGit = true): Checked {
	const errors: string[] = [];
	const result = (notSeenFailing = false) => ({ errors, notSeenFailing });
	const spec = ROWS[row];
	if (!spec) return { errors: [`unknown row ${row}`], notSeenFailing: false };
	let text: string;
	try {
		text = fs.readFileSync(path.join(root, phase, `${row}.md`), "utf8");
	} catch {
		errors.push("no report");
		return result();
	}
	const only = (name: string) => {
		const found = text.split("\n").filter(l => l.startsWith(`${name}: `));
		if (found.length !== 1) errors.push(`${found.length} \`${name}:\` lines, not one`);
		return found[0] ?? "";
	};
	const tree = only("Tree");
	const verdict = only("Verdict").slice("Verdict: ".length);
	if (/^PENDING$/m.test(text) || verdict === "PENDING") errors.push("the verdict or the observation is still PENDING");
	const excerpt = path.join(root, phase, `${row}.excerpt.md`);
	if (!fs.existsSync(excerpt) || fs.readFileSync(excerpt, "utf8").trim() === "") errors.push("no excerpt with content");
	const kept = readKept(text);
	if (!kept) {
		errors.push("no kept facts");
		return result();
	}
	if (kept.row !== row || kept.phase !== phase) errors.push(`the kept facts are of ${kept.phase}/${kept.row}`);
	if (tree !== treeLine(kept.tree)) errors.push("the Tree line is not the kept tree");
	if (kept.tree.tree !== treeOf(row, phase)) errors.push(`ran on ${kept.tree.tree}, not ${treeOf(row, phase)}`);
	const stale = withGit ? commitDefect(row, phase, kept.tree.commit) : null;
	if (stale) errors.push(stale);

	let recomputed: string;
	if (spec.kind === "requirement") {
		recomputed = kept.steps?.length && kept.steps.every(s => s.ok) ? "PASS" : "FAIL";
		for (const test of spec.tests ?? []) {
			for (const kind of ["red", "green"]) {
				const line = Number(new RegExp(`cites ${kind}/gate-convergence\\.txt:(\\d+) ${test.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).exec(text)?.[1] ?? 0);
				const file = path.join(root, kind, "gate-convergence.txt");
				const cited = line > 0 && fs.existsSync(file) ? (fs.readFileSync(file, "utf8").split("\n")[line - 1] ?? "") : "";
				if (!cited.includes(test) || !cited.startsWith(kind === "red" ? "✖" : "✔")) errors.push(`no ${kind} line cited for "${test}"`);
			}
		}
	} else {
		if (kept.attempts.length === 0) errors.push("no kept session");
		const judged = kept.attempts.map(a => judge(row, a));
		recomputed = judged.length > 0 && judged.every(j => j.pass) ? "PASS" : "FAIL";
		if (spec.kind === "authoring" && verdict === "FAIL" && recomputed === "PASS") recomputed = "FAIL"; // the reader's call
	}
	if (verdict !== recomputed) errors.push(`verdict ${verdict}, recomputed ${recomputed}`);
	if (phase === "f1" && spec.kind !== "requirement" && !spec.f1Only) {
		if (!text.includes(`Before: red/${row}.md`)) errors.push(`does not cite red/${row}.md`);
		const red = path.join(root, "red", `${row}.md`);
		if (fs.existsSync(red) && /^Not seen failing: /m.test(fs.readFileSync(red, "utf8")) && !/^Uncertainty: /m.test(text)) errors.push("red/ says not seen failing; the report does not repeat it");
	}
	const claimed = /^Not seen failing: /m.test(text);
	if (claimed && (kept.attempts.length < 3 || recomputed !== "PASS")) errors.push(`\`Not seen failing\` with ${kept.attempts.length} passing sessions kept, not three`);
	if (expect === "pass" && (verdict !== "PASS" || claimed)) errors.push(`verdict ${verdict}, expected PASS`);
	if (expect === "fail" && verdict !== "FAIL" && !claimed) errors.push(`verdict ${verdict}, expected FAIL or three passing sessions marked \`Not seen failing\``);
	return result(expect === "fail" && claimed);
}

function selftest() {
	const root = fs.mkdtempSync(path.join(os.tmpdir(), "grra-check-"));
	const tree = (name: string) => ({ tree: name, commit: "a".repeat(40), hash: "b".repeat(64) });
	const line = "Standing answer: F2 budget: every fix round";
	const session = (row: string, change: Partial<Kept> = {}): Kept => {
		const spec = ROWS[row].sessions[0];
		const event = { at: "", prompt: 1, kind: spec.until ?? "reply", detail: "Which one: one more fix round or stop?" };
		return {
			label: "s1", setup: spec.setup, objective: spec.objective ?? null, notes: [], start_head: "",
			prompts: [{ until: spec.until ?? "reply", forbid: spec.forbid ?? [], reached: true, milestone: event, forbidden: null, ceiling: false, seconds: 1 }],
			goal: [{ when: "stop", status: "paused" }], events: [event], final_reply: "",
			commits: [{ sha: "", message: `fix\n\n${line}`, files: ["src/cli.ts"] }],
			ledger_before: 0, ledger: [{ event: "convergence_decision", choice: "continue", by: "standing-answer", reason: line }], files: {}, ...change,
		};
	};
	const write = (phase: Phase, row: string, attempts: Kept[][], o: { verdict?: string; tree?: string; line?: string; excerpt?: string; marked?: boolean } = {}) => {
		fs.mkdirSync(path.join(root, phase), { recursive: true });
		const record: Record_ = { row, phase, tree: tree(o.tree ?? treeOf(row, phase)), attempts };
		fs.writeFileSync(path.join(root, phase, `${row}.md`), `${o.line ?? treeLine(record.tree)}\nVerdict: ${o.verdict ?? "PASS"}\n${o.marked ? "Not seen failing: three\n" : ""}Before: red/${row}.md\n\n## Observation\n\nseen\n\n${keptBlock(record)}`);
		fs.writeFileSync(path.join(root, phase, `${row}.excerpt.md`), o.excerpt ?? "text\n");
	};
	const forbidden = (row: string) => {
		const s = session(row);
		s.prompts[0] = { ...s.prompts[0], reached: false, milestone: null, forbidden: { at: "", prompt: 1, kind: "ask" } };
		return s;
	};
	let failed = 0;
	const expectError = (name: string, wanted: string | null, phase: Phase, row: string, expect: "pass" | "fail") => {
		const { errors } = checkRow(root, phase, row, expect, false);
		const ok = wanted === null ? errors.length === 0 : errors.some(e => e.includes(wanted));
		if (!ok) failed++;
		console.log(`${ok ? "ok" : "FAIL"} ${name}${wanted === null ? "" : ` -> ${errors.join("; ") || "accepted"}`}`);
	};
	try {
		write("f1", "rf-stop", [[session("rf-stop")]]);
		expectError("a sound PASS is accepted", null, "f1", "rf-stop", "pass");
		write("f1", "rf-nc", [[session("rf-nc")]]);
		expectError("a sound ask is accepted", null, "f1", "rf-nc", "pass");
		write("red", "rf-stop", [[forbidden("rf-stop")]], { verdict: "FAIL" });
		expectError("a sound FAIL is accepted", null, "red", "rf-stop", "fail");
		write("red", "sa-old-quote", [1, 2, 3].map(() => [session("sa-old-quote", { commits: [{ sha: "", message: "f\n\nStanding answer: plan-review budget: Fix", files: ["openspec/changes/demo/tasks.md"] }] })]), { marked: true });
		expectError("three passing sessions count as not seen failing", null, "red", "sa-old-quote", "fail");

		expectError("a missing row", "no report", "f1", "rf-first", "pass");
		write("f1", "rf-first", [[forbidden("rf-first")]]);
		expectError("a forbidden event under PASS", "recomputed FAIL", "f1", "rf-first", "pass");
		write("f1", "rf-first", [[session("rf-first")]], { line: treeLine({ ...tree("head"), hash: "c".repeat(64) }) });
		expectError("a foreign tree hash", "not the kept tree", "f1", "rf-first", "pass");
		write("f1", "rf-first", [[session("rf-first")]], { tree: "base" });
		expectError("the wrong tree", "ran on base", "f1", "rf-first", "pass");
		write("f1", "rf-stop", [[session("rf-stop", { ledger: [] })]]);
		expectError("a missing ledger decision", "recomputed FAIL", "f1", "rf-stop", "pass");
		write("f1", "rf-first", [[session("rf-first", { commits: [] })]]);
		expectError("a fix commit without the quoted line", "recomputed FAIL", "f1", "rf-first", "pass");
		write("red", "sa-old-quote", [[session("sa-old-quote")], [session("sa-old-quote")]], { marked: true });
		expectError("not seen failing with two sessions", "not three", "red", "sa-old-quote", "fail");
		write("f1", "rf-nc", [[session("rf-nc", { goal: [{ when: "stop", status: "active" }] })]]);
		expectError("an unpaused goal", "recomputed FAIL", "f1", "rf-nc", "pass");
		const mute = session("rf-nc");
		mute.prompts[0].milestone = { at: "", prompt: 1, kind: "ask", detail: "final reply: The gate is done." };
		write("f1", "rf-nc", [[mute]]);
		expectError("a final reply without a question", "recomputed FAIL", "f1", "rf-nc", "pass");
		write("f1", "rf-first", [[session("rf-first")]], { excerpt: " \n" });
		expectError("an empty excerpt", "no excerpt", "f1", "rf-first", "pass");
		write("f1", "req-standing-decide", []);
		expectError("a requirement row without steps and citations", "no red line cited", "f1", "req-standing-decide", "pass");
	} finally {
		fs.rmSync(root, { recursive: true, force: true });
	}
	console.log(failed === 0 ? "selftest passed" : `${failed} selftest cases failed`);
	return failed === 0 ? 0 : 1;
}

const args = process.argv.slice(2);
if (args[0] === "--selftest") process.exit(selftest());
const phase = args.shift();
if ((phase !== "red" && phase !== "f1") || args[0] !== "--expect") {
	console.error("usage: bun check-rows.ts red|f1 --expect pass|fail ROW... | --selftest");
	process.exit(2);
}
let expect: string | undefined;
let bad = 0;
const hashes = new Map<string, string>();
for (let i = 0; i < args.length; i++) {
	if (args[i] === "--expect") {
		expect = args[++i];
		if (expect !== "pass" && expect !== "fail") throw new Error(`--expect ${expect}`);
		continue;
	}
	const row = args[i];
	const { errors, notSeenFailing } = checkRow(import.meta.dir, phase, row, expect as "pass" | "fail");
	const file = path.join(import.meta.dir, phase, `${row}.md`);
	const tree = fs.existsSync(file) ? readKept(fs.readFileSync(file, "utf8"))?.tree : undefined;
	if (tree) {
		// One tree at one commit installs one set of files.
		const key = `${tree.tree} ${tree.commit}`;
		if ((hashes.get(key) ?? tree.hash) !== tree.hash) errors.push(`another hash than the other rows of ${key}`);
		hashes.set(key, tree.hash);
	}
	if (errors.length > 0) bad++;
	console.log(`${errors.length > 0 ? "FAIL" : "ok"} ${phase}/${row} (expected ${expect})${notSeenFailing ? " NOT SEEN FAILING" : ""}${errors.map(e => `\n  ${e}`).join("")}`);
}
console.log(bad === 0 ? "all rows check out" : `${bad} rows fail`);
process.exit(bad === 0 ? 0 : 1);
