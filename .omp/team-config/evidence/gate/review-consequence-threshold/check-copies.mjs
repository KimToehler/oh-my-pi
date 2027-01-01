#!/usr/bin/env node
// The two paragraphs on limb (a) and on proof gaps stand in four reviewer texts. They are compared with each other;
// no wording is pinned here. Usage: check-copies.mjs selftest | check
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const ROOT = execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: import.meta.dirname, encoding: "utf8" }).trim();
const SKILLS = "team-config/agent/skills";
const BRIEFS = `${SKILLS}/review-work/references/phase-2-briefs.md`;
const INTEGRATION = `${SKILLS}/integration-review/SKILL.md`;
const PLAN_REVIEWER = "packages/coding-agent/src/prompts/agents/plan-reviewer.md";

/** The two paragraphs that follow each copy of the threshold paragraph. */
function afterThreshold(text, file, copies) {
	const paragraphs = text.split("\n\n");
	const at = paragraphs.flatMap((p, i) => (p.startsWith("Blocking threshold: ") ? [i] : []));
	if (at.length !== copies) throw new Error(`${file}: ${at.length} threshold paragraphs, expected ${copies}`);
	return at.map((i, n) => ({ where: `${file} #${n + 1}`, text: paragraphs.slice(i + 1, i + 3).join("\n\n") }));
}

/** The point of <decision> that governs fix deltas, without its opening clause and list indentation. */
function decisionPoint(text, file) {
	const points = text.slice(text.indexOf("<decision>"), text.indexOf("</decision>")).split(/\n(?=- )/);
	const opening = "- After implementation, in a fix delta of a merge gate, ";
	const found = points.filter(p => p.startsWith(opening));
	if (found.length !== 1) throw new Error(`${file}: ${found.length} points open with the fix-delta clause, expected 1`);
	const body = found[0].slice(opening.length).replace(/\n {2}/g, "\n").trimEnd();
	return { where: file, text: body[0].toUpperCase() + body.slice(1) };
}

function check(read) {
	const copies = [
		...afterThreshold(read(BRIEFS), BRIEFS, 2),
		...afterThreshold(read(INTEGRATION), INTEGRATION, 1),
		decisionPoint(read(PLAN_REVIEWER), PLAN_REVIEWER),
	];
	for (const copy of copies) {
		if (copy.text.split("\n\n").length !== 2) throw new Error(`${copy.where}: not two paragraphs`);
		if (copy.text !== copies[0].text) {
			const words = copies[0].text.split(" ");
			const at = copy.text.split(" ").findIndex((word, i) => word !== words[i]);
			throw new Error(`${copy.where} differs from ${copies[0].where} at word ${at + 1}`);
		}
	}
	return copies.length;
}

const disk = file => readFileSync(resolve(ROOT, file), "utf8");

function selftest() {
	check(disk);
	const mutate = (file, change) => name => (name === file ? change(disk(name)) : disk(name));
	const lastWord = from => text => {
		const at = text.lastIndexOf(from);
		if (at < 0) throw new Error(`selftest: ${from} not found`);
		return text.slice(0, at) + text.slice(at).replace(/ (\w+)/, " $1x");
	};
	// A word inside the compared block, taken from the text on disk instead of written here.
	const probe = afterThreshold(disk(INTEGRATION), INTEGRATION, 1)[0].text.split("\n\n")[1].slice(0, 30);
	const cases = {
		"one word in the second brief": mutate(BRIEFS, lastWord(probe)),
		"one word in integration-review": mutate(INTEGRATION, lastWord(probe)),
		"one word in plan-reviewer": mutate(PLAN_REVIEWER, lastWord(probe)),
		"a brief without the threshold": mutate(BRIEFS, text => text.replace("Blocking threshold: ", "Threshold: ")),
		"plan-reviewer without the point": mutate(PLAN_REVIEWER, text => text.replace("- After implementation, in a fix delta", "- In a fix delta")),
	};
	for (const [name, read] of Object.entries(cases)) {
		let refused;
		try {
			check(read);
		} catch (error) {
			refused = error.message;
		}
		if (!refused) throw new Error(`selftest: accepted ${name}`);
		console.log(`ok refuses ${name}: ${refused}`);
	}
}

const mode = process.argv[2];
try {
	if (mode === "selftest") selftest();
	else if (mode === "check") console.log(`ok ${check(disk)} copies are equal`);
	else throw new Error("usage: check-copies.mjs selftest | check");
} catch (error) {
	console.error(error.message);
	process.exit(1);
}
