/**
 * Obligation check for fork-owned team instruction text (openspec change instruction-writing-guidance, design
 * Decision 2; check 4 `kept` of the archived instruction-audit checker made permanent). Every line in scope holding the
 * all-caps word MUST or NEVER needs a row in the ledger obligations.md beside this file; a fork row quotes the text of
 * the line's own section that says when the obligation applies and why.
 *
 * Lives outside agent/ so the installer never ships it into ~/.omp/agent. Run: bun run test:team-config
 */
import { describe, expect, it } from "bun:test";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { Glob } from "bun";
import { isEnoent } from "@oh-my-pi/pi-utils";
import { Lexer, type Token, type Tokens } from "@oh-my-pi/pi-utils/marked";
import { scanMarkdown } from "../agent/skills/review-work/scripts/plan-contract.mjs";

const REPO_ROOT = path.resolve(import.meta.dir, "../..");
const LEDGER = "team-config/tests/obligations.md";
const LEDGER_HEADER = ["file", "clause", "when", "why", "owner"];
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
const OBLIGATION = /\b(MUST|NEVER)\b/;
const FIX_HINT = `its section needs the condition and the reason, and ${LEDGER} a row quoting them`;

interface ScanLine {
	text: string;
	content: boolean;
}
interface LedgerRow {
	file: string;
	clause: string;
	when: string;
	why: string;
	owner: string;
}

const collapse = (s: string): string => s.replace(/\s+/g, " ");
const norm = (s: string): string => collapse(s).trim();
const rowLabel = (r: LedgerRow): string => `${LEDGER} row ${r.file} '${r.clause.slice(0, 50)}'`;

function parseLedger(text: string): LedgerRow[] | undefined {
	const tables = (Lexer.lex(text) as Token[]).filter((t): t is Tokens.Table => t.type === "table");
	const table = tables.find(
		t => t.header.length === LEDGER_HEADER.length && t.header.every((c, i) => c.text.trim().toLowerCase() === LEDGER_HEADER[i]),
	);
	if (!table) return undefined;
	return table.rows.map(cells => {
		const [file, clause, when, why, owner] = cells.map(c => c.text.trim());
		// The File cell is a code span in the ledger; the Clause keeps its backticks, as the line does.
		return { file: file.replace(/^`(.*)`$/, "$1").trim(), clause, when, why, owner };
	});
}

/** Markdown: a section runs from an ATX heading outside fenced code to the next. YAML: between column-0 keys and `  - id:` items. */
function sectionsOf(file: string, text: string): { lines: string[]; sectionOf: (i: number) => string } {
	const lines = text.split("\n");
	const starts: number[] = [];
	if (file.endsWith(".yaml")) {
		lines.forEach((l, i) => {
			if (/^\S/.test(l) || /^ {2}- id:/.test(l)) starts.push(i);
		});
	} else {
		(scanMarkdown(text) as ScanLine[]).forEach((l, i) => {
			if (l.content && /^ {0,3}#{1,6}(\s|$)/.test(l.text)) starts.push(i);
		});
	}
	return {
		lines,
		sectionOf(i: number): string {
			let s = 0;
			let e = lines.length;
			for (const start of starts) {
				if (start <= i) s = start;
				else {
					e = start;
					break;
				}
			}
			return lines.slice(s, e).join("\n");
		},
	};
}

async function scopeFiles(root: string): Promise<string[]> {
	const found = new Set<string>();
	for (const g of SCOPE_INCLUDE) {
		for await (const f of g.scan({ cwd: root, onlyFiles: true })) {
			if (!SCOPE_EXCLUDE.some(x => x.match(f))) found.add(f);
		}
	}
	return [...found].sort();
}

/** Every problem of the tree under `root` against the ledger text; empty when the tree passes. */
async function checkObligations(root: string, ledgerText: string | undefined): Promise<string[]> {
	if (ledgerText === undefined) return [`${LEDGER} is missing`];
	const ledger = parseLedger(ledgerText);
	if (!ledger) return [`${LEDGER} has no | File | Clause | When | Why | Owner | table`];
	const problems: string[] = [];
	const matched = new Set<number>();
	for (const file of await scopeFiles(root)) {
		const { lines, sectionOf } = sectionsOf(file, await Bun.file(path.join(root, file)).text());
		lines.forEach((line, i) => {
			if (!OBLIGATION.test(line)) return;
			const at = `${file}:${i + 1}`;
			const flat = norm(line);
			const rows = ledger
				.map((r, idx) => ({ r, idx }))
				.filter(({ r }) => r.file === file && norm(r.clause) !== "" && flat.includes(norm(r.clause)));
			if (rows.length === 0) {
				problems.push(`${at}: all-caps MUST/NEVER without a ledger row; ${FIX_HINT}`);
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
					if (!v || v === "-" || v.toLowerCase() === "missing") {
						problems.push(`${at}: ${rowLabel(r)} has no ${label}; ${FIX_HINT}`);
					} else if (!section.includes(v)) {
						problems.push(`${at}: ${rowLabel(r)}: ${label} '${v.slice(0, 50)}' is not in the line's section; ${FIX_HINT}`);
					}
				}
			}
		});
	}
	ledger.forEach((r, idx) => {
		if (!["fork", "upstream", "boundary"].includes(r.owner)) {
			problems.push(`${rowLabel(r)}: owner '${r.owner}' is not fork, upstream or boundary`);
		} else if (r.owner === "upstream" && !UPSTREAM_FILES.some(g => g.match(r.file))) {
			problems.push(`${rowLabel(r)}: owner upstream is allowed only for root AGENTS.md and commands/opsx-*.md`);
		} else if (r.owner === "boundary" && !BOUNDARY.includes(r.file)) {
			problems.push(`${rowLabel(r)}: owner boundary is allowed only for the four boundary rules`);
		}
		if (!matched.has(idx)) problems.push(`${rowLabel(r)} matches no MUST/NEVER line; drop or correct the row`);
	});
	return problems;
}

async function readLedger(root: string): Promise<string | undefined> {
	try {
		return await Bun.file(path.join(root, LEDGER)).text();
	} catch (err) {
		if (isEnoent(err)) return undefined;
		throw err;
	}
}

const RULE = "team-config/agent/rules/demo.md";
const ledgerOf = (...rows: string[]): string =>
	["| File | Clause | When | Why | Owner |", "|---|---|---|---|---|", ...rows].join("\n");

async function checkFixture(files: Record<string, string>, ledger: string): Promise<string[]> {
	const root = await fs.mkdtemp(path.join(os.tmpdir(), "obligations-"));
	try {
		for (const [file, content] of Object.entries(files)) await Bun.write(path.join(root, file), content);
		return await checkObligations(root, ledger);
	} finally {
		await fs.rm(root, { recursive: true, force: true });
	}
}

describe("fork-owned obligations", () => {
	it("the shipped tree matches the shipped ledger", async () => {
		expect(await checkObligations(REPO_ROOT, await readLedger(REPO_ROOT))).toEqual([]);
	});

	it("a reasoned obligation with a quoting row passes; text out of scope is not checked", async () => {
		const problems = await checkFixture(
			{
				[RULE]: "# Pushing\n\nBefore you push to a shared branch, run the suite, because a red main blocks everyone.\nNEVER push with a failing test.\n",
				"team-config/agent/skills/angular-developer/SKILL.md": "# Angular\n\nYou MUST use signals.\n",
				"packages/demo/README.md": "You MUST read this.\n",
			},
			ledgerOf(`| \`${RULE}\` | NEVER push with a failing test | Before you push to a shared branch | a red main blocks everyone | fork |`),
		);
		expect(problems).toEqual([]);
	});

	it("an obligation without a ledger row fails and names its line", async () => {
		const problems = await checkFixture({ [RULE]: "# Lint\n\nYou MUST run the linter.\n" }, ledgerOf());
		expect(problems).toEqual([`${RULE}:3: all-caps MUST/NEVER without a ledger row; ${FIX_HINT}`]);
	});

	it("a reason quoted from outside the line's section fails", async () => {
		const problems = await checkFixture(
			{
				[RULE]: "# Why\n\nCI rejects lint errors.\n\n## Lint\n\nYou MUST run the linter before a commit.\n",
			},
			ledgerOf(`| \`${RULE}\` | You MUST run the linter | before a commit | CI rejects lint errors | fork |`),
		);
		expect(problems).toEqual([
			`${RULE}:7: ${LEDGER} row ${RULE} 'You MUST run the linter': Why 'CI rejects lint errors' is not in the line's section; ${FIX_HINT}`,
		]);
	});

	it("a row that matches no line fails and names the row", async () => {
		const problems = await checkFixture(
			{ [RULE]: "# Push\n\nPush when the suite is green.\n" },
			ledgerOf(`| \`${RULE}\` | NEVER push | when red | it blocks everyone | fork |`),
		);
		expect(problems).toEqual([`${LEDGER} row ${RULE} 'NEVER push' matches no MUST/NEVER line; drop or correct the row`]);
	});

	it("owner upstream on a team rule fails", async () => {
		const problems = await checkFixture(
			{ [RULE]: "# Lint\n\nYou MUST run the linter.\n" },
			ledgerOf(`| \`${RULE}\` | You MUST run the linter | - | - | upstream |`),
		);
		expect(problems).toEqual([
			`${LEDGER} row ${RULE} 'You MUST run the linter': owner upstream is allowed only for root AGENTS.md and commands/opsx-*.md`,
		]);
	});

	it("owner boundary on a rule that is not a boundary rule fails", async () => {
		const problems = await checkFixture(
			{ [RULE]: "# Lint\n\nYou MUST run the linter.\n" },
			ledgerOf(`| \`${RULE}\` | You MUST run the linter | - | - | boundary |`),
		);
		expect(problems).toEqual([
			`${LEDGER} row ${RULE} 'You MUST run the linter': owner boundary is allowed only for the four boundary rules`,
		]);
	});
});
