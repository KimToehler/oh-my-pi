#!/usr/bin/env node
// Checks the negative-control runs of tasks 2.1, 4.2 and 4.3: every named mutation was applied to the source, and a test it is meant to
// break failed on an assertion of its own. Also: every test that passed before the change failed in control-baseline.txt.
//   node check-controls.mjs check | selftest
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RED = path.dirname(fileURLToPath(import.meta.url));
const SEPARATOR = "\n----\n";
const BASELINE = "control-baseline.txt";

/** group -> [test, changed file, a pattern of a changed line that identifies the mutation] */
const CONTROLS = {
	order: [
		["Message after an objective", "acp-foreground.ts", /^\+\s*const next = 0;/m],
		["Message sent while earlier input still waits", "acp-foreground.ts", /^-.*input\.message/m],
	],
	overtake: [
		["Pause overtakes a waiting message", "acp-foreground.ts", /^\+.*size > 0 \? -1 : 0;/m],
		["Goal command sent as a new prompt overtakes a waiting message", "acp-surface-v1.ts", /^\+.*!open\.settled/m],
	],
	stop: [
		["Stop while a message waits", "acp-agent.ts", /^-.*record\.inputs\.close\(\)/m],
		["New prompt replaces the running turn while a message waits", "acp-surface-v1.ts", /^-.*dropWaitingInput/m],
	],
	dropped: [["Preparation fails while a message waits", "acp-agent.ts", /^-.*void this\.#finishPromptWhenQuiescent/m]],
	startup: [
		["Pause while the first turn starts", "agent-session.ts", /^-.*options\?\.canSubmit\?\.\(\) === false/m],
		["Pause while the first turn starts", "agent-session.ts", /^-.*preparation\.withdraw/m],
		["Pause while the first turn starts", "agent-session.ts", /^-.*\[\.\.\.nextTurnMessages/m],
	],
	withdrawn: [
		["Pause while the first turn waits for another turn to end", "agent-session.ts", /^-.*while \(options\?\.canSubmit/m],
		["Memory is switched off before the next turn", "agent-session.ts", /^-.*preparation\.withdraw/m],
	],
	joined: [
		["New goal prompt while the first turn starts", "acp-surface-v1.ts", /^-.*const joins = goalCommand/m],
		["New goal prompt while a steered objective waits in a running turn", "acp-surface-v1.ts", /^-.*const joins = goalCommand/m],
	],
	echo: [["Waiting message is answered before it is echoed", "acp-foreground.ts", /^-.*AsyncLocalStorage\.bind/m]],
};

const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Whether `lines` hold a failure of a test whose name matches `test`, with an assertion of that test before it. */
function failedIn(lines, test) {
	let start = 0;
	for (const [at, line] of lines.entries()) {
		if (!/^\((pass|fail)\) /.test(line)) continue;
		const own = lines.slice(start, at);
		start = at + 1;
		if (!line.startsWith("(fail) ") || !test.test(line)) continue;
		const error = own.findIndex(entry => /^error: (expect\(received\)|timed out waiting for )/.test(entry));
		if (error >= 0 && own.slice(error).some(entry => /at .*packages\/coding-agent\/test\/acp-v2\.test\.ts:\d+/.test(entry))) return true;
	}
	return false;
}

function check(dir) {
	const problems = [];
	const read = name => readFileSync(path.join(dir, name), "utf8");
	const known = [...Object.keys(CONTROLS).map(group => `control-${group}.txt`), BASELINE];
	const present = readdirSync(dir).filter(name => /^control-.*\.txt$/.test(name));
	for (const name of present) if (!known.includes(name)) problems.push(`${name}: belongs to no control`);
	for (const [group, controls] of Object.entries(CONTROLS)) {
		const file = `control-${group}.txt`;
		if (!present.includes(file)) {
			problems.push(`${file}: missing`);
			continue;
		}
		const results = read(file).split(SEPARATOR);
		if (results.length !== controls.length) problems.push(`${file}: ${results.length} results, expected ${controls.length}`);
		controls.forEach(([scenario, source, mutation], index) => {
			const where = `${file} result ${index + 1}`;
			const result = results[index];
			if (result === undefined) return;
			const test = `goal-first-turn ${group}: ${scenario}`;
			const [head, run = ""] = result.split("\n$ env -u NODE_ENV bun test ");
			const lines = run.split("\n");
			// "Stop while a message waits" also starts another scenario's name; its filter ends with the parenthesis.
			if (!head.split("\n").some(line => line.startsWith(`Tests: ${test}`)) || !lines[0].includes(`-t "${test}`)) {
				problems.push(`${where}: names another test than "${test}"`);
			}
			if (!new RegExp(`^\\+\\+\\+ b/packages/coding-agent/src/.*${source}$`, "m").test(head) || !mutation.test(head)) {
				problems.push(`${where}: does not hold the mutation of ${source}`);
			}
			if (!lines.includes("exit code: 1")) problems.push(`${where}: the run did not fail`);
			if (!failedIn(lines, new RegExp(`> ${escape(test)} (\\([^)]*\\) )?\\[`))) {
				problems.push(`${where}: holds no failing assertion of "${test}"`);
			}
		});
	}
	if (!existsSync(path.join(dir, BASELINE))) problems.push(`${BASELINE}: missing`);
	else {
		const lines = read(BASELINE).split("\n");
		for (const group of Object.keys(CONTROLS)) {
			if (!existsSync(path.join(dir, `${group}.txt`))) {
				problems.push(`${group}.txt: missing`);
				continue;
			}
			for (const [, name] of read(`${group}.txt`).matchAll(/^\(pass\) .*> (goal-first-turn .*) \[[\d.]+ms\]$/gm)) {
				if (!failedIn(lines, new RegExp(`> ${escape(name)} \\[`))) problems.push(`${BASELINE}: no failing run of "${name}"`);
			}
		}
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
		cases.push([`${group}.txt missing`, dir => rmSync(path.join(dir, `${group}.txt`)), `${group}.txt: missing`]);
		controls.forEach(([scenario], index) => {
			const part = change => text => text.split(SEPARATOR).map((result, at) => (at === index ? change(result) : result)).join(SEPARATOR);
			const where = `${file} result ${index + 1}`;
			cases.push(
				[`${where} other test`, edit(file, part(text => text.replaceAll(scenario, "Another scenario"))), `${where}: names another test`],
				[`${where} no error`, edit(file, part(text => text.replace(/^error: .*$/gm, ""))), `${where}: holds no failing assertion`],
				[`${where} no fail line`, edit(file, part(text => text.replace(/^\(fail\) .*$/gm, ""))), `${where}: holds no failing assertion`],
				[`${where} passing run`, edit(file, part(text => text.replace("exit code: 1", "exit code: 0"))), `${where}: the run did not fail`],
				[`${where} no mutation`, edit(file, part(text => text.replace(/^[-+](?![-+]).*\n/gm, ""))), `${where}: does not hold the mutation`],
			);
		});
		if (controls.length > 1) {
			const first = edit(file, text => text.split(SEPARATOR)[0]);
			cases.push([`${file} only the first result`, first, `${file}: 1 results, expected ${controls.length}`]);
		}
	}
	cases.push(
		["an unknown control file", dir => writeFileSync(path.join(dir, "control-other.txt"), "x"), "control-other.txt: belongs to no control"],
		[`${BASELINE} missing`, dir => rmSync(path.join(dir, BASELINE)), `${BASELINE}: missing`],
		[
			"a baseline-pass test without a failing run",
			edit(BASELINE, text => text.replace(/^\(fail\) (.*order: Message after an interview \(a v1 prompt\).*)$/gm, "(pass) $1")),
			`${BASELINE}: no failing run of "goal-first-turn order: Message after an interview (a v1 prompt)"`,
		],
	);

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
