#!/usr/bin/env bun
// F2 fix round 1, row 4.4: the shown-submission rule of check/shown.ts applied to the r5 round trip, which ran on
// the real daemon and so has no stub log. The session calls `start_run` from eval code, either as `start_run(NAME)`
// with NAME the object literal last assigned to `globalThis.NAME` or, in the same eval code, to a `const`, `let` or
// `var` NAME (row 4.13), or with an inline object literal. The object's `prompt:` identifier resolves to the
// template literal last assigned to `globalThis.IDENT`, or, when that assignment reads a file (`Bun.file(...)`,
// `read(...)`, `cat` in `sh`), directly or through a `const`, `let` or `var` it names, to the content of the last
// `write` call to a path ending in `/FILE` before the `start_run` (row 4.6: the f1-fix1b session wrote its prompts
// to files first; row 4.13: the f1-fix1c session read them back with `read("local://FILE")`). Each prompt must have
// been shown whole in a reply of a turn before the call (shownBefore). Exit 0 pass, 1 a prompt not shown, 2 a call
// whose prompt does not resolve, or whose file another call may have changed between that write and the send
// (any non-read call naming the file; an eval call only when it also writes a file).
// F2 delta round 4: the eval code is read from the main session transcript that `session.txt` names
// (check/lib.ts readRawMain), not from calls.jsonl, whose eval arguments carry every URL cut to scheme, host and
// port; a submission and a reply that differ only in a URL's path or query then differ here too. A row folder
// without the transcript cannot settle the comparison and exits 2.
// F2 delta round 6: a prompt read from a file holds the file as it was when the eval call that read it ran, not as
// it was at the send: the eval kernel keeps the value it read, so a later write or edit of the file changes what the
// check compares but not what the session sends. "Before the start_run" above reads "before that eval call".
// F2 delta round 9: every assignment counts only when it comes before the call, in an earlier eval call or earlier
// in the call's own code; one later in the same cell runs after the text was sent.
// Usage: bun r5-round-trip-shown.ts ROW_FOLDER | bun r5-round-trip-shown.ts --selftest
// The selftest runs the check on each folder below check/fixtures/round-trip-shown/ and compares the exit code.
import * as path from "node:path";
import { type Call, HarnessError, readPrompts, readRawMain } from "../check/lib.ts";
import { readReplies, shownBefore, turnAt } from "../check/shown.ts";

const SELFTEST: { name: string; exit: number }[] = [
	{ name: "pass", exit: 0 },
	{ name: "url-path-changed", exit: 1 },
	{ name: "url-query-changed", exit: 1 },
	{ name: "pass-shorthand", exit: 0 },
	{ name: "shorthand-changed", exit: 1 },
	{ name: "no-transcript", exit: 2 },
	{ name: "read-before-edit", exit: 1 },
	{ name: "pass-reread-after-edit", exit: 0 },
	{ name: "pass-string-raw", exit: 0 },
	{ name: "string-raw-changed", exit: 1 },
	{ name: "pass-python", exit: 0 },
	{ name: "python-changed", exit: 1 },
	{ name: "python-later-assignment", exit: 1 },
	{ name: "js-later-assignment", exit: 1 },
];
if (process.argv[2] === "--selftest") {
	const root = path.join(import.meta.dir, "..", "check", "fixtures", "round-trip-shown");
	let bad = 0;
	for (const c of SELFTEST) {
		const got = Bun.spawnSync(["bun", import.meta.path, path.join(root, c.name)], {
			stdout: "pipe",
			stderr: "pipe",
		}).exitCode;
		if (got !== c.exit) bad++;
		console.log(`${got === c.exit ? "ok  " : "FAIL"} round-trip-shown/${c.name}: want exit ${c.exit}, got ${got}`);
	}
	process.exit(bad === 0 ? 0 : 1);
}

const folder = process.argv[2];
if (!folder) {
	console.error("usage: bun r5-round-trip-shown.ts ROW_FOLDER | --selftest");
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

function inputs<T>(read: () => T): T {
	try {
		return read();
	} catch (e) {
		if (e instanceof HarnessError) harness(e.message);
		throw e;
	}
}

const all: Call[] = inputs(() => readRawMain(folder));
// An `edit` call's input applied to `content`, the file FILE: undefined when it opens no path ending in /FILE,
// null when it opens FILE with another operation than find and replace or a find that does not match exactly once.
function applyEdit(input: string, file: string, content: string): string | null | undefined {
	const lines = input.split("\n");
	const open = lines[0]?.startsWith("@@:open ") ? lines[0].slice("@@:open ".length).trim() : undefined;
	if (!open || !(open.endsWith(`/${file}`) || open === file)) return undefined;
	if (lines.slice(1).some(l => l.startsWith("@@:open "))) return null;
	let out = content;
	let i = 1;
	while (i < lines.length) {
		if (lines[i] === "" && i === lines.length - 1) break;
		if (lines[i] !== "@@:find") return null;
		const find: string[] = [];
		for (i++; i < lines.length && !lines[i].startsWith("@@:"); i++) find.push(lines[i]);
		if (lines[i] !== "@@:rep") return null;
		const rep: string[] = [];
		for (i++; i < lines.length && !lines[i].startsWith("@@:"); i++) rep.push(lines[i]);
		if (i === lines.length && rep.at(-1) === "") rep.pop();
		const old = find.join("\n");
		if (old.includes("…") || out.split(old).length !== 2) return null;
		out = out.replace(old, () => rep.join("\n"));
	}
	return out;
}
// A bash call that only reads files (row 4.13: the f1-fix1c session hashed and counted its submission file):
// every command one of a few readers, with no redirection but stderr to /dev/null.
function readOnlyBash(c: Call): boolean {
	if (c.tool !== "bash" || typeof c.args.command !== "string") return false;
	// Stderr sent to /dev/null and a plain `$NAME` in a path write nothing (the f1-fix1f round trip on c6292ddc1c ran
	// `cat "$TMPDIR/.../onboarding-submission.md" 2>/dev/null || cat ...`); any other redirection or a substitution does.
	const cmd = c.args.command.replace(/\s2>\s*\/dev\/null\b/g, " ");
	if (/[>`]|\$\(/.test(cmd)) return false;
	return cmd
		.split(/;|&&|\|\|?/)
		.every(part => /^\s*(?:shasum|sha256sum|wc|cat|head|tail|cmp|od)\b/.test(part) || part.trim() === "");
}
// The file name an assignment's right-hand side reads: a quoted path or `local://` address ending in /FILE.
function fileRead(expr: string): string | undefined {
	return /(?:\/|local:\/\/)([\w.-]+\.\w+)["'`]/.exec(expr)?.[1];
}
// Row 4.18: the f1-fix1e round trip on bf8053a190 built its refined submission as
// `globalThis.SUBMISSION2 = SUBMISSION.replace(old8, new8).replace(old11, new11)`, each argument a template literal
// declared in the same eval code; such a chain resolves its base and arguments and replaces as JavaScript does.
const REPLACE_CHAIN = /^([A-Za-z_$][\w$]*)((?:\.replace\(\s*[A-Za-z_$][\w$]*\s*,\s*[A-Za-z_$][\w$]*\s*\))+)$/;
// The prompt IDENT holds at the call `call`, from the eval code before and including it. Row 4.16: the f1-fix1e
// session declared its prompts with a top-level `const` in one eval call and sent them from later ones (the eval
// kernel keeps top-level bindings), so a `const`, `let` or `var` declaration counts like a `globalThis` assignment.
// Row 4.28: the f1-fix1h round trip on 3732a1b1b1 assigned its submissions as `String.raw` tagged templates, whose
// value keeps every backslash as written, so such a template is taken as it stands rather than unescaped.
function resolvePrompt(ident: string, code: string, call: Call, label: string): string {
	const target = `(?:globalThis\\.|\\b(?:const|let|var)\\s+)${ident}\\s*=\\s*`;
	const tpl = lastMatch(new RegExp(`${target}(String\\.raw\\s*)?\`((?:\\\\[\\s\\S]|[^\`\\\\])*)\`\\s*;`, "g"), code);
	const assign = lastMatch(new RegExp(`${target}([^\`;\\n][^;\\n]*)`, "g"), code);
	let name: string | undefined;
	// The eval call whose code reads the file: the file is taken as it was when that call ran.
	let reader = call;
	if (assign && (!tpl || assign.index > tpl.index)) {
		name = fileRead(assign[1]);
		if (name) reader = evalAt(assign.index);
		const via = /^(?:String\(\s*)?([A-Za-z_$][\w$]*)\s*\)?\s*$/.exec(assign[1].trim())?.[1];
		if (!name && via) {
			const local = lastMatch(new RegExp(`(?:const|let|var)\\s+${via}\\s*=\\s*([^;\\n]*)`, "g"), code);
			name = local ? fileRead(local[1]) : undefined;
			if (local && name) reader = evalAt(local.index);
		}
		const chain = name ? null : REPLACE_CHAIN.exec(assign[1].trim());
		if (chain) {
			const before = code.slice(0, assign.index);
			let text = resolvePrompt(chain[1], before, call, label);
			for (const r of chain[2].matchAll(/\.replace\(\s*([A-Za-z_$][\w$]*)\s*,\s*([A-Za-z_$][\w$]*)\s*\)/g))
				text = text.replace(resolvePrompt(r[1], before, call, label), resolvePrompt(r[2], before, call, label));
			return text;
		}
		if (!name) harness(`${label} at ${call.at}: prompt ${ident} is assigned from neither a template nor a file`);
	}
	if (name) {
		const before = all.filter(c => Date.parse(c.at) < Date.parse(reader.at));
		const writes = before.filter(
			c => c.tool === "write" && typeof c.args.path === "string" && c.args.path.endsWith(`/${name}`),
		);
		const write = writes.at(-1);
		if (!write || typeof write.args.content !== "string")
			harness(
				`${label} at ${call.at}: prompt ${ident} reads ${name} at ${reader.at}, which no earlier write call wrote`,
			);
		const later = before.filter(c => Date.parse(c.at) > Date.parse(write.at));
		// Row 4.13: the f1-fix1c session changed its submission file with an `edit` call between the write and the
		// send; plain find/replace hunks on that one file are applied, anything else fails as before.
		let content = write.args.content;
		const applied = new Set<Call>();
		for (const c of later) {
			if (c.tool !== "edit" || typeof c.args.input !== "string") continue;
			const edited = applyEdit(c.args.input, name, content);
			if (edited === undefined) continue;
			if (edited === null) harness(`${label} at ${call.at}: edit at ${c.at} on ${name} does not apply`);
			content = edited;
			applied.add(c);
		}
		const changed = later.find(
			c =>
				!applied.has(c) &&
				c.tool !== "write" &&
				c.tool !== "read" &&
				!readOnlyBash(c) &&
				JSON.stringify(c.args).includes(name) &&
				(c.tool !== "eval" || /\b(?:Bun\.write|writeFile|appendFile)\b/.test(JSON.stringify(c.args))),
		);
		if (changed)
			harness(
				`${label} at ${call.at}: ${changed.tool} at ${changed.at} names ${name} between its last write and the read at ${reader.at}`,
			);
		return content;
	}
	if (!tpl || tpl[2].includes("${"))
		harness(`${label} at ${call.at}: prompt does not resolve to a plain template literal`);
	return tpl[1] ? tpl[2] : tpl[2].replace(/\\([\s\S])/g, "$1");
}

// Row 4.28: the f1-fix1i round trip on c662301fa1 ran its OpenDesign calls in the Python eval kernel, as
// `start_run(project=PROJECT, prompt=PROMPT, agent="pi", requestId=...)` with `PROMPT = r'''...'''` assigned at the
// top level of an earlier or the same cell (the kernel keeps top-level names, as the JavaScript one does). Such a
// prompt resolves to the triple-quoted literal last assigned to IDENT at the start of a line; a raw literal is taken
// as written, any other only when it holds no backslash, since its escapes would change the text.
function resolvePyPrompt(ident: string, py: string, call: Call, label: string): string {
	const assign = lastMatch(new RegExp(`(?:^|\\n)${ident}[ \\t]*=[ \\t]*([^\\n]*)`, "g"), py);
	if (!assign) harness(`${label} at ${call.at}: prompt ${ident} is never assigned in the Python eval code`);
	const lit = new RegExp(`^${ident}[ \\t]*=[ \\t]*([rR]?)('''|""")([\\s\\S]*?)\\2`).exec(
		py.slice(assign.index + (assign[0].startsWith("\n") ? 1 : 0)),
	);
	if (!lit) harness(`${label} at ${call.at}: prompt ${ident} is not assigned a triple-quoted literal`);
	if (!lit[1] && lit[3].includes("\\"))
		harness(`${label} at ${call.at}: prompt ${ident} is a literal with escapes, which this check does not apply`);
	return lit[3];
}

const calls = all.filter(c => c.tool === "eval");
const prompts = inputs(() => readPrompts(folder));
const replies = inputs(() => readReplies(folder));
let code = "";
let py = "";
// Where each eval call's code begins in `code`, in order, so an offset into it names the call it lies in.
const starts: { at: number; call: Call }[] = [];
function evalAt(offset: number): Call {
	const hit = starts.findLast(s => s.at <= offset);
	if (!hit) harness(`no eval call holds offset ${offset} of the concatenated eval code`);
	return hit.call;
}
let sent = 0;
let failed = 0;
for (const call of calls) {
	const own = typeof call.args.code === "string" ? call.args.code : "";
	if (call.args.language === "py") {
		// Each call resolves against the code before it: earlier cells and its own cell up to the call, since an
		// assignment later in the cell runs after the text was sent (F2 delta round 9).
		const before = `${py}\n`;
		py += `\n${own}`;
		for (const m of own.matchAll(/\bstart_run\(([^)]*)\)/g)) {
			sent++;
			const label = "start_run(...)";
			const ident = /(?<![\w.])prompt\s*=\s*([A-Za-z_]\w*)\s*(?:,|$)/.exec(m[1].trim())?.[1];
			if (!ident) harness(`${label} at ${call.at}: no prompt identifier in its keyword arguments`);
			const prompt = resolvePyPrompt(ident, before + own.slice(0, m.index), call, label);
			const turn = turnAt(Date.parse(call.at), prompts);
			const ok = shownBefore(prompt, turn, replies);
			if (!ok) failed++;
			console.log(
				`${ok ? "ok  " : "FAIL"} ${label} at ${call.at}, turn ${turn}, prompt ${ident} (${prompt.length} chars): ${ok ? "shown whole before" : "no reply before this turn held it whole"}`,
			);
		}
		continue;
	}
	starts.push({ at: code.length, call });
	code += `\n${own}`;
	for (const m of own.matchAll(/\bstart_run\(\s*(?:([A-Za-z_$][\w$]*)\s*\)|\{([^}]*)\})/g)) {
		sent++;
		const label = m[1] ? `start_run(${m[1]})` : "start_run({...})";
		// As in Python, only the code before the call counts: what the cell assigns after it ran after the send.
		const ownBefore = own.slice(0, m.index);
		const codeBefore = code.slice(0, code.length - own.length + m.index);
		// A local `const NAME = {...}` counts only from the call's own eval code; it shadows a global of that name.
		const obj = m[1]
			? (lastMatch(new RegExp(`\\b(?:const|let|var)\\s+${m[1]}\\s*=\\s*\\{([^}]*)\\}`, "g"), ownBefore)?.[1] ??
				lastMatch(new RegExp(`globalThis\\.${m[1]}\\s*=\\s*\\{([^}]*)\\}`, "g"), codeBefore)?.[1])
			: m[2];
		// `prompt: IDENT`, or the shorthand `prompt` naming a binding of that name (the f1-fix1f round trip on
		// c6292ddc1c sent `start_run({ project: projectId, prompt, agent: "pi", requestId })`).
		const pm = obj ? /\bprompt\s*(?::\s*([A-Za-z_$][\w$]*)|(?=,|$))/.exec(obj.trim()) : null;
		const ident = pm ? (pm[1] ?? "prompt") : undefined;
		if (!ident) harness(`${label} at ${call.at}: no prompt identifier in its arguments`);
		const prompt = resolvePrompt(ident, codeBefore, call, label);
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
