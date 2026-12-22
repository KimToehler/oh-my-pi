/**
 * Compares the delta specs of `spec-model-neutral` with the base specs at the merge base with `main` (design.md,
 * Decisions). Prints one PASS or FAIL line per requirement and exits 1 on any FAIL. `--selftest` runs the same
 * comparison on fixtures it must refuse or accept.
 */
import * as fs from "node:fs/promises";
import * as path from "node:path";
import { $ } from "bun";

const REPO = path.resolve(import.meta.dir, "../../../../..");
const DELTA_DIR = path.join(REPO, "openspec/changes/spec-model-neutral/specs");

/** The requirements this change rewrites as a rule; every other one only gets neutral example names. */
const RULES = new Set([
	"openspec-plan-review: Fixed reviewer briefs on a pinned model",
	"plan-architecture-consultation: Fixed consultation brief on the pinned agent",
	"team-config-install: Seed default role runs at the measured effort",
]);

/** Applied in order: a name that is a prefix of another comes after it. */
const NAMES: [from: string, to: string][] = [
	["gpt-6.1-sool", "gpt-unknown"],
	["gpt-6.1-sol", "gpt-a"],
	["gpt-6.1-terra", "gpt-b"],
	["claude-opus-5-5", "claude-a"],
	["claude-sonnet-5-5", "claude-b"],
	["claude-fable-5-2", "claude-c"],
	["claude-opus-5", "claude-d"],
];

const PHRASES: Record<string, [from: string, to: string]> = {
	"plan-architecture-consultation: A consultation counts only on its pinned model": [
		"can reach `claude-fable-5-2`",
		"can reach the model the agent's definition names",
	],
};

const VERSIONED = /claude-[a-z]+-\d|gpt-\d|\b(?:opus|sonnet|haiku|fable)[ -]?\d/i;

type Requirements = Map<string, string>;

/** Requirement text by `<capability>: <title>`, from the heading to the next requirement or section. */
function requirements(capability: string, text: string): Requirements {
	const found: Requirements = new Map();
	for (const block of text.split(/^(?=#{2,3} )/m)) {
		const title = /^### Requirement: (.+)$/m.exec(block)?.[1];
		if (title && block.startsWith("### Requirement:")) found.set(`${capability}: ${title.trim()}`, block.trimEnd());
	}
	return found;
}

function neutral(key: string, text: string): string {
	const phrase = PHRASES[key];
	let result = phrase ? text.replaceAll(phrase[0], phrase[1]) : text;
	for (const [from, to] of NAMES) result = result.replaceAll(from, to);
	return result;
}

/** One entry per requirement that is versioned in the base or present in the delta; `problem` is undefined on a pass. */
function compare(base: Requirements, delta: Requirements, rules: Set<string>): { key: string; problem?: string }[] {
	const versioned = [...base].filter(([, text]) => VERSIONED.test(text)).map(([key]) => key);
	return [...new Set([...versioned, ...delta.keys(), ...rules])].sort().map(key => {
		const before = base.get(key);
		const after = delta.get(key);
		if (after === undefined) return { key, problem: "names a versioned model in the base but is missing from the delta" };
		if (before === undefined || !versioned.includes(key))
			return { key, problem: "is in the delta but names no versioned model in the base" };
		const left = VERSIONED.exec(after);
		if (left) return { key, problem: `still names a version: ${left[0]}` };
		if (!rules.has(key) && after !== neutral(key, before)) return { key, problem: "differs from the base beyond the name map" };
		return { key };
	});
}

async function readBase(): Promise<Requirements> {
	const rev = (await $`git merge-base HEAD main`.cwd(REPO).text()).trim();
	const files = (await $`git ls-tree -r --name-only ${rev} -- openspec/specs`.cwd(REPO).text()).trim().split("\n");
	const base: Requirements = new Map();
	for (const file of files.filter(name => name.endsWith("/spec.md"))) {
		const text = await $`git show ${`${rev}:${file}`}`.cwd(REPO).text();
		for (const [key, block] of requirements(path.basename(path.dirname(file)), text)) base.set(key, block);
	}
	return base;
}

async function readDelta(): Promise<Requirements> {
	const delta: Requirements = new Map();
	for (const capability of await fs.readdir(DELTA_DIR)) {
		const text = await Bun.file(path.join(DELTA_DIR, capability, "spec.md")).text();
		for (const [key, block] of requirements(capability, text)) delta.set(key, block);
	}
	return delta;
}

function selftest(): boolean {
	const rule = "### Requirement: Rule\nThe seed SHALL pin `gpt-6.1-sol`.\n\n";
	const ruleAfter = "### Requirement: Rule\nThe seed SHALL pin exactly one model.\n\n";
	const example = "### Requirement: Example\nIt SHALL count.\n\n#### Scenario: A\n- **WHEN** `x/claude-opus-5-5` then `x/claude-opus-5`\n\n";
	const exampleAfter = "### Requirement: Example\nIt SHALL count.\n\n#### Scenario: A\n- **WHEN** `x/claude-a` then `x/claude-d`\n\n";
	const plain = "### Requirement: Plain\nIt SHALL stay.\n";
	const base = requirements("cap", `## Requirements\n\n${rule}${example}${plain}`);
	const check = (delta: string) =>
		compare(base, requirements("cap", `## MODIFIED Requirements\n\n${delta}`), new Set(["cap: Rule"]))
			.filter(row => row.problem)
			.map(row => `${row.key} ${row.problem}`);
	const cases: [name: string, delta: string, expected: string[]][] = [
		["a correct delta", ruleAfter + exampleAfter, []],
		[
			"one altered word",
			ruleAfter + exampleAfter.replace("SHALL count", "MAY count"),
			["cap: Example differs from the base beyond the name map"],
		],
		["a missing requirement", ruleAfter, ["cap: Example names a versioned model in the base but is missing from the delta"]],
		[
			"an extra requirement",
			ruleAfter + exampleAfter + plain,
			["cap: Plain is in the delta but names no versioned model in the base"],
		],
		["a leftover version", ruleAfter.replace("one model", "`gpt-6.1-sol`") + exampleAfter, ["cap: Rule still names a version: gpt-6"]],
	];
	let ok = true;
	for (const [name, delta, expected] of cases) {
		const actual = check(delta);
		const pass = Bun.deepEquals(actual, expected);
		ok &&= pass;
		console.log(`${pass ? "PASS" : "FAIL"} selftest ${name}: ${actual.length ? `refused: ${actual.join("; ")}` : "accepted"}`);
	}
	return ok;
}

async function main(): Promise<boolean> {
	if (process.argv.includes("--selftest")) return selftest();
	const rows = compare(await readBase(), await readDelta(), RULES);
	for (const { key, problem } of rows) console.log(problem ? `FAIL ${key}: ${problem}` : `PASS ${key}`);
	return rows.length > 0 && rows.every(row => row.problem === undefined);
}

process.exit((await main()) ? 0 : 1);
