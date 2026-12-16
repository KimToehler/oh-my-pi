/**
 * Delivered-text check of the change `credentials-rule-scope-2` (design D2, D4 and D6).
 *
 * Modes (run from the repository root):
 *   check rule  the rule body after its frontmatter equals `main` with the opening paragraph replaced, the lane
 *               bullet inserted, the evidence-scope bullet inserted after the line `- Every other evidence file` and
 *               the last sentence of the Markdown-report bullet replaced by the pointer (the frontmatter is not
 *               compared);
 *   check       the rule body as above, and SKILL.md equals `main` with kinds 17 to 19 inserted after kind 16;
 *   selftest    builds the expected files from `main` and the design blocks in memory: they must pass, and each
 *               declared one-edit variation must fail.
 *
 * The verbatim texts are the fenced blocks `rule-opening`, `rule-lane-bullet`, `skill-kinds`, `rule-evidence-scope`
 * and `rule-report-pointer` of design.md.
 */
import * as path from "node:path";

const ROOT = path.resolve(import.meta.dir, "../../..");
const DESIGN = path.join(import.meta.dir, "design.md");
const RULE_PATH = "team-config/agent/rules/ui-automation-credentials.md";
const SKILL_PATH = "team-config/agent/skills/app-qa-drivers/SKILL.md";
/** The sentence of the Markdown-report bullet on `main` that the block `rule-report-pointer` replaces (design D6). */
const REPORT_SENTENCE =
	"In a repository without `.omp/app-qa.json` the scan cannot run and the exception does not apply.";
const OTHER_EVIDENCE = "- Every other evidence file";

interface Blocks {
	opening: string;
	bullet: string;
	kinds: string;
	evidenceScope: string;
	reportPointer: string;
}

class CheckError extends Error {}

function block(design: string, name: string): string {
	const marker = `\`\`\`text ${name}\n`;
	const start = design.indexOf(marker);
	if (start < 0) throw new CheckError(`design.md has no block \`${name}\``);
	const bodyStart = start + marker.length;
	const end = design.indexOf("\n```", bodyStart);
	if (end < 0) throw new CheckError(`design.md block \`${name}\` is not closed`);
	return design.slice(bodyStart, end);
}

async function readBlocks(): Promise<Blocks> {
	const design = await Bun.file(DESIGN).text();
	return {
		opening: block(design, "rule-opening"),
		bullet: block(design, "rule-lane-bullet"),
		kinds: block(design, "skill-kinds"),
		evidenceScope: block(design, "rule-evidence-scope"),
		reportPointer: block(design, "rule-report-pointer"),
	};
}

async function gitMain(file: string): Promise<string> {
	const result = await Bun.$`git show main:${file}`.cwd(ROOT).quiet().nothrow();
	if (result.exitCode !== 0) throw new CheckError(`git show main:${file} failed: ${result.stderr.toString().trim()}`);
	return result.text();
}

/** The part of a rule file after its closing frontmatter line. */
function ruleBody(text: string): string {
	if (!text.startsWith("---\n")) throw new CheckError("rule file does not start with frontmatter");
	const end = text.indexOf("\n---\n", 4);
	if (end < 0) throw new CheckError("rule file frontmatter is not closed");
	return text.slice(end + "\n---\n".length);
}

function uniqueLine(lines: string[], prefix: string, what: string): number {
	const hits = lines.flatMap((line, index) => (line.startsWith(prefix) ? [index] : []));
	if (hits.length !== 1) throw new CheckError(`base text has ${hits.length} lines starting ${what}, expected 1`);
	return hits[0];
}

/** `main`'s rule body with the declared edits of design D2 and D6. */
function expectedRuleBody(mainBody: string, blocks: Blocks): string {
	const lines = mainBody.split("\n");
	const opening = uniqueLine(lines, "This rule loaded because", "`This rule loaded because`");
	lines[opening] = blocks.opening;
	const report = lines.flatMap((line, index) => (line.includes(REPORT_SENTENCE) ? [index] : []));
	if (report.length !== 1)
		throw new CheckError(`base text has ${report.length} lines holding the Markdown-report sentence, expected 1`);
	lines[report[0]] = lines[report[0]].replace(REPORT_SENTENCE, () => blocks.reportPointer);
	const anchor = uniqueLine(lines, OTHER_EVIDENCE, `\`${OTHER_EVIDENCE}\``);
	lines.splice(anchor + 1, 0, blocks.evidenceScope);
	lines.splice(anchor, 0, blocks.bullet);
	return lines.join("\n");
}

/** `main`'s SKILL.md with kinds 17 to 19 inserted after the line that starts `16. `. */
function expectedSkill(mainSkill: string, blocks: Blocks): string {
	const lines = mainSkill.split("\n");
	const kind16 = uniqueLine(lines, "16. ", "`16. `");
	lines.splice(kind16 + 1, 0, blocks.kinds);
	return lines.join("\n");
}

function firstDifference(actual: string, expected: string): string {
	const a = actual.split("\n");
	const e = expected.split("\n");
	for (let i = 0; i < Math.max(a.length, e.length); i++) {
		if (a[i] !== e[i]) {
			return `line ${i + 1}: have ${JSON.stringify((a[i] ?? "<missing>").slice(0, 160))}, want ${JSON.stringify((e[i] ?? "<missing>").slice(0, 160))}`;
		}
	}
	return "no line differs (line endings?)";
}

function compare(label: string, actual: string, expected: string): string | undefined {
	return actual === expected ? undefined : `${label}: ${firstDifference(actual, expected)}`;
}

async function checkRule(blocks: Blocks): Promise<string[]> {
	const [main, current] = await Promise.all([gitMain(RULE_PATH), Bun.file(path.join(ROOT, RULE_PATH)).text()]);
	return [compare(RULE_PATH, ruleBody(current), expectedRuleBody(ruleBody(main), blocks))].filter(
		(failure): failure is string => failure !== undefined,
	);
}

async function checkSkill(blocks: Blocks): Promise<string[]> {
	const [main, current] = await Promise.all([gitMain(SKILL_PATH), Bun.file(path.join(ROOT, SKILL_PATH)).text()]);
	return [compare(SKILL_PATH, current, expectedSkill(main, blocks))].filter(
		(failure): failure is string => failure !== undefined,
	);
}

function report(failures: string[]): number {
	if (failures.length === 0) {
		console.log("PASS");
		return 0;
	}
	for (const failure of failures) console.log(`FAIL ${failure}`);
	return 1;
}

function mustReplace(text: string, from: string, to: string): string {
	if (!text.includes(from)) throw new CheckError(`selftest variation cannot find ${JSON.stringify(from)}`);
	return text.replace(from, () => to);
}

async function selftest(blocks: Blocks): Promise<number> {
	const [mainRule, mainSkill] = await Promise.all([gitMain(RULE_PATH), gitMain(SKILL_PATH)]);
	const mainBody = ruleBody(mainRule);
	const expectedBody = expectedRuleBody(mainBody, blocks);
	const expectedSkillText = expectedSkill(mainSkill, blocks);
	const kindLines = blocks.kinds.split("\n");
	if (kindLines.length !== 3) throw new CheckError(`block skill-kinds has ${kindLines.length} lines, expected 3`);

	const cases: { name: string; failing: boolean; ruleBody?: string; skill?: string }[] = [
		{ name: "expected files", failing: false, ruleBody: expectedBody, skill: expectedSkillText },
		{
			name: "bullet without `signed in no account`",
			failing: true,
			ruleBody: expectedRuleBody(mainBody, {
				...blocks,
				bullet: mustReplace(blocks.bullet, " and signed in no account", ""),
			}),
		},
		{
			name: "bullet without `at a path your task for it named`",
			failing: true,
			ruleBody: expectedRuleBody(mainBody, {
				...blocks,
				bullet: mustReplace(blocks.bullet, " at a path your task for it named", ""),
			}),
		},
		{
			name: "kind 18 replaced by another sentence",
			failing: true,
			skill: expectedSkill(mainSkill, {
				...blocks,
				kinds: [kindLines[0], "18. Another sentence.", kindLines[2]].join("\n"),
			}),
		},
		{
			name: "kind 19 removed",
			failing: true,
			skill: expectedSkill(mainSkill, { ...blocks, kinds: kindLines.slice(0, 2).join("\n") }),
		},
		{ name: "opening paragraph unchanged", failing: true, ruleBody: mainBody },
		{
			name: "D6 block missing",
			failing: true,
			ruleBody: mustReplace(expectedBody, `\n${blocks.evidenceScope}`, ""),
		},
		{
			name: "D6 block without `driver output`",
			failing: true,
			ruleBody: expectedRuleBody(mainBody, {
				...blocks,
				evidenceScope: mustReplace(blocks.evidenceScope, "only driver output and the output", "only the output"),
			}),
		},
		{
			name: "D6 block without `.omp/app-qa.json`",
			failing: true,
			ruleBody: expectedRuleBody(mainBody, {
				...blocks,
				evidenceScope: mustReplace(
					blocks.evidenceScope,
					"without `.omp/app-qa.json` at its root",
					"without an app-QA configuration at its root",
				),
			}),
		},
		{
			name: "D6 block placed before the line `- Every other evidence file`",
			failing: true,
			ruleBody: (() => {
				const lines = mustReplace(expectedBody, `\n${blocks.evidenceScope}`, "").split("\n");
				lines.splice(uniqueLine(lines, OTHER_EVIDENCE, `\`${OTHER_EVIDENCE}\``), 0, blocks.evidenceScope);
				return lines.join("\n");
			})(),
		},
		{
			name: "D6 pointer missing, old sentence kept",
			failing: true,
			ruleBody: mustReplace(expectedBody, blocks.reportPointer, REPORT_SENTENCE),
		},
		{
			name: "D6 old sentence and pointer both present",
			failing: true,
			ruleBody: mustReplace(expectedBody, blocks.reportPointer, `${REPORT_SENTENCE} ${blocks.reportPointer}`),
		},
		{
			name: "one changed character in the Maestro section",
			failing: true,
			ruleBody: mustReplace(expectedBody, "never `-e` (argv)", "never `-f` (argv)"),
		},
	];

	const problems: string[] = [];
	for (const testCase of cases) {
		const failures: string[] = [];
		if (testCase.ruleBody !== undefined)
			failures.push(...[compare("rule body", testCase.ruleBody, expectedBody)].filter(f => f !== undefined));
		if (testCase.skill !== undefined)
			failures.push(...[compare("SKILL.md", testCase.skill, expectedSkillText)].filter(f => f !== undefined));
		const failed = failures.length > 0;
		const ok = failed === testCase.failing;
		console.log(`${ok ? "ok" : "NOT OK"} ${testCase.failing ? "FAIL expected" : "PASS expected"}: ${testCase.name}`);
		if (!ok) problems.push(testCase.name);
	}
	if (problems.length > 0) {
		console.log(`selftest FAIL: ${problems.join("; ")}`);
		return 1;
	}
	console.log("selftest PASS");
	return 0;
}

async function main(): Promise<number> {
	const [mode, sub] = process.argv.slice(2);
	const blocks = await readBlocks();
	if (mode === "selftest") return selftest(blocks);
	if (mode === "check" && sub === "rule") return report(await checkRule(blocks));
	if (mode === "check" && sub === undefined)
		return report([...(await checkRule(blocks)), ...(await checkSkill(blocks))]);
	console.error("usage: check-text.ts selftest | check [rule]");
	return 2;
}

try {
	process.exit(await main());
} catch (error) {
	if (error instanceof CheckError) {
		console.log(`FAIL ${error.message}`);
		process.exit(1);
	}
	throw error;
}
