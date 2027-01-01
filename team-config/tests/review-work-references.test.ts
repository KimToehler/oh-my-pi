/**
 * Link check for the review-work skill split into a core and reference files (openspec change review-work-split,
 * design D4): a reader following a reference into the skill must reach an existing file, heading and step. The
 * checker is a function over a file map (paths relative to team-config/), so the negative control runs on synthetic
 * maps without touching the repository. It asserts no wording.
 *
 * Lives outside agent/ so the installer never ships it into ~/.omp/agent. Run: bun run test:team-config
 */
import { describe, expect, it } from "bun:test";
import * as path from "node:path";

type FileMap = ReadonlyMap<string, string>;

interface Failures {
	core: string[];
	uniqueness: string[];
	outside: string[];
	pointers: string[];
}

const TEAM_CONFIG = path.resolve(import.meta.dir, "..");
const SKILL = "agent/skills/review-work";
const CORE = `${SKILL}/SKILL.md`;
const REFERENCES = `${SKILL}/references/`;
const README = "README.md";
const CORE_MAX_LINES = 150;
const NAMED_SECTIONS = [
	"Change verification",
	"Blocker disposition",
	"Fix waves",
	"Proof repair",
	"Standing answers in a goal run",
];
const GUARDED = [...["0", "0.5", "0.6", "1", "2", "2.5", "3", "4", "5"].map(n => `Phase ${n}`), ...NAMED_SECTIONS];
const FENCE = /^\s*(```|~~~)/;
const CANONICAL = /`skill:\/\/review-work\/references\/([\w.-]+\.md)`, section `([^`]+)`(?: step (\d+[a-z]?))?/g;
const INTERNAL_STEP = new RegExp(
	`\\b(${GUARDED.map(name => name.replace(/\./g, "\\.")).join("|")}) step (\\d+[a-z]?)\\b`,
	"g",
);
const SKILL_POINTER = /team-config\/agent\/skills\/review-work\/([\w./-]+?):(\d+)/g;
/** A phase-map row: the reference file and its Holds cell (`Phase 2 with both briefs, Phase 2.5`). */
const MAP_ROW = /^\|\s*`references\/([\w.-]+\.md)`\s*\|([^|]*)\|/gm;

interface Heading {
	file: string;
	text: string;
	/** Line index of the heading and the end (exclusive) of its section. */
	line: number;
	end: number;
}

function isSkillFile(file: string): boolean {
	return file === CORE || (file.startsWith(REFERENCES) && file.endsWith(".md"));
}

function headings(file: string, text: string): Heading[] {
	const lines = text.split("\n");
	const found: (Heading & { level: number })[] = [];
	let inFence = false;
	for (const [i, line] of lines.entries()) {
		if (FENCE.test(line)) inFence = !inFence;
		const match = inFence ? null : /^(#{1,6})\s+(.*?)\s*$/.exec(line);
		if (match) found.push({ file, text: match[2], line: i, end: lines.length, level: match[1].length });
	}
	for (const [k, heading] of found.entries()) {
		const next = found.slice(k + 1).find(other => other.level <= heading.level);
		if (next) heading.end = next.line;
	}
	return found;
}

function headingMatches(heading: Heading, name: string): boolean {
	const colon = heading.text.indexOf(":");
	return heading.text === name || (colon !== -1 && heading.text.slice(0, colon) === name);
}

/** `undefined` when the section holds a line `<label>.` (or `<letter>.` under its `<digits>.` step), else a message. */
function stepFailure(files: FileMap, section: Heading, label: string): string | undefined {
	const lines =
		files
			.get(section.file)
			?.split("\n")
			.slice(section.line + 1, section.end) ?? [];
	const escaped = label.replace(/\./g, "\\.");
	if (lines.some(line => new RegExp(`^\\s*${escaped}\\.\\s`).test(line))) return undefined;
	const sub = /^(\d+)([a-z])$/.exec(label);
	if (sub) {
		const parent = lines.findIndex(line => new RegExp(`^\\s*${sub[1]}\\.\\s`).test(line));
		const after = parent === -1 ? [] : lines.slice(parent + 1);
		const nextTop = after.findIndex(line => /^\d+[a-z]?\.\s/.test(line));
		const body = nextTop === -1 ? after : after.slice(0, nextTop);
		if (body.some(line => new RegExp(`^\\s+${sub[2]}\\.\\s`).test(line))) return undefined;
	}
	return `step ${label} not found in section ${section.text} (${section.file})`;
}

/** Text joined into one line per file with indentation and comment markers removed; `lineAt` maps offsets back. */
function joined(text: string): { flat: string; lineAt: (offset: number) => number } {
	const starts: number[] = [];
	let flat = "";
	for (const line of text.split("\n")) {
		starts.push(flat.length);
		flat += `${line.replace(/^\s*(?:#+|\/\/+|\*+)?\s*/, "")} `;
	}
	const lineAt = (offset: number) => {
		let line = 0;
		while (line + 1 < starts.length && starts[line + 1] <= offset) line++;
		return line + 1;
	};
	return { flat, lineAt };
}

function inOutsideScope(file: string): boolean {
	if (isSkillFile(file)) return false;
	if (file.startsWith("tests/")) return false;
	if (file.split("/").includes("fixtures")) return false;
	return !/\.test\.[^/]*$/.test(file);
}

export function checkReferences(files: FileMap): Failures {
	const failures: Failures = { core: [], uniqueness: [], outside: [], pointers: [] };
	const skillFiles = [...files.keys()].filter(isSkillFile).sort();
	const allHeadings = skillFiles.flatMap(file => headings(file, files.get(file) ?? ""));

	// 1. Core budget and map.
	const core = files.get(CORE);
	if (core === undefined) failures.core.push(`${CORE} missing`);
	else {
		const lines = core.endsWith("\n") ? core.split("\n").length - 1 : core.split("\n").length;
		if (lines > CORE_MAX_LINES) failures.core.push(`${CORE} has ${lines} lines, budget ${CORE_MAX_LINES}`);
		const named = new Set([...core.matchAll(/\breferences\/[\w.-]+\.md\b/g)].map(match => `${SKILL}/${match[0]}`));
		for (const file of skillFiles) {
			if (file !== CORE && !named.has(file)) failures.core.push(`${file} is not named in the core`);
		}
		for (const file of named) if (!files.has(file)) failures.core.push(`core names missing file ${file}`);
		const mapped = new Set<string>();
		for (const [, target, holds] of core.matchAll(MAP_ROW)) {
			const file = `${REFERENCES}${target}`;
			const sections = holds
				.split(",")
				.map(item => item.replace(/\swith\s.*$/, "").trim())
				.filter(Boolean);
			for (const name of sections) {
				mapped.add(name);
				if (!files.has(file)) continue;
				const holders = allHeadings.filter(heading => headingMatches(heading, name));
				if (holders.some(heading => heading.file === file)) continue;
				// A guarded heading found nowhere is reported once, by the uniqueness check below.
				if (holders.length === 0 && GUARDED.includes(name)) continue;
				failures.core.push(`core maps ${name} to ${file}, which lacks that heading`);
			}
		}
		for (const name of GUARDED) if (!mapped.has(name)) failures.core.push(`${name} is not in the core's phase map`);
	}

	// 2. Guarded headings occur once; internal step references resolve.
	const sectionOf = new Map<string, Heading>();
	for (const name of GUARDED) {
		const found = allHeadings.filter(heading => headingMatches(heading, name));
		if (found.length === 1) sectionOf.set(name, found[0]);
		else {
			const where = found.map(heading => heading.file).join(", ");
			failures.uniqueness.push(`guarded heading ${name} occurs ${found.length} times${where ? ` (${where})` : ""}`);
		}
	}
	for (const file of skillFiles) {
		for (const match of (files.get(file) ?? "").matchAll(INTERNAL_STEP)) {
			const section = sectionOf.get(match[1]);
			if (!section) continue;
			const failure = stepFailure(files, section, match[2]);
			if (failure) failures.uniqueness.push(`${file}: ${match[0]}: ${failure}`);
		}
	}

	// 3. Outside references: canonical, resolving; no bare section names or review-work phases.
	for (const file of [...files.keys()].filter(inOutsideScope).sort()) {
		const { flat, lineAt } = joined(files.get(file) ?? "");
		const spans: [number, number][] = [];
		for (const match of flat.matchAll(CANONICAL)) {
			const [, target, name, step] = match;
			const nameStart = (match.index ?? 0) + match[0].indexOf(`section \``) + "section `".length;
			spans.push([nameStart, nameStart + name.length]);
			const where = `${file}:${lineAt(match.index ?? 0)}`;
			const targetFile = `${REFERENCES}${target}`;
			if (!files.has(targetFile)) {
				failures.outside.push(`${where}: reference to missing file ${targetFile}`);
				continue;
			}
			const section = allHeadings.find(heading => heading.file === targetFile && headingMatches(heading, name));
			if (!section) {
				failures.outside.push(`${where}: section ${name} not found in ${targetFile}`);
				continue;
			}
			const failure = step === undefined ? undefined : stepFailure(files, section, step);
			if (failure) failures.outside.push(`${where}: ${failure}`);
		}
		const covered = (start: number, end: number) => spans.some(([from, to]) => from <= start && end <= to);
		for (const name of NAMED_SECTIONS) {
			for (let at = flat.indexOf(name); at !== -1; at = flat.indexOf(name, at + 1)) {
				if (!covered(at, at + name.length)) {
					failures.outside.push(`${file}:${lineAt(at)} (offset ${at}): bare section ${name}`);
				}
			}
		}
		let sentenceStart = 0;
		for (const sentence of flat.split(/(?<=[.!?])\s+/)) {
			const start = flat.indexOf(sentence, sentenceStart);
			sentenceStart = start + sentence.length;
			if (!sentence.includes("review-work")) continue;
			for (const match of sentence.matchAll(/\bPhase \d+(?:\.\d+)?\b/g)) {
				const at = start + (match.index ?? 0);
				if (!covered(at, at + match[0].length)) {
					failures.outside.push(`${file}:${lineAt(at)} (offset ${at}): bare review-work ${match[0]}`);
				}
			}
		}
	}

	// 4. README line pointers into the skill.
	for (const match of (files.get(README) ?? "").matchAll(SKILL_POINTER)) {
		const [pointer, target, line] = match;
		const text = files.get(`${SKILL}/${target}`);
		if (text === undefined) failures.pointers.push(`${pointer}: pointer to missing file`);
		else if (text.split("\n").length < Number(line)) {
			failures.pointers.push(`${pointer}: pointer past the end of its ${text.split("\n").length}-line file`);
		}
	}
	return failures;
}

async function loadTeamConfig(): Promise<Map<string, string>> {
	const files = new Map<string, string>();
	for await (const file of new Bun.Glob("**/*").scan({ cwd: TEAM_CONFIG, dot: true })) {
		const text = await Bun.file(path.join(TEAM_CONFIG, file)).text();
		if (!text.includes("\0")) files.set(file, text);
	}
	return files;
}

/** A minimal split skill holding every guarded heading once, one canonical outside reference and one README pointer. */
function syntheticSkill(): Map<string, string> {
	const files = new Map<string, string>([
		[
			CORE,
			[
				"# Review Work\n\n| File | Holds | Read |\n|---|---|---|",
				"| `references/phases.md` | Phase 0, Phase 0.5, Phase 0.6, Phase 1, Phase 2 with both briefs, Phase 2.5, Phase 3, Phase 4, Phase 5 | always |",
				"| `references/fix-waves.md` | Fix waves | F2 |",
				"| `references/sections.md` | Change verification, Blocker disposition, Proof repair, Standing answers in a goal run | on demand |\n",
			].join("\n"),
		],
		[
			`${REFERENCES}phases.md`,
			["0", "0.5", "0.6", "1", "2", "2.5", "3", "4", "5"].map(n => `## Phase ${n}: Step\n\n1. Do it.\n`).join("\n"),
		],
		[
			`${REFERENCES}fix-waves.md`,
			"## Fix waves: delta review\n\n1. Integrate.\n3a. Budget.\n5. Review.\n   b. Pin.\n",
		],
		[
			`${REFERENCES}sections.md`,
			"## Change verification\n\nText.\n\n## Blocker disposition\n\nText.\n\n## Proof repair\n\nText.\n\n## Standing answers in a goal run\n\nSee Fix waves step 3a.\n",
		],
		[
			"agent/rules/gate.md",
			"Budget: `skill://review-work/references/fix-waves.md`, section `Fix waves` step 5b, before\n# a wrapped `skill://review-work/references/sections.md`, section\n# `Blocker disposition`.\n",
		],
		[README, "- Pointer `team-config/agent/skills/review-work/references/fix-waves.md:3`.\n"],
	]);
	return files;
}

function all(failures: Failures): string[] {
	return [...failures.core, ...failures.uniqueness, ...failures.outside, ...failures.pointers];
}

const shipped = await loadTeamConfig();
const shippedFailures = checkReferences(shipped);

describe("review-work references", () => {
	it("core stays within budget and maps every reference file and phase to the file holding it", () => {
		expect(shippedFailures.core).toEqual([]);
	});

	it("guarded headings are unique and internal steps resolve", () => {
		expect(shippedFailures.uniqueness).toEqual([]);
	});

	it("outside references are canonical and resolve", () => {
		expect(shippedFailures.outside).toEqual([]);
	});

	it("README line pointers resolve", () => {
		expect(shippedFailures.pointers).toEqual([]);
	});

	it("checker refuses broken references", () => {
		expect(all(checkReferences(syntheticSkill()))).toEqual([]);
		const edit = (file: string, find: string, replace: string) => {
			const files = syntheticSkill();
			const text = files.get(file) ?? "";
			if (!text.includes(find)) throw new Error(`synthetic ${file} lacks ${find}`);
			files.set(file, text.replace(find, replace));
			return files;
		};
		const add = (file: string, text: string) => {
			const files = syntheticSkill();
			files.set(file, text);
			return files;
		};
		const cases: [string, FileMap, string][] = [
			[
				"renamed Phase 3",
				edit(`${REFERENCES}phases.md`, "## Phase 3:", "## Phase 3b:"),
				"guarded heading Phase 3 occurs 0",
			],
			[
				"duplicate heading",
				edit(`${REFERENCES}phases.md`, "## Phase 5:", "## Blocker disposition\n\n## Phase 5:"),
				"guarded heading Blocker disposition occurs 2",
			],
			[
				"canonical reference to a missing step",
				edit("agent/rules/gate.md", "step 5b", "step 7"),
				"step 7 not found",
			],
			[
				"bare review-work Phase 3",
				add("agent/rules/proof.md", "Ask for the trailer (review-work Phase 3).\n"),
				"agent/rules/proof.md:1 (offset 33): bare review-work Phase 3",
			],
			[
				"bare section without review-work",
				add("agent/rules/other.md", "See `Blocker disposition`.\n"),
				"agent/rules/other.md:1 (offset 5): bare section Blocker disposition",
			],
			[
				"bare step without review-work",
				add("agent/skills/other/SKILL.md", "Then\n  Fix waves step 7.\n"),
				"agent/skills/other/SKILL.md:2 (offset 5): bare section Fix waves",
			],
			[
				"unmapped reference file",
				add(`${REFERENCES}extra.md`, "## Extra\n"),
				`${REFERENCES}extra.md is not named in the core`,
			],
			[
				"phase mapped to a file without its heading",
				edit(
					CORE,
					"Phase 2.5, Phase 3, Phase 4, Phase 5 | always |\n| `references/fix-waves.md` | Fix waves |",
					"Phase 2.5, Phase 4, Phase 5 | always |\n| `references/fix-waves.md` | Fix waves, Phase 3 |",
				),
				`core maps Phase 3 to ${REFERENCES}fix-waves.md, which lacks that heading`,
			],
			[
				"guarded section missing from the map",
				edit(CORE, "Change verification, ", ""),
				"Change verification is not in the core's phase map",
			],
			[
				"mapped file missing",
				edit(CORE, "| on demand |", "| on demand |\n| `references/gone.md` | | never |"),
				`core names missing file ${REFERENCES}gone.md`,
			],
			[
				"pointer past the end",
				edit(README, "fix-waves.md:3", "fix-waves.md:99"),
				"fix-waves.md:99: pointer past the end",
			],
			[
				"pointer to a missing file",
				edit(README, "fix-waves.md:3", "gone.md:3"),
				"gone.md:3: pointer to missing file",
			],
		];
		for (const [name, files, expected] of cases) {
			const failures = all(checkReferences(files));
			expect({ name, failures }).toEqual({ name, failures: [expect.stringContaining(expected)] });
		}
	});
});
