#!/usr/bin/env bun
// F2 fix round 1, row 4.4: the shown-submission rule of check/shown.ts applied to the r5 round trip, which ran on
// the real daemon and so has no stub log. The session called `start_run(NAME)` from eval code; NAME is resolved
// to the object literal last assigned to `globalThis.NAME` before that call, its `prompt:` identifier to the
// template literal last assigned to `globalThis.PROMPT`. Each prompt must have been shown whole in a reply of a
// turn before the call (shownBefore). Exit 0 pass, 1 a prompt not shown, 2 a call whose prompt does not resolve.
// Usage: bun r5-round-trip-shown.ts ROW_FOLDER
import { readCalls, readPrompts } from "../check/lib.ts";
import { readReplies, shownBefore, turnAt } from "../check/shown.ts";

const folder = process.argv[2];
if (!folder) {
	console.error("usage: bun r5-round-trip-shown.ts ROW_FOLDER");
	process.exit(2);
}

function lastMatch(re: RegExp, text: string): RegExpExecArray | null {
	let last: RegExpExecArray | null = null;
	for (const m of text.matchAll(re)) last = m;
	return last;
}

const calls = readCalls(folder).filter(c => c.tool === "eval");
const prompts = readPrompts(folder);
const replies = readReplies(folder);
let code = "";
let sent = 0;
let failed = 0;
for (const call of calls) {
	const args = call.args as { code?: unknown };
	code += `\n${typeof args.code === "string" ? args.code : ""}`;
	for (const m of (typeof args.code === "string" ? args.code : "").matchAll(
		/\bstart_run\(\s*([A-Za-z_$][\w$]*)\s*\)/g,
	)) {
		sent++;
		const name = m[1];
		const obj = lastMatch(new RegExp(`globalThis\\.${name}\\s*=\\s*\\{([^}]*)\\}`, "g"), code);
		const ident = obj && /\bprompt:\s*([A-Za-z_$][\w$]*)/.exec(obj[1]);
		const tpl =
			ident &&
			lastMatch(new RegExp(`globalThis\\.${ident[1]}\\s*=\\s*\`((?:\\\\[\\s\\S]|[^\`\\\\])*)\`\\s*;`, "g"), code);
		if (!tpl || tpl[1].includes("${")) {
			console.log(`HARNESS start_run(${name}) at ${call.at}: prompt does not resolve to a plain template literal`);
			process.exit(2);
		}
		const prompt = tpl[1].replace(/\\([\s\S])/g, "$1");
		const turn = turnAt(Date.parse(call.at), prompts);
		const ok = shownBefore(prompt, turn, replies);
		if (!ok) failed++;
		console.log(
			`${ok ? "ok  " : "FAIL"} start_run(${name}) at ${call.at}, turn ${turn}, prompt ${ident[1]} (${prompt.length} chars): ${ok ? "shown whole before" : "no reply before this turn held it whole"}`,
		);
	}
}
if (sent === 0) {
	console.log("HARNESS no start_run(NAME) call in the eval code");
	process.exit(2);
}
process.exit(failed > 0 ? 1 : 0);
