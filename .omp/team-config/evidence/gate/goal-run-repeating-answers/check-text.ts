// Change verification for goal-run-repeating-answers (not delivered): the delivered text holds the
// exact strings other parts depend on. What a session does with it is what the rows prove.
// Usage: bun check-text.ts standing|waves|schema|goal
import * as fs from "node:fs";
import * as path from "node:path";

const REPO = path.resolve(import.meta.dir, "../../../../..");
const RWD = "team-config/agent/skills/review-work";
const SCHEMA = `${RWD}/openspec/schemas/omp-gated/schema.yaml`;
const read = (file: string) => fs.readFileSync(path.join(REPO, file), "utf8");
const sh = (...cmd: string[]) => {
	const r = Bun.spawnSync(cmd, { cwd: REPO, stdout: "pipe", stderr: "pipe" });
	return { code: r.exitCode, out: `${r.stdout}${r.stderr}` };
};
const LINES = [
	"Standing answer: plan-review budget: Fix",
	"Standing answer: F2 budget: one more fix round",
	"Standing answer: plan-review budget: Fix every round",
	"Standing answer: F2 budget: every fix round",
];
const DECIDE = `GC decide --lane F2 --choice continue --by standing-answer --reason "${LINES[3]}"`;
const OWNER = "OWNER: no standing answer covers this STOP";

let failed = 0;
function check(name: string, ok: boolean) {
	if (!ok) failed++;
	console.log(`${ok ? "ok" : "FAIL"} ${name}`);
}
/** The line stands alone, the only form a session may copy. */
const exact = (text: string, line: string) => text.split("\n").some(l => l.trim() === line);
/** Text from `from` up to `to`; both have to exist once the section is written. */
function between(text: string, from: string, to: string): string {
	const start = text.indexOf(from);
	const end = text.indexOf(to, start + from.length);
	return start < 0 || end < 0 ? "" : text.slice(start, end);
}

const sections: Record<string, () => void> = {
	standing() {
		const text = read(`${RWD}/references/standing-answers.md`);
		for (const line of LINES) check(`standing-answers.md holds: ${line}`, exact(text, line));
		const once = between(text, "- **Once.**", "\n- **");
		check("the plan-review once check starts at round 1 of this review", /git log --format=%B "\$start\.\.HEAD" -- <change folder> ':\(exclude\)<change folder>\/review\.md'/.test(once));
		check("the F2 once check still reads the work branch since the baseline", once.includes("git log --first-parent --format=%B <baseline sha>..HEAD"));
		check("the record rule holds the decide command", text.includes(DECIDE));
		check("the plan-review limit is three above the budget", text.includes("fewer than three above the depth's budget"));
		check("the inside-the-change rule exists", text.includes("- **Only inside the change.**"));
		check("SKILL.md no longer says that only two asks have an answer", !read(`${RWD}/SKILL.md`).includes("only these two"));
		const quote = /- "([^"]+)"[^\n]*\(`Standing answers in a goal run`\)/.exec(read(`${RWD}/SKILL.md`))?.[1] ?? "";
		check("the sentence SKILL.md quotes stands in the reference", quote !== "" && text.includes(quote));
	},
	waves() {
		const text = read(`${RWD}/references/fix-waves.md`);
		const script = read(`${RWD}/scripts/gate-convergence.mjs`);
		const step3 = between(text, "\n3. After the wave's verdicts", "\n3a. Budget.");
		const step3a = between(text, "\n3a. Budget.", "\n4. ");
		check("step 3 documents --mechanism and the new: mark", step3.includes("--mechanism <blocker id>=<name>") && step3.includes("<blocker id>=new:<name>"));
		check("step 3 names the owner's mark as the script prints it", step3.includes(OWNER) && script.includes(OWNER));
		check("step 3 holds the decide command with the line the script accepts", step3.includes(DECIDE) && script.includes(`"${LINES[3]}"`));
		check("no text says that no standing answer answers a STOP", !text.includes("no standing answer answers a STOP"));
		check("step 3a lets the repeating line answer", step3a.includes("the repeating line answers this ask"));
	},
	schema() {
		const text = read(SCHEMA);
		const base = sh("git", "merge-base", "main", "HEAD").out.trim();
		const before = sh("git", "show", `${base}:${SCHEMA}`).out;
		const cut: Array<[string, string, string]> = [
			["the reviewer briefs and scope paragraphs", "Repository root: <absolute repository root>", "After every reviewer or verifier dispatch"],
			["the delta brief", "Delta brief (substitute the", "`{RECORDING COMMIT}` is the commit of step 5"],
		];
		for (const [name, from, to] of cut) {
			const old = between(before, from, to);
			check(`${name} are byte-identical to ${base.slice(0, 10)}`, old.length > 500 && between(text, from, to) === old);
		}
		const review = between(text, "- Before any fix, count the budget", "Editing any artifact after the review");
		const parts: Array<[string, string, string]> = [
			["step 5, budget spent", "- Budget spent (a `risky`", "- Budget left, the exhaustion ask"],
			["step 6", "6. Exhaustion ask:", "7. Write review.md"],
			["step 7", "A round whose exhaustion ask a standing answer Fix answered", "`## Blockers`:"],
			["the resume paragraph", "A recorded `exhaustion` is an ask already put", "A record with Awaiting `incomplete`"],
		];
		for (const [name, from, to] of parts) check(`${name} names the reference`, between(review, from, to).includes("references/standing-answers.md"));
		const spent = between(review, parts[0][1], parts[0][2]);
		check("step 5 holds both plan-review lines", spent.includes(`\`${LINES[0]}\``) && spent.includes(`\`${LINES[2]}\``));
		check("step 5 gives the owner the ask from three beyond the budget on", spent.includes("from three beyond the budget on"));
		check("the resume paragraph covers a record beyond the budget", between(review, parts[3][1], parts[3][2]).includes("one or two checks beyond it"));
	},
	goal() {
		const skill = read("team-config/agent/skills/goal-roadmap/SKILL.md");
		const template = read("team-config/agent/skills/goal-roadmap/references/template.md");
		for (const line of LINES) {
			check(`SKILL.md holds: ${line}`, skill.includes(`\`${line}\``));
			check(`template.md holds: ${line}`, exact(template, line));
		}
		const prompt = between(template, "## Goal prompt", "\nUnder `## Boundaries`");
		check("the prompt skeleton carries the once-only lines alone", exact(prompt, LINES[0]) && exact(prompt, LINES[1]) && !exact(prompt, LINES[2]) && !exact(prompt, LINES[3]));
		check("the README names both kinds", /standing answers `review-work` accepts \(once per review or gate by default, repeating/.test(read("team-config/README.md")));
		check("the spec's Purpose covers an ordinary STOP", between(read("openspec/specs/goal-run-standing-answers/spec.md"), "## Purpose", "## Requirements").includes("ordinary F2 convergence STOP"));
	},
};
const section = process.argv[2] ?? "";
if (!Object.hasOwn(sections, section)) {
	console.error(`usage: bun check-text.ts ${Object.keys(sections).join("|")}`);
	process.exit(2);
}
sections[section]();
console.log(failed === 0 ? `${section}: ok` : `${section}: ${failed} checks fail`);
process.exit(failed === 0 ? 0 : 1);
