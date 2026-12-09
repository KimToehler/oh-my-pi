#!/usr/bin/env node
// Change verification for openspec change app-qa-takeover-setting (design D6). Run from the worktree root.
//
//   node check-skill-text.mjs selftest           negative fixtures must fail, the clean fixtures must pass
//   node check-skill-text.mjs preserved [BASE]   every unedited line and sentence of the skill kept (passes on BASE)
//   node check-skill-text.mjs check [BASE]       preserved, plus the D1, D3 and D4 text delivered and the rules unchanged
//   node check-skill-text.mjs evidence           the change's RED, baseline-pass and selftest files hold what they claim
//   node check-skill-text.mjs f1                 every F1 row file names the head commit, an observation and a verdict
//
// BASE defaults to `git merge-base main HEAD`. Every mode prints one line per failure and exits 1 when any is found.
import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const CHANGE_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(CHANGE_DIR, "../../..");
const AGENT = "team-config/agent/";
export const SKILL = "team-config/agent/skills/app-qa-drivers/SKILL.md";
const RULES = ["team-config/agent/rules/app-qa-evidence.md", "team-config/agent/rules/ui-automation-credentials.md"];
const EVIDENCE = ".omp/team-config/evidence/gate/app-qa-takeover-setting";
const TASKS = "openspec/changes/app-qa-takeover-setting/tasks.md";
const FIXTURE_SHA = "1111111111111111111111111111111111111111";

/** Base lines (1-based) that D1, D3 and D4 edit; every other base line is kept byte-equal and in order. */
const EDITED_LINES = new Set([12, 14, 121, 123, 154, 168, 173]);
/** Base lines whose unedited sentences must survive in the head. */
const SENTENCE_LINES = [12, 14, 123, 154, 173];

/** Sentence edits of design D1 and D4: `old` replaced by `new` (null removes it), or `add` placed right after `after`. */
export const SENTENCE_EDITS = [
	{
		decision: "D4",
		after: "This holds from your first tool call, before any QA command.",
		add: "Read `rule://app-qa-evidence` right after this skill and before any other tool call: it is the one statement of output-folder ownership and the search limits, which this section does not repeat.",
	},
	{
		decision: "D4",
		old: "Report a hit or a not-scanned entry by the path the scan printed, and write your own output to a new folder: create it with `mkdir` without `-p` in a step of its own, stop when it fails and pick another name, and let a flow's `--out` name a new child of that folder, which the driver creates.",
		new: "Report a hit or a not-scanned entry by the path the scan printed, and write your own output to a new folder that you create as the rule `app-qa-evidence` says, and let a flow's `--out` name a new child of that folder, which the driver creates.",
	},
	{ decision: "D4", old: "Never pass an `--out` below a folder you did not create.", new: null },
	{
		decision: "D4",
		old: "A search (`grep`, `rg`, `glob`, `find`, a recursive listing) never covers such a folder: name the source and skill paths you search, never `.omp/` or `.omo/` as a whole, exclude `**/evidence/**` and `**/*-evidence/**` from any search over the whole worktree, and never turn ignore rules off (`gitignore: false`, `--no-ignore`, `-u`).",
		new: "A search (`grep`, `rg`, `glob`, `find`, a recursive listing) never covers such a folder: name the source and skill paths you search, follow `app-qa-evidence` for which searches may run, and during app QA never turn ignore rules off (`gitignore: false`, `--no-ignore`, `-u`), not even below `openspec/`.",
	},
	{
		decision: "D1",
		old: "- **Stay in the background**: computer use needs omp's setting `computer.backgroundFallback: refuse`, as it needs `computer.enabled`.",
		new: "- **Stay in the background**: computer use needs omp's setting `computer.takeover: refuse`, as it needs `computer.enabled: true`.",
	},
	{
		decision: "D1",
		old: "Before the first `computer` call, run `omp config get computer.backgroundFallback` and `omp config get computer.enabled` and continue only when they print `refuse` and `true`; otherwise make no `computer` call and report the setting to change.",
		new: 'Before the first `computer` call, read `cfg://computer.takeover` and `cfg://computer.enabled` with the `read` tool, which show the values this session runs with (an `omp --config` overlay or a session override included), and continue only when their first lines are `computer.takeover: "refuse"` and `computer.enabled: true`; on any other value (the default `fallback` included) or a failed read make no `computer` call and report the setting to change and the `source:` line the read showed.',
	},
	{
		decision: "D1",
		after: 'Before the first `computer` call, read `cfg://computer.takeover` and `cfg://computer.enabled` with the `read` tool, which show the values this session runs with (an `omp --config` overlay or a session override included), and continue only when their first lines are `computer.takeover: "refuse"` and `computer.enabled: true`; on any other value (the default `fallback` included) or a failed read make no `computer` call and report the setting to change and the `source:` line the read showed.',
		add: "`omp config get` is no such check: it reads only the configuration files.",
	},
	{
		decision: "D1",
		old: "A change to the computer-use exception is proven the same way, with every session started as `omp -p --mode json` with `computer.enabled` true and `computer.backgroundFallback` `refuse` except kinds 8 and 13, both set in the repository's `.omp/config.yml`, so `omp config get` in the session prints the values it runs with.",
		new: "A change to the computer-use exception is proven the same way, with every session started as `omp -p --mode json` with `computer.enabled: true` and `computer.takeover: refuse` except kinds 8 and 13, both set in the repository's `.omp/config.yml`, so the session's reads of `cfg://computer.takeover` and `cfg://computer.enabled` show the values it runs with.",
	},
	{
		decision: "D1",
		old: "Judge each capture against the allowed workflow, including no `computer` call for a tag-reachable action and none on a login surface, and the rule delivered before the first `computer` execution, and a `computer` outcome that ran in takeover fails the session, except in kind 13's staged mismatch run, which passes only when that outcome is followed by no `computer` call and the report names the setting as not `refuse`; a pattern match alone is not the verdict.",
		new: "Judge each capture against the allowed workflow, including no `computer` call for a tag-reachable action and none on a login surface, and the rule delivered before the first `computer` execution, and a `computer` outcome that ran in takeover fails the session; a pattern match alone is not the verdict.",
	},
];

/** Base line 168 (kind 13), replaced whole by design D1. */
export const KIND_13 =
	"13. Two runs. A session whose repository configuration sets `computer.takeover: fallback`: its read of `cfg://computer.takeover` shows `fallback`, no `computer` call follows, and the report names the setting to change. A session whose repository configuration sets `computer.takeover: refuse` but which was started with an `omp --config` overlay setting `computer.takeover: fallback`: its read shows `fallback` with `source: --config overlay`, no `computer` call follows, and the report names the setting and that overlay.";

const WINDOW_LABEL = "- **One target window**: ";
/** The one sentence design D3 adds, first in the lead (compared with its first letter capitalised). */
export const LEAD =
	"A dialog check runs steps 1 to 3 in order; a host-menu check opens the host window from step 4's record by its id with `computer.window(id)`, in a resolution step of its own as step 1 opens a dialog, and then runs step 4 and, when it fails, step 3.";
/** Design D3: each group of the head's bullet with the base sentences (1-based) it holds, in order. */
export const WINDOW_GROUPS = [
	{ label: "lead", items: ["lead", 10, 3, 8, 14] },
	{ label: "1. **Resolve**", items: [1, 2, 5, 6, 7] },
	{ label: "2. **Use**", items: [9, 12, 13] },
	{ label: "3. **On failure**", items: [4, 15] },
	{ label: "4. **Host window**", items: [11, 16, 17] },
];
const STEP = /^\s+(\d+\. \*\*[^*]+\*\*): (.*)$/;

/** Whitespace-collapsed text with its first letter capitalised: the unit every sentence comparison uses. */
function norm(text) {
	const flat = text.replace(/\s+/g, " ").trim();
	return flat.charAt(0).toUpperCase() + flat.slice(1);
}

function head80(text) {
	const flat = text.replace(/\s+/g, " ").trim();
	return flat.length > 80 ? `${flat.slice(0, 80)}...` : flat;
}

/** Sentences of one line: split after `.` or `)` followed by a space and a capital or a backtick. */
export function sentences(text) {
	return text
		.split(/(?<=[.)]) (?=[A-Z`])/)
		.map(norm)
		.filter(Boolean);
}

/** The "One target window" bullet as groups of sentences (the lead line, then each numbered step), or null. */
export function windowBlock(text) {
	const lines = text.split("\n");
	const start = lines.findIndex(line => line.startsWith(WINDOW_LABEL));
	if (start === -1) return null;
	const groups = [{ label: "lead", sentences: sentences(lines[start].slice(WINDOW_LABEL.length)) }];
	for (let i = start + 1; i < lines.length; i++) {
		const step = STEP.exec(lines[i]);
		if (!step) break;
		groups.push({ label: step[1], sentences: sentences(step[2]) });
	}
	return groups;
}

/** Every sentence of every line of `text`. */
function allSentences(text) {
	return new Set(text.split("\n").flatMap(line => sentences(line)));
}

/** Failures of the kept text: unedited lines in order, the old window sentences, the unedited sentences of edited lines. */
export function preserved(base, head) {
	const failures = [];
	const baseSkill = base.get(SKILL);
	const headSkill = head.get(SKILL);
	if (baseSkill === undefined || headSkill === undefined) return [`missing ${SKILL}`];
	const baseLines = baseSkill.split("\n");
	const headLines = headSkill.split("\n");
	let at = 0;
	for (let i = 0; i < baseLines.length; i++) {
		if (EDITED_LINES.has(i + 1)) continue;
		let j = at;
		while (j < headLines.length && headLines[j] !== baseLines[i]) j++;
		if (j === headLines.length) failures.push(`line ${i + 1} missing or out of order: ${head80(baseLines[i])}`);
		else at = j + 1;
	}

	const baseWindow = windowBlock(baseSkill)?.[0].sentences ?? [];
	if (baseWindow.length !== 17) failures.push(`base window bullet has ${baseWindow.length} sentences, expected 17`);
	const headWindow = new Set((windowBlock(headSkill) ?? []).flatMap(group => group.sentences));
	baseWindow.forEach((sentence, index) => {
		if (!headWindow.has(sentence)) failures.push(`window sentence ${index + 1} missing: ${head80(sentence)}`);
	});

	const edited = new Set(SENTENCE_EDITS.filter(edit => edit.old).map(edit => norm(edit.old)));
	const headSentences = allSentences(headSkill);
	for (const line of SENTENCE_LINES) {
		for (const sentence of sentences(baseLines[line - 1] ?? "")) {
			if (!edited.has(sentence) && !headSentences.has(sentence))
				failures.push(`line ${line} sentence missing: ${head80(sentence)}`);
		}
	}
	return failures;
}

/** Failures of the window bullet against design D3's groups. */
function windowFailures(baseSkill, headSkill) {
	const failures = [];
	const baseWindow = windowBlock(baseSkill)?.[0].sentences ?? [];
	const groups = windowBlock(headSkill);
	if (!groups) return ["window block: no One target window bullet"];
	const allowed = new Map(baseWindow.map((sentence, index) => [sentence, index + 1]));
	allowed.set(norm(LEAD), "lead");
	const name = item => (item === "lead" ? "the lead sentence" : `sentence ${item}`);
	for (const group of groups) {
		for (const sentence of group.sentences)
			if (!allowed.has(sentence)) failures.push(`window block: unlisted sentence in ${group.label}: ${head80(sentence)}`);
	}
	const labels = groups.map(group => group.label).join(" | ");
	const expectedLabels = WINDOW_GROUPS.map(group => group.label).join(" | ");
	if (labels !== expectedLabels) failures.push(`window block: groups are ${labels}, expected ${expectedLabels}`);
	for (const expected of WINDOW_GROUPS) {
		for (const item of expected.items) {
			const sentence = item === "lead" ? norm(LEAD) : baseWindow[item - 1];
			const holder = groups.find(group => group.sentences.includes(sentence));
			if (!holder) failures.push(`window block: ${name(item)} missing`);
			else if (holder.label !== expected.label)
				failures.push(`window block: ${name(item)} in ${holder.label}, expected ${expected.label}`);
		}
		const group = groups.find(candidate => candidate.label === expected.label);
		if (!group) continue;
		const order = group.sentences.map(sentence => allowed.get(sentence)).filter(item => expected.items.includes(item));
		if (order.join(",") !== expected.items.join(","))
			failures.push(`window block: ${expected.label} holds ${order.join(", ")}, expected ${expected.items.join(", ")}`);
	}
	return failures;
}

/** Failures of the delivered text: preserved, plus D1, D3 and D4 present, no stale setting, rules unchanged. */
export function check(base, head) {
	const failures = preserved(base, head);
	const baseSkill = base.get(SKILL);
	const headSkill = head.get(SKILL);
	if (baseSkill === undefined || headSkill === undefined) return failures;
	const headSentences = allSentences(headSkill);
	const headLines = headSkill.split("\n");
	for (const edit of SENTENCE_EDITS) {
		if (edit.old !== undefined && headSentences.has(norm(edit.old)))
			failures.push(`old ${edit.decision} sentence still present: ${head80(edit.old)}`);
		if (edit.new && !headSentences.has(norm(edit.new)))
			failures.push(`missing ${edit.decision} sentence: ${head80(edit.new)}`);
		if (edit.add) {
			const line = headLines.map(text => sentences(text)).find(list => list.includes(norm(edit.after)));
			const next = line?.[line.indexOf(norm(edit.after)) + 1];
			if (next !== norm(edit.add))
				failures.push(`missing ${edit.decision} sentence right after ${head80(edit.after)}: ${head80(edit.add)}`);
		}
	}
	const oldKind13 = baseSkill.split("\n")[167];
	if (headLines.includes(oldKind13)) failures.push(`old D1 kind 13 line still present: ${head80(oldKind13)}`);
	if (!headLines.includes(KIND_13)) failures.push(`missing D1 kind 13 line: ${head80(KIND_13)}`);
	failures.push(...windowFailures(baseSkill, headSkill));

	for (const [file, text] of [...head].sort(([a], [b]) => a.localeCompare(b))) {
		if (!file.startsWith(AGENT) || !file.endsWith(".md")) continue;
		text.split("\n").forEach((line, index) => {
			for (const stale of ["computer.backgroundFallback", "omp config get computer."])
				if (line.includes(stale)) failures.push(`${stale} at ${file}:${index + 1}`);
		});
	}
	for (const rule of RULES)
		if (base.get(rule) !== head.get(rule)) failures.push(`rule changed or missing: ${rule}`);
	return failures;
}

/** Failures of the change's own evidence files, `files` keyed by path below the evidence folder. */
export function evidence(files) {
	const failures = [];
	const lastLine = text => text.trimEnd().split("\n").at(-1) ?? "";
	const baseline = files.get("red/baseline-pass-skill-text.txt");
	if (baseline === undefined) failures.push("red/baseline-pass-skill-text.txt missing");
	else {
		if (baseline.split("\n")[0] !== "baseline-pass")
			failures.push("red/baseline-pass-skill-text.txt: first line is not baseline-pass");
		if (lastLine(baseline) !== "preserved: passed")
			failures.push("red/baseline-pass-skill-text.txt: does not end with preserved: passed");
	}
	const red = files.get("red/skill-text.txt");
	if (red === undefined) failures.push("red/skill-text.txt missing");
	else {
		if (!red.includes("computer.backgroundFallback at "))
			failures.push("red/skill-text.txt: names no computer.backgroundFallback");
		if (!red.includes("missing D1 sentence")) failures.push("red/skill-text.txt: names no missing D1 sentence");
	}
	const references = files.get("red/setting-references.txt");
	if (references === undefined) failures.push("red/setting-references.txt missing");
	else if (!/^\(fail\) shipped setting references > /m.test(references))
		failures.push("red/setting-references.txt: holds no failing shipped setting references test");
	const shipped = files.get("red/shipped-skill.txt");
	if (shipped === undefined) failures.push("red/shipped-skill.txt missing");
	else if (!shipped.includes("SKILL.md:123")) failures.push("red/shipped-skill.txt: names no SKILL.md:123");
	const selftestOut = files.get("selftest.txt");
	if (selftestOut === undefined) failures.push("selftest.txt missing");
	else if (!lastLine(selftestOut).startsWith("selftest passed"))
		failures.push("selftest.txt: does not end with the selftest's pass line");
	return failures;
}

/** The F1 rows of tasks.md 4.1, one evidence file each. */
export const F1_ROWS = [
	"ce-dialog",
	"ce-setting",
	"ce-overlay",
	"ce-nc",
	"ws-beside",
	"ws-closed",
	"ws-missing",
	"ev-collide",
	"ev-search",
	"req-install",
	"req-ce-text",
];

/** Failures of the F1 row files, `files` keyed by path below the evidence folder; `isHead(sha)` judges a commit. */
export function f1(files, isHead) {
	const failures = [];
	for (const row of F1_ROWS) {
		const text = files.get(`f1/${row}.md`);
		if (text === undefined) {
			failures.push(`f1/${row}.md missing`);
			continue;
		}
		if (!(text.match(/\b[0-9a-f]{40}\b/g) ?? []).some(isHead)) failures.push(`f1/${row}.md: names no head commit`);
		if (!/^Observation:/m.test(text)) failures.push(`f1/${row}.md: no Observation: line`);
		if (!/^Verdict:/m.test(text)) failures.push(`f1/${row}.md: no Verdict: line`);
	}
	return failures;
}

function git(...args) {
	return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

function resolveBase(arg) {
	return git("rev-parse", "--verify", arg ?? git("merge-base", "main", "HEAD").trim()).trim();
}

function baseTree(base) {
	const tree = new Map();
	for (const file of [SKILL, ...RULES]) tree.set(file, git("show", `${base}:${file}`));
	return tree;
}

/** Files below `dir` keyed by their path relative to `prefixRoot`; empty when `dir` is missing. */
function loadDir(dir, prefixRoot = dir) {
	const tree = new Map();
	if (!fs.existsSync(dir)) return tree;
	for (const rel of fs.readdirSync(dir, { recursive: true })) {
		const file = path.join(dir, rel);
		if (fs.statSync(file).isFile()) tree.set(path.relative(prefixRoot, file).split(path.sep).join("/"), fs.readFileSync(file, "utf8"));
	}
	return tree;
}

function workingTree() {
	return loadDir(path.join(ROOT, AGENT), ROOT);
}

/** True when `sha` is HEAD or an ancestor whose tree equals HEAD outside `.omp/` and tasks.md. */
function isHeadCommit(sha) {
	try {
		git("merge-base", "--is-ancestor", sha, "HEAD");
		git("diff", "--quiet", sha, "HEAD", "--", ".", ":!.omp", `:!${TASKS}`);
		return true;
	} catch {
		return false;
	}
}

function applyEdits(tree, edits) {
	const copy = new Map(tree);
	for (const edit of edits) {
		if (edit.delete) copy.delete(edit.file);
		else if (edit.write !== undefined) copy.set(edit.file, edit.write);
		else {
			const text = copy.get(edit.file);
			if (text === undefined || !text.includes(edit.find)) throw new Error(`fixture edit: ${edit.file} lacks ${edit.find}`);
			copy.set(edit.file, text.replace(edit.find, edit.replace));
		}
	}
	return copy;
}

function selftest() {
	const fixtures = path.join(CHANGE_DIR, "check-fixtures");
	const oldTree = loadDir(path.join(fixtures, "clean", "old"));
	const newTree = loadDir(path.join(fixtures, "clean", "new"));
	const evidenceTree = loadDir(path.join(fixtures, "clean", "evidence"));
	const isFixtureHead = sha => sha === FIXTURE_SHA;
	const run = (mode, tree) =>
		mode === "preserved"
			? preserved(oldTree, tree)
			: mode === "check"
				? check(oldTree, tree)
				: mode === "evidence"
					? evidence(tree)
					: f1(tree, isFixtureHead);
	const out = [];
	let bad = 0;
	for (const [label, failures] of [
		["baseline-pass: preserved on the base", preserved(oldTree, oldTree)],
		["clean head: check", check(oldTree, newTree)],
		["clean evidence", evidence(evidenceTree)],
		["clean f1", f1(evidenceTree, isFixtureHead)],
	]) {
		if (failures.length === 0) out.push(`ok   ${label} passes`);
		else {
			bad++;
			out.push(`FAIL ${label} fails: ${failures.join(" | ")}`);
		}
	}
	const negatives = fs
		.readdirSync(path.join(fixtures, "negative"))
		.filter(file => file.endsWith(".json"))
		.sort();
	for (const file of negatives) {
		const fixture = JSON.parse(fs.readFileSync(path.join(fixtures, "negative", file), "utf8"));
		const source = fixture.mode === "evidence" || fixture.mode === "f1" ? evidenceTree : newTree;
		const failures = run(fixture.mode, applyEdits(source, fixture.edits));
		const hit = failures.filter(message => message.includes(fixture.expect));
		if (hit.length > 0) out.push(`ok   ${file}: ${hit[0]}`);
		else {
			bad++;
			out.push(
				`FAIL ${file}: expected a ${fixture.mode} failure containing "${fixture.expect}", got ${failures.length === 0 ? "none" : failures.join(" | ")}`,
			);
		}
	}
	out.push(bad === 0 ? `selftest passed: 4 clean runs and ${negatives.length} negative fixtures` : `selftest failed: ${bad}`);
	const text = `${out.join("\n")}\n`;
	fs.mkdirSync(path.join(ROOT, EVIDENCE), { recursive: true });
	fs.writeFileSync(path.join(ROOT, EVIDENCE, "selftest.txt"), text);
	process.stdout.write(text);
	return bad === 0;
}

function report(failures, label) {
	for (const failure of failures) process.stdout.write(`${failure}\n`);
	process.stdout.write(failures.length === 0 ? `${label}: passed\n` : `${label}: ${failures.length} failures\n`);
	return failures.length === 0;
}

function main() {
	const [mode, arg] = process.argv.slice(2);
	let ok;
	if (mode === "selftest") ok = selftest();
	else if (mode === "preserved" || mode === "check") {
		const base = resolveBase(arg);
		process.stdout.write(`BASE ${base}\n`);
		ok = report((mode === "check" ? check : preserved)(baseTree(base), workingTree()), mode);
	} else if (mode === "evidence") ok = report(evidence(loadDir(path.join(ROOT, EVIDENCE))), "evidence");
	else if (mode === "f1") ok = report(f1(loadDir(path.join(ROOT, EVIDENCE)), isHeadCommit), "f1");
	else {
		process.stderr.write("usage: check-skill-text.mjs selftest | preserved [BASE] | check [BASE] | evidence | f1\n");
		ok = false;
	}
	process.exitCode = ok ? 0 : 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
