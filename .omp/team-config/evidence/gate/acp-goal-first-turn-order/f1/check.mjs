#!/usr/bin/env node
// Checks the F1 reports of tasks 3.1 and 4.2: every row exists and passed, a minimum row holds exchanged messages, every cited file
// exists, and each scenario of either spec names its run without the code and passes on the head in every way in.
//   node check.mjs check | selftest
import { cpSync, existsSync, globSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const EVIDENCE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const REPO = path.resolve(EVIDENCE, "../../../..");
const PREFIX = ".omp/team-config/evidence/gate/";
const OWN = "acp-goal-first-turn-order";
const EARLIER = "acp-goal-command";
const HEAD = `${OWN}/f1/head-tests.txt`;
const MINIMUM = ["min-happy", "min-edge", "min-regression"];
const REQUIREMENTS = {
	order: "Input sent after a goal command waits for its first turn",
	overtake: "A later goal command overtakes waiting input",
	stop: "A Stop drops waiting input",
	dropped: "Waiting input goes on when the first turn does not come",
};
const EARLIER_REQUIREMENTS = {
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
const RESULT = /^\((pass|fail)\) .*> (goal-(?:first-turn|command) .*) \[[\d.]+ms\]$/;

/** requirement -> scenarios of a change's spec, before or after the change was archived */
function specOf(change) {
	const tail = "specs/acp-goal-command/spec.md";
	const file = [
		path.join(REPO, "openspec/changes", change, tail),
		...globSync(path.join(REPO, "openspec/changes/archive", `*-${change}`, tail)),
	].find(existsSync);
	if (!file) throw new Error(`no spec of ${change}`);
	const sections = readFileSync(file, "utf8").split(/^### Requirement: /m).slice(1);
	return new Map(sections.map(section => [section.split("\n")[0].trim(), [...section.matchAll(/^#### Scenario: (.*)$/gm)].map(match => match[1].trim())]));
}
const SPECS = { [OWN]: specOf(OWN), [EARLIER]: specOf(EARLIER) };

/** What the review of the whole diff found, each with its own tests; not scenarios of the spec. */
const FIXES = {
	startup: {
		title: "An objective is withdrawn while its turn starts",
		scenarios: ["Pause while the first turn starts", "Drop while the first turn starts", "Replacement while the first turn starts", "Mode change while the first turn starts", CONTROL],
	},
	withdrawn: {
		title: "What a withdrawn objective leaves behind, and when it can still be withdrawn",
		scenarios: ["Pause while the first turn waits for another turn to end", "Memory is switched off before the next turn", CONTROL],
	},
	joined: {
		title: "A new v1 goal prompt joins an open prompt whose goal has no first turn yet",
		scenarios: ["New goal prompt while the first turn starts", "New goal prompt while a steered objective waits in a running turn", CONTROL],
	},
	echo: { title: "A waiting v2 message is echoed after its own response", scenarios: ["Waiting message is answered before it is echoed", CONTROL] },
};
/** One report per group of `goal-first-turn` tests: [group, report, heading, scenarios] */
const GROUPS = [
	...Object.entries(REQUIREMENTS).map(([group, title]) => [group, `req-${group}`, `# Requirement: ${title}`, SPECS[OWN].get(title) ?? []]),
	...Object.entries(FIXES).map(([group, { title, scenarios }]) => [group, `fix-${group}`, `# Fix: ${title}`, scenarios]),
];

/** @param dir a copy of the evidence of both changes */
function check(dir) {
	const problems = [];
	for (const [change, requirements] of [[OWN, REQUIREMENTS], [EARLIER, EARLIER_REQUIREMENTS]]) {
		const known = Object.values(requirements);
		for (const name of SPECS[change].keys()) if (!known.includes(name)) problems.push(`the spec of ${change} has an unknown requirement "${name}"`);
		for (const name of known) if (!SPECS[change].has(name)) problems.push(`the spec of ${change} has no requirement "${name}"`);
	}
	const results = name => {
		if (!name || !existsSync(path.join(dir, name))) return [];
		return readFileSync(path.join(dir, name), "utf8").split("\n").flatMap(line => {
			const match = RESULT.exec(line);
			return match ? [{ kind: match[1], test: match[2] }] : [];
		});
	};
	const head = results(HEAD);
	for (const { kind, test } of head) if (kind === "fail") problems.push(`head-tests.txt: "${test}" fails`);
	const passes = test => head.some(result => result.kind === "pass" && result.test === test);

	const report = name => {
		const file = path.join(dir, OWN, "f1", `${name}.md`);
		if (!existsSync(file)) {
			problems.push(`${name}.md: missing`);
			return undefined;
		}
		const text = readFileSync(file, "utf8");
		if (!/^Result: PASS$/m.test(text)) problems.push(`${name}.md: no "Result: PASS" line`);
		for (const [, named] of text.matchAll(/`(?:node )?(\.omp\/[^`\s]+)[^`]*`/g)) {
			if (!named.startsWith(PREFIX) || !existsSync(path.join(dir, named.slice(PREFIX.length)))) {
				problems.push(`${name}.md: names ${named}, which does not exist`);
			}
		}
		return text;
	};
	/** The files each scenario's row cites. */
	const cited = (section, scenario) =>
		[...(section.split("\n").find(line => line.startsWith(`| ${scenario} |`)) ?? "").matchAll(/`([^`]+)`/g)].map(match => match[1].slice(PREFIX.length));

	for (const name of MINIMUM) {
		const text = report(name);
		if (text === undefined) continue;
		if (!/^ *[\d.]+s -> session\/prompt: /m.test(text) || !/^ *[\d.]+s <- prompt response: /m.test(text)) {
			problems.push(`${name}.md: holds no exchanged messages`);
		}
	}
	for (const [group, name, heading, scenarios] of GROUPS) {
		const text = report(name);
		if (text === undefined) continue;
		if (!text.startsWith(`${heading}\n`)) problems.push(`${name}.md: is not about "${heading}"`);
		for (const scenario of scenarios) {
			const files = cited(text, scenario);
			const where = `${name}.md: ${scenario}`;
			if (scenario === CONTROL) {
				if (files[0] !== `${OWN}/red/control-${group}.txt`) problems.push(`${where}: names no control run`);
				continue;
			}
			const test = `goal-first-turn ${group}: ${scenario}`;
			const own = name => name === test || name.startsWith(`${test} (`);
			const before = files[0] === `${OWN}/red/${group}.txt` ? results(files[0]).filter(result => own(result.test)) : [];
			const guarded = files.includes(`${OWN}/red/control-baseline.txt`) ? results(`${OWN}/red/control-baseline.txt`) : [];
			if (before.length === 0) problems.push(`${where}: names no run without the code`);
			for (const result of before) {
				if (result.kind === "pass" && !guarded.some(run => run.kind === "fail" && run.test === result.test)) {
					problems.push(`${where}: names no failing run of "${result.test}"`);
				}
				if (!passes(result.test)) problems.push(`${where}: "${result.test}" does not pass on the head`);
			}
			if (files.at(-1) !== HEAD) problems.push(`${where}: names no passing run on the head`);
		}
	}
	const earlier = report("req-acp-goal-command");
	if (earlier !== undefined) {
		for (const [group, requirement] of Object.entries(EARLIER_REQUIREMENTS)) {
			const section = earlier.split(`## Requirement: ${requirement}\n`)[1]?.split("## Requirement: ")[0] ?? "";
			for (const scenario of SPECS[EARLIER].get(requirement) ?? []) {
				const files = cited(section, scenario);
				const where = `req-acp-goal-command.md: ${group}: ${scenario}`;
				if (scenario === CONTROL) {
					if (files[0] !== `${EARLIER}/red/control-${group}.txt`) problems.push(`${where}: names no control run`);
					continue;
				}
				const test = `goal-command ${group}: ${scenario}`;
				if (!results(files[0]).some(result => result.kind === "fail" && result.test === test)) problems.push(`${where}: names no failing run without the code`);
				if (files.at(-1) !== HEAD || !passes(test)) problems.push(`${where}: "${test}" does not pass on the head`);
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
	const add = (name, alter, expected) => cases.push([name, alter, expected]);
	const f1 = name => `${OWN}/f1/${name}.md`;
	for (const name of [...MINIMUM, ...GROUPS.map(([, name]) => name), "req-acp-goal-command"]) {
		add(`${name} missing`, dir => rmSync(path.join(dir, f1(name))), `${name}.md: missing`);
		add(`${name} failed`, edit(f1(name), text => text.replace("Result: PASS", "Result: FAIL")), `${name}.md: no "Result: PASS"`);
		const dangling = `${PREFIX}${OWN}/f1/nowhere.txt`;
		add(`${name} dangling file`, edit(f1(name), text => `${text}\n\`${dangling}\`\n`), `${name}.md: names ${dangling}`);
	}
	for (const name of MINIMUM) {
		add(`${name} no messages`, edit(f1(name), text => text.replace(/```text\n[^]*?```/g, "")), `${name}.md: holds no exchanged messages`);
	}
	const renamed = test => text => text.split("\n").map(line => (line.includes(`> ${test} [`) || line.includes(`> ${test} (`) ? "" : line)).join("\n");
	for (const [group, name, heading, scenarios] of GROUPS) {
		add(`${name} other subject`, edit(f1(name), text => text.replace(heading, "# Another")), `${name}.md: is not about`);
		for (const scenario of scenarios) {
			const where = `${name}.md: ${scenario}: `;
			const row = change => edit(f1(name), text => text.split("\n").map(line => (line.startsWith(`| ${scenario} |`) ? change(line) : line)).join("\n"));
			if (scenario === CONTROL) {
				add(`${where}control`, row(line => line.replace(`control-${group}`, group)), `${where}names no control run`);
				continue;
			}
			const test = `goal-first-turn ${group}: ${scenario}`;
			add(`${where}row`, row(() => ""), `${where}names no run without the code`);
			add(`${where}RED lines`, edit(`${OWN}/red/${group}.txt`, renamed(test)), `${where}names no run without the code`);
			add(`${where}head file`, row(line => line.replace("head-tests.txt", "nowhere.txt")), `${where}names no passing run`);
			add(`${where}head lines`, edit(HEAD, renamed(test)), `${where}"${test}`);
			add(`${where}head failure`, edit(HEAD, text => text.replace(new RegExp(`^\\(pass\\)(?=.*> ${test} )`, "m"), "(fail)")), `head-tests.txt: "${test}`);
		}
	}
	add("a baseline-pass test without its control", edit(f1("req-stop"), text => text.replaceAll("control-baseline.txt", "stop.txt")), "req-stop.md: Stop while a message waits: names no failing run");
	for (const [group, requirement] of Object.entries(EARLIER_REQUIREMENTS)) {
		for (const scenario of SPECS[EARLIER].get(requirement)) {
			const where = `req-acp-goal-command.md: ${group}: ${scenario}: `;
			const at = `## Requirement: ${requirement}\n`;
			const rowless = edit(f1("req-acp-goal-command"), text => {
				const index = text.indexOf(at);
				return text.slice(0, index) + text.slice(index).replace(`| ${scenario} |`, "| Another |");
			});
			add(`${where}row`, rowless, scenario === CONTROL ? `${where}names no control run` : `${where}names no failing run`);
			if (scenario === CONTROL) continue;
			add(`${where}head line`, edit(HEAD, renamed(`goal-command ${group}: ${scenario}`)), `${where}"goal-command`);
		}
	}

	const failures = check(EVIDENCE).map(problem => `the unaltered reports fail: ${problem}`);
	for (const [name, alter, expected] of cases) {
		const dir = mkdtempSync(path.join(tmpdir(), "check-f1-"));
		try {
			for (const change of [OWN, EARLIER]) cpSync(path.join(EVIDENCE, change), path.join(dir, change), { recursive: true });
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
