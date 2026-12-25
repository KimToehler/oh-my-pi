#!/usr/bin/env node
// Checks the F1 reports of tasks 3.1, 4.2 and 5.2: every row exists and passed, a minimum row holds exchanged messages, and a
// requirement row names for each scenario of the spec a failing run without the code and a passing run on the head.
//   node check.mjs check | selftest
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const EVIDENCE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPO = path.resolve(EVIDENCE, "../../../../..");
const PREFIX = ".omp/team-config/evidence/gate/acp-goal-command/";
const MINIMUM = ["min-happy", "min-edge", "min-regression"];
const REQUIREMENTS = {
	objective: "An objective command starts the goal in its own prompt",
	steer: "A command sent into a running goal turn does not start a second line of work",
	resume: "Resume continues the goal inside the resuming prompt",
	pause: "The pause command leaves Goal mode",
	overlap: "Stop and mode changes win over a goal command in flight",
	order: "Goal commands and a Stop apply in the order they were sent",
	refusal: "A first turn the session refuses ends the command's prompt",
	answers: "Goal details, budget and drop answer without a turn",
	guided: "The guided interview ends in a goal the agent creates",
	offer: "Goal commands are offered where Goal mode is offered",
};
const CONTROL = "Negative control";

/** The change's spec, before or after the change was archived. */
function specText() {
	const own = path.join(REPO, "openspec/changes/acp-goal-command/specs/acp-goal-command/spec.md");
	return readFileSync(existsSync(own) ? own : path.join(REPO, "openspec/specs/acp-goal-command/spec.md"), "utf8");
}

function scenariosOf(requirement) {
	const section = specText().split(`### Requirement: ${requirement}\n`)[1]?.split("### Requirement: ")[0];
	if (section === undefined) throw new Error(`the spec has no requirement "${requirement}"`);
	return [...section.matchAll(/^#### Scenario: (.*)$/gm)].map(match => match[1].trim());
}

/** @param dir a copy of the change's evidence directory */
function check(dir) {
	const problems = [];
	const at = name => path.join(dir, name.slice(PREFIX.length));
	const holds = (name, kind, test) =>
		name?.startsWith(PREFIX) &&
		existsSync(at(name)) &&
		readFileSync(at(name), "utf8").split("\n").some(line => line.startsWith(`(${kind}) `) && line.includes(`> ${test} [`));

	const report = name => {
		const file = path.join(dir, "f1", `${name}.md`);
		if (!existsSync(file)) {
			problems.push(`${name}.md: missing`);
			return undefined;
		}
		const text = readFileSync(file, "utf8");
		if (!/^Result: PASS$/m.test(text)) problems.push(`${name}.md: no "Result: PASS" line`);
		for (const [, named] of text.matchAll(/`(?:node )?(\.omp\/[^`\s]+)[^`]*`/g)) {
			if (!named.startsWith(PREFIX) || !existsSync(at(named))) problems.push(`${name}.md: names ${named}, which does not exist`);
		}
		return text;
	};

	for (const name of MINIMUM) {
		const text = report(name);
		if (text === undefined) continue;
		if (!/^ *[\d.]+s -> session\/prompt: /m.test(text) || !/^ *[\d.]+s <- prompt response: /m.test(text)) {
			problems.push(`${name}.md: holds no exchanged messages`);
		}
	}
	for (const [group, requirement] of Object.entries(REQUIREMENTS)) {
		const name = `req-${group}`;
		const text = report(name);
		if (text === undefined) continue;
		if (!text.startsWith(`# Requirement: ${requirement}\n`)) problems.push(`${name}.md: is not about "${requirement}"`);
		for (const scenario of scenariosOf(requirement)) {
			const row = text.split("\n").find(line => line.startsWith(`| ${scenario} |`));
			const files = [...(row ?? "").matchAll(/`([^`]+)`/g)].map(match => match[1]);
			if (scenario === CONTROL) {
				if (files[0] !== `${PREFIX}red/control-${group}.txt`) problems.push(`${name}.md: ${scenario}: names no control run`);
				continue;
			}
			const test = `goal-command ${group}: ${scenario}`;
			if (!holds(files[0], "fail", test)) problems.push(`${name}.md: ${scenario}: names no failing run without the code`);
			if (!holds(files[1], "pass", test)) problems.push(`${name}.md: ${scenario}: names no passing run on the head`);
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
	const add = (name, alter, expected) => cases.push([name, alter, expected]);
	for (const name of [...MINIMUM, ...Object.keys(REQUIREMENTS).map(group => `req-${group}`)]) {
		add(`${name} missing`, dir => rmSync(path.join(dir, `f1/${name}.md`)), `${name}.md: missing`);
		add(`${name} failed`, edit(`f1/${name}.md`, text => text.replace("Result: PASS", "Result: FAIL")), `${name}.md: no "Result: PASS"`);
		const dangling = `${PREFIX}f1/nowhere.txt`;
		add(`${name} dangling file`, edit(`f1/${name}.md`, text => `${text}\n\`${dangling}\`\n`), `${name}.md: names ${dangling}`);
	}
	for (const name of MINIMUM) {
		add(`${name} no messages`, edit(`f1/${name}.md`, text => text.replace(/```text\n[^]*?```/, "")), `${name}.md: holds no exchanged messages`);
	}
	for (const [group, requirement] of Object.entries(REQUIREMENTS)) {
		const file = `f1/req-${group}.md`;
		add(`${file} other requirement`, edit(file, text => text.replace(requirement, "Another")), `req-${group}.md: is not about`);
		for (const scenario of scenariosOf(requirement)) {
			const where = `req-${group}.md: ${scenario}: names no`;
			const row = change => edit(file, text => text.split("\n").map(line => (line.startsWith(`| ${scenario} |`) ? change(line) : line)).join("\n"));
			if (scenario === CONTROL) {
				add(`${where} control`, row(line => line.replace(`control-${group}`, group)), `${where} control run`);
				continue;
			}
			const test = `goal-command ${group}: ${scenario} [`;
			add(`${where} row`, row(() => ""), `${where} failing run`);
			add(`${where} RED file`, row(line => line.replace(`red/${group}.txt`, "red/nowhere.txt")), `${where} failing run`);
			add(`${where} failing line`, edit(`red/${group}.txt`, text => text.replaceAll(test, "other [")), `${where} failing run`);
			add(`${where} head file`, row(line => line.replace("head-goal-command.txt", "nowhere.txt")), `${where} passing run`);
			add(`${where} passing line`, edit("f1/head-goal-command.txt", text => text.replaceAll(test, "other [")), `${where} passing run`);
		}
	}

	const failures = check(EVIDENCE).map(problem => `the unaltered reports fail: ${problem}`);
	for (const [name, alter, expected] of cases) {
		const dir = mkdtempSync(path.join(tmpdir(), "check-f1-"));
		try {
			cpSync(EVIDENCE, dir, { recursive: true });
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
	const problems = check(EVIDENCE);
	for (const problem of problems) console.error(problem);
	console.log(problems.length ? `check: ${problems.length} problems` : "check: all reports hold");
	process.exitCode = problems.length ? 1 : 0;
} else if (mode === "selftest") {
	const { failures, count } = selftest();
	for (const failure of failures) console.error(failure);
	console.log(failures.length ? `selftest: ${failures.length} failures` : `selftest: ${count} alterations reported`);
	process.exitCode = failures.length ? 1 : 0;
} else {
	console.error("usage: node check.mjs check | selftest");
	process.exitCode = 2;
}
