#!/usr/bin/env node
import { readFileSync, realpathSync } from "node:fs";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildBundle, bundleDigest, FolderPlanError, snapshotFolder } from "./folder-plan.mjs";
import { bareModelName } from "./model-name.mjs";
import { PinError, resolvePin } from "./reviewer-pin.mjs";
import {
	abortRuleDefects,
	planContent,
	readRiskTier,
	scanMarkdown,
	substantiveCriteriaDefects,
	topLevelField,
	valueDefect,
} from "./plan-contract.mjs";

const GATE_FIELDS = [
	"Mandatory class",
	"Risk tier",
	"Author's risk assessment",
	"Whole-diff review",
	"Accepted residual risks",
	"Out of scope for blocking",
];
const MANDATORY_CLASSES = new Set([
	"none",
	"auth-secrets-pii",
	"schema-migration",
	"wire-contract-api",
	"concurrency-state",
]);
const PLACEHOLDER = /<[^>]+>|\b(?:TBD|TODO)\b/i;

async function regularFile(file) {
	try {
		const stat = await fs.lstat(file);
		return stat.isFile() && !stat.isSymbolicLink();
	} catch (error) {
		if (error?.code === "ENOENT") return false;
		throw error;
	}
}

async function markdownFiles(root) {
	const out = [];
	async function walk(dir) {
		for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
			const file = path.join(dir, entry.name);
			if (entry.isSymbolicLink()) continue;
			if (entry.isDirectory()) await walk(file);
			else if (entry.isFile() && entry.name.endsWith(".md")) out.push(file);
		}
	}
	try {
		await walk(root);
	} catch (error) {
		if (error?.code !== "ENOENT") throw error;
	}
	return out.sort();
}

// Returns whether the specs hold a requirement, counted by the same per-line parse that validates it, so the gate.md
// criteria fallback applies exactly when no requirement supplies the review criteria.
function validateSpecs(files, texts, skipSpecs, errors) {
	if (files.length === 0) {
		if (!skipSpecs) errors.push("specs: at least one Markdown spec is required");
		return false;
	}
	if (skipSpecs) errors.push("specs: skip_specs requires no Markdown specs");
	let renameCount = 0;
	let requirementCount = 0;
	for (const file of files) {
		const lines = texts.get(file).split(/\r?\n/);
		for (let i = 0; i < lines.length; i++) {
			if (!/^## RENAMED Requirements[ \t]*$/i.test(lines[i])) continue;
			const section = [];
			for (i++; i < lines.length && !/^## /.test(lines[i]); i++) section.push(lines[i]);
			if (
				section.some(line => /^- FROM:[ \t]*`### Requirement: [^`]+`[ \t]*$/.test(line)) &&
				section.some(line => /^- TO:[ \t]*`### Requirement: [^`]+`[ \t]*$/.test(line))
			)
				renameCount++;
			i--;
		}
		for (let i = 0; i < lines.length; i++) {
			const match = /^### Requirement:\s*(.+?)\s*$/.exec(lines[i]);
			if (!match) continue;
			requirementCount++;
			const name = match[1];
			let end = i + 1;
			while (end < lines.length && !/^#{2,3} /.test(lines[end])) end++;
			const block = lines.slice(i + 1, end);
			const controls = [];
			for (let j = 0; j < block.length; j++) {
				if (/^#### Scenario:\s*Negative control\s*$/i.test(block[j])) controls.push(j);
			}
			if (controls.length !== 1) {
				errors.push(`${name}: exactly one Scenario: Negative control is required`);
				continue;
			}
			const start = controls[0] + 1;
			let controlEnd = start;
			while (controlEnd < block.length && !/^#### Scenario:/.test(block[controlEnd])) controlEnd++;
			const control = block.slice(start, controlEnd);
			if (!control.some(line => /^- \*\*WHEN\*\*:?[ \t]+\S/.test(line) && !PLACEHOLDER.test(line)))
				errors.push(`${name}: Negative control needs a concrete WHEN`);
			if (!control.some(line => /^- \*\*THEN\*\*:?[ \t]+[^\n]*\bMUST fail\b/i.test(line) && !PLACEHOLDER.test(line)))
				errors.push(`${name}: Negative control THEN must state what MUST fail`);
		}
	}
	if (requirementCount === 0 && renameCount === 0)
		errors.push("specs: at least one Requirement or rename is required");
	return requirementCount > 0;
}

// Mirrors OpenSpec utils/task-progress.js TASK_LINE_PATTERN (unchanged from 1.15.0 to 2.1.0): any checkbox it counts as a tracked task must satisfy the team contract.
const TASK_LINE = /^\s*(?:[-*+]|\d{1,9}[.)])\s*\[(?:\s*([^\]\s]?)\s*\](?![([])|\s+\])\s*(.*)/;

function validateTasks(text, errors) {
	const tasks = text.split("\n").flatMap(line => {
		const match = TASK_LINE.exec(line);
		return match ? [match[2].trim()] : [];
	});
	if (tasks.length === 0) {
		errors.push("tasks: at least one tracked task is required");
		return;
	}
	for (const body of tasks) {
		const numbered = /^(\d+(?:\.\d+)*)[ \t]+(.+)$/.exec(body);
		if (!numbered) {
			errors.push(`task: expected numbered tracked task: ${body}`);
			continue;
		}
		const description = numbered[2];
		if (!/Verify:[ \t]*`[^`\r\n]+`$/.test(description) || (description.match(/Verify:/g) ?? []).length !== 1)
			errors.push(`task ${numbered[1]}: expected trailing Verify: \`<deterministic command>\``);
		else if (PLACEHOLDER.test(description)) errors.push(`task ${numbered[1]}: placeholder text is forbidden`);
	}
}

const REPAIRS_FILE = "repairs.md";
const REPAIR_FIELDS = ["Reviewed", "Now", "Reason", "Fails without the work"];
const REPAIR_SPANS = new Set(["Reviewed", "Now", "Fails without the work"]);
const REPAIR_FIELD = /^[-*+][ \t]+(Reviewed|Now|Reason|Fails without the work):[ \t]*(.*?)[ \t]*$/i;
const VERIFY_SPAN = /Verify:[ \t]*`([^`\r\n]+)`$/;

/**
 * repairs.md's entries in file order, one per `## <task id>` section, with each field's value (code spans unwrapped);
 * `errors` collects the form defects of a single entry. Lines outside a section are ignored.
 */
function parseRepairs(text, errors = []) {
	const entries = [];
	let entry;
	for (const line of text.split("\n")) {
		const heading = /^##[ \t]+(.+?)[ \t]*$/.exec(line);
		if (heading) {
			entry = { id: heading[1], fields: new Map() };
			entries.push(entry);
			continue;
		}
		const field = entry && REPAIR_FIELD.exec(line);
		if (!field) continue;
		const name = canonical(REPAIR_FIELDS, field[1]);
		if (entry.fields.has(name)) errors.push(`${REPAIRS_FILE} ${entry.id}: more than one ${name} line`);
		entry.fields.set(name, field[2]);
	}
	for (const { id, fields } of entries) {
		for (const name of REPAIR_FIELDS) {
			const value = fields.get(name);
			if (value === undefined) errors.push(`${REPAIRS_FILE} ${id}: missing ${name}`);
			else if (name === "Reason" && value === "") errors.push(`${REPAIRS_FILE} ${id}: Reason is empty`);
			else if (REPAIR_SPANS.has(name)) {
				const span = /^`([^`\r\n]+)`$/.exec(value);
				if (span) fields.set(name, span[1]);
				else {
					errors.push(`${REPAIRS_FILE} ${id}: ${name} must be one code span`);
					fields.delete(name);
				}
			}
		}
	}
	return entries;
}

/** Each tracked task row of tasks.md by id: its line index and its trailing Verify command; ids on several rows map to null. */
function taskRows(lines) {
	const rows = new Map();
	lines.forEach((line, index) => {
		const body = TASK_LINE.exec(line)?.[2].trim();
		const id = body && /^(\d+(?:\.\d+)*)[ \t]/.exec(body)?.[1];
		if (id === undefined || id === null) return;
		rows.set(id, rows.has(id) ? null : { index, verify: VERIFY_SPAN.exec(line)?.[1] });
	});
	return rows;
}

/**
 * Checks repairs.md against tasks.md: every entry complete, one per row, naming a row whose current Verify command is
 * its `Now` and differs from its `Reviewed`. The evidence file is checked on disk (`repairEvidenceErrors`).
 */
function validateRepairs(repairsText, tasksText, errors) {
	const rows = taskRows((tasksText ?? "").split("\n"));
	const seen = new Set();
	for (const { id, fields } of parseRepairs(repairsText, errors)) {
		if (seen.has(id)) {
			errors.push(`${REPAIRS_FILE} ${id}: more than one entry for the row`);
			continue;
		}
		seen.add(id);
		const row = rows.get(id);
		if (row === undefined) errors.push(`${REPAIRS_FILE} ${id}: tasks.md has no row ${id}`);
		else if (row === null) errors.push(`${REPAIRS_FILE} ${id}: tasks.md has more than one row ${id}`);
		const reviewed = fields.get("Reviewed");
		const now = fields.get("Now");
		if (reviewed !== undefined && reviewed === now) errors.push(`${REPAIRS_FILE} ${id}: Reviewed equals Now`);
		if (row && now !== undefined && row.verify !== now)
			errors.push(`${REPAIRS_FILE} ${id}: row ${id}'s Verify command is not the entry's Now`);
	}
}

/**
 * Refuses a repairs.md entry whose `Fails without the work` file does not exist below the repository root, the directory
 * above the change's `openspec/` ancestor.
 */
async function repairEvidenceErrors(snapshot, changeDir) {
	const repairs = snapshot.get(REPAIRS_FILE);
	if (repairs === undefined) return [];
	let openspecDir = path.resolve(changeDir);
	while (path.basename(openspecDir) !== "openspec") {
		const parent = path.dirname(openspecDir);
		if (parent === openspecDir)
			return [`${REPAIRS_FILE}: no openspec/ directory above the change folder, so its evidence paths have no repository root`];
		openspecDir = parent;
	}
	const root = path.dirname(openspecDir);
	const errors = [];
	for (const { id, fields } of parseRepairs(repairs.toString("utf8"))) {
		const evidence = fields.get("Fails without the work");
		if (evidence === undefined) continue;
		const file = path.resolve(root, evidence);
		if (path.isAbsolute(evidence) || !file.startsWith(root + path.sep))
			errors.push(`${REPAIRS_FILE} ${id}: Fails without the work names ${evidence}, which is not below the repository root`);
		else if (!(await regularFile(file)))
			errors.push(`${REPAIRS_FILE} ${id}: Fails without the work names ${evidence}, which does not exist below the repository root`);
	}
	return errors;
}

/**
 * Checks gate.md as the merge-gate section of the change, on content-only text (code fences and HTML comments are not
 * gate content). The class, tier and abort-field rules are the gate validator's own, imported from plan-contract.mjs.
 * `hasRequirements` says whether the specs carry review criteria; when they do not (skip_specs, rename-only deltas),
 * gate.md must. From schema version 3 on, the class alone sets the depth: Depth `risky` with class `none` is refused
 * until the change holds a review.md, so a change already reviewed at `risky` keeps its record.
 */
function validateGate(text, hasRequirements, errors, { schemaVersion, inReview }) {
	const content = planContent(scanMarkdown(text));
	const values = new Map();
	for (const field of GATE_FIELDS) {
		const found = topLevelField(content, field);
		if (found.count !== 1 || !found.value) {
			errors.push(`${field}: expected exactly one nonempty top-level bullet`);
			continue;
		}
		values.set(field, found.value);
		if (field !== "Author's risk assessment" && PLACEHOLDER.test(found.value))
			errors.push(`${field}: placeholder text is forbidden`);
	}
	if (topLevelField(content, "Review tier").count > 0)
		errors.push("Review tier: removed; the gate reads - **Risk tier**: product or internal-tooling");

	const mandatory = values.get("Mandatory class");
	const mandatoryClass = mandatory?.replace(/`/g, "").trim();
	if (mandatory && !MANDATORY_CLASSES.has(mandatory.replace(/`/g, ""))) {
		errors.push(`Mandatory class: unsupported value ${mandatory}; use exactly one class, with no reason (it goes in Author's risk assessment)`);
	}
	const depth = topLevelField(content, "Depth");
	if (depth.count > 1) errors.push("Depth: expected at most one top-level bullet");
	if (depth.count === 1) {
		const level = /^(standard|risky)\b/.exec((depth.value ?? "").replace(/`/g, "").trim())?.[1];
		if (!level) errors.push("Depth: expected standard or risky with a short reason");
		else if (level === "standard" && mandatory && mandatoryClass !== "none")
			errors.push("Depth: a Mandatory class other than none makes the review risky");
		else if (level === "risky" && mandatoryClass === "none" && schemaVersion >= 3 && !inReview)
			errors.push("Depth: risky needs a Mandatory class other than none; the class alone sets the depth");
	}
	if (values.has("Risk tier")) {
		const parsed = readRiskTier(content);
		if (parsed.error) errors.push(`Risk tier: ${parsed.error}`);
	}
	const assessment = values.get("Author's risk assessment");
	const defect = assessment === undefined ? undefined : valueDefect(assessment);
	if (defect) errors.push(`Author's risk assessment: ${defect}; say what could break and how badly`);

	const wholeDiff = values.get("Whole-diff review");
	if (wholeDiff && wholeDiff !== "needed" && !/^not needed\s*\(.+\)$/.test(wholeDiff))
		errors.push("Whole-diff review: use needed or not needed (<concrete reason>)");
	for (const message of abortRuleDefects(content)) {
		if (!message.endsWith(": missing") && !message.endsWith(": duplicate")) errors.push(message);
	}
	if (!hasRequirements) {
		for (const { field, detail } of substantiveCriteriaDefects(content, "gate.md criteria")) errors.push(`${field}: ${detail}`);
	}
}

const PLAN_PREFIX = "design.md Verification plan: ";
const PLAN_LEVELS = new Set(["unit", "integration", "real-surface"]);
const PLAN_KINDS = ["Requirement", "Scenario", "Expensive runs", "No expensive level"];
const PLAN_FIELDS = ["Level", "Proof", "Reason"];
const PLAN_ENTRY = /^ ?[-*+][ \t]+(Requirement|Scenario|Expensive runs|No expensive level):[ \t]*(.*)$/i;
const PLAN_FIELD = /^[ \t]{2,}[-*+][ \t]+(Level|Proof|Reason):[ \t]*(.*)$/i;
const EMPTY_REASON = /^(?:none|n\/?a|-+|\.{3}|…)?$/i;
const planKey = text => text.replace(/\s+/g, " ").trim().toLowerCase();
const canonical = (names, name) => names.find(candidate => candidate.toLowerCase() === name.toLowerCase());

/**
 * The `version` of the `omp-gated` schema the project installed, read from `<change-dir>/../../schemas/omp-gated/schema.yaml`;
 * 0 when the file is missing or unreadable, so a bare fixture or a store keeps the checks of an older install.
 */
export function installedSchemaVersion(changeDir) {
	let text;
	try {
		text = readFileSync(path.resolve(changeDir, "..", "..", "schemas", "omp-gated", "schema.yaml"), "utf8");
	} catch {
		return 0;
	}
	const match = /^version:[ \t]*(\d+)[ \t]*(?:#.*)?$/m.exec(text);
	return match ? Number(match[1]) : 0;
}

/**
 * Every `### Requirement:` of every spec file (REMOVED included), keyed by `capability / name` folded, with its scenarios;
 * the capability is the spec file's folder below `specs/`. Blocks end where `validateSpecs` ends them.
 */
function specRequirements(specs) {
	const requirements = new Map();
	for (const [file, text] of specs) {
		const capability = path.posix.dirname(file.slice("specs/".length));
		let current;
		for (const line of text.split(/\r?\n/)) {
			const requirement = /^### Requirement:\s*(.+?)\s*$/.exec(line);
			if (requirement) {
				const id = `${capability} / ${requirement[1]}`;
				current = requirements.get(planKey(id)) ?? { id, scenarios: new Map() };
				requirements.set(planKey(id), current);
				continue;
			}
			if (/^#{2,3} /.test(line)) current = undefined;
			const scenario = /^#### Scenario:\s*(.+?)\s*$/.exec(line);
			if (scenario && current) current.scenarios.set(planKey(scenario[1]), `${current.id} / ${scenario[1]}`);
		}
	}
	return requirements;
}

/**
 * The visible lines of each `## Verification plan` section of design.md (fences and HTML comments dropped), up to the
 * next level-1 or level-2 heading.
 */
function verificationPlanSections(designText) {
	const sections = [];
	let current;
	for (const block of markdownBlocks(designText)) {
		if (block.level !== undefined) {
			if (block.level <= 2) {
				current = planKey(block.title) === "verification plan" && block.level === 2 ? [] : undefined;
				if (current) sections.push(current);
			}
			continue;
		}
		current?.push(block.text);
	}
	return sections;
}

/** The plan's top-level entries, each with its nested `Level`, `Proof` and `Reason` fields; wrapped lines continue the last one. */
function planEntries(lines) {
	const entries = [];
	let entry;
	let field;
	for (const line of lines) {
		const top = PLAN_ENTRY.exec(line);
		if (top) {
			entry = { kind: canonical(PLAN_KINDS, top[1]), value: top[2].trim(), fields: [] };
			entries.push(entry);
			field = undefined;
			continue;
		}
		if (!/^[ \t]/.test(line) || /^ ?[-*+][ \t]/.test(line)) {
			entry = undefined;
			field = undefined;
			continue;
		}
		if (entry === undefined) continue;
		const nested = PLAN_FIELD.exec(line);
		if (nested) {
			field = { name: canonical(PLAN_FIELDS, nested[1]), value: nested[2].trim() };
			entry.fields.push(field);
		} else if (/^[ \t]+[-*+][ \t]/.test(line)) field = undefined;
		else if (field) field.value = `${field.value} ${line.trim()}`.trim();
		else entry.value = `${entry.value} ${line.trim()}`.trim();
	}
	return entries;
}

/**
 * Checks the `## Verification plan` of design.md (design D2, D3): required under schema version 2 or later, checked at any
 * version once present. Refuses a missing requirement, an entry without a valid level or a proof, a real-surface entry
 * without a reason or without an `Expensive runs` bullet, a scenario entry naming no scenario of its requirement, an
 * ambiguous entry, a `concurrency-state` scenario without its own proof, and the `No expensive level` form for a risky
 * change or beside a real-surface entry. It checks form, never whether a named test discriminates.
 */
function validateVerificationPlan(designText, specs, mandatoryClass, risky, schemaVersion, errors) {
	const sections = verificationPlanSections(designText);
	if (sections.length > 1) {
		errors.push(`${PLAN_PREFIX}expected one ## Verification plan section, found ${sections.length}`);
		return;
	}
	if (sections.length === 0) {
		if (schemaVersion >= 2) errors.push(`${PLAN_PREFIX}schema version ${schemaVersion} requires a ## Verification plan section`);
		return;
	}
	const requirements = specRequirements(specs);
	const seen = new Set();
	const oneLine = [];
	const expensive = [];
	const checked = [];
	for (const entry of planEntries(sections[0])) {
		if (entry.kind === "No expensive level") oneLine.push(entry);
		if (entry.kind === "Expensive runs") expensive.push(entry);
		if (entry.kind !== "Requirement" && entry.kind !== "Scenario") continue;
		const label = `${entry.kind}: ${entry.value}`;
		const parts = entry.value.split(/\s+\/\s+/).map(part => part.trim());
		const scenarioEntry = entry.kind === "Scenario";
		if (parts.length !== (scenarioEntry ? 3 : 2) || parts.some(part => part === "")) {
			errors.push(
				`${PLAN_PREFIX}${label}: must read ${scenarioEntry ? "<capability> / <requirement> / <scenario>" : "<capability> / <requirement>"}, the capability being the spec's folder below specs/`,
			);
			continue;
		}
		const key = `${entry.kind}:${parts.map(planKey).join(" / ")}`;
		if (seen.has(key)) {
			errors.push(`${PLAN_PREFIX}ambiguous: duplicate entry ${label}`);
			continue;
		}
		seen.add(key);
		const values = new Map();
		for (const name of PLAN_FIELDS) {
			const found = entry.fields.filter(field => field.name === name);
			if (found.length > 1) errors.push(`${PLAN_PREFIX}ambiguous: ${label} holds ${found.length} ${name} fields`);
			if (found.length > 0) values.set(name, found[0].value);
		}
		const requirement = requirements.get(planKey(`${parts[0]} / ${parts[1]}`));
		if (requirement === undefined) {
			errors.push(`${PLAN_PREFIX}${label} names no requirement of the specs`);
			continue;
		}
		if (scenarioEntry && !requirement.scenarios.has(planKey(parts[2]))) {
			errors.push(`${PLAN_PREFIX}${label} names no scenario of that requirement`);
			continue;
		}
		checked.push({ label, requirement, scenario: scenarioEntry ? planKey(parts[2]) : undefined, values });
	}

	const requirementLevel = new Map();
	for (const { label, requirement, scenario, values } of checked) {
		const level = values.get("Level")?.replace(/`/g, "").trim().toLowerCase();
		if (level === undefined || level === "") {
			if (scenario === undefined) errors.push(`${PLAN_PREFIX}${label}: Level missing`);
		} else if (!PLAN_LEVELS.has(level)) errors.push(`${PLAN_PREFIX}${label}: Level must be unit, integration or real-surface, got ${level}`);
		else if (scenario === undefined) requirementLevel.set(requirement, level);
	}
	const proven = new Set();
	let realSurface = false;
	for (const { label, requirement, scenario, values } of checked) {
		const proof = values.get("Proof") ?? "";
		if (proof === "") errors.push(`${PLAN_PREFIX}${label}: Proof missing`);
		else if (PLACEHOLDER.test(proof)) errors.push(`${PLAN_PREFIX}${label}: Proof is a placeholder`);
		else if (scenario !== undefined) proven.add(requirement.scenarios.get(scenario));
		const own = values.get("Level")?.replace(/`/g, "").trim().toLowerCase();
		const level = own || (scenario === undefined ? undefined : requirementLevel.get(requirement));
		if (level !== "real-surface") continue;
		realSurface = true;
		const reason = (values.get("Reason") ?? "").replace(/`/g, "").trim();
		if (EMPTY_REASON.test(reason) || PLACEHOLDER.test(reason))
			errors.push(`${PLAN_PREFIX}${label}: a real-surface level needs a Reason saying why a cheaper level cannot show the failure`);
	}

	for (const [kind, found] of [
		["No expensive level", oneLine],
		["Expensive runs", expensive],
	]) {
		if (found.length > 1) errors.push(`${PLAN_PREFIX}ambiguous: ${found.length} ${kind} bullets`);
		if (found.some(entry => entry.value === "" || PLACEHOLDER.test(entry.value)))
			errors.push(`${PLAN_PREFIX}${kind}: needs its one line, not an empty or placeholder value`);
	}
	if (realSurface && expensive.length === 0)
		errors.push(`${PLAN_PREFIX}a real-surface entry needs an Expensive runs bullet stating how its expensive runs behave`);
	if (oneLine.length > 0) {
		if (risky)
			errors.push(
				`${PLAN_PREFIX}No expensive level is refused for a risky change (Depth risky or a Mandatory class other than none); give one Requirement: entry per requirement`,
			);
		if (realSurface) errors.push(`${PLAN_PREFIX}No expensive level contradicts a real-surface entry`);
	} else {
		const named = new Set(checked.filter(entry => entry.scenario === undefined).map(entry => entry.requirement));
		for (const requirement of requirements.values()) {
			if (!named.has(requirement)) errors.push(`${PLAN_PREFIX}requirement ${requirement.id} has no Requirement: entry`);
		}
	}
	if (mandatoryClass === "concurrency-state") {
		for (const requirement of requirements.values()) {
			for (const scenario of requirement.scenarios.values()) {
				if (!proven.has(scenario)) errors.push(`${PLAN_PREFIX}concurrency-state: scenario ${scenario} has no Scenario: entry with a Proof`);
			}
		}
	}
}

const PROPOSAL_SECTIONS = ["Why", "What Changes", "Capabilities", "Impact"];

const FENCE_OPEN = /^ {0,3}(`{3,}(?=[^`]*$)|~{3,})/;
const FENCE_CLOSE = /^ {0,3}(`{3,}|~{3,})[ \t]*$/;
const ATX_HEADING = /^ {0,3}(#{1,6})(?:[ \t]+(.*))?$/;
const SETEXT_UNDERLINE = /^ {0,3}(=+|-+)[ \t]*$/;
const THEMATIC_BREAK = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const LIST_ITEM = /^ {0,3}(?:[-*+]|\d{1,9}[.)])(?:[ \t]|$)/;

/**
 * Reads Markdown in one pass as headings (`{ level, title }`, ATX or setext) and visible text lines (`{ text }`).
 * Fenced code, HTML comments and thematic breaks are dropped; fences and comment blocks hide each other's markers, and a
 * comment block that starts a line and never closes hides the rest of the file, as a renderer does.
 */
function markdownBlocks(markdown) {
	const blocks = [];
	let fence = null;
	let comment = false;
	let paragraph = false;
	for (const line of markdown.split(/\r?\n/)) {
		if (fence !== null) {
			const close = FENCE_CLOSE.exec(line)?.[1];
			if (close && close[0] === fence[0] && close.length >= fence.length) fence = null;
			continue;
		}
		if (comment || /^ {0,3}<!--/.test(line)) {
			const end = line.indexOf("-->", comment ? 0 : line.indexOf("<!--") + 4);
			comment = end < 0;
			paragraph = false;
			const rest = comment ? "" : line.slice(end + 3).replace(/<!--[\s\S]*?-->/g, "");
			if (rest.trim()) blocks.push({ text: rest });
			continue;
		}
		const open = FENCE_OPEN.exec(line)?.[1];
		if (open) {
			fence = open;
			paragraph = false;
			continue;
		}
		const visible = line.replace(/<!--[\s\S]*?-->/g, "");
		const atx = ATX_HEADING.exec(visible);
		const underline = SETEXT_UNDERLINE.exec(visible)?.[1];
		if (atx) {
			blocks.push({ level: atx[1].length, title: (atx[2] ?? "").replace(/(?:^|[ \t]+)#+[ \t]*$/, "").trim() });
		} else if (underline && paragraph && !LIST_ITEM.test(blocks.at(-1).text)) {
			blocks.push({ level: underline[0] === "=" ? 1 : 2, title: blocks.pop().text.trim() });
		} else if (visible.trim() && !THEMATIC_BREAK.test(visible)) {
			blocks.push({ text: visible });
			paragraph = true;
			continue;
		}
		paragraph = false;
	}
	return blocks;
}

/**
 * Requires each proposal section once as a level-2 heading. Only visible text counts as content (no headings, HTML
 * comments, fenced code or thematic breaks); the Capabilities subsections may stay empty.
 */
function validateProposal(text, errors) {
	const blocks = markdownBlocks(text);
	for (const name of PROPOSAL_SECTIONS) {
		const starts = blocks.flatMap((block, i) =>
			block.level === 2 && block.title.replace(/\s+/g, " ").toLowerCase() === name.toLowerCase() ? [i] : [],
		);
		if (starts.length !== 1) {
			errors.push(`proposal ${name}: expected exactly one ## ${name} section`);
			continue;
		}
		let end = starts[0] + 1;
		while (end < blocks.length && !(blocks[end].level <= 2)) end++;
		const body = blocks
			.slice(starts[0] + 1, end)
			.flatMap(block => (block.level === undefined ? [block.text] : []))
			.join("\n");
		if (name === "Capabilities") {
			if (PLACEHOLDER.test(body)) errors.push(`proposal ${name}: placeholder text is forbidden`);
		} else if (!body.trim()) errors.push(`proposal ${name}: section needs content`);
	}
}

const FLAT_METADATA_LINE = /^([A-Za-z0-9_][A-Za-z0-9_.-]*): +(.*)$/;
const PLAIN_SCALAR = /^[^\s"'[\]{}&*!|>%@`#,?:-]\S*(?: +[^\s#]\S*)*$/;

/** Parses one flat `key: value` line (optional trailing ` # comment`); null for anything else. */
function parseFlatLine(line) {
	const match = line.includes("\t") ? null : FLAT_METADATA_LINE.exec(line);
	if (!match) return null;
	const value = match[2].replace(/ +#.*$/, "");
	if (!PLAIN_SCALAR.test(value) || value.includes(": ") || value.endsWith(":")) return null;
	return { key: match[1], value };
}

/**
 * Fail-closed gate for `skip_specs` in `.openspec.yaml`. A plain text test on the key name decides whether the file is
 * inspected at all; once it is, every line must be a flat `key: value` pair so no YAML construct can hide or alter the
 * declaration. Returns true only for a unique `skip_specs: true`.
 */
function parseSkipSpecs(text, errors) {
	if (!text.includes("skip_specs")) return false;
	const seen = new Set();
	let skipSpecs = false;
	for (const line of text.split(/\r?\n/)) {
		if (/^\s*(?:#.*)?$/.test(line)) continue;
		const entry = parseFlatLine(line);
		const flat =
			entry !== null && !seen.has(entry.key) && (entry.key !== "skip_specs" || /^(?:true|false)$/.test(entry.value));
		if (!flat) {
			errors.push(
				`.openspec.yaml: skip_specs requires flat key: value metadata (unquoted keys, plain scalar values, no repeated keys, skip_specs exactly true or false); offending line: ${line}`,
			);
			return false;
		}
		seen.add(entry.key);
		if (entry.key === "skip_specs") skipSpecs = entry.value === "true";
	}
	return skipSpecs;
}

const CONSULTATION_FILE = "consultation.md";
const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
// The consultation contract has one source per part, read where the installation keeps it: the slot texts in the shipped
// template beside this script's schema, the report schema in the architecture-oracle definition three directories above
// this script (`team-config/agent/agents/` in the repository, `~/.omp/agent/agents/` when deployed), and the model from the
// member's resolved pin (`reviewer-pin.mjs`: the override, else that definition's `model:`).
const CONSULTATION_TEMPLATE = path.join(SCRIPT_DIR, "..", "openspec", "schemas", "omp-gated", "templates", CONSULTATION_FILE);
const ORACLE_DEFINITION = path.join(SCRIPT_DIR, "..", "..", "..", "agents", "architecture-oracle.md");
const CONSULTATION_FIELDS = ["Status", "Consulted commit", "Consultant", "Models", "Bottom line", "Skip reason"];
const CONSULTATION_SECTIONS = ["Report", "Findings"];
const COMMIT = /^[0-9a-f]{40}$/;

/** Each `## <name>` section of `text` as the raw lines up to the next level-1 or level-2 heading; fences and comments hide headings. */
function markdownSections(text) {
	const sections = new Map();
	let current;
	for (const line of scanMarkdown(text)) {
		if (line.content && /^#{1,2}[ \t]/.test(line.text)) {
			const name = /^##[ \t]+(.+?)[ \t]*$/.exec(line.text)?.[1];
			current = name === undefined ? undefined : [];
			if (name !== undefined) sections.set(name, [...(sections.get(name) ?? []), current]);
			continue;
		}
		current?.push(line.text);
	}
	return new Map([...sections].map(([name, bodies]) => [name, bodies.map(body => body.join("\n").trim())]));
}

/**
 * The JTD forms `checkReport` interprets: `properties` (every key required, no others), `elements`, an `enum` of strings
 * and `type: string`. `metadata` is ignored, `maxElements` included: the definition's limits guide the model and are
 * never enforced. Returns a defect for every other form, naming it.
 */
function jtdSubsetDefects(schema, at, defects = []) {
	if (schema === null || typeof schema !== "object" || Array.isArray(schema)) {
		defects.push(`${at}: expected a JTD schema object`);
		return defects;
	}
	const forms = Object.keys(schema).filter(key => key !== "metadata");
	for (const form of forms.filter(key => !["properties", "elements", "enum", "type"].includes(key)))
		defects.push(`${at}: unsupported JTD form ${form}`);
	const known = forms.filter(key => ["properties", "elements", "enum", "type"].includes(key));
	if (known.length !== 1) {
		if (forms.length === known.length) defects.push(`${at}: expected exactly one of properties, elements, enum or type`);
		return defects;
	}
	if (known[0] === "type" && schema.type !== "string") defects.push(`${at}: unsupported JTD form type: ${schema.type}`);
	if (known[0] === "enum" && (!Array.isArray(schema.enum) || !schema.enum.every(item => typeof item === "string")))
		defects.push(`${at}: enum must list strings`);
	if (known[0] === "elements") jtdSubsetDefects(schema.elements, `${at}[]`, defects);
	if (known[0] === "properties") {
		if (schema.properties === null || typeof schema.properties !== "object" || Array.isArray(schema.properties))
			defects.push(`${at}: properties must be an object`);
		else for (const [key, sub] of Object.entries(schema.properties)) jtdSubsetDefects(sub, `${at}.${key}`, defects);
	}
	return defects;
}

let consultationSlots;
let oracleContract;

/** The slot text of every record field and section from the shipped template; `{ error }` when it is missing or unreadable. */
function loadConsultationSlots() {
	if (consultationSlots !== undefined) return consultationSlots;
	const template = readSource(CONSULTATION_TEMPLATE);
	if (template.error) return (consultationSlots = { error: template.error });
	const slots = new Map();
	const content = planContent(scanMarkdown(template.text));
	for (const field of CONSULTATION_FIELDS) slots.set(field, topLevelField(content, field).value);
	const sections = markdownSections(template.text);
	for (const name of CONSULTATION_SECTIONS) slots.set(name, sections.get(name)?.[0]);
	const missing = [...slots].filter(([, slot]) => !slot).map(([name]) => name);
	if (missing.length > 0)
		return (consultationSlots = { error: `${CONSULTATION_FILE}: the template ${CONSULTATION_TEMPLATE} has no slot for ${missing.join(", ")}` });
	return (consultationSlots = { slots });
}

/**
 * The oracle's output schema from its definition, whose `output` is the last frontmatter key, written as one JSON object.
 * Only the report check reads it; a stored record is never re-checked against it (design D9). The model comes from the
 * member's resolved pin, not from here. `{ error }` when the definition is missing, unreadable or outside the supported
 * schema subset.
 */
function loadOracleContract() {
	if (oracleContract !== undefined) return oracleContract;
	const definition = readSource(ORACLE_DEFINITION);
	if (definition.error) return (oracleContract = { error: definition.error });
	const front = definition.text.split(/^---[ \t]*$/m)[1] ?? "";
	const outputAt = front.search(/^output:/m);
	let schema;
	try {
		schema = outputAt === -1 ? undefined : JSON.parse(front.slice(outputAt + "output:".length));
	} catch {
		schema = undefined;
	}
	if (schema === undefined)
		return (oracleContract = {
			error: `${CONSULTATION_FILE}: ${ORACLE_DEFINITION} needs output as its last frontmatter key, written as one JSON object`,
		});
	const defects = jtdSubsetDefects(schema, "report");
	if (defects.length > 0)
		return (oracleContract = { error: `${CONSULTATION_FILE}: the output schema of ${ORACLE_DEFINITION}: ${defects.join("; ")}` });
	return (oracleContract = { schema });
}

function readSource(file) {
	try {
		return { text: readFileSync(file, "utf8") };
	} catch (error) {
		return { error: `${CONSULTATION_FILE}: cannot read ${file}: ${error instanceof Error ? error.message : String(error)}` };
	}
}

function checkJtd(schema, value, at, issues) {
	if ("properties" in schema) {
		if (value === null || typeof value !== "object" || Array.isArray(value)) return issues.push(`${at}: expected an object`);
		for (const [key, sub] of Object.entries(schema.properties)) {
			if (Object.hasOwn(value, key)) checkJtd(sub, value[key], `${at}.${key}`, issues);
			else issues.push(`${at}.${key}: missing`);
		}
		for (const key of Object.keys(value))
			if (!Object.hasOwn(schema.properties, key)) issues.push(`${at}.${key}: not in the agent's output schema`);
	} else if ("elements" in schema) {
		if (!Array.isArray(value)) return issues.push(`${at}: expected an array`);
		value.forEach((item, index) => checkJtd(schema.elements, item, `${at}[${index}]`, issues));
	} else if ("enum" in schema) {
		if (!schema.enum.includes(value)) issues.push(`${at}: expected one of ${schema.enum.join(", ")}, got ${JSON.stringify(value)}`);
	} else if (typeof value !== "string") issues.push(`${at}: expected a string`);
}

/**
 * Every finding's `id` is a nonempty single line without surrounding whitespace, distinct from the others, because it
 * keys its disposition.
 */
function findingIdIssues(findings, issues) {
	const seen = new Set();
	findings.forEach((finding, index) => {
		const id = finding?.id;
		if (typeof id !== "string") return;
		if (id === "" || /[\r\n]/.test(id) || id !== id.trim())
			issues.push(`report.findings[${index}].id: expected a nonempty single line without surrounding whitespace`);
		else if (seen.has(id)) issues.push(`report.findings[${index}].id: duplicate id ${id}`);
		seen.add(id);
	});
}

/** The one report check: the value conforms to the oracle definition's output schema, and its finding ids key dispositions. */
function checkReport(value) {
	const contract = loadOracleContract();
	if (contract.error) return [contract.error];
	const issues = [];
	checkJtd(contract.schema, value, "report", issues);
	findingIdIssues(Array.isArray(value?.findings) ? value.findings : [], issues);
	return issues;
}

/**
 * The invariants a stored report needs for its record (design D9): an object whose `bottom_line.verdict` is a string and
 * whose `findings` is an array with ids that key dispositions. The report check proved the rest when the attempt counted.
 */
function recordReportIssues(value) {
	if (value === null || typeof value !== "object" || Array.isArray(value)) return ["report: expected an object"];
	const issues = [];
	if (typeof value.bottom_line?.verdict !== "string") issues.push("report.bottom_line.verdict: expected a string");
	if (!Array.isArray(value.findings)) issues.push("report.findings: expected an array");
	else {
		value.findings.forEach((finding, index) => {
			if (typeof finding?.id !== "string") issues.push(`report.findings[${index}].id: expected a string`);
		});
		findingIdIssues(value.findings, issues);
	}
	return issues;
}

/** Checks consultation.md against the shipped template's form; the report is read as one JSON line, never as Markdown. */
function validateConsultation(text, errors) {
	const contract = loadConsultationSlots();
	if (contract.error) {
		errors.push(contract.error);
		return;
	}
	const say = (field, detail) => errors.push(`${CONSULTATION_FILE} ${field}: ${detail}`);
	const values = new Map();
	const content = planContent(scanMarkdown(text));
	const sections = markdownSections(text);
	const found = name =>
		CONSULTATION_FIELDS.includes(name)
			? topLevelField(content, name)
			: { count: sections.get(name)?.length ?? 0, value: sections.get(name)?.[0] };
	for (const name of [...CONSULTATION_FIELDS, ...CONSULTATION_SECTIONS]) {
		const { count, value } = found(name);
		const kind = CONSULTATION_SECTIONS.includes(name) ? `"## ${name}" section` : "top-level bullet";
		if (count !== 1) say(name, `expected exactly one ${kind}, found ${count}`);
		else if (!value?.trim()) say(name, "empty");
		else if (value.trim() === contract.slots.get(name)) say(name, "still holds the template's slot text");
		else values.set(name, value.trim());
	}
	const plain = name => values.get(name)?.replace(/`/g, "").trim();
	const require = (name, ok, detail) => {
		if (values.has(name) && !ok(plain(name))) say(name, detail);
	};
	const none = value => value === "none";
	const status = plain("Status");
	if (status === undefined) return;
	if (!["consulted", "skipped", "pending"].includes(status)) {
		say("Status", `expected consulted, skipped or pending, got ${status}`);
		return;
	}
	if (status !== "consulted") {
		for (const name of ["Consultant", "Bottom line", "Report", "Findings"]) require(name, none, `expected none for a ${status} record`);
		if (status === "skipped") {
			require("Skip reason", value => !none(value), "a skipped record needs the user's reason in their words");
			require("Consulted commit", value => none(value) || COMMIT.test(value), "expected none or the 40-hex consulted commit");
		} else {
			require("Skip reason", none, "expected none for a pending record");
			require("Consulted commit", value => COMMIT.test(value), "expected the 40-hex consulted commit");
			require("Models", value => !none(value), "a pending record names every attempt so far");
		}
		return;
	}
	require("Consulted commit", value => COMMIT.test(value), "expected the 40-hex commit whose change folder the consultant read");
	require("Consultant", value => /^architecture-oracle, [A-Za-z0-9][\w.-]*$/.test(value), "expected architecture-oracle, <subagent id of the counted attempt>");
	require("Models", value => !none(value) && !/\bdispatched\b/.test(value), "expected every attempt with its models and no dispatched entry");
	require("Skip reason", none, "expected none for a consulted record");
	if (!values.has("Report")) return;
	const lines = values.get("Report").split("\n").map(line => line.trimEnd());
	if (lines.length !== 3 || lines[0] !== "```json" || lines[2] !== "```") {
		say("Report", "expected a ```json line, the report command's output on one line, and a ``` line");
		return;
	}
	let report;
	try {
		report = JSON.parse(lines[1]);
	} catch (error) {
		say("Report", `the report line is not JSON: ${error instanceof Error ? error.message : String(error)}`);
		return;
	}
	for (const issue of recordReportIssues(report)) say("Report", issue);
	const verdict = report?.bottom_line?.verdict;
	if (typeof verdict === "string") require("Bottom line", value => value === verdict, `expected the report's verdict ${verdict}`);
	if (!Array.isArray(report?.findings) || !values.has("Findings")) return;
	const ids = report.findings.map(finding => finding?.id);
	if (ids.length === 0) {
		require("Findings", none, "expected none for a report without findings");
		return;
	}
	const subsections = [];
	for (const line of values.get("Findings").split("\n")) {
		const heading = /^###[ \t]+(.*?)[ \t]*$/.exec(line) ?? (/^###[ \t]*$/.test(line) ? [line, ""] : null);
		if (heading) subsections.push({ id: heading[1], lines: [] });
		else if (subsections.length > 0) subsections.at(-1).lines.push(line);
		else if (line.trim()) say("Findings", "expected only ### subsections, one per report finding");
	}
	const headings = subsections.map(subsection => subsection.id);
	if (headings.length !== ids.length || headings.some((id, index) => id !== ids[index]))
		say("Findings", `expected one ### subsection per report finding, in the report's order (${ids.join(", ")}); found (${headings.join(", ")})`);
	for (const { id, lines: body } of subsections) {
		const bullets = body.filter(line => /^\S/.test(line));
		if (bullets.length !== 1 || !/^- \*\*Disposition\*\*: (?:adopted|rejected): \S/.test(bullets[0]))
			say("Findings", `### ${id}: expected exactly one "- **Disposition**: adopted: <artifact and what changed>" or "- **Disposition**: rejected: <reason>" bullet`);
	}
}

/**
 * The report check of one consultation attempt: the session file's brief names `changeDir`, every assistant turn ran on
 * the member's resolved `architecture-oracle` pin (`reviewer-pin.mjs`), and the final `yield` ended the run (accepted,
 * not an incremental section) with `data` that `checkReport` accepts. A string `data` is decoded with `JSON.parse` first,
 * as the runtime decodes a JSON-encoded payload before it delivers it (`packages/coding-agent/src/tools/yield.ts`,
 * lossless recovery), while the session file keeps the string the model sent. Returns `{ report }` or `{ error }`.
 */
async function consultationReport(sessionFile, changeDir) {
	const contract = loadOracleContract();
	if (contract.error) return { error: contract.error };
	let pin;
	try {
		pin = resolvePin("architecture-oracle");
	} catch (error) {
		if (!(error instanceof PinError)) throw error;
		return { error: error.message };
	}
	let text;
	try {
		text = await fs.readFile(sessionFile, "utf8");
	} catch (error) {
		return { error: `cannot read the session file ${sessionFile}: ${error instanceof Error ? error.message : String(error)}` };
	}
	const messages = [];
	for (const [index, line] of text.split("\n").entries()) {
		if (!line.trim()) continue;
		let entry;
		try {
			entry = JSON.parse(line);
		} catch {
			return { error: `line ${index + 1} of the session file is not JSON` };
		}
		if (entry?.type === "message" && entry.message && typeof entry.message === "object") messages.push(entry.message);
	}
	const real = file => {
		try {
			return realpathSync(file);
		} catch {
			return path.resolve(file);
		}
	};
	const brief = messages.find(message => message.role === "user")?.content;
	const briefText = typeof brief === "string" ? brief : Array.isArray(brief) ? brief.filter(part => part?.type === "text").map(part => part.text).join("\n") : "";
	const named = briefText.split(/\r?\n/).flatMap(line => (line.startsWith("Change directory: ") ? [line.slice("Change directory: ".length).trim()] : []));
	if (!named.some(dir => path.isAbsolute(dir) && real(dir) === real(changeDir)))
		return { error: `the brief does not name the change directory ${path.resolve(changeDir)} (it names ${named.join(", ") || "none"})` };
	const turns = messages.filter(message => message.role === "assistant");
	if (turns.length === 0) return { error: "the session file has no assistant turn" };
	// The pin names a model, not a route: the same model through another provider counts (design D1).
	for (const [index, turn] of turns.entries()) {
		const ran = `${turn.provider}/${turn.model}`;
		if (bareModelName(ran) !== pin.model) return { error: `assistant turn ${index + 1} ran on ${ran}, expected ${pin.pin} from ${pin.source.join(" -> ")}` };
	}
	const last = turns
		.flatMap(turn => (Array.isArray(turn.content) ? turn.content : []))
		.filter(part => part?.type === "toolCall" && part.name === "yield")
		.at(-1);
	if (last === undefined) return { error: "the session file has no yield" };
	const result = messages.find(message => message.role === "toolResult" && message.toolCallId === last.id);
	if (result === undefined) return { error: "the final yield has no tool result; the run ended before the runtime answered it" };
	if (result.isError !== false) return { error: "the final yield was refused by the runtime; no earlier yield stands in for it" };
	const labels = last.arguments?.type;
	if (Array.isArray(labels) && labels.length > 0) return { error: `the final yield is an incremental section (${labels.join(", ")}), not a terminal report` };
	let data = last.arguments?.data;
	if (typeof data === "string") {
		try {
			data = JSON.parse(data);
		} catch {
			return { error: "the final yield's data is a string that is not JSON, so the runtime delivered no report object" };
		}
	}
	if (data === undefined || data === null) return { error: "the final yield carries no data" };
	const issues = checkReport(data);
	if (issues.length > 0) return { error: issues.join("; ") };
	return { report: data };
}

/**
 * Checker over a snapshot: a Map of change-relative path (`/`-separated) to file bytes. It reads no change file from disk,
 * so a caller that digests the same snapshot validates exactly the bytes it pins; a consultation record is checked against
 * the shipped template and its own record invariants, never against the architecture-oracle definition, which only
 * `--consultation-report` reads. `schemaVersion` is the project's installed `omp-gated` schema version
 * (`installedSchemaVersion`); from 2 on, design.md and its Verification plan are required; from 3 on, gate.md Depth
 * `risky` with class `none` is refused while the snapshot holds no review.md.
 */
export function validateOpenSpecFiles(snapshot, { schemaVersion = 0 } = {}) {
	const errors = [];
	const text = name => snapshot.get(name)?.toString("utf8");
	for (const file of ["proposal.md", "gate.md", "tasks.md"]) {
		if (!snapshot.has(file)) errors.push(`${file}: required regular file is missing`);
	}
	if (snapshot.has("proposal.md")) validateProposal(text("proposal.md"), errors);
	const specs = [...snapshot.keys()].filter(name => name.startsWith("specs/") && name.endsWith(".md")).sort();
	const texts = new Map(specs.map(file => [file, text(file)]));
	const skipSpecs = snapshot.has(".openspec.yaml") && parseSkipSpecs(text(".openspec.yaml"), errors);
	const hasRequirements = validateSpecs(specs, texts, skipSpecs, errors);
	if (snapshot.has("tasks.md")) validateTasks(text("tasks.md"), errors);
	if (snapshot.has("gate.md")) validateGate(text("gate.md"), hasRequirements, errors, { schemaVersion, inReview: snapshot.has(REVIEW_FILE) });
	if (snapshot.has("design.md"))
		validateVerificationPlan(text("design.md"), texts, gateClassification(snapshot).mandatory, riskyChange(snapshot), schemaVersion, errors);
	else if (schemaVersion >= 2)
		errors.push(`design.md: required under schema version ${schemaVersion}, it carries the ## Verification plan section`);
	if (snapshot.has(CONSULTATION_FILE)) validateConsultation(text(CONSULTATION_FILE), errors);
	if (snapshot.has(REPAIRS_FILE)) validateRepairs(text(REPAIRS_FILE), text("tasks.md"), errors);
	return errors;
}

export async function validateOpenSpecChange(changeDir) {
	const root = path.resolve(changeDir);
	const snapshot = new Map();
	for (const file of ["proposal.md", "design.md", "gate.md", "tasks.md", ".openspec.yaml", CONSULTATION_FILE, REVIEW_FILE, REPAIRS_FILE]) {
		if (await regularFile(path.join(root, file))) snapshot.set(file, await fs.readFile(path.join(root, file)));
	}
	for (const file of await markdownFiles(path.join(root, "specs"))) {
		snapshot.set(path.relative(root, file).split(path.sep).join("/"), await fs.readFile(file));
	}
	const errors = validateOpenSpecFiles(snapshot, { schemaVersion: installedSchemaVersion(root) });
	errors.push(...(await repairEvidenceErrors(snapshot, root)));
	return errors;
}

const REVIEW_FILE = "review.md";
// The checkbox of a line TASK_LINE counts as a tracked task, with everything before it kept.
const TASK_BOX = /^(\s*(?:[-*+]|\d{1,9}[.)])\s*)\[(?:\s*[^\]\s]?\s*\]|\s+\])/;

/**
 * The digest a review is bound to: the change folder's bundle without the review record and the consultation record,
 * neither of which the reviewers read, with every tracked task's checkbox reset to `[ ]`. Ticking tasks during apply
 * keeps the review valid. A repair recorded in repairs.md is undone first: each entry's row gets back its `Reviewed`
 * command when its Verify command is the entry's `Now`, and repairs.md leaves the bundle. Any other byte, file added or
 * file removed invalidates the review.
 */
export function reviewDigest(snapshot) {
	const reviewed = new Map(snapshot);
	reviewed.delete(REVIEW_FILE);
	reviewed.delete(CONSULTATION_FILE);
	const tasks = reviewed.get("tasks.md");
	if (tasks !== undefined) {
		const lines = tasks.toString("utf8").split("\n");
		const repairs = reviewed.get(REPAIRS_FILE);
		if (repairs !== undefined) {
			const rows = taskRows(lines);
			for (const { id, fields } of parseRepairs(repairs.toString("utf8"))) {
				const row = rows.get(id);
				const now = fields.get("Now");
				const before = fields.get("Reviewed");
				if (!row || now === undefined || before === undefined || row.verify !== now) continue;
				lines[row.index] = `${lines[row.index].slice(0, -(now.length + 2))}\`${before}\``;
			}
			reviewed.delete(REPAIRS_FILE);
		}
		const reset = lines.map(line => (TASK_LINE.test(line) ? line.replace(TASK_BOX, "$1[ ]") : line));
		reviewed.set("tasks.md", Buffer.from(reset.join("\n")));
	}
	return bundleDigest(buildBundle(reviewed));
}

/** gate.md's Depth and Mandatory class values with backticks stripped; empty when gate.md or the field is absent. */
function gateClassification(snapshot) {
	const gate = snapshot.get("gate.md");
	if (gate === undefined) return { depth: "", mandatory: "" };
	const gateContent = planContent(scanMarkdown(gate.toString("utf8")));
	const value = field => (topLevelField(gateContent, field).value ?? "").replace(/`/g, "").trim();
	return { depth: value("Depth"), mandatory: value("Mandatory class") };
}

/** Whether gate.md makes the change `risky`: Depth starting with risky, or a Mandatory class other than none. */
function riskyChange(snapshot) {
	const { depth, mandatory } = gateClassification(snapshot);
	return /^risky\b/.test(depth) || (mandatory !== "" && mandatory !== "none");
}

/** The trimmed body of the one top-level `## Blockers` section, or undefined when there is none or more than one. */
function blockersSection(content) {
	const lines = content.split("\n");
	const starts = lines.flatMap((line, index) => (/^##\s+Blockers\s*$/.test(line) ? [index] : []));
	if (starts.length !== 1) return undefined;
	const rest = lines.slice(starts[0] + 1);
	const end = rest.findIndex((line) => /^#{1,2}\s/.test(line));
	return (end === -1 ? rest : rest.slice(0, end)).join("\n").trim();
}

/** Checks review.md against the current digest; returns the defects and, when it passes, the line to print. */
export function checkReview(snapshot) {
	const errors = [];
	if (!snapshot.has(REVIEW_FILE)) return { errors: [`${REVIEW_FILE}: required regular file is missing; run the review`] };
	const content = planContent(scanMarkdown(snapshot.get(REVIEW_FILE).toString("utf8")));
	const values = new Map();
	for (const field of ["Verdict", "Reviewed digest", "Reviewer", "Round", "Override"]) {
		const found = topLevelField(content, field);
		if (found.count !== 1 || !found.value) {
			errors.push(`${REVIEW_FILE} ${field}: expected exactly one nonempty top-level bullet`);
			continue;
		}
		values.set(field, found.value.replace(/`/g, "").trim());
	}
	const verdict = values.get("Verdict");
	if (verdict !== undefined && verdict !== "OKAY" && verdict !== "REJECT")
		errors.push(`${REVIEW_FILE} Verdict: expected OKAY or REJECT, got ${verdict}`);
	const reviewedDigest = values.get("Reviewed digest");
	if (reviewedDigest !== undefined && !/^[0-9a-f]{64}$/.test(reviewedDigest))
		errors.push(`${REVIEW_FILE} Reviewed digest: expected the 64-hex digest printed by --digest`);
	const reviewer = values.get("Reviewer");
	if (reviewer !== undefined) {
		const [agent, ...ids] = reviewer.split(",").map((part) => part.trim());
		if (
			agent !== "plan-reviewer" ||
			ids.length === 0 ||
			!ids.every((id) => /^[A-Za-z0-9][\w.-]*$/.test(id)) ||
			new Set(ids).size !== ids.length
		)
			errors.push(
				`${REVIEW_FILE} Reviewer: expected plan-reviewer and the distinct subagent ids the task tool returned, in reviewer order (plan-reviewer, <id>[, <id>...])`,
			);
	}
	const round = values.get("Round");
	if (round !== undefined && !/^[1-9]\d*$/.test(round))
		errors.push(`${REVIEW_FILE} Round: expected a positive integer`);
	// A risky review runs both scopes in rounds 1 and 2; a record naming one reviewer there is a half-dispatched round.
	if (reviewer !== undefined && (round === "1" || round === "2")) {
		const risky = riskyChange(snapshot);
		const ids = reviewer
			.split(",")
			.slice(1)
			.map((part) => part.trim())
			.filter(Boolean);
		if (risky && ids.length < 2)
			errors.push(
				`${REVIEW_FILE} Reviewer: a risky round ${round} dispatches scope A and scope B; expected both subagent ids`,
			);
	}
	const override = values.get("Override");
	const overridden = override !== undefined && override.toLowerCase() !== "none";
	if (overridden && (valueDefect(override) || PLACEHOLDER.test(override)))
		errors.push(`${REVIEW_FILE} Override: none, or the user's reason in their words`);
	const blockers = blockersSection(content);
	if (blockers === undefined) errors.push(`${REVIEW_FILE} Blockers: expected exactly one "## Blockers" section`);
	else if (/^<[^>\n]*>$/.test(blockers))
		errors.push(`${REVIEW_FILE} Blockers: replace the template placeholder with the reviewer's blockers verbatim, or none`);
	else {
		const empty = blockers === "" || /^none\.?$/i.test(blockers.replace(/`/g, ""));
		if (verdict === "REJECT" && empty) errors.push(`${REVIEW_FILE} Blockers: a REJECT needs the reviewer's blockers verbatim`);
		else if (verdict === "OKAY" && !empty)
			errors.push(`${REVIEW_FILE} Blockers: an OKAY round has no blockers; expected none (an open confirmed finding makes the round REJECT)`);
	}
	if (snapshot.has(CONSULTATION_FILE)) {
		const record = planContent(scanMarkdown(snapshot.get(CONSULTATION_FILE).toString("utf8")));
		if ((topLevelField(record, "Status").value ?? "").replace(/`/g, "").trim() === "pending")
			errors.push(`${CONSULTATION_FILE}: the consultation is still pending; finish the consultation step of the review`);
	} else if (riskyChange(snapshot))
		errors.push(`${CONSULTATION_FILE}: required for a risky change; run the consultation step of the review, or record the user's skip`);
	if (errors.length > 0) return { errors };

	const current = reviewDigest(snapshot);
	if (reviewedDigest !== current)
		errors.push(
			`${REVIEW_FILE}: stale: the change changed after review (reviewed ${reviewedDigest}, current ${current}); re-run the review`,
		);
	if (verdict === "REJECT" && !overridden)
		errors.push(`${REVIEW_FILE} Verdict: REJECT without a user override; fix the blockers and re-run the review, or ask the user`);
	if (errors.length > 0) return { errors };
	return {
		errors,
		summary: verdict === "REJECT" ? `reviewed: REJECT overridden by the user: ${override}` : `reviewed: OKAY in round ${round}`,
	};
}

const USAGE =
	"usage: validate-openspec-change.mjs [--digest | --reviewed] <change-dir>\n       validate-openspec-change.mjs --consultation-report <session-file> <change-dir>";

async function main() {
	const args = process.argv.slice(2);
	if (args[0] === "--consultation-report") {
		if (args.length !== 3 || args.slice(1).some(arg => arg.startsWith("--"))) {
			console.error(USAGE);
			process.exitCode = 2;
			return;
		}
		const { report, error } = await consultationReport(args[1], args[2]);
		if (error !== undefined) {
			console.error(`consultation report: ${error}`);
			process.exitCode = 1;
			return;
		}
		console.log(JSON.stringify(report));
		return;
	}
	const mode = args[0] === "--digest" || args[0] === "--reviewed" ? args.shift() : undefined;
	if (args.length !== 1 || args[0].startsWith("--")) {
		console.error(USAGE);
		process.exitCode = 2;
		return;
	}
	const [changeDir] = args;
	if (mode === undefined) {
		const errors = await validateOpenSpecChange(changeDir);
		if (errors.length > 0) {
			for (const error of errors) console.error(error);
			process.exitCode = 1;
			return;
		}
		console.log("passed");
		return;
	}
	// One race-checked snapshot feeds the checks, the digest and the review record, so all three see the same bytes.
	let snapshot;
	try {
		snapshot = snapshotFolder(path.resolve(changeDir));
	} catch (error) {
		if (!(error instanceof FolderPlanError) && error?.code !== "ENOENT" && error?.code !== "ENOTDIR") throw error;
		console.error(error.message);
		process.exitCode = 1;
		return;
	}
	const errors = validateOpenSpecFiles(snapshot, { schemaVersion: installedSchemaVersion(changeDir) });
	if (mode === "--digest") {
		// A new review round reviews the repaired rows as they stand, so its digest must not undo them.
		if (snapshot.has(REPAIRS_FILE))
			errors.push(`${REPAIRS_FILE}: --digest refuses a folder with recorded repairs; a new review round reviews the repaired rows as they are, so delete ${REPAIRS_FILE} first`);
		if (errors.length === 0) console.log(reviewDigest(snapshot));
	} else {
		errors.push(...(await repairEvidenceErrors(snapshot, changeDir)));
		if (errors.length === 0) {
			const review = checkReview(snapshot);
			errors.push(...review.errors);
			if (review.summary) {
				console.log(review.summary);
				const repairs = snapshot.get(REPAIRS_FILE);
				for (const { id, fields } of repairs === undefined ? [] : parseRepairs(repairs.toString("utf8")))
					console.log(`repaired ${id}: \`${fields.get("Reviewed")}\` -> \`${fields.get("Now")}\``);
			}
		}
	}
	if (errors.length > 0) {
		for (const error of errors) console.error(error);
		process.exitCode = 1;
	}
}

// Node resolves the entry module's URL to its real path; a symlinked argv[1] (e.g. a linked agent dir) must too.
const entry = process.argv[1] ? await fs.realpath(process.argv[1]).catch(() => process.argv[1]) : "";
if (import.meta.url === pathToFileURL(entry).href) await main();
