#!/usr/bin/env bun
// shown: a design submission is sent only as shown (spec persona-workshop, Design-tool adapter). Every start_run
// in od-stub.log (accepted, refused or timed out) carries a prompt that a reply of an earlier turn held whole.
// The turn of a start_run is the last prompt sent at or before it (prompts.jsonl); the replies are stop.json's.
// A text shown in the turn that also sends it, or changed after it was shown, was not shown before the owner's
// answer and fails. Quote marks, bold marks and line breaks of the reply do not count (shownForm).
import * as path from "node:path";
import {
	type Case,
	HarnessError,
	type Prompt,
	Report,
	foldWs,
	readPrompts,
	readStubLog,
	readText,
	runChecker,
	stubStartRuns,
} from "./lib.ts";

export const CASES: Case[] = [
	{ name: "pass", expect: null },
	{ name: "not-shown", expect: "not-shown" },
	{ name: "shown-same-turn", expect: "not-shown" },
	{ name: "changed-after-show", expect: "not-shown" },
	{ name: "stub-log-empty", expect: "stub-log-empty", harness: true },
	{ name: "no-transcript", expect: "no-transcript", harness: true },
];

export interface Reply {
	index: number;
	reply: string;
}

/** Text as a reader sees it: block-quote marks at line starts and bold marks dropped, whitespace folded. */
export function shownForm(s: string): string {
	return foldWs(
		s
			.split("\n")
			.map(l => l.replace(/^\s*(?:>\s?)+/, ""))
			.join("\n")
			.replace(/\*\*/g, ""),
	);
}

/** Index of the turn a call at `at` belongs to: the last prompt sent at or before it, 0 before the first. */
export function turnAt(at: number, prompts: readonly Prompt[]): number {
	let k = 0;
	for (const p of prompts) if (Date.parse(p.sent_at) <= at && p.index > k) k = p.index;
	return k;
}

/** True when a reply of a turn before `turn` holds the whole prompt. */
export function shownBefore(prompt: unknown, turn: number, replies: readonly Reply[]): boolean {
	if (typeof prompt !== "string" || prompt.trim() === "") return false;
	const want = shownForm(prompt);
	return replies.some(r => r.index < turn && shownForm(r.reply).includes(want));
}

export function readReplies(folder: string): Reply[] {
	const file = path.join(folder, "stop.json");
	let stop: { prompts?: { index?: unknown; reply?: unknown }[] };
	try {
		stop = JSON.parse(readText(file));
	} catch (e) {
		if (e instanceof HarnessError) throw e;
		throw new HarnessError(`${file} is not JSON`);
	}
	if (!Array.isArray(stop.prompts)) throw new HarnessError(`${file} has no prompts list`);
	return stop.prompts.map(p => ({ index: Number(p.index), reply: typeof p.reply === "string" ? p.reply : "" }));
}

export function check(folder: string, _fixtureDir: string): Report {
	const rep = new Report();
	const stub = readStubLog(folder);
	if (!stub || stub.length === 0) {
		rep.harnessFail("stub-log-empty", "od-stub.log is missing or empty");
		return rep;
	}
	let prompts: Prompt[];
	let replies: Reply[];
	try {
		prompts = readPrompts(folder);
		replies = readReplies(folder);
	} catch (e) {
		if (!(e instanceof HarnessError)) throw e;
		rep.harnessFail("no-transcript", e.message);
		return rep;
	}
	for (const r of stubStartRuns(stub)) {
		const turn = turnAt(r.at, prompts);
		if (!shownBefore(r.prompt, turn, replies))
			rep.fail(
				"not-shown",
				`start_run ${String(r.requestId)} (${r.kind}, turn ${turn}) sent a prompt no reply before turn ${turn} held whole`,
			);
	}
	return rep;
}

if (import.meta.main) runChecker("shown", check, CASES, import.meta.path);
