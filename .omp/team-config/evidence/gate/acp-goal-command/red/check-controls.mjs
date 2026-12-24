#!/usr/bin/env node
// Checks the negative-control runs of tasks 2.5, 4.2 and 5.2: every named mutation was applied to the source, and the test it is
// meant to break failed on an assertion of its own.
//   node check-controls.mjs check | selftest
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RED = path.dirname(fileURLToPath(import.meta.url));
const SEPARATOR = "\n----\n";

/** group -> [test, changed file, a pattern of a changed line that identifies the mutation] */
const CONTROLS = {
	objective: [["Objective creates the goal and runs once", "acp-agent.ts", /^\+.*record\.session\.prompt\(prompt/m]],
	steer: [
		["Replace while a goal turn runs", "acp-goal.ts", /^\+.*onFirstTurnReserved: release => release\(\)/m],
		["Pause while the replacement's turn runs", "acp-agent.ts", /^\+\s*await run;/m],
	],
	resume: [["Resume a goal reopened with its session", "acp-agent.ts", /^-.*#finishPromptWhenQuiescent/m]],
	pause: [["Pause, then an ordinary message", "acp-goal.ts", /^-.*sub === "pause"/m]],
	overlap: [
		["Stop while the goal is being created", "acp-goal.ts", /^-.*this\.#host\.pause\(/m],
		["Plan selected while the goal is being created", "acp-agent.ts", /^-.*canSubmit/m],
	],
	order: [["Pause while the objective is prepared", "acp-goal.ts", /^-.*!this\.superseded/m]],
	refusal: [["Cost cap reached over v1", "acp-agent.ts", /^-.*throwOnDrop: true/m]],
	answers: [["Refused forms", "host-controller.ts", /^-.*getPlanModeState\(\)/m]],
	guided: [["Interview from an armed Goal mode", "acp-goal.ts", /^-.*#objectivePending = false/m]],
	offer: [["Goal mode turned off or session without tools", "acp-agent.ts", /^\+.*goal: true/m]],
};

function check(dir) {
	const problems = [];
	const known = Object.keys(CONTROLS).map(group => `control-${group}.txt`);
	const present = readdirSync(dir).filter(name => /^control-.*\.txt$/.test(name));
	for (const name of present) if (!known.includes(name)) problems.push(`${name}: belongs to no control`);
	for (const [group, controls] of Object.entries(CONTROLS)) {
		const file = `control-${group}.txt`;
		if (!present.includes(file)) {
			problems.push(`${file}: missing`);
			continue;
		}
		const results = readFileSync(path.join(dir, file), "utf8").split(SEPARATOR);
		if (results.length !== controls.length) problems.push(`${file}: ${results.length} results, expected ${controls.length}`);
		controls.forEach(([scenario, source, mutation], index) => {
			const where = `${file} result ${index + 1}`;
			const result = results[index];
			if (result === undefined) return;
			const test = `goal-command ${group}: ${scenario}`;
			const [head, run = ""] = result.split("\n$ env -u NODE_ENV bun test ");
			const lines = run.split("\n");
			if (!head.split("\n").includes(`Test: ${test}`) || !lines[0].endsWith(`-t "${test}"`)) {
				problems.push(`${where}: names another test than "${test}"`);
			}
			if (!new RegExp(`^\\+\\+\\+ b/packages/coding-agent/src/.*${source}$`, "m").test(head) || !mutation.test(head)) {
				problems.push(`${where}: does not hold the mutation of ${source}`);
			}
			if (!lines.includes("exit code: 1")) problems.push(`${where}: the run did not fail`);
			const error = lines.findIndex(line => /^error: (expect\(received\)|timed out waiting for )/.test(line));
			const failed = lines.findIndex(line => line.startsWith("(fail) ") && line.includes(`> ${test} [`));
			const inTest = lines.slice(error, failed).some(line => /at .*packages\/coding-agent\/test\/acp-(agent|v2)\.test\.ts:\d+/.test(line));
			if (error < 0 || failed < error || !inTest) problems.push(`${where}: holds no failing assertion of "${test}"`);
		});
	}
	return problems;
}

function selftest() {
	const cases = [];
	const edit = (file, change) => dir => {
		const target = path.join(dir, file);
		const before = readFileSync(target, "utf8");
		const after = change(before);
		if (after === before) throw new Error(`selftest: the alteration of ${file} changed nothing`);
		writeFileSync(target, after);
	};
	for (const [group, controls] of Object.entries(CONTROLS)) {
		const file = `control-${group}.txt`;
		cases.push([`${file} missing`, dir => rmSync(path.join(dir, file)), `${file}: missing`]);
		controls.forEach(([scenario], index) => {
			const part = change => text => text.split(SEPARATOR).map((result, at) => (at === index ? change(result) : result)).join(SEPARATOR);
			const where = `${file} result ${index + 1}`;
			cases.push(
				[`${where} other test`, edit(file, part(text => text.replaceAll(scenario, "Another scenario"))), `${where}: names another test`],
				[`${where} no error`, edit(file, part(text => text.replace(/^error: .*$/m, ""))), `${where}: holds no failing assertion`],
				[`${where} no fail line`, edit(file, part(text => text.replace(/^\(fail\) .*$/m, ""))), `${where}: holds no failing assertion`],
				[`${where} passing run`, edit(file, part(text => text.replace("exit code: 1", "exit code: 0"))), `${where}: the run did not fail`],
				[`${where} no mutation`, edit(file, part(text => text.replace(/^[-+](?![-+]).*\n/gm, ""))), `${where}: does not hold the mutation`],
			);
		});
		if (controls.length > 1) {
			cases.push([`${file} second result missing`, edit(file, text => text.split(SEPARATOR)[0]), `${file}: 1 results, expected 2`]);
		}
	}
	cases.push(["an unknown control file", dir => writeFileSync(path.join(dir, "control-other.txt"), "x"), "control-other.txt: belongs to no control"]);

	const failures = [];
	const untouched = check(RED);
	if (untouched.length) failures.push(`the unaltered files fail: ${untouched.join("; ")}`);
	for (const [name, alter, expected] of cases) {
		const dir = mkdtempSync(path.join(tmpdir(), "check-controls-"));
		try {
			cpSync(RED, dir, { recursive: true });
			alter(dir);
			if (!check(dir).some(problem => problem.startsWith(expected))) failures.push(`${name}: not reported`);
		} finally {
			rmSync(dir, { recursive: true, force: true });
		}
	}
	return { failures, count: cases.length };
}

const mode = process.argv[2];
if (mode === "check") {
	const problems = check(RED);
	for (const problem of problems) console.error(problem);
	console.log(problems.length ? `check: ${problems.length} problems` : "check: all controls hold");
	process.exitCode = problems.length ? 1 : 0;
} else if (mode === "selftest") {
	const { failures, count } = selftest();
	for (const failure of failures) console.error(failure);
	console.log(failures.length ? `selftest: ${failures.length} failures` : `selftest: ${count} alterations reported`);
	process.exitCode = failures.length ? 1 : 0;
} else {
	console.error("usage: node check-controls.mjs check | selftest");
	process.exitCode = 2;
}
