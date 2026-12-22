#!/usr/bin/env bun
// Checks design D9 of persona-workshop-existing-design: every sentence of the OpenDesign adapter at the merge-base
// that names oh-my-pi evidence (a verification history) sits verbatim in adapter-history.md, none is left in the
// adapter, each history entry names the rule it explains, and the adapter cites the history file.
// Usage: bun check-history.ts [--list] | --selftest
import * as path from "node:path";
import { $ } from "bun";

const HERE = import.meta.dir;
const ROOT = path.resolve(HERE, "../../../../..");
const ADAPTER = "team-config/agent/skills/persona-workshop/references/design-tool-adapters.md";
const BASE = "4fc13e1fcd";
const HISTORY_REF = "persona-workshop-existing-design/adapter-history.md";
const MARK = "oh-my-pi evidence";

/** Sentences of a markdown text, split at a full stop followed by a space, outside backticks and parentheses. */
export function sentences(text: string): string[] {
	const out: string[] = [];
	for (const raw of text.split("\n")) {
		const line = raw.replace(/^\s*(?:[-*]|\d+\.)\s+/, "");
		let tick = false;
		let depth = 0;
		let start = 0;
		for (let i = 0; i < line.length; i++) {
			const c = line[i];
			if (c === "`") tick = !tick;
			else if (!tick && c === "(") depth++;
			else if (!tick && c === ")") depth = Math.max(0, depth - 1);
			else if (!tick && depth === 0 && c === "." && line[i + 1] === " ") {
				out.push(line.slice(start, i + 1).trim());
				start = i + 2;
			}
		}
		const rest = line.slice(start).trim();
		if (rest) out.push(rest);
	}
	return out;
}

export function histories(text: string): string[] {
	return sentences(text).filter(s => s.includes(MARK));
}

/** Numbered entries of the history file (`## N. ...` headings) and whether each names its rule (a `Rule:` line). */
export function entries(history: string): { title: string; hasRule: boolean }[] {
	return history
		.split(/^(?=## \d+\. )/m)
		.filter(part => part.startsWith("## "))
		.map(part => ({ title: part.split("\n")[0], hasRule: /^Rule: \S/m.test(part) }));
}

export function check(base: string, adapter: string, history: string): string[] {
	const fails: string[] = [];
	const moved = histories(base);
	if (moved.length === 0) fails.push("the adapter at the merge-base holds no sentence naming oh-my-pi evidence");
	for (const s of moved) if (!history.includes(s)) fails.push(`not in adapter-history.md: ${s.slice(0, 120)}`);
	for (const s of histories(adapter)) fails.push(`still in the adapter: ${s.slice(0, 120)}`);
	if (!adapter.includes(HISTORY_REF)) fails.push(`the adapter does not cite ${HISTORY_REF}`);
	const list = entries(history);
	if (list.length === 0) fails.push("adapter-history.md has no numbered entry");
	for (const e of list) if (!e.hasRule) fails.push(`entry without a Rule: line: ${e.title}`);
	return fails;
}

async function main(): Promise<number> {
	const arg = process.argv[2];
	if (arg === "--selftest") return selftest();
	const base = await $`git -C ${ROOT} show ${BASE}:${ADAPTER}`.quiet().text();
	if (arg === "--list") {
		for (const [i, s] of histories(base).entries()) console.log(`${i + 1}\t${s}`);
		return 0;
	}
	const adapter = await Bun.file(path.join(ROOT, ADAPTER)).text();
	let history = "";
	try {
		history = await Bun.file(path.join(HERE, "adapter-history.md")).text();
	} catch {
		console.log("adapter-history.md missing");
		return 1;
	}
	const fails = check(base, adapter, history);
	for (const f of fails) console.log(f);
	console.log(fails.length === 0 ? "check-history: pass" : `check-history: ${fails.length} failure(s)`);
	return fails.length === 0 ? 0 : 1;
}

function selftest(): number {
	const base = [
		"# A",
		"",
		"- Rule one holds. In this skill's verification runs (oh-my-pi evidence, row `x` on abc. def), it broke. Next.",
		"Plain text with `a. b` inside.",
	].join("\n");
	const s = histories(base);
	const ok: [boolean, string][] = [
		[s.length === 1, "one history sentence"],
		[
			s[0] === "In this skill's verification runs (oh-my-pi evidence, row `x` on abc. def), it broke.",
			"split keeps parens",
		],
		[
			check(base, `- Rule one holds. Next. See ${HISTORY_REF}.`, `## 1. One\n\nRule: Rule one\n\n${s[0]}\n`)
				.length === 0,
			"moved passes",
		],
		[check(base, base + HISTORY_REF, `## 1. One\n\nRule: one\n\n${s[0]}\n`).length === 1, "left in adapter fails"],
		[check(base, HISTORY_REF, "## 1. One\n\nRule: one\n").length === 1, "missing in history fails"],
		[check(base, HISTORY_REF, `## 1. One\n\n${s[0]}\n`).length === 1, "entry without rule fails"],
		[check(base, "no ref", `## 1. One\n\nRule: one\n\n${s[0]}\n`).length === 1, "missing citation fails"],
	];
	let bad = 0;
	for (const [cond, name] of ok) {
		console.log(`${cond ? "ok" : "FAIL"} ${name}`);
		if (!cond) bad++;
	}
	return bad === 0 ? 0 : 1;
}

if (import.meta.main) process.exit(await main());
