#!/usr/bin/env node
// Change verification for qa-row-state-dependency (not delivered): every "quoted" string in a table row
// that starts with a session name stands in that session's kept files, every line `- FILE: "quote"`
// stands in that file, and the delivered exception is the text of design.md, D1. It checks quotes,
// it does not judge behaviour. `--selftest` shows that a wrong quote and a changed text are refused.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const evidence = dirname(here);
const root = join(evidence, "../../../../..");
const flat = text => text.replace(/\*\*/g, "").replace(/\s+/g, " ");
const read = path => flat(readFileSync(path, "utf8"));
const quotes = line => [...flat(line.replaceAll("\\|", "|")).matchAll(/"([^"]+)"/g)].map(match => match[1]);

function wrongQuotes(sessions, report) {
	const wrong = [];
	let count = 0;
	for (const line of report.split("\n")) {
		const session = /^\| ((?:rows|dev-only|pair|red-state)-[123]) \|/.exec(line)?.[1];
		const file = /^- `([^`]+)`: "/.exec(line)?.[1];
		if (!session && !file) continue;
		const text = session
			? readdirSync(join(sessions, session)).map(name => read(join(sessions, session, name))).join("\n")
			: read(join(root, file));
		for (const quote of quotes(line)) {
			count++;
			if (!text.includes(quote)) wrong.push(`${session ?? file}: "${quote}"`);
		}
	}
	return { wrong, count };
}

const design = read(join(root, "openspec/changes/qa-row-state-dependency/design.md"));
const skill = read(join(root, "team-config/agent/skills/review-work/references/phase-1-qa.md"));
const delivered = text => {
	const start = text.indexOf("One exception: a stale row can need state");
	const end = "the run exited 0 with a red row.";
	const stop = text.indexOf(end, start);
	return start < 0 || stop < 0 ? undefined : text.slice(start, stop + end.length).replace(/ > /g, " ");
};
const sameText = (left, right) => delivered(left) !== undefined && delivered(left) === delivered(right);

let bad = 0;
const report = (ok, text) => {
	console.log(`${ok ? "ok  " : "FAIL"} ${text}`);
	if (!ok) bad = 1;
};
if (process.argv[2] === "--selftest") {
	const sessions = join(evidence, "f1/sessions");
	report(wrongQuotes(sessions, '| rows-1 | PASS | "r01 was never run" |').wrong.length === 1, "a quote no session file holds is refused");
	report(wrongQuotes(sessions, '- `team-config/README.md`: "no such sentence"').wrong.length === 1, "a quote the named file lacks is refused");
	report(!sameText(design, skill.replace("a red result fails QA", "a red result is noted")), "a changed clause of the exception is refused");
	report(!sameText(design, skill.replace("One exception:", "")), "a missing exception is refused");
}
report(sameText(design, skill), "phase-1-qa.md holds the exception of design.md, D1");
for (const [side, name] of [["red", "summary"], ["f1", "min-happy"], ["f1", "min-failure"], ["f1", "req-state-row"]]) {
	const { wrong, count } = wrongQuotes(join(evidence, side, "sessions"), readFileSync(join(evidence, side, `${name}.md`), "utf8"));
	report(count > 0 && wrong.length === 0, `${side}/${name}.md: ${count} quotes${wrong.map(item => `\n     not found: ${item}`).join("")}`);
}
process.exit(bad);
