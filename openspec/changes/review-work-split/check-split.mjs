#!/usr/bin/env node
// Change verification for openspec change review-work-split (design D5).
//
//   node check-split.mjs selftest        negative fixtures must fail, the clean fixture must pass
//   node check-split.mjs guidance        trailer, threshold and eligibility guidance on the working tree
//   node check-split.mjs check [BASE]    guidance, then the split against BASE (default: git merge-base main HEAD)
//   node check-split.mjs measure [BASE]  characters read before and after the split
//
// Every mode prints one line per failure and exits 1 when any failure is found.
import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const CHANGE_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(CHANGE_DIR, "../../..");
const SKILL = "team-config/agent/skills/review-work";
const CORE = `${SKILL}/SKILL.md`;
const REFERENCES = `${SKILL}/references/`;
const RULES = "team-config/agent/rules";
const LESSON_RULES = [`${RULES}/lesson-openspec-gate-pitfalls.md`, `${RULES}/lesson-review-work-gate-mechanics.md`];
const MERGE_GATE_PROOF = `${RULES}/merge-gate-proof.md`;
const DELEGATION = `${RULES}/delegation.md`;
const OPENSPEC_SKILL = "team-config/agent/skills/openspec/SKILL.md";
const SCHEMA = `${SKILL}/openspec/schemas/omp-gated/schema.yaml`;
const PLANNING_POINTER = "skill://review-work/references/openspec-planning.md";
const EVIDENCE = ".omp/team-config/evidence/gate/review-work-split";
const BRIEFS = ["`implementation-audit`", "`strategic-risk-review`"];

const FENCE = /^\s*(```|~~~)/;
const LIST_ITEM = /^\s*(?:[-*+]|\d+[a-z]?\.|[a-z]\.)\s/;

/** Whitespace-collapsed text: the unit every comparison uses. */
function norm(text) {
	return text.replace(/\s+/g, " ").trim();
}

function head80(text) {
	const flat = norm(text);
	return flat.length > 80 ? `${flat.slice(0, 80)}...` : flat;
}

/**
 * Blocks of a markdown text, whitespace-collapsed: a leading frontmatter is one block; outside fences a blank line
 * ends a block, each list item (with its continuation lines), each table row and each heading is one block; a fenced
 * block is one block.
 */
export function parseBlocks(text) {
	const blocks = [];
	let current = [];
	const flush = () => {
		if (current.length > 0) blocks.push(norm(current.join("\n")));
		current = [];
	};
	const lines = text.split("\n");
	let i = 0;
	if (lines[0] === "---") {
		const close = lines.indexOf("---", 1);
		if (close !== -1) {
			blocks.push(norm(lines.slice(0, close + 1).join("\n")));
			i = close + 1;
		}
	}
	for (; i < lines.length; i++) {
		const line = lines[i];
		if (FENCE.test(line)) {
			flush();
			const fence = [line];
			for (i++; i < lines.length; i++) {
				fence.push(lines[i]);
				if (FENCE.test(lines[i])) break;
			}
			blocks.push(norm(fence.join("\n")));
			continue;
		}
		if (line.trim() === "") {
			flush();
			continue;
		}
		if (/^\s*\|/.test(line) || /^#{1,6}\s/.test(line)) {
			flush();
			blocks.push(norm(line));
			continue;
		}
		if (LIST_ITEM.test(line)) flush();
		current.push(line);
	}
	flush();
	return blocks;
}

function countBlocks(texts) {
	const counts = new Map();
	for (const text of texts) for (const block of parseBlocks(text)) counts.set(block, (counts.get(block) ?? 0) + 1);
	return counts;
}

function skillFiles(tree) {
	return [...tree.keys()]
		.filter(file => file === CORE || (file.startsWith(REFERENCES) && file.endsWith(".md")))
		.sort();
}

/** Headings outside fences, with the line range of their section (up to the next heading of the same or higher level). */
function headings(text) {
	const lines = text.split("\n");
	const found = [];
	let inFence = false;
	for (let i = 0; i < lines.length; i++) {
		if (FENCE.test(lines[i])) {
			inFence = !inFence;
			continue;
		}
		const match = !inFence && /^(#{1,6})\s+(.*?)\s*$/.exec(lines[i]);
		if (match) found.push({ level: match[1].length, text: match[2], line: i });
	}
	for (let k = 0; k < found.length; k++) {
		const next = found.slice(k + 1).find(h => h.level <= found[k].level);
		found[k].end = next ? next.line : lines.length;
	}
	return found;
}

function headingName(text) {
	const colon = text.indexOf(":");
	return colon === -1 ? text : text.slice(0, colon);
}

/** Every section of the skill whose heading (or its part before the first colon) is `name`. */
function findSections(tree, name) {
	const sections = [];
	for (const file of skillFiles(tree)) {
		const text = tree.get(file);
		const lines = text.split("\n");
		for (const h of headings(text)) {
			if (h.text === name || headingName(h.text) === name) {
				sections.push({ file, body: lines.slice(h.line + 1, h.end).join("\n") });
			}
		}
	}
	return sections;
}

function oneSection(tree, name, failures) {
	const sections = findSections(tree, name);
	if (sections.length !== 1) {
		failures.push(`guidance: section ${name} found ${sections.length} times in the skill, expected once`);
		return undefined;
	}
	return sections[0];
}

/** Paragraph blocks of a section that start with `opening`. */
function paragraphs(body, opening) {
	return parseBlocks(body).filter(block => block.startsWith(opening));
}

function firstFence(body) {
	const lines = body.split("\n");
	const start = lines.findIndex(line => FENCE.test(line));
	if (start === -1) return undefined;
	const end = lines.findIndex((line, i) => i > start && FENCE.test(line));
	return lines.slice(start + 1, end === -1 ? lines.length : end);
}

/** The guidance assertions of design D5 over a file map; returns one message per failure, each naming its file. */
export function guidance(tree) {
	const failures = [];
	const thresholds = [];
	for (const brief of BRIEFS) {
		const section = oneSection(tree, brief, failures);
		if (!section) continue;
		const fence = firstFence(section.body);
		if (!fence) {
			failures.push(`guidance: brief ${brief} (${section.file}) has no fenced brief`);
			continue;
		}
		if (!fence.slice(0, 3).some(line => line.includes("REVIEW-TRAILER-v1"))) {
			failures.push(
				`guidance: brief ${brief} (${section.file}) does not name REVIEW-TRAILER-v1 in its first three lines`,
			);
		}
		const threshold = fence.find(line => line.startsWith("Blocking threshold:"));
		if (!threshold) failures.push(`guidance: brief ${brief} (${section.file}) has no Blocking threshold: paragraph`);
		else thresholds.push({ brief, file: section.file, text: norm(threshold) });
	}
	if (thresholds.length === 2 && thresholds[0].text !== thresholds[1].text) {
		failures.push(
			`guidance: Blocking threshold paragraphs differ between ${thresholds[0].brief} (${thresholds[0].file}) and ${thresholds[1].brief} (${thresholds[1].file})`,
		);
	}

	const phase3 = oneSection(tree, "Phase 3", failures);
	if (phase3) {
		const repair = paragraphs(phase3.body, "**Trailer repair.**");
		if (repair.length !== 1) {
			failures.push(
				`guidance: Phase 3 (${phase3.file}) has ${repair.length} **Trailer repair.** paragraphs, expected 1`,
			);
		} else {
			const text = repair[0];
			if (!text.includes("is repaired before any new dispatch")) {
				failures.push(`guidance: Phase 3 (${phase3.file}) trailer repair does not come before any new dispatch`);
			}
			if (
				!text.includes(
					"if its trailer still fails, the invocation is INCONCLUSIVE for this wave and no further reviewer is dispatched",
				)
			) {
				failures.push(`guidance: Phase 3 (${phase3.file}) lacks the bound: INCONCLUSIVE and no further reviewer`);
			}
			if (!text.includes("At most one repair message per reply.")) {
				failures.push(`guidance: Phase 3 (${phase3.file}) lacks the one-repair-per-reply bound`);
			}
		}
	}

	const disposition = oneSection(tree, "Blocker disposition", failures);
	if (disposition) {
		const eligible = paragraphs(disposition.body, "**Eligible.**");
		if (eligible.length !== 1 || !eligible[0].includes("the blocking threshold in the Phase 2 briefs")) {
			failures.push(
				`guidance: Blocker disposition (${disposition.file}) **Eligible.** does not name the blocking threshold in the Phase 2 briefs`,
			);
		}
	}

	const proof = tree.get(MERGE_GATE_PROOF);
	const ask = "ask the same reviewer for its trailer";
	const rerun = "re-run the invocation";
	const proofLine = proof?.split("\n").find(line => line.includes(ask));
	if (!proofLine)
		failures.push(`guidance: ${MERGE_GATE_PROOF} has no trailer bullet that asks the same reviewer first`);
	else if (!proofLine.includes(rerun) || proofLine.indexOf(rerun) < proofLine.indexOf(ask)) {
		failures.push(
			`guidance: ${MERGE_GATE_PROOF} re-runs the invocation before asking the same reviewer for its trailer`,
		);
	}

	const delegation = norm(tree.get(DELEGATION) ?? "");
	if (
		!delegation.includes("The review-work TRAILER REPAIR. message is not a re-review: it goes to the same reviewer")
	) {
		failures.push(
			`guidance: ${DELEGATION} does not allow the review-work TRAILER REPAIR. message to the same reviewer`,
		);
	}
	return failures;
}

/** The YAML block of one artifact of the schema, from its `- id:` line to the next one. */
function schemaArtifact(schema, id) {
	const lines = schema.split("\n");
	const start = lines.findIndex(line => line === `  - id: ${id}`);
	if (start === -1) return "";
	const end = lines.findIndex((line, i) => i > start && (/^ {2}- id: /.test(line) || /^\S/.test(line)));
	return lines.slice(start, end === -1 ? lines.length : end).join("\n");
}

/**
 * The split against the old files: `oldTree` holds the skill core and the two lesson rules at BASE, `newTree` the
 * working tree, `exceptions` the parsed split-exceptions.json.
 */
export function check(oldTree, newTree, exceptions) {
	const failures = [...guidance(newTree)];
	const files = skillFiles(newTree);
	const entries = exceptions.entries ?? [];
	for (const [i, entry] of entries.entries()) {
		if (!entry.row) failures.push(`exceptions: entry ${i} names no design row`);
		if (entry.old === undefined && entry.new === undefined)
			failures.push(`exceptions: entry ${i} has neither old nor new`);
	}

	// Blocks an entry puts into the skill: its new text, or its old text when a lesson item moves unchanged.
	const contributed = entry =>
		(entry.new ?? (entry.source === "skill" ? [] : [entry.old])).flatMap(text => parseBlocks(text));

	// Every block occurs as often as in the old core, less the skill blocks entries drop or rewrite, plus the blocks
	// entries add, rewrite or carry in.
	const oldCore = oldTree.get(CORE);
	if (oldCore === undefined) failures.push(`check: ${CORE} missing at BASE`);
	const oldCounts = countBlocks(oldCore === undefined ? [] : [oldCore]);
	const newCounts = countBlocks(files.map(file => newTree.get(file)));
	const expected = new Map(oldCounts);
	for (const entry of entries) {
		if (entry.source === "skill" && entry.old !== undefined) {
			for (const block of parseBlocks(entry.old)) {
				if (!oldCounts.has(block)) {
					failures.push(`exceptions: old skill block not in the former SKILL.md: ${head80(block)}`);
					continue;
				}
				expected.set(block, expected.get(block) - 1);
			}
		}
		for (const block of contributed(entry)) expected.set(block, (expected.get(block) ?? 0) + 1);
	}
	const where = block => files.filter(file => parseBlocks(newTree.get(file)).includes(block)).join(", ");
	for (const block of new Set([...expected.keys(), ...newCounts.keys()])) {
		const want = expected.get(block) ?? 0;
		const have = newCounts.get(block) ?? 0;
		if (have === want) continue;
		if (want === 0) {
			failures.push(
				`check: new block not in the former SKILL.md or split-exceptions.json (${where(block)}): ${head80(block)}`,
			);
		} else if (have < want) {
			failures.push(`check: block dropped (${have} of ${want}): ${head80(block)}`);
		} else {
			failures.push(`check: block in ${have} places, expected ${want} (${where(block)}): ${head80(block)}`);
		}
	}

	// Entry targets: each block an entry adds or moves is in the file it names.
	for (const entry of entries) {
		const texts = entry.new === undefined ? [entry.old] : entry.new;
		if (texts.length === 0) continue;
		const file = entry.file === undefined ? undefined : `${SKILL}/${entry.file}`;
		const target = file === undefined ? undefined : newTree.get(file);
		if (target === undefined) {
			failures.push(`exceptions: entry target ${entry.file} is no file of the skill: ${head80(texts[0])}`);
			continue;
		}
		const present = new Set(parseBlocks(target));
		for (const text of texts) {
			for (const block of parseBlocks(text)) {
				if (!present.has(block)) failures.push(`check: block missing from ${file}: ${head80(block)}`);
			}
		}
	}

	// Lesson rules: gone from the rules folder, every block assigned to a carrier or dropped by a design row.
	for (const rule of LESSON_RULES) {
		if (newTree.has(rule)) failures.push(`check: lesson rule still ships: ${rule}`);
		const old = oldTree.get(rule);
		if (old === undefined) {
			failures.push(`check: lesson rule missing at BASE: ${rule}`);
			continue;
		}
		const name = path.basename(rule);
		const assigned = new Set(
			entries
				.filter(entry => entry.source === name && entry.old !== undefined)
				.flatMap(entry => parseBlocks(entry.old)),
		);
		for (const block of parseBlocks(old)) {
			if (!assigned.has(block))
				failures.push(`check: lesson item of ${name} has no carrier entry: ${head80(block)}`);
		}
	}

	// Planning pointer: the openspec skill and the schema's tasks and review instructions name the planning reference.
	if (!(newTree.get(OPENSPEC_SKILL) ?? "").includes(PLANNING_POINTER)) {
		failures.push(`check: ${OPENSPEC_SKILL} does not name ${PLANNING_POINTER}`);
	}
	const schema = newTree.get(SCHEMA) ?? "";
	for (const id of ["tasks", "review"]) {
		if (!schemaArtifact(schema, id).includes(PLANNING_POINTER)) {
			failures.push(`check: ${SCHEMA} instruction ${id} does not name ${PLANNING_POINTER}`);
		}
	}
	return failures;
}

function git(args) {
	return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

function readTree(root, files) {
	const tree = new Map();
	for (const file of files) {
		const full = path.join(root, file);
		if (fs.existsSync(full)) tree.set(file, fs.readFileSync(full, "utf8"));
	}
	return tree;
}

function workingTree() {
	const refs = path.join(ROOT, REFERENCES);
	const references = fs.existsSync(refs)
		? fs
				.readdirSync(refs)
				.filter(file => file.endsWith(".md"))
				.map(file => `${REFERENCES}${file}`)
		: [];
	return readTree(ROOT, [CORE, ...references, ...LESSON_RULES, MERGE_GATE_PROOF, DELEGATION, OPENSPEC_SKILL, SCHEMA]);
}

function baseTree(base) {
	const tree = new Map();
	for (const file of [CORE, ...LESSON_RULES]) tree.set(file, git(["show", `${base}:${file}`]));
	return tree;
}

function resolveBase(arg) {
	return arg ?? git(["merge-base", "main", "HEAD"]).trim();
}

function readExceptions(dir) {
	return JSON.parse(fs.readFileSync(path.join(dir, "split-exceptions.json"), "utf8"));
}

/** Files below `dir`, keyed by their path relative to it. */
function loadDir(dir) {
	const tree = new Map();
	const walk = rel => {
		for (const entry of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
			const child = rel === "" ? entry.name : `${rel}/${entry.name}`;
			if (entry.isDirectory()) walk(child);
			else tree.set(child, fs.readFileSync(path.join(dir, child), "utf8"));
		}
	};
	walk("");
	return tree;
}

function applyEdits(tree, edits) {
	const copy = new Map(tree);
	for (const edit of edits) {
		if (edit.delete) {
			copy.delete(edit.file);
		} else if (edit.write !== undefined) {
			copy.set(edit.file, edit.write);
		} else {
			const text = copy.get(edit.file);
			if (text === undefined || !text.includes(edit.find))
				throw new Error(`fixture edit: ${edit.file} lacks ${edit.find}`);
			copy.set(edit.file, text.replace(edit.find, edit.replace));
		}
	}
	return copy;
}

function selftest() {
	const fixtures = path.join(CHANGE_DIR, "check-split-fixtures");
	const clean = path.join(fixtures, "clean");
	const oldTree = loadDir(path.join(clean, "old"));
	const newTree = loadDir(path.join(clean, "new"));
	const exceptions = readExceptions(clean);
	const out = [];
	let bad = 0;
	const cleanFailures = check(oldTree, newTree, exceptions);
	if (cleanFailures.length === 0) out.push("ok   clean fixture passes");
	else {
		bad++;
		out.push(`FAIL clean fixture fails: ${cleanFailures.join(" | ")}`);
	}
	const negatives = fs
		.readdirSync(path.join(fixtures, "negative"))
		.filter(file => file.endsWith(".json"))
		.sort();
	for (const file of negatives) {
		const fixture = JSON.parse(fs.readFileSync(path.join(fixtures, "negative", file), "utf8"));
		const mutated = applyEdits(newTree, fixture.edits);
		const failures = fixture.mode === "guidance" ? guidance(mutated) : check(oldTree, mutated, exceptions);
		const hit = failures.filter(message => message.includes(fixture.expect));
		if (hit.length > 0) out.push(`ok   ${file}: ${hit[0]}`);
		else {
			bad++;
			out.push(
				`FAIL ${file}: expected a failure containing "${fixture.expect}", got ${failures.length === 0 ? "none" : failures.join(" | ")}`,
			);
		}
	}
	out.push(
		bad === 0
			? `selftest passed: clean fixture and ${negatives.length} negative fixtures`
			: `selftest failed: ${bad}`,
	);
	const text = `${out.join("\n")}\n`;
	fs.mkdirSync(path.join(ROOT, EVIDENCE), { recursive: true });
	fs.writeFileSync(path.join(ROOT, EVIDENCE, "selftest.txt"), text);
	process.stdout.write(text);
	return bad === 0;
}

function listingChars(ruleText, name) {
	const front = /^---\n([\s\S]*?)\n---/.exec(ruleText)?.[1] ?? "";
	const description = /^description:\s*(.*)$/m.exec(front)?.[1] ?? "";
	const globs = [...front.matchAll(/^\s+-\s+"([^"]*)"/gm)].map(match => match[1]);
	return `- ${name} (${globs.join(", ")}): ${description}`.length + 1;
}

/** Characters from the start of a text up to (excluding) its first heading line starting with `prefix`. */
function upTo(text, prefix) {
	const index = text.split("\n").findIndex(line => line.startsWith(prefix));
	return index === -1 ? text.length : text.split("\n").slice(0, index).join("\n").length + 1;
}

function measure(base) {
	const old = baseTree(base);
	const now = workingTree();
	const oldCore = old.get(CORE);
	const size = file => (now.get(`${SKILL}/${file}`) ?? "").length;
	const core = size("SKILL.md");
	const onDemandFiles = [
		"references/phase-0-context-and-depth.md",
		"references/change-verification.md",
		"references/phase-1-qa.md",
		"references/phase-2-briefs.md",
	];
	const onDemand = core + onDemandFiles.reduce((sum, file) => sum + size(file), 0);
	const f2 = onDemand + size("references/fix-waves.md");
	const listings = LESSON_RULES.map(rule => listingChars(old.get(rule), path.basename(rule, ".md")));
	const bodies = LESSON_RULES.map(rule => old.get(rule).length);
	const shipped = LESSON_RULES.filter(rule => now.has(rule)).length;
	const lines = [
		`BASE ${base}`,
		`before f2_to_phase2 ${oldCore.length} (whole SKILL.md, ${oldCore.split("\n").length - 1} lines)`,
		`before on_demand_need ${upTo(oldCore, "## Phase 3")} (top matter to the end of Phase 2.5)`,
		`before rule_listing ${listings[0] + listings[1]} (${listings.join(" + ")})`,
		`before rule_bodies ${bodies[0] + bodies[1]} (${bodies.join(" + ")})`,
		`after core ${core} (${(now.get(CORE) ?? "").split("\n").length - 1} lines)`,
		`after on_demand ${onDemand} (core + ${onDemandFiles.join(" + ")})`,
		`after f2_to_phase2 ${f2} (on_demand + references/fix-waves.md)`,
		`after rule_listing ${shipped === 0 ? 0 : "rules still ship"}`,
		...skillFiles(now).map(file => `file ${file} ${now.get(file).length}`),
	];
	process.stdout.write(`${lines.join("\n")}\n`);
	return true;
}

function report(failures, label) {
	for (const failure of failures) process.stdout.write(`${failure}\n`);
	process.stdout.write(failures.length === 0 ? `${label}: passed\n` : `${label}: ${failures.length} failures\n`);
	return failures.length === 0;
}

const [mode, arg] = process.argv.slice(2);
let ok;
if (mode === "selftest") ok = selftest();
else if (mode === "guidance") ok = report(guidance(workingTree()), "guidance");
else if (mode === "check") {
	const base = resolveBase(arg);
	process.stdout.write(`BASE ${base}\n`);
	ok = report(check(baseTree(base), workingTree(), readExceptions(CHANGE_DIR)), "check");
} else if (mode === "measure") ok = measure(resolveBase(arg));
else {
	process.stderr.write("usage: check-split.mjs selftest | guidance | check [BASE] | measure [BASE]\n");
	ok = false;
}
process.exitCode = ok ? 0 : 1;
