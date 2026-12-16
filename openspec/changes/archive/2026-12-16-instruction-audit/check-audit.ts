#!/usr/bin/env bun
/**
 * Deterministic checker for docs/roadmap-unhobbling/s6-audit.md (OpenSpec change instruction-audit).
 *
 *   bun check-audit.ts check [--ids A-01,B-07]
 *   bun check-audit.ts selftest
 */
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { $, Glob } from "bun";
import { Lexer, type Token, type Tokens } from "@oh-my-pi/pi-utils/marked";
import { scanMarkdown } from "../../../team-config/agent/skills/review-work/scripts/plan-contract.mjs";

const RECORD = "docs/roadmap-unhobbling/s6-audit.md";
const AUDIT_DIR = "openspec/changes/instruction-audit/audit";
const BOUNDARY = [
	"team-config/agent/rules/destructive-git-consent.md",
	"team-config/agent/rules/ui-automation-credentials.md",
	"team-config/agent/rules/worktrees.md",
	"team-config/agent/rules/merge-gate-proof.md",
];
const SCOPE_INCLUDE = [
	"AGENTS.md",
	"team-config/agent/AGENTS.md",
	"team-config/agent/rules/*.md",
	"team-config/agent/agents/*.md",
	"team-config/agent/commands/opsx-*.md",
	"team-config/agent/skills/**/*.md",
	"team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml",
	"team-config/agent/skills/review-work/openspec/config.yaml",
].map(p => new Glob(p));
const SCOPE_EXCLUDE = ["team-config/agent/skills/angular-developer/**", "team-config/agent/skills/frontend/references/**"].map(
	p => new Glob(p),
);
const UPSTREAM_FILES = [new Glob("AGENTS.md"), new Glob("team-config/agent/commands/opsx-*.md")];
const CHECK_NAMES = ["boundary", "findings", "applied", "kept", "decision"] as const;
type CheckName = (typeof CHECK_NAMES)[number];
const ID_PATTERN = /^[A-GM]-\d\d$/;
const OBLIGATION = /\b(MUST|NEVER)\b/;
const NONE = "(none)";
const MAX_REASONS = 25;

interface ScanLine {
	text: string;
	content: boolean;
}
interface CheckResult {
	name: CheckName;
	reasons: string[];
}
interface Table {
	section: string;
	header: string[];
	rows: string[][];
}
interface AuditRecord {
	findings: { id: string; disposition: string; reason: string }[];
	applied: { id: string; file: string; removed: string; added: string }[];
	kept: { file: string; clause: string; when: string; why: string; owner: string }[];
	decisionLines: string[];
	baseLines: string[];
}
interface Context {
	root: string;
	base: string | undefined;
	baseError: string | undefined;
	mergeBase: string | undefined;
	record: AuditRecord | undefined;
	recordError: string | undefined;
	ids: Set<string> | undefined;
}

const collapse = (s: string): string => s.replace(/\s+/g, " ");
const norm = (s: string): string => collapse(s).trim();
const inScope = (file: string): boolean =>
	SCOPE_INCLUDE.some(g => g.match(file)) && !SCOPE_EXCLUDE.some(g => g.match(file));
const stripTicks = (s: string): string => {
	const t = s.trim();
	return t.length > 1 && t.startsWith("`") && t.endsWith("`") ? t.slice(1, -1).trim() : t;
};

async function git(root: string, args: string[]): Promise<{ code: number; out: string }> {
	const r = await $`git -C ${root} ${args}`.quiet().nothrow();
	return { code: r.exitCode, out: r.stdout.toString() };
}

async function readText(file: string): Promise<string | undefined> {
	const f = Bun.file(file);
	return (await f.exists()) ? await f.text() : undefined;
}

function tablesOf(text: string): Table[] {
	const tables: Table[] = [];
	let section = "";
	for (const token of Lexer.lex(text) as Token[]) {
		if (token.type === "heading") {
			const h = token as Tokens.Heading;
			if (h.depth === 2) section = h.text.trim();
		} else if (token.type === "table") {
			const t = token as Tokens.Table;
			tables.push({
				section,
				header: t.header.map(c => c.text.trim()),
				rows: t.rows.map(r => r.map(c => c.text.trim())),
			});
		}
	}
	return tables;
}

const sameHeader = (a: string[], b: string[]): boolean =>
	a.length === b.length && a.every((c, i) => c.toLowerCase() === b[i].toLowerCase());

function parseRecord(text: string): AuditRecord {
	const tables = tablesOf(text);
	const pick = (header: string[]): string[][] =>
		tables.filter(t => sameHeader(t.header, header)).flatMap(t => t.rows.filter(r => r.length === header.length));
	const lines = scanMarkdown(text) as ScanLine[];
	const baseLines: string[] = [];
	const decisionLines: string[] = [];
	let section = "";
	for (const line of lines) {
		if (!line.content) continue;
		if (/^## /.test(line.text)) section = line.text.slice(3).trim();
		if (section === "Inputs" && /^Base commit:/.test(line.text)) baseLines.push(line.text);
		if (/^Decision:/.test(line.text)) decisionLines.push(line.text);
	}
	return {
		baseLines,
		decisionLines,
		findings: pick(["ID", "Disposition", "Reason"]).map(([id, disposition, reason]) => ({ id, disposition, reason })),
		applied: pick(["ID", "File", "Removed", "New"]).map(([id, file, removed, added]) => ({
			id,
			file: stripTicks(file),
			removed,
			added,
		})),
		kept: pick(["File", "Clause", "When", "Why", "Owner"]).map(([file, clause, when, why, owner]) => ({
			file: stripTicks(file),
			clause,
			when,
			why,
			owner,
		})),
	};
}

async function reportIds(root: string): Promise<{ ids: Set<string>; problems: string[] }> {
	const ids = new Set<string>();
	const problems: string[] = [];
	const files = (await Array.fromAsync(new Glob(`${AUDIT_DIR}/[A-G]-*.md`).scan({ cwd: root }))).sort();
	if (files.length === 0) problems.push(`no area reports under ${AUDIT_DIR}`);
	for (const file of files) {
		const text = await Bun.file(path.join(root, file)).text();
		for (const t of tablesOf(text)) {
			if (t.header[0] !== "ID") continue;
			for (const row of t.rows) {
				const id = stripTicks(row[0] ?? "");
				if (!ID_PATTERN.test(id) || id.startsWith("M-")) problems.push(`${file}: invalid finding ID '${id}'`);
				else ids.add(id);
			}
		}
	}
	return { ids, problems };
}

async function dispositionMap(root: string): Promise<Map<string, string> | undefined> {
	const text = await readText(path.join(root, AUDIT_DIR, "dispositions.md"));
	if (text === undefined) return undefined;
	const map = new Map<string, string>();
	for (const t of tablesOf(text)) {
		const col = t.header.indexOf("Disposition");
		if (t.header[0] !== "ID" || col < 0) continue;
		for (const row of t.rows) map.set(stripTicks(row[0]), row[col] ?? "");
	}
	return map;
}

function capped(reasons: string[]): string[] {
	return reasons.length > MAX_REASONS
		? [...reasons.slice(0, MAX_REASONS), `(+${reasons.length - MAX_REASONS} more)`]
		: reasons;
}

async function checkBoundary(ctx: Context): Promise<string[]> {
	if (!ctx.mergeBase) return ["no merge base of HEAD and main"];
	const r = await git(ctx.root, ["diff", "--quiet", ctx.mergeBase, "--", ...BOUNDARY]);
	if (r.code === 0) return [];
	const names = await git(ctx.root, ["diff", "--name-only", ctx.mergeBase, "--", ...BOUNDARY]);
	const changed = names.out.split("\n").filter(Boolean);
	return [`boundary rules differ from merge-base: ${changed.length ? changed.join(", ") : `git diff exit ${r.code}`}`];
}

async function checkFindings(ctx: Context, record: AuditRecord): Promise<string[]> {
	const reasons: string[] = [];
	const { ids, problems } = await reportIds(ctx.root);
	reasons.push(...problems);
	const dispositions = await dispositionMap(ctx.root);
	if (!dispositions) return [...reasons, `${AUDIT_DIR}/dispositions.md missing`];
	const rows = new Map<string, { disposition: string; reason: string }[]>();
	for (const f of record.findings) rows.set(f.id, [...(rows.get(f.id) ?? []), f]);
	for (const id of [...ids].sort()) {
		const mine = rows.get(id) ?? [];
		if (mine.length === 0) reasons.push(`${id}: no Findings row`);
		else if (mine.length > 1) reasons.push(`${id}: ${mine.length} Findings rows`);
		else {
			const want = dispositions.get(id);
			if (want === undefined) reasons.push(`${id}: not in dispositions.md`);
			else if (mine[0].disposition !== want)
				reasons.push(`${id}: disposition '${mine[0].disposition}' differs from dispositions.md '${want}'`);
			if (!mine[0].reason.trim()) reasons.push(`${id}: empty reason`);
		}
	}
	for (const [id, mine] of rows) {
		if (ids.has(id)) continue;
		if (!ID_PATTERN.test(id)) reasons.push(`${id}: invalid ID`);
		else if (!id.startsWith("M-")) reasons.push(`${id}: not in any area report`);
		else {
			if (mine.length > 1) reasons.push(`${id}: ${mine.length} Findings rows`);
			if (mine[0].disposition !== "applied") reasons.push(`${id}: M finding must be applied`);
			if (!mine[0].reason.trim()) reasons.push(`${id}: empty reason`);
		}
	}
	return reasons;
}

async function checkApplied(ctx: Context, record: AuditRecord, base: string): Promise<string[]> {
	const reasons: string[] = [];
	const dispositions = await dispositionMap(ctx.root);
	const dispositionOf = new Map<string, string>(dispositions ?? []);
	for (const f of record.findings) dispositionOf.set(f.id, f.disposition);
	const wanted = ctx.ids ? [...ctx.ids] : [...dispositionOf.keys()];
	const applied = wanted.filter(id => dispositionOf.get(id) === "applied").sort();
	for (const id of wanted) if (!dispositionOf.has(id)) reasons.push(`${id}: unknown finding`);
	const appliedSet = new Set(applied);
	for (const row of record.applied) {
		if (ctx.ids && !ctx.ids.has(row.id)) continue;
		if (!appliedSet.has(row.id)) reasons.push(`${row.id}: Applied texts row for a finding that is not applied`);
	}
	const headCache = new Map<string, string | undefined>();
	const baseCache = new Map<string, string | undefined>();
	for (const id of applied) {
		const rows = record.applied.filter(r => r.id === id);
		if (rows.length === 0) reasons.push(`${id}: no Applied texts row`);
		for (const row of rows) {
			const tag = `${id} ${row.file}`;
			if (!inScope(row.file)) {
				reasons.push(`${tag}: file not in scope`);
				continue;
			}
			if (!headCache.has(row.file)) headCache.set(row.file, await readText(path.join(ctx.root, row.file)));
			if (!baseCache.has(row.file)) {
				const r = await git(ctx.root, ["show", `${base}:${row.file}`]);
				baseCache.set(row.file, r.code === 0 ? r.out : undefined);
			}
			const head = headCache.get(row.file);
			const old = baseCache.get(row.file);
			const removed = row.removed === NONE ? undefined : norm(row.removed);
			const added = row.added === NONE ? undefined : norm(row.added);
			if (removed === undefined && added === undefined) {
				reasons.push(`${tag}: Removed and New are both ${NONE}`);
				continue;
			}
			if (head === undefined) {
				reasons.push(`${tag}: file missing at head`);
				continue;
			}
			const headC = collapse(head);
			if (removed !== undefined) {
				if (old === undefined) reasons.push(`${tag}: file absent at base ${base.slice(0, 10)}`);
				else if (!collapse(old).includes(removed)) reasons.push(`${tag}: Removed text absent at base`);
				const rest = added === undefined ? headC : headC.split(added).join("");
				if (rest.includes(removed)) reasons.push(`${tag}: Removed text still present at head`);
			}
			if (added !== undefined && !headC.includes(added)) reasons.push(`${tag}: New text absent at head`);
		}
	}
	return reasons;
}

function sectionsOf(file: string, text: string): { lines: string[]; sectionOf: (i: number) => string } {
	const lines = text.split("\n");
	const starts: number[] = [];
	if (file.endsWith(".yaml")) {
		lines.forEach((l, i) => {
			if (/^\S/.test(l) || /^ {2}- id:/.test(l)) starts.push(i);
		});
	} else {
		const scanned = scanMarkdown(text) as ScanLine[];
		scanned.forEach((l, i) => {
			if (l.content && /^ {0,3}#{1,6}(\s|$)/.test(l.text)) starts.push(i);
		});
	}
	return {
		lines,
		sectionOf(i: number): string {
			let s = -1;
			let e = lines.length;
			for (const start of starts) {
				if (start <= i) s = start;
				else {
					e = start;
					break;
				}
			}
			return lines.slice(Math.max(s, 0), e).join("\n");
		},
	};
}

async function scopeFiles(root: string): Promise<string[]> {
	const found = new Set<string>();
	for (const g of SCOPE_INCLUDE) for await (const f of g.scan({ cwd: root, onlyFiles: true })) if (inScope(f)) found.add(f);
	return [...found].sort();
}

async function checkKept(ctx: Context, record: AuditRecord): Promise<string[]> {
	const reasons: string[] = [];
	const matched = new Set<number>();
	for (const file of await scopeFiles(ctx.root)) {
		const text = await Bun.file(path.join(ctx.root, file)).text();
		const { lines, sectionOf } = sectionsOf(file, text);
		lines.forEach((line, i) => {
			if (!OBLIGATION.test(line)) return;
			const flat = norm(line);
			const rows = record.kept
				.map((r, idx) => ({ r, idx }))
				.filter(({ r }) => r.file === file && norm(r.clause) !== "" && flat.includes(norm(r.clause)));
			if (rows.length === 0) {
				reasons.push(`${file}:${i + 1}: MUST/NEVER line without a kept row`);
				return;
			}
			const section = collapse(sectionOf(i));
			for (const { r, idx } of rows) {
				matched.add(idx);
				if (r.owner !== "fork") continue;
				for (const [label, value] of [
					["When", r.when],
					["Why", r.why],
				] as const) {
					const v = norm(value);
					if (!v || v.toLowerCase() === "missing") reasons.push(`${file}:${i + 1}: fork row has no ${label}`);
					else if (!section.includes(v)) reasons.push(`${file}:${i + 1}: ${label} '${v.slice(0, 40)}' not in its section`);
				}
			}
		});
	}
	record.kept.forEach((r, idx) => {
		if (!["fork", "upstream", "boundary"].includes(r.owner)) reasons.push(`${r.file} '${r.clause.slice(0, 40)}': owner '${r.owner}' invalid`);
		else if (r.owner === "upstream" && !UPSTREAM_FILES.some(g => g.match(r.file)))
			reasons.push(`${r.file}: owner upstream not allowed here`);
		else if (r.owner === "boundary" && !BOUNDARY.includes(r.file)) reasons.push(`${r.file}: owner boundary not allowed here`);
		if (!matched.has(idx)) reasons.push(`${r.file}: kept row '${r.clause.slice(0, 40)}' matches no line`);
	});
	return reasons;
}

function checkDecision(record: AuditRecord): string[] {
	const n = record.decisionLines.length;
	if (n !== 1) return [`${n} Decision lines, expected exactly 1`];
	return /^Decision: (adopt|reject|no decision) \(.+\)$/.test(record.decisionLines[0]) ? [] : [`malformed Decision line: ${record.decisionLines[0]}`];
}

async function loadContext(root: string, ids: Set<string> | undefined): Promise<Context> {
	const ctx: Context = {
		root,
		ids,
		base: undefined,
		baseError: undefined,
		mergeBase: undefined,
		record: undefined,
		recordError: undefined,
	};
	const mb = await git(root, ["merge-base", "HEAD", "main"]);
	if (mb.code === 0) ctx.mergeBase = mb.out.trim();
	const text = await readText(path.join(root, RECORD));
	if (text === undefined) {
		ctx.recordError = `${RECORD} missing`;
		ctx.baseError = ctx.recordError;
		return ctx;
	}
	ctx.record = parseRecord(text);
	const m = ctx.record.baseLines.map(l => /^Base commit:\s*([0-9a-f]{40})\s*$/.exec(l)?.[1]);
	if (m.length === 0) ctx.baseError = "no 'Base commit:' line in ## Inputs";
	else if (m.length > 1 || !m[0]) ctx.baseError = "malformed or repeated 'Base commit:' line";
	else {
		const anc = await git(root, ["merge-base", "--is-ancestor", m[0], "HEAD"]);
		if (anc.code === 0) ctx.base = m[0];
		else {
			ctx.baseError = `base ${m[0].slice(0, 10)} is not an ancestor of HEAD`;
			ctx.base = undefined;
		}
	}
	return ctx;
}

export async function runChecks(root: string, ids?: Set<string>): Promise<{ header: string[]; results: CheckResult[] }> {
	const ctx = await loadContext(root, ids);
	const baseText = ctx.record?.baseLines.map(l => l.replace(/^Base commit:\s*/, "")).join(", ");
	const header = [`base ${ctx.base ?? baseText ?? "(none)"}`, `merge-base ${ctx.mergeBase ?? "(none)"}`];
	const names: readonly CheckName[] = ids ? ["boundary", "applied"] : CHECK_NAMES;
	const results: CheckResult[] = [];
	for (const name of names) {
		let reasons: string[];
		if (!ctx.record || !ctx.base) reasons = [ctx.baseError ?? ctx.recordError ?? "no recorded base"];
		else if (name === "boundary") reasons = await checkBoundary(ctx);
		else if (name === "findings") reasons = await checkFindings(ctx, ctx.record);
		else if (name === "applied") reasons = await checkApplied(ctx, ctx.record, ctx.base);
		else if (name === "kept") reasons = await checkKept(ctx, ctx.record);
		else reasons = checkDecision(ctx.record);
		results.push({ name, reasons: capped(reasons) });
	}
	return { header, results };
}

const formatResult = (r: CheckResult): string => (r.reasons.length === 0 ? `ok ${r.name}` : `FAIL ${r.name}: ${r.reasons.join("; ")}`);

async function topLevel(cwd: string): Promise<string> {
	const r = await git(cwd, ["rev-parse", "--show-toplevel"]);
	if (r.code !== 0) throw new Error(`not inside a git repository: ${cwd}`);
	return r.out.trim();
}

async function runCheck(argv: string[]): Promise<number> {
	let ids: Set<string> | undefined;
	const at = argv.indexOf("--ids");
	if (at >= 0) {
		const value = argv[at + 1];
		if (!value) throw new Error("--ids needs a comma-separated list");
		ids = new Set(value.split(",").map(s => s.trim()).filter(Boolean));
	}
	const { header, results } = await runChecks(await topLevel(process.cwd()), ids);
	for (const line of header) console.log(line);
	for (const r of results) console.log(formatResult(r));
	return results.every(r => r.reasons.length === 0) ? 0 : 1;
}

// ---- selftest ----

const FILES = {
	sample: "team-config/agent/rules/sample.md",
	skill: "team-config/agent/skills/demo/SKILL.md",
	config: "team-config/agent/skills/review-work/openspec/config.yaml",
	agents: "AGENTS.md",
	worktrees: "team-config/agent/rules/worktrees.md",
	dispositions: `${AUDIT_DIR}/dispositions.md`,
	report: `${AUDIT_DIR}/A-rules.md`,
};

const SAMPLE_BASE = `# Sample

Applies when editing code. Reason: the tests catch regressions.

Old wording that is wasteful.

You MUST run the tests.
`;
const SAMPLE_HEAD = SAMPLE_BASE.replace("Old wording that is wasteful.", "New wording.");

const BASE_FILES: Record<string, string> = {
	[FILES.sample]: SAMPLE_BASE,
	[FILES.skill]: "# Demo skill\n\nNothing to see.\n",
	[FILES.config]: "schema: demo\nrules:\n  - id: one\n    text: Applies when planning; you MUST list tasks. Reason: reviewers read them.\n",
	[FILES.agents]: "# Root\n\nNEVER mind upstream. You MUST read this.\n",
	[FILES.worktrees]: "# Worktrees\n\nYou MUST use a worktree.\n",
	"team-config/agent/rules/destructive-git-consent.md": "# Consent\n\nAsk first.\n",
	"team-config/agent/rules/ui-automation-credentials.md": "# Credentials\n\nNo secrets.\n",
	"team-config/agent/rules/merge-gate-proof.md": "# Proof\n\nShow proof.\n",
	[FILES.report]: "# Area A\n\n## Findings\n\n| ID | Location | Action |\n|---|---|---|\n| A-01 | sample.md:5 | rewrite |\n| A-02 | sample.md:7 | remove |\n",
	[FILES.dispositions]:
		"# Dispositions\n\n| ID | Report | Confidence | Action | Owner | Disposition | Reason |\n|---|---|---|---|---|---|---|\n| A-01 | `a` | High | rewrite | fork | applied | wasteful |\n| A-02 | `a` | Low | remove | fork | rejected | keeps its value |\n",
};

interface Fixture {
	name: string;
	/** Files rewritten on the branch after the base commit. */
	head?: Record<string, string>;
	/** Transform of the record text; `{BASE}` is replaced by the base commit first. */
	record?: (text: string) => string;
	/** `merged`: branch merged into main, check on main; `main-boundary`: main edits a boundary rule, merged into the branch. */
	topology?: "merged" | "main-boundary";
	/** Check names expected to FAIL; `all` for every check. */
	fails: readonly CheckName[] | "all";
}

const KEPT_ROWS = [
	["team-config/agent/rules/sample.md", "You MUST run the tests.", "Applies when editing code", "the tests catch regressions", "fork"],
	[FILES.config, "you MUST list tasks", "Applies when planning", "reviewers read them", "fork"],
	[FILES.agents, "NEVER mind upstream", "n/a", "n/a", "upstream"],
	[FILES.agents, "You MUST read this", "n/a", "n/a", "upstream"],
	[FILES.worktrees, "You MUST use a worktree", "n/a", "n/a", "boundary"],
] as const;

function recordText(): string {
	const row = (cells: readonly string[]): string => `| ${cells.map(c => c.replace(/\|/g, "\\|")).join(" | ")} |`;
	return [
		"# Audit record",
		"",
		"## Inputs",
		"",
		"Base commit: {BASE}",
		"",
		"## Numbers",
		"",
		"none",
		"",
		"## Findings",
		"",
		"| ID | Disposition | Reason |",
		"|---|---|---|",
		row(["A-01", "applied", "wasteful"]),
		row(["A-02", "rejected", "keeps its value"]),
		"",
		"## Applied texts",
		"",
		"| ID | File | Removed | New |",
		"|---|---|---|---|",
		row(["A-01", `\`${FILES.sample}\``, "Old wording that is wasteful.", "New wording."]),
		"",
		"## Kept MUST and NEVER",
		"",
		"| File | Clause | When | Why | Owner |",
		"|---|---|---|---|---|",
		...KEPT_ROWS.map(r => row(r)),
		"",
		"Decision: adopt (checked)",
		"",
	].join("\n");
}

const replaceOnce = (text: string, from: string, to: string): string => {
	if (!text.includes(from)) throw new Error(`fixture bug: '${from}' not in record`);
	return text.replace(from, to);
};

const FIXTURES: Fixture[] = [
	{ name: "passing", fails: [] },
	{ name: "branch merged into main", topology: "merged", fails: [] },
	{ name: "main changed a boundary rule and merged into the branch", topology: "main-boundary", fails: [] },
	{ name: "no Base commit line", record: t => replaceOnce(t, "Base commit: {BASE}", "The base is unknown."), fails: "all" },
	{ name: "changed byte in worktrees.md", head: { [FILES.worktrees]: "# Worktrees\n\nYou MUST use a worktree.\n\n" }, fails: ["boundary"] },
	{ name: "finding without record row", record: t => replaceOnce(t, "| A-02 | rejected | keeps its value |\n", ""), fails: ["findings"] },
	{
		name: "disposition differs from dispositions.md",
		record: t => replaceOnce(t, "| A-02 | rejected |", "| A-02 | applied |"),
		fails: ["findings", "applied"],
	},
	{ name: "unknown finding ID", record: t => replaceOnce(t, "| A-02 | rejected | keeps its value |", "| A-02 | rejected | keeps its value |\n| A-09 | rejected | invented |"), fails: ["findings"] },
	{
		name: "applied finding whose Removed text is still present",
		head: { [FILES.sample]: SAMPLE_HEAD.replace("New wording.", "New wording.\n\nOld wording that is wasteful.") },
		fails: ["applied"],
	},
	{ name: "Removed text absent at base", record: t => replaceOnce(t, "| Old wording that is wasteful. |", "| Text that never existed. |"), fails: ["applied"] },
	{ name: "New text missing", head: { [FILES.sample]: SAMPLE_BASE.replace("Old wording that is wasteful.\n\n", "") }, fails: ["applied"] },
	{ name: "MUST line without kept row", head: { [FILES.skill]: "# Demo skill\n\nYou NEVER skip it.\n" }, fails: ["kept"] },
	{
		name: "fork row whose Why is not in its section",
		record: t => replaceOnce(t, "the tests catch regressions", "because of an invented reason"),
		fails: ["kept"],
	},
	{
		name: "upstream row on a rule file",
		record: t => replaceOnce(t, "| fork |\n| team-config/agent/skills/review-work/openspec/config.yaml", "| upstream |\n| team-config/agent/skills/review-work/openspec/config.yaml"),
		fails: ["kept"],
	},
	{
		name: "kept row that matches no line",
		record: t => replaceOnce(t, "\n\nDecision:", `\n| ${FILES.sample} | You MUST nothing | a | b | fork |\n\nDecision:`),
		fails: ["kept"],
	},
	{ name: "two Decision lines", record: t => `${t}\nDecision: reject (second)\n`, fails: ["decision"] },
];

async function writeAll(root: string, files: Record<string, string>): Promise<void> {
	for (const [file, content] of Object.entries(files)) await Bun.write(path.join(root, file), content);
}

async function gitOk(root: string, args: string[]): Promise<string> {
	const r = await git(root, ["-c", "user.name=selftest", "-c", "user.email=selftest@example.invalid", "-c", "commit.gpgsign=false", ...args]);
	if (r.code !== 0) throw new Error(`git ${args.join(" ")} failed (${r.code}) in ${root}: ${r.out}`);
	return r.out.trim();
}

async function commitAll(root: string, message: string): Promise<string> {
	await gitOk(root, ["add", "-A"]);
	await gitOk(root, ["commit", "-q", "-m", message]);
	return gitOk(root, ["rev-parse", "HEAD"]);
}

async function runFixture(fx: Fixture): Promise<string[]> {
	const root = await fs.mkdtemp(path.join(os.tmpdir(), "s6-audit-selftest-"));
	try {
		await gitOk(root, ["init", "-q", "-b", "main"]);
		await writeAll(root, BASE_FILES);
		const base = await commitAll(root, "base");
		await gitOk(root, ["checkout", "-q", "-b", "work"]);
		await writeAll(root, { [FILES.sample]: SAMPLE_HEAD, ...fx.head });
		const record = (fx.record ?? (t => t))(recordText()).replace("{BASE}", base);
		await Bun.write(path.join(root, RECORD), record);
		await commitAll(root, "work");
		if (fx.topology === "merged") {
			await gitOk(root, ["checkout", "-q", "main"]);
			await gitOk(root, ["merge", "-q", "--no-ff", "-m", "merge work", "work"]);
		} else if (fx.topology === "main-boundary") {
			await gitOk(root, ["checkout", "-q", "main"]);
			await Bun.write(path.join(root, FILES.worktrees), "# Worktrees\n\nYou MUST use a worktree.\n\nChanged on main.\n");
			await commitAll(root, "main changes a boundary rule");
			await gitOk(root, ["checkout", "-q", "work"]);
			await gitOk(root, ["merge", "-q", "--no-ff", "-m", "merge main", "main"]);
		}
		const { results } = await runChecks(root);
		const expectedFail = new Set<CheckName>(fx.fails === "all" ? CHECK_NAMES : fx.fails);
		const problems: string[] = [];
		for (const r of results) {
			const failed = r.reasons.length > 0;
			if (failed !== expectedFail.has(r.name))
				problems.push(`${r.name} expected ${expectedFail.has(r.name) ? "FAIL" : "ok"}, got ${formatResult(r)}`);
		}
		return problems;
	} finally {
		await fs.rm(root, { recursive: true, force: true });
	}
}

async function runSelftest(): Promise<number> {
	let bad = 0;
	for (const fx of FIXTURES) {
		let problems: string[];
		try {
			problems = await runFixture(fx);
		} catch (err) {
			problems = [`fixture error: ${err instanceof Error ? err.message : String(err)}`];
		}
		if (problems.length === 0) console.log(`ok ${fx.name}`);
		else {
			bad++;
			console.log(`FAIL ${fx.name}: ${problems.join("; ")}`);
		}
	}
	return bad === 0 ? 0 : 1;
}

if (import.meta.main) {
	const [mode, ...rest] = process.argv.slice(2);
	if (mode === "check") process.exit(await runCheck(rest));
	else if (mode === "selftest") process.exit(await runSelftest());
	else {
		console.error("usage: bun check-audit.ts check [--ids A-01,B-07] | selftest");
		process.exit(2);
	}
}
