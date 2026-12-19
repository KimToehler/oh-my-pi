/**
 * Delivered-text check of the change `ui-credentials-rule-on-demand` (design D2 and D5).
 *
 * Modes (run from the repository root):
 *   delivered   each D2 block equals its line on the head (the frontmatter block equals the head's frontmatter body);
 *   preserved   with the block lines taken out of both, the head's lines equal the merge base's, and
 *               `app-qa-evidence.md` is byte-equal;
 *   check       both;
 *   render DIR  writes the three files with the blocks applied to the merge-base text below DIR, at their
 *               repository paths (for the pilot of task 1.4);
 *   selftest    in-memory fixtures built from the merge base and the blocks: each declared variation must fail,
 *               the rendered files must pass.
 *
 * The base is `git merge-base HEAD main`. The blocks are the fenced `text <name>` blocks of design.md.
 */
import * as path from "node:path";

const ROOT = path.resolve(import.meta.dir, "../../../../..");
const DESIGN = path.join(ROOT, "openspec/changes/ui-credentials-rule-on-demand/design.md");
const RULE = "team-config/agent/rules/ui-automation-credentials.md";
const AGENTS = "team-config/agent/AGENTS.md";
const SKILL = "team-config/agent/skills/app-qa-drivers/SKILL.md";
const EVIDENCE_RULE = "team-config/agent/rules/app-qa-evidence.md";
const FILES = [RULE, AGENTS, SKILL] as const;
type DeliveredFile = (typeof FILES)[number];

class CheckError extends Error {}

/** One D2 line block: which line of the base file it replaces. */
interface LineEdit {
	block: string;
	file: DeliveredFile;
	/** Index of the replaced line in the file's compared lines (the rule's body after its frontmatter). */
	locate(lines: string[]): number;
}

function uniqueLine(lines: string[], prefix: string, from = 0): number {
	const hits: number[] = [];
	for (let i = from; i < lines.length; i++) if (lines[i].startsWith(prefix)) hits.push(i);
	if (hits.length !== 1) throw new CheckError(`base text has ${hits.length} lines starting ${JSON.stringify(prefix)}, expected 1`);
	return hits[0];
}

function kindLine(n: number): (lines: string[]) => number {
	return lines => {
		const anchor = lines.findIndex(line => line.includes("Session kinds:"));
		if (anchor < 0) throw new CheckError("base SKILL.md has no line holding `Session kinds:`");
		return uniqueLine(lines, `${n}. `, anchor + 1);
	};
}

const LINE_EDITS: LineEdit[] = [
	{ block: "rule-opening", file: RULE, locate: lines => uniqueLine(lines, "This rule loaded because") },
	{
		block: "rule-computer-bullet",
		file: RULE,
		locate: lines => uniqueLine(lines, "- The equivalents in the first bullet include omp's `computer` prelude"),
	},
	{ block: "agents-pointer", file: AGENTS, locate: lines => uniqueLine(lines, "Before driving a browser") },
	{ block: "skill-intro", file: SKILL, locate: lines => uniqueLine(lines, "Drive apps through a driver") },
	...[5, 11, 14, 15, 16, 17, 18].map(
		(n): LineEdit => ({ block: `skill-kind-${n}`, file: SKILL, locate: kindLine(n) }),
	),
];

type Blocks = Map<string, string>;
type Texts = Record<DeliveredFile, string>;

function readBlock(design: string, name: string): string {
	const marker = `\`\`\`text ${name}\n`;
	const start = design.indexOf(marker);
	if (start < 0) throw new CheckError(`design.md has no block \`${name}\``);
	if (design.indexOf(marker, start + 1) >= 0) throw new CheckError(`design.md has more than one block \`${name}\``);
	const bodyStart = start + marker.length;
	const end = design.indexOf("\n```", bodyStart);
	if (end < 0) throw new CheckError(`design.md block \`${name}\` is not closed`);
	return design.slice(bodyStart, end);
}

async function readBlocks(): Promise<Blocks> {
	const design = await Bun.file(DESIGN).text();
	const blocks: Blocks = new Map();
	for (const name of ["rule-frontmatter", ...LINE_EDITS.map(edit => edit.block)]) {
		const text = readBlock(design, name);
		if (name !== "rule-frontmatter" && text.includes("\n")) throw new CheckError(`block \`${name}\` is not one line`);
		blocks.set(name, text);
	}
	return blocks;
}

async function git(...args: string[]): Promise<string> {
	const result = await Bun.$`git ${args}`.cwd(ROOT).quiet().nothrow();
	if (result.exitCode !== 0) throw new CheckError(`git ${args.join(" ")} failed: ${result.stderr.toString().trim()}`);
	return result.text();
}

async function baseTexts(): Promise<{ base: string; texts: Texts; evidenceRule: string }> {
	const base = (await git("merge-base", "HEAD", "main")).trim();
	const [rule, agents, skill, evidenceRule] = await Promise.all(
		[RULE, AGENTS, SKILL, EVIDENCE_RULE].map(file => git("show", `${base}:${file}`)),
	);
	return { base, texts: { [RULE]: rule, [AGENTS]: agents, [SKILL]: skill }, evidenceRule };
}

async function headTexts(): Promise<{ texts: Texts; evidenceRule: string }> {
	const [rule, agents, skill, evidenceRule] = await Promise.all(
		[RULE, AGENTS, SKILL, EVIDENCE_RULE].map(file => Bun.file(path.join(ROOT, file)).text()),
	);
	return { texts: { [RULE]: rule, [AGENTS]: agents, [SKILL]: skill }, evidenceRule };
}

/** A rule file split into its frontmatter body and the lines after the closing `---`. */
function splitRule(text: string): { frontmatter: string; body: string[] } {
	if (!text.startsWith("---\n")) throw new CheckError("rule file does not start with frontmatter");
	const end = text.indexOf("\n---\n", 3);
	if (end < 0) throw new CheckError("rule file frontmatter is not closed");
	return { frontmatter: text.slice(4, end), body: text.slice(end + "\n---\n".length).split("\n") };
}

/** The lines the line blocks are located in: the rule's body, the whole file otherwise. */
function comparedLines(file: DeliveredFile, text: string): string[] {
	return file === RULE ? splitRule(text).body : text.split("\n");
}

/** Index of each line edit in the base file's compared lines. */
function locateAll(base: Texts): Map<LineEdit, number> {
	return new Map(LINE_EDITS.map(edit => [edit, edit.locate(comparedLines(edit.file, base[edit.file]))]));
}

function render(base: Texts, blocks: Blocks): Texts {
	const at = locateAll(base);
	const out = { ...base };
	for (const file of FILES) {
		const lines = comparedLines(file, base[file]);
		for (const edit of LINE_EDITS) if (edit.file === file) lines[at.get(edit)!] = blocks.get(edit.block)!;
		out[file] =
			file === RULE ? `---\n${blocks.get("rule-frontmatter")}\n---\n${lines.join("\n")}` : lines.join("\n");
	}
	return out;
}

function show(line: string | undefined): string {
	return JSON.stringify((line ?? "<missing>").slice(0, 140));
}

function delivered(base: Texts, head: Texts, blocks: Blocks): string[] {
	const failures: string[] = [];
	const frontmatter = splitRule(head[RULE]).frontmatter;
	if (frontmatter !== blocks.get("rule-frontmatter"))
		failures.push(`${RULE}: frontmatter differs from block rule-frontmatter: ${firstDifference(frontmatter, blocks.get("rule-frontmatter")!)}`);
	const at = locateAll(base);
	for (const edit of LINE_EDITS) {
		const index = at.get(edit)!;
		const line = comparedLines(edit.file, head[edit.file])[index];
		if (line !== blocks.get(edit.block)) failures.push(`${edit.file}: block ${edit.block} not at its line, have ${show(line)}`);
	}
	return failures;
}

function withoutBlockLines(file: DeliveredFile, lines: string[], at: Map<LineEdit, number>): string[] {
	const drop = new Set(LINE_EDITS.filter(edit => edit.file === file).map(edit => at.get(edit)!));
	return lines.filter((_, index) => !drop.has(index));
}

function preserved(base: Texts, head: Texts, baseEvidence: string, headEvidence: string): string[] {
	const failures: string[] = [];
	const at = locateAll(base);
	for (const file of FILES) {
		const b = withoutBlockLines(file, comparedLines(file, base[file]), at).join("\n");
		const h = withoutBlockLines(file, comparedLines(file, head[file]), at).join("\n");
		if (b !== h) failures.push(`${file}: ${firstDifference(h, b)}`);
	}
	if (baseEvidence !== headEvidence) failures.push(`${EVIDENCE_RULE}: not byte-equal to the merge base`);
	return failures;
}

function firstDifference(actual: string, expected: string): string {
	const a = actual.split("\n");
	const e = expected.split("\n");
	for (let i = 0; i < Math.max(a.length, e.length); i++)
		if (a[i] !== e[i]) return `line ${i + 1}: have ${show(a[i])}, want ${show(e[i])}`;
	return "no line differs (line endings?)";
}

function mustReplace(text: string, from: string, to: string): string {
	if (!text.includes(from)) throw new CheckError(`selftest variation cannot find ${JSON.stringify(from)}`);
	return text.replace(from, () => to);
}

function selftest(base: Texts, evidence: string, blocks: Blocks): boolean {
	const rendered = render(base, blocks);
	const withRule = (rule: string): Texts => ({ ...rendered, [RULE]: rule });
	const loginLine = (() => {
		const lines = rendered[RULE].split("\n");
		const heading = lines.indexOf("## Login surfaces");
		if (heading < 0) throw new CheckError("rule has no `## Login surfaces` heading");
		const line = lines.slice(heading + 1).find(l => l.trim() !== "");
		if (!line) throw new CheckError("`## Login surfaces` has no line");
		return line;
	})();
	const cases: { name: string; mode: "delivered" | "preserved" | "both"; failing: boolean; head: Texts; evidence?: string }[] = [
		{ name: "rendered files", mode: "both", failing: false, head: rendered },
		{ name: "unchanged files", mode: "delivered", failing: true, head: base },
		{
			name: "one edited line in `## Login surfaces`",
			mode: "preserved",
			failing: true,
			head: withRule(mustReplace(rendered[RULE], loginLine, `${loginLine} Edited.`)),
		},
		{
			name: "`enabled: false` in the frontmatter",
			mode: "delivered",
			failing: true,
			head: withRule(mustReplace(rendered[RULE], "---\n# No TTSR", "---\nenabled: false\n# No TTSR")),
		},
		{
			name: "a `condition:` line in the frontmatter",
			mode: "delivered",
			failing: true,
			head: withRule(mustReplace(rendered[RULE], "\n---\n", '\ncondition: "maestro"\n---\n')),
		},
		{ name: "AGENTS.md line unchanged", mode: "delivered", failing: true, head: { ...rendered, [AGENTS]: base[AGENTS] } },
		{
			name: "skill kind 16 replaced by another sentence",
			mode: "delivered",
			failing: true,
			head: { ...rendered, [SKILL]: mustReplace(rendered[SKILL], blocks.get("skill-kind-16")!, "16. Another sentence.") },
		},
		{
			name: "an extra line after the skill intro",
			mode: "preserved",
			failing: true,
			head: {
				...rendered,
				[SKILL]: mustReplace(rendered[SKILL], blocks.get("skill-intro")!, `${blocks.get("skill-intro")}\nExtra.`),
			},
		},
		{ name: "app-qa-evidence.md edited", mode: "preserved", failing: true, head: rendered, evidence: `${evidence}x` },
	];
	let ok = true;
	for (const c of cases) {
		const failures = [
			...(c.mode !== "preserved" ? delivered(base, c.head, blocks) : []),
			...(c.mode !== "delivered" ? preserved(base, c.head, evidence, c.evidence ?? evidence) : []),
		];
		const good = failures.length > 0 === c.failing;
		console.log(`${good ? "ok" : "NOT OK"} ${c.failing ? "FAIL expected" : "PASS expected"} (${c.mode}): ${c.name}`);
		ok &&= good;
	}
	return ok;
}

function report(name: string, failures: string[]): boolean {
	for (const failure of failures) console.log(`FAIL ${name}: ${failure}`);
	if (failures.length === 0) console.log(`PASS ${name}`);
	return failures.length === 0;
}

async function main(): Promise<boolean> {
	const [mode, dir] = process.argv.slice(2);
	const blocks = await readBlocks();
	const { base, texts, evidenceRule } = await baseTexts();
	console.log(`merge base: ${base}`);
	switch (mode) {
		case "selftest":
			return selftest(texts, evidenceRule, blocks);
		case "render": {
			if (!dir) break;
			const rendered = render(texts, blocks);
			for (const file of FILES) await Bun.write(path.join(path.resolve(dir), file), rendered[file]);
			console.log(`rendered ${FILES.join(", ")} below ${path.resolve(dir)}`);
			return true;
		}
		case "delivered":
		case "preserved":
		case "check": {
			const head = await headTexts();
			let ok = true;
			if (mode !== "preserved") ok = report("delivered", delivered(texts, head.texts, blocks)) && ok;
			if (mode !== "delivered") ok = report("preserved", preserved(texts, head.texts, evidenceRule, head.evidenceRule)) && ok;
			return ok;
		}
	}
	console.error("usage: check-text.ts selftest | delivered | preserved | check | render DIR");
	process.exit(2);
}

let ok: boolean;
try {
	ok = await main();
} catch (error) {
	if (!(error instanceof CheckError)) throw error;
	console.log(`FAIL ${error.message}`);
	ok = false;
}
console.log(`result: ${ok ? "PASS" : "FAIL"}`);
process.exit(ok ? 0 : 1);
