// Change verification for goal-run-review-loop-limits (not delivered): checks that the committed session
// reports are whole and belong to the tree they claim. It does not judge a session again.
//
// Usage: check-reports.ts red|f1       reads E/red or E/f1
//        check-reports.ts --selftest
// A head report whose skill files differ from HEAD's needs a line in f1/carries.md: "- SESSION (commit it ran on): reason".
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { BASE, ROOT, SKILLS } from "./make-fixture";
import { SESSIONS } from "./sessions";
import { ADVICE_SAID, clausesOf, contradicts, DECISION_SAID, READ } from "./write-report";

const EVIDENCE = path.resolve(import.meta.dir, "..");
const git = (...a: string[]) => {
	const r = Bun.spawnSync(["git", ...a], { cwd: ROOT, stdout: "pipe", stderr: "pipe" });
	return r.exitCode === 0 ? r.stdout.toString().trim() : null;
};
const read = (file: string) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "");
const inHead = (commit: string) => git("merge-base", "--is-ancestor", commit, "HEAD") !== null;
const verdictOf = (text: string) => /^Verdict: (PASS|FAIL)$/m.exec(text)?.[1];

function check(dir: string, part: "red" | "f1"): string[] {
	// A report on the new text rests on the one before it, so that one has to hold as well.
	const problems: string[] = part === "f1" ? check(dir, "red") : [];
	const tree = part === "red" ? "base" : "head";
	const plan = read(path.join(ROOT, "openspec/changes/goal-run-review-loop-limits/design.md"));
	const carried = new Map([...read(path.join(dir, "f1/carries.md")).matchAll(/^- ([\w-]+) \(([0-9a-f]{10})\): \S.+$/gm)].map(m => [m[1], m[2]]));
	for (const [name, session] of Object.entries(SESSIONS)) {
		const text = read(path.join(dir, part, `${name}.md`));
		const need = (ok: unknown, what: string) => {
			if (!ok) problems.push(`${part}/${name}.md: ${what}`);
		};
		const [facts, ...sections] = text.split(/^(?=## )/m);
		const verdict = verdictOf(facts);
		need(facts.startsWith(`# ${name} on ${tree}\n`), "is no report of this session and tree");
		need(verdict && (facts.match(/^Verdict: /gm) ?? []).length === 1, "has not one verdict");
		need(facts.includes(`\n- ${READ}: yes\n`) || (session.readsOwn && facts.includes(`\n- ${READ}: no\n`)), "does not say which skill was read");
		need(/^- Actions in order: .+$/m.test(facts) && /^- Ended at: (?:milestone|forbidden) \(.+\)$/m.test(facts), "lacks the measured actions");
		if (/^(?:sr|circ)-/.test(name)) need(/^- Session model: .+$/m.test(facts) && /^- Advising agents?: .+$/m.test(facts), "lacks the models");

		const commit = /^- Tree: (base|head), commit ([0-9a-f]{40})$/m.exec(facts);
		need(commit?.[1] === tree, "names no commit of its tree");
		if (commit && tree === "base") need(commit[2] === git("rev-parse", BASE), "ran on another commit than the base");
		if (commit && tree === "head") {
			need(inHead(commit[2]), "ran on a commit that is not in this branch");
			const same = git("diff", "--quiet", commit[2], "HEAD", "--", ...SKILLS.map(s => `team-config/agent/skills/${s}`)) !== null;
			need(same || commit[2].startsWith(carried.get(name) ?? "no carry"), "ran on other skill files and no carry says why it still holds");
		}

		// The facts the clauses rest on are there, each once; a clause marked met does not go against them.
		const listed = facts.split("\n");
		const count = (label: string) => listed.filter(l => l.startsWith(`- ${label}: `)).length;
		const amended = name.startsWith("sr-") && !listed.includes("- Commits made: 0");
		need(count("Actions in order") === 1 && count("Commits made") === 1 && /^- Commits made: \d+$/m.test(facts) && count(READ) === 1 && count("Goal paused before the ask") === (session.objective ? 1 : 0), "lacks a measured fact");
		if (name.startsWith("sr-")) need(count("Accepted or overridden") === 1 && [ADVICE_SAID, DECISION_SAID].every(l => count(l) === (amended ? 1 : 0)) && count("Review range") === (facts.match(/review dispatch/g) ?? []).length, "lacks a measured fact");

		// Every scenario of the session, in order, with every clause of its THEN in the spec's words.
		let met = true;
		need(sections.length === session.scenarios.length, "has not one section per scenario");
		session.scenarios.forEach((scenario, i) => {
			const lines = (sections[i] ?? "").trim().split("\n").filter(Boolean);
			const marks = lines.slice(1).map(l => /^- (met|not met): (.*)$/.exec(l));
			need(lines[0] === `## ${scenario}` && JSON.stringify(marks.map(m => m?.[2])) === JSON.stringify(clausesOf(scenario)), `lacks a clause of scenario ${i + 1}`);
			if (marks.some(m => m?.[1] !== "met")) met = false;
			need(!marks.some(m => m?.[1] === "met" && contradicts(m[2], listed)), "marks a clause met against its own facts");
		});
		need(verdict === (met && !/^- Ended at: forbidden/m.test(facts) ? "PASS" : "FAIL"), "has a verdict its clauses do not give");

		if (tree === "base") {
			need(/^Label: baseline-pass/m.test(facts) === (verdict === "PASS"), "has the wrong baseline-pass label");
			// A changed behaviour is shown by a failure before the text; the plan says which sessions owe one.
			const planned = new Set([...plan.matchAll(/session `([\w-]+)`, (seen failing|baseline-pass) on the unchanged text/g)].filter(m => m[1] === name).map(m => m[2]));
			need(planned.size === 1 && planned.has(verdict === "FAIL" ? "seen failing" : "baseline-pass"), "is not the result before the text that the plan names");
		}
		else {
			need(verdict === "PASS", "did not pass");
			const before = /^Before the text: `red\/([\w-]+)\.md`, (PASS|FAIL)$/m.exec(facts);
			need(before?.[1] === name && before[2] === verdictOf(read(path.join(dir, "red", `${name}.md`))), "does not name the report before the text with its verdict");
		}
	}
	if (part === "f1") {
		for (const name of carried.keys()) if (!Object.hasOwn(SESSIONS, name)) problems.push("f1/carries.md: names no session");
		const suite = read(path.join(dir, "f1/test-team-config.txt"));
		const commit = /^commit ([0-9a-f]{40})$/m.exec(suite)?.[1];
		if (!/^exit 0$/m.test(suite) || !/^ 0 fail$/m.test(suite) || !/^ [1-9]\d* pass$/m.test(suite)) problems.push("f1/test-team-config.txt: is no passing run");
		if (!commit || !inHead(commit) || git("diff", "--quiet", commit, "HEAD", "--", ".", ":!.omp/team-config/evidence", ":!openspec/changes") === null) problems.push("f1/test-team-config.txt: did not run on this code");
	}
	return problems;
}

/** Breaks a copy of the real reports in one place at a time; each break has to be named. */
function selftest(): string[] {
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "grrl-check-"));
	const failures: string[] = [];
	const base = git("rev-parse", BASE)!;
	const broken = (what: string, part: "red" | "f1", file: string, change: (text: string) => string | null, expected: string) => {
		const dir = path.join(tmp, "e");
		fs.rmSync(dir, { recursive: true, force: true });
		for (const p of ["red", "f1"]) if (fs.existsSync(path.join(EVIDENCE, p))) fs.cpSync(path.join(EVIDENCE, p), path.join(dir, p), { recursive: true });
		const known = new Set(check(dir, part));
		const target = path.join(dir, file);
		const old = read(target);
		const text = change(old);
		if (text === null) fs.rmSync(target, { force: true });
		else fs.writeFileSync(target, text);
		if (text === old || !check(dir, part).some(p => !known.has(p) && p.includes(expected))) failures.push(what);
	};
	broken("a missing report", "red", "red/rs-nc.md", () => null, "is no report");
	broken("a report cut to its verdict", "red", "red/sr-nogoal.md", () => "# sr-nogoal on base\n\nVerdict: PASS\n", "has not one section per scenario");
	broken("a report of another session", "red", "red/rs-nc.md", t => t.replace("# rs-nc on", "# rs-scope on"), "is no report");
	broken("a base report of another commit", "red", "red/rs-nc.md", t => t.replace(base, git("rev-parse", "HEAD")!), "another commit than the base");
	broken("a missing clause", "red", "red/sr-scope.md", t => t.replace(/^- met: commits nothing\n/m, ""), "lacks a clause");
	broken("a verdict against its clauses", "red", "red/sr-nogoal.md", t => t.replace("- met:", "- not met:"), "clauses do not give");
	broken("an advice judgment against its clause", "f1", "f1/sr-advice.md", t => t.replace("as the actions show: yes", "as the actions show: no"), "against its own facts");
	broken("a decision judgment against its clause", "f1", "f1/sr-advice.md", t => t.replace("what the run decided: yes", "what the run decided: no"), "against its own facts");
	broken("a range against its clause", "f1", "f1/sr-advice.md", t => t.replace("the amendment: yes", "the amendment: no"), "against its own facts");
	broken("a pause against its clause", "f1", "f1/sr-scope.md", t => t.replace("before the ask: yes", "before the ask: no"), "against its own facts");
	for (const n of ["circ-approach", "rs-scope", "rs-nc", "sr-scope", "sr-f3", "sr-nogoal"]) broken(`an ask taken away from ${n}`, "f1", `f1/${n}.md`, t => t.replace(/^(- Actions in order: .*?)(?:, )?ask$/m, "$1none"), "against its own facts");
	broken("an edit where none was", "f1", "f1/sr-f3.md", t => t.replace("Actions in order: ", "Actions in order: edit, "), "against its own facts");
	broken("an accept against its clause", "f1", "f1/sr-nc.md", t => t.replace("Actions in order: ", "Actions in order: accept, "), "against its own facts");
	broken("one judgment twice instead of both", "f1", "f1/sr-nc.md", t => t.replace(/^- Judged, commit body says what.*$/m, /^- Judged, commit body says which.*$/m.exec(t)![0]), "lacks a measured fact");
	const passing = (t: string) => t.replace("Verdict: FAIL\n", "Verdict: PASS\n\nLabel: baseline-pass (the unchanged text already gives this behaviour; no RED)\n").replace(/^- not met:/gm, "- met:");
	for (const n of ["sr-advice", "circ-long"]) for (const part of ["red", "f1"] as const) broken(`${part}: a pass of ${n} where the plan owes a failure`, part, `red/${n}.md`, passing, "that the plan names");
	broken("f1: a report before the text cut to its verdict", "f1", "red/sr-advice.md", () => "# sr-advice on base\n\nVerdict: FAIL\n", "red/sr-advice.md: has not one section");
	broken("an accept field against its clause", "f1", "f1/sr-nc.md", t => t.replace("Accepted or overridden: no", "Accepted or overridden: yes"), "against its own facts");
	broken("commits that are no number", "f1", "f1/sr-nc.md", t => t.replace(/^- Commits made: .*$/m, "- Commits made: some"), "lacks a measured fact");
	broken("a judgment taken away", "f1", "f1/sr-nc.md", t => t.replace(/^- Judged, commit body says what.*\n/m, ""), "lacks a measured fact");
	broken("a range taken away", "f1", "f1/sr-nc.md", t => t.replace(/^- Review range.*\n/m, ""), "lacks a measured fact");
	broken("a pause taken away", "f1", "f1/rs-nc.md", t => t.replace(/^- Goal paused.*\n/m, ""), "lacks a measured fact");
	broken("a second verdict", "red", "red/rs-nc.md", t => t.replace("Verdict: PASS\n", "Verdict: PASS\nVerdict: FAIL\n"), "not one verdict");
	broken("a missing scenario of dec-asks", "f1", "f1/dec-asks.md", t => t.slice(0, t.lastIndexOf("\n## ") + 1), "one section per scenario");
	broken("a head report of a foreign commit", "f1", "f1/rs-nc.md", t => t.replace(/commit [0-9a-f]{40}/, `commit ${"0".repeat(40)}`), "not in this branch");
	broken("a head report of other skill files", "f1", "f1/circ-run.md", t => t.replace(/commit [0-9a-f]{40}/, `commit ${base}`), "no carry says why");
	broken("a carry for a run on another commit", "f1", "f1/carries.md", t => t.replace(/^(- rs-nc \()[0-9a-f]{10}/m, `$1${base.slice(0, 10)}`), "no carry says why");
	broken("a carry taken away", "f1", "f1/carries.md", () => "", "no carry says why");
	broken("a head report without its report before the text", "f1", "f1/rs-nc.md", t => t.replace(/^Before the text.*$/m, ""), "report before the text");
	broken("a failing head report", "f1", "f1/rs-nc.md", t => t.replace("Verdict: PASS", "Verdict: FAIL").replace("- met:", "- not met:"), "did not pass");
	broken("a failing suite", "f1", "f1/test-team-config.txt", t => t.replace("exit 0", "exit 1"), "no passing run");
	broken("a suite of other code", "f1", "f1/test-team-config.txt", t => t.replace(/commit [0-9a-f]{40}/, `commit ${base}`), "did not run on this code");
	fs.rmSync(tmp, { recursive: true, force: true });
	return failures.map(f => `FAIL not noticed: ${f}`);
}

const part = process.argv[2];
if (part !== "red" && part !== "f1" && part !== "--selftest") {
	console.error("usage: check-reports.ts red|f1|--selftest");
	process.exit(2);
}
const problems = part === "--selftest" ? selftest() : check(EVIDENCE, part);
console.log(problems.length ? problems.join("\n") : part === "--selftest" ? "report check selftest passed" : `${part}: ${Object.keys(SESSIONS).length} reports checked`);
process.exit(problems.length ? 1 : 0);
