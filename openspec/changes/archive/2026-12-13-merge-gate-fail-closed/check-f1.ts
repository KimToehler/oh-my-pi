/**
 * F1 evidence check for merge-gate-fail-closed (tasks.md 3.1).
 *
 * Every row of the F1 matrix has one Markdown file in the f1/ evidence directory, written by the F1 harness
 * (design D7). This script checks that each file exists and holds a complete row that the harness marked PASS,
 * and that the deadline row's numbers show the extension's refusal before the host's 30 s budget and the
 * measured claim check below the 25 s deadline. It judges no behaviour itself; the QA lane reads the rows.
 *
 *   bun openspec/changes/merge-gate-fail-closed/check-f1.ts            check the evidence directory
 *   bun openspec/changes/merge-gate-fail-closed/check-f1.ts --selftest prove each check refuses a broken row
 *   --dir PATH                                                         check another directory
 */
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";

const EVIDENCE = path.join(
	import.meta.dir,
	"..",
	"..",
	"..",
	".omp",
	"team-config",
	"evidence",
	"gate",
	"merge-gate-fail-closed",
	"f1",
);

export const ROWS = [
	"happy",
	"edge",
	"regression",
	"step-fails",
	"repository-answer",
	"deadline",
	"opt-out",
	"marker",
	"causes",
] as const;

const FIELDS = ["Scenario", "Command", "Expected", "Observed"] as const;
const HOST_BUDGET_MS = 30_000;
const CHECK_DEADLINE_MS = 25_000;

function field(text: string, name: string): string[] {
	const pattern = new RegExp(`^${name}:[ \\t]*(.*)$`, "gm");
	return [...text.matchAll(pattern)].map(match => (match[1] ?? "").trim());
}

function number(text: string, name: string, problems: string[], row: string): number | undefined {
	const values = field(text, name);
	if (values.length !== 1 || !/^\d+$/.test(values[0] ?? "")) {
		problems.push(`${row}: needs exactly one integer "${name}:" line`);
		return undefined;
	}
	return Number(values[0]);
}

/** Problems found in one row file's text; empty when the row is complete and PASS. */
export function rowProblems(row: string, text: string): string[] {
	const problems: string[] = [];
	for (const name of FIELDS) {
		const values = field(text, name);
		if (values.length !== 1 || values[0] === "") problems.push(`${row}: needs exactly one non-empty "${name}:" line`);
	}
	const verdicts = field(text, "Verdict");
	if (verdicts.length !== 1 || verdicts[0] !== "PASS") problems.push(`${row}: needs exactly one "Verdict: PASS" line`);
	if (row === "deadline") {
		const elapsed = number(text, "Elapsed ms", problems, row);
		if (elapsed !== undefined && (elapsed < CHECK_DEADLINE_MS || elapsed >= HOST_BUDGET_MS)) {
			problems.push(`deadline: Elapsed ms ${elapsed} is not between the 25000 ms deadline and the 30000 ms host budget`);
		}
		const ended = field(text, "Validator process ended");
		if (ended.length !== 1 || ended[0] !== "yes") problems.push('deadline: needs "Validator process ended: yes"');
		const repo = number(text, "Repository claim check ms", problems, row);
		const validator = number(text, "Validator run upper bound ms", problems, row);
		if (repo !== undefined && validator !== undefined && repo + validator >= CHECK_DEADLINE_MS) {
			problems.push(`deadline: measured check ${repo} + ${validator} ms does not fit the 25000 ms deadline`);
		}
	}
	return problems;
}

export async function checkDir(dir: string): Promise<string[]> {
	const problems: string[] = [];
	for (const row of ROWS) {
		const file = path.join(dir, `${row}.md`);
		let text: string;
		try {
			text = await Bun.file(file).text();
		} catch {
			problems.push(`${row}: missing ${file}`);
			continue;
		}
		problems.push(...rowProblems(row, text));
	}
	return problems;
}

function goodRow(row: string): string {
	const lines = [
		`# F1 row: ${row}`,
		"Scenario: fixture",
		"Command: fixture",
		"Expected: fixture",
		"Observed: fixture",
	];
	if (row === "deadline") {
		lines.push(
			"Elapsed ms: 25100",
			"Validator process ended: yes",
			"Repository claim check ms: 900",
			"Validator run upper bound ms: 2100",
		);
	}
	lines.push("Verdict: PASS", "");
	return lines.join("\n");
}

async function selftest(): Promise<string[]> {
	const failures: string[] = [];
	const root = await fs.mkdtemp(path.join(os.tmpdir(), "mgfc-check-f1-"));
	try {
		const write = async (name: string, rows: Record<string, string>): Promise<string> => {
			const dir = path.join(root, name);
			await fs.mkdir(dir, { recursive: true });
			for (const row of ROWS) {
				const text = rows[row] ?? goodRow(row);
				if (text !== "") await Bun.write(path.join(dir, `${row}.md`), text);
			}
			return dir;
		};
		const intact = await checkDir(await write("intact", {}));
		if (intact.length > 0) failures.push(`intact fixture refused: ${intact.join("; ")}`);
		const deadline = goodRow("deadline");
		const broken: Record<string, Record<string, string>> = {
			"missing row": { causes: "" },
			"FAIL verdict": { marker: goodRow("marker").replace("Verdict: PASS", "Verdict: FAIL") },
			"empty Observed": { happy: goodRow("happy").replace("Observed: fixture", "Observed:") },
			"two verdicts": { edge: `${goodRow("edge")}Verdict: PASS\n` },
			"host budget reached": { deadline: deadline.replace("Elapsed ms: 25100", "Elapsed ms: 30000") },
			"refused before the deadline": { deadline: deadline.replace("Elapsed ms: 25100", "Elapsed ms: 100") },
			"validator left running": {
				deadline: deadline.replace("Validator process ended: yes", "Validator process ended: no"),
			},
			"measurement over the deadline": {
				deadline: deadline.replace("Validator run upper bound ms: 2100", "Validator run upper bound ms: 24500"),
			},
			"measurement missing": { deadline: deadline.replace("Repository claim check ms: 900\n", "") },
		};
		for (const [name, rows] of Object.entries(broken)) {
			const problems = await checkDir(await write(name.replaceAll(" ", "-"), rows));
			if (problems.length === 0) failures.push(`broken fixture accepted: ${name}`);
		}
	} finally {
		await fs.rm(root, { recursive: true, force: true });
	}
	return failures;
}

if (import.meta.main) {
	const args = process.argv.slice(2);
	if (args.includes("--selftest")) {
		const failures = await selftest();
		for (const failure of failures) console.error(failure);
		console.log(failures.length === 0 ? "selftest: ok" : "selftest: FAILED");
		process.exit(failures.length === 0 ? 0 : 1);
	}
	const dirIndex = args.indexOf("--dir");
	const dir = dirIndex >= 0 && args[dirIndex + 1] ? path.resolve(args[dirIndex + 1]) : EVIDENCE;
	const problems = await checkDir(dir);
	for (const problem of problems) console.error(problem);
	console.log(problems.length === 0 ? `f1: ${ROWS.length} rows PASS` : `f1: ${problems.length} problem(s)`);
	process.exit(problems.length === 0 ? 0 : 1);
}
