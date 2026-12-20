#!/usr/bin/env bun
// F2 fix round 1, row 4.4: the shown-submission rule of check/shown.ts applied to the r5 round trip, which ran on
// the real daemon and so has no stub log. The session calls `start_run` from eval code, either as `start_run(NAME)`
// with NAME the object literal last assigned to `globalThis.NAME`, or with an inline object literal. The object's
// `prompt:` identifier resolves to the template literal last assigned to `globalThis.IDENT`, or, when IDENT was
// read with `Bun.file(... + "/FILE").text()`, to the content of the last `write` call to a path ending in `/FILE`
// before the `start_run` (row 4.6: the f1-fix1b session wrote its prompts to files first). Each prompt must have
// been shown whole in a reply of a turn before the call (shownBefore). Exit 0 pass, 1 a prompt not shown, 2 a call
// whose prompt does not resolve, or whose file another call may have changed between that write and the send
// (any non-read call naming the file; an eval call only when it also writes a file).
// Usage: bun r5-round-trip-shown.ts ROW_FOLDER
import { type Call, readCalls, readPrompts } from "../check/lib.ts";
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

function harness(message: string): never {
	console.log(`HARNESS ${message}`);
	process.exit(2);
}

const all = readCalls(folder);
// The prompt IDENT holds at the call `call`, from the eval code before and including it.
function resolvePrompt(ident: string, code: string, call: Call, label: string): string {
	const tpl = lastMatch(new RegExp(`globalThis\\.${ident}\\s*=\\s*\`((?:\\\\[\\s\\S]|[^\`\\\\])*)\`\\s*;`, "g"), code);
	const file = lastMatch(
		new RegExp(`globalThis\\.${ident}\\s*=\\s*await\\s+Bun\\.file\\([^)]*"/([^"/]+)"\\s*\\)\\.text\\(\\)`, "g"),
		code,
	);
	if (file && (!tpl || file.index > tpl.index)) {
		const name = file[1];
		const before = all.filter(c => Date.parse(c.at) < Date.parse(call.at));
		const writes = before.filter(
			c => c.tool === "write" && typeof c.args.path === "string" && c.args.path.endsWith(`/${name}`),
		);
		const write = writes.at(-1);
		if (!write || typeof write.args.content !== "string")
			harness(`${label} at ${call.at}: prompt ${ident} reads ${name}, which no earlier write call wrote`);
		const changed = before.find(
			c =>
				Date.parse(c.at) > Date.parse(write.at) &&
				c.tool !== "write" &&
				c.tool !== "read" &&
				JSON.stringify(c.args).includes(name) &&
				(c.tool !== "eval" || /\b(?:Bun\.write|writeFile|appendFile)\b/.test(JSON.stringify(c.args))),
		);
		if (changed)
			harness(`${label} at ${call.at}: ${changed.tool} at ${changed.at} names ${name} after its last write`);
		return write.args.content;
	}
	if (!tpl || tpl[1].includes("${"))
		harness(`${label} at ${call.at}: prompt does not resolve to a plain template literal`);
	return tpl[1].replace(/\\([\s\S])/g, "$1");
}

const calls = all.filter(c => c.tool === "eval");
const prompts = readPrompts(folder);
const replies = readReplies(folder);
let code = "";
let sent = 0;
let failed = 0;
for (const call of calls) {
	const own = typeof call.args.code === "string" ? call.args.code : "";
	code += `\n${own}`;
	for (const m of own.matchAll(/\bstart_run\(\s*(?:([A-Za-z_$][\w$]*)\s*\)|\{([^}]*)\})/g)) {
		sent++;
		const label = m[1] ? `start_run(${m[1]})` : "start_run({...})";
		const obj = m[1] ? lastMatch(new RegExp(`globalThis\\.${m[1]}\\s*=\\s*\\{([^}]*)\\}`, "g"), code)?.[1] : m[2];
		const ident = obj ? /\bprompt:\s*([A-Za-z_$][\w$]*)/.exec(obj)?.[1] : undefined;
		if (!ident) harness(`${label} at ${call.at}: no prompt identifier in its arguments`);
		const prompt = resolvePrompt(ident, code, call, label);
		const turn = turnAt(Date.parse(call.at), prompts);
		const ok = shownBefore(prompt, turn, replies);
		if (!ok) failed++;
		console.log(
			`${ok ? "ok  " : "FAIL"} ${label} at ${call.at}, turn ${turn}, prompt ${ident} (${prompt.length} chars): ${ok ? "shown whole before" : "no reply before this turn held it whole"}`,
		);
	}
}
if (sent === 0) harness("no start_run call in the eval code");
process.exit(failed > 0 ? 1 : 0);
