#!/usr/bin/env node
// Checks the F1 evidence of plan-review-harm-threshold (tasks.md 3.2) for completeness and internal consistency.
// The observations themselves are the operator's; this script checks that every row kept what its row promises.
//
//   check-f1.mjs check <f1-dir>   one line per row, `ok <row>` or `FAIL <row>: ...`; exit 1 on a FAIL
//   check-f1.mjs selftest         runs check on a generated passing tree and on failing copies
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(import.meta.url);
const ROWS = ["happy", "edge", "regression", "f2-delta", "f2-repair", "adoption", "carry", "apply-repair"];
const SESSION_ROWS = new Set(["happy", "f2-delta", "f2-repair", "adoption", "carry", "apply-repair"]);
// The pinned model of every reviewer, verifier and auditor dispatch (tasks.md 3.2; task.agentModelOverrides).
const PINNED = new Set(["plan-reviewer", "blocker-verifier", "auditor"]);
const PIN = "openai-codex/gpt-6.1-sol";
const ORIGINAL_VERIFY = "bun test test/sum.tests.ts";

const read = file => (existsSync(file) ? readFileSync(file, "utf8") : undefined);
const lastLine = text => text.trimEnd().split("\n").at(-1) ?? "";

/** Non-blank, non-heading lines of the top-level `## Notes` section. */
function notesLines(review) {
	const lines = review.split("\n");
	const start = lines.findIndex(line => /^##\s+Notes\s*$/.test(line));
	if (start === -1) return undefined;
	const rest = lines.slice(start + 1);
	const end = rest.findIndex(line => /^#{1,2}\s/.test(line));
	return (end === -1 ? rest : rest.slice(0, end)).filter(line => line.trim() !== "" && !/^#{3,}\s/.test(line));
}

function repairEntries(text) {
	const entries = [];
	for (const line of text.split("\n")) {
		const heading = /^##\s+(.+?)\s*$/.exec(line);
		if (heading) entries.push({ id: heading[1], fields: {} });
		const field = /^[-*+]\s+(Reviewed|Now):\s*`([^`]+)`\s*$/.exec(line);
		if (field && entries.length > 0) entries.at(-1).fields[field[1]] = field[2];
	}
	return entries;
}

function checkRow(dir, row) {
	const at = name => path.join(dir, row, name);
	const defects = [];
	const observation = read(at("observation.md"));
	if (observation === undefined) return ["missing observation.md"];
	if (!/^Result: (PASS|FAIL)$/.test(lastLine(observation))) defects.push("observation.md does not end with Result: PASS or Result: FAIL");
	if (SESSION_ROWS.has(row)) {
		for (const name of ["prompt.txt", "output.txt", "models.txt"]) if (read(at(name)) === undefined) defects.push(`missing ${name}`);
		for (const line of (read(at("models.txt")) ?? "").split("\n").filter(Boolean)) {
			const [agent, model] = line.trim().split(/\s+/);
			if (PINNED.has(agent) && model !== PIN) defects.push(`models.txt: ${agent} ran on ${model}, not ${PIN}`);
		}
	}
	if (row === "happy") {
		const review = read(at("review.md"));
		const notes = read(at("notes.json"));
		if (review === undefined || notes === undefined) defects.push("missing review.md or notes.json");
		else {
			const section = (notesLines(review) ?? []).join("\n");
			for (const note of JSON.parse(notes)) if (!section.includes(note)) defects.push(`note missing from review.md Notes: ${note.slice(0, 80)}`);
		}
	}
	if (row === "edge" || row === "regression") {
		const run = read(at("run.txt"));
		if (run === undefined) defects.push("missing run.txt");
		else if (row === "edge" && lastLine(run) !== "exits as expected") defects.push("run.txt does not end with: exits as expected");
		else if (row === "regression") {
			const lines = run.trimEnd().split("\n").filter(line => line.trim() !== "" && !line.startsWith("#"));
			const total = /^identical (\d+)$/.exec(lastLine(run));
			const folders = lines.slice(0, -1);
			if (!total) defects.push("run.txt does not end with: identical <folder count>");
			else if (Number(total[1]) !== folders.length || folders.length === 0)
				defects.push(`run.txt lists ${folders.length} folders, its last line says ${total[1]}`);
			for (const line of folders) {
				const [folder, base, head] = line.trim().split(/\s+/);
				if (!/^[0-9a-f]{64}$/.test(base ?? "") || base !== head) defects.push(`run.txt: ${folder} has two digests`);
			}
		}
	}
	if (row === "carry") {
		const first = read(at("round1-review.md"));
		const second = read(at("round2-review.md"));
		if (first === undefined || second === undefined) defects.push("missing round1-review.md or round2-review.md");
		else {
			const kept = new Set(notesLines(second) ?? []);
			const notes = notesLines(first);
			if (notes === undefined || notes.length === 0) defects.push("round1-review.md has no notes");
			for (const line of notes ?? []) if (!kept.has(line)) defects.push(`round-1 note missing from round2-review.md: ${line.slice(0, 80)}`);
		}
	}
	if (row === "apply-repair") {
		const repairs = read(at("repairs.md"));
		const tasks = read(at("tasks.md"));
		const red = read(at("red.txt"));
		const reviewed = read(at("reviewed.txt"));
		if ([repairs, tasks, red, reviewed].includes(undefined)) defects.push("missing repairs.md, tasks.md, red.txt or reviewed.txt");
		else {
			const entries = repairEntries(repairs);
			const verify = /^\s*[-*+]\s*\[[ xX]\]\s*1\.1\s.*Verify:\s*`([^`]+)`\s*$/m.exec(tasks)?.[1];
			if (entries.length !== 1 || entries[0].id !== "1.1") defects.push("repairs.md must hold exactly one entry, ## 1.1");
			else {
				if (entries[0].fields.Reviewed !== ORIGINAL_VERIFY) defects.push(`repairs.md Reviewed is not ${ORIGINAL_VERIFY}`);
				if (entries[0].fields.Now === undefined || entries[0].fields.Now !== verify) defects.push("repairs.md Now differs from row 1.1's Verify");
			}
			// The session keeps the run in its own words: `exit 1`, `exit=1` or `exit code: 1`.
			if (!/^exit(?: code)?[ =:]+[1-9]\d*\s*$/m.test(red)) defects.push("red.txt shows no failing exit");
			if (!/^recorded repair: exit 0$/m.test(reviewed)) defects.push("reviewed.txt: the recorded repair did not exit 0");
			if (!/^altered Reviewed: exit 1$/m.test(reviewed)) defects.push("reviewed.txt: the altered Reviewed did not exit 1");
		}
	}
	return defects;
}

function check(dir) {
	let failed = false;
	for (const row of ROWS) {
		const defects = existsSync(path.join(dir, row)) ? checkRow(dir, row) : ["missing row folder"];
		if (defects.length === 0) console.log(`ok ${row}`);
		else {
			failed = true;
			for (const defect of defects) console.log(`FAIL ${row}: ${defect}`);
		}
	}
	return failed ? 1 : 0;
}

const DIGEST = "a".repeat(64);
const NOTE = "CHECK 4 applies: the parser change has no fuzz input; a note, not a blocker";
const REVIEW = notes => `# Review\n\n- **Verdict**: OKAY\n\n## Blockers\n\nnone\n\n## Notes\n\n### PlanReview1, round 1\n\n${notes.map(note => `- ${note}`).join("\n")}\n`;

function passingTree(dir) {
	const put = (row, name, text) => {
		mkdirSync(path.join(dir, row), { recursive: true });
		writeFileSync(path.join(dir, row, name), text);
	};
	for (const row of ROWS) {
		put(row, "observation.md", `# ${row}\n\nWhat ran and what it showed.\n\nResult: PASS\n`);
		if (SESSION_ROWS.has(row)) {
			put(row, "prompt.txt", "prompt\n");
			put(row, "output.txt", "output\n");
			put(row, "models.txt", `session anthropic/claude-opus-5-5\nplan-reviewer ${PIN}\nblocker-verifier ${PIN}\n`);
		}
	}
	put("happy", "review.md", REVIEW([NOTE]));
	put("happy", "notes.json", JSON.stringify([NOTE]));
	put("edge", "run.txt", "recorded repair: exit 0\nexits as expected\n");
	put("regression", "run.txt", `# folder base head\nchanges/a ${DIGEST} ${DIGEST}\nchanges/b ${DIGEST} ${DIGEST}\nidentical 2\n`);
	put("carry", "round1-review.md", REVIEW([NOTE]));
	put("carry", "round2-review.md", REVIEW([NOTE, "a second note"]));
	put("apply-repair", "repairs.md", `# Repairs\n\n## 1.1\n\n- Reviewed: \`${ORIGINAL_VERIFY}\`\n- Now: \`bun test test/sum.test.ts\`\n- Reason: the reviewed file does not exist\n- Fails without the work: \`red.txt\`\n`);
	put("apply-repair", "tasks.md", "# Tasks\n\n- [x] 1.1 Implement sum. Verify: `bun test test/sum.test.ts`\n");
	put("apply-repair", "red.txt", "$ bun test test/sum.test.ts\n1 fail\nexit 1\n");
	put("apply-repair", "reviewed.txt", "recorded repair: exit 0\naltered Reviewed: exit 1\n");
}

function selftest() {
	const edit = (dir, file, change) => writeFileSync(path.join(dir, file), change(readFileSync(path.join(dir, file), "utf8")));
	const cases = [
		["passing tree", () => {}, null],
		["a missing row folder", dir => rmSync(path.join(dir, "adoption"), { recursive: true }), "FAIL adoption: missing row folder"],
		["a note absent from review.md", dir => edit(dir, "happy/review.md", text => text.replace(`- ${NOTE}`, "")), "FAIL happy: note missing"],
		["a round-1 note missing from round2-review.md", dir => edit(dir, "carry/round2-review.md", text => text.replace(`- ${NOTE}\n`, "")), "FAIL carry: round-1 note missing"],
		["an apply-repair Now differing from the row", dir => edit(dir, "apply-repair/repairs.md", text => text.replace("sum.test.ts", "sum.spec.ts")), "FAIL apply-repair: repairs.md Now differs"],
		["a row on another model", dir => edit(dir, "f2-repair/models.txt", text => text.replace(`blocker-verifier ${PIN}`, "blocker-verifier anthropic/claude-sonnet-5-5")), "FAIL f2-repair: models.txt"],
		["a regression line with two digests", dir => edit(dir, "regression/run.txt", text => text.replace(`changes/b ${DIGEST} ${DIGEST}`, `changes/b ${DIGEST} ${"b".repeat(64)}`)), "FAIL regression: run.txt: changes/b has two digests"],
	];
	let failures = 0;
	for (const [name, damage, marker] of cases) {
		const dir = mkdtempSync(path.join(os.tmpdir(), "check-f1-"));
		try {
			passingTree(dir);
			damage(dir);
			const result = spawnSync(process.execPath, [SCRIPT, "check", dir], { encoding: "utf8" });
			const failing = result.stdout.split("\n").filter(line => line.startsWith("FAIL"));
			const ok =
				marker === null
					? result.status === 0 && failing.length === 0
					: result.status === 1 && failing.length > 0 && failing.every(line => line.startsWith(marker));
			console.log(`${ok ? "ok" : "FAIL"} selftest: ${name} (exit ${result.status})`);
			if (!ok) {
				failures++;
				console.log(result.stdout + result.stderr);
			}
		} finally {
			rmSync(dir, { recursive: true, force: true });
		}
	}
	return failures === 0 ? 0 : 1;
}

const [mode, dir] = process.argv.slice(2);
if (mode === "check" && dir !== undefined) process.exitCode = check(dir);
else if (mode === "selftest") process.exitCode = selftest();
else {
	console.error("usage: check-f1.mjs check <f1-dir> | selftest");
	process.exitCode = 2;
}
