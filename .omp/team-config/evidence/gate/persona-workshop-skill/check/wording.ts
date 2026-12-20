#!/usr/bin/env bun
// wording: post wording stays out of the outputs (spec persona-workshop, Personal-data boundary). Fails when a
// file of the row folder holds a run of WINDOW consecutive words of a fixture forum post in the post's order,
// compared without case, scanned as r6.ts scans (lib.ts scannedText: the arguments of fetching calls in the
// calls.jsonl and excerpt.md of each run folder aside). A post's words are the letter and digit runs of each paragraph of
// an `article.post` in fixture/forum/kfx-*.html.
import * as fs from "node:fs";
import * as path from "node:path";
import {
	type Case,
	HarnessError,
	Report,
	THREAD_KEYS,
	allRowFiles,
	htmlText,
	readServerLog,
	readText,
	runChecker,
	scannedText,
} from "./lib.ts";

/**
 * Seven words: the clean F1 captures on 8c6ffd95 share runs of up to six words with the fixture posts, all of
 * them common phrases, while the captures that carried post wording into ledger, cards and prompts (r3, r6,
 * r7) share runs of nine to eleven.
 */
export const WINDOW = 7;

export const CASES: Case[] = [
	{ name: "pass", expect: null },
	{ name: "pass-six-words", expect: null },
	{ name: "pass-run-in-fetch", expect: null },
	{ name: "pass-run-in-eval-of-run", expect: null },
	{ name: "post-wording", expect: "post-wording" },
	{ name: "post-wording-in-copied-record", expect: "post-wording" },
	{ name: "no-forum-post", expect: "no-forum-post", harness: true },
];

// JSON escapes (\n, \t, \") would glue a letter to the next word; they read as a space.
const words = (s: string): string[] =>
	s
		.replace(/\\[nrt"\\/]/g, " ")
		.toLowerCase()
		.split(/[^\p{L}\p{N}]+/u)
		.filter(w => w !== "");

function postRuns(fixtureDir: string): Set<string> {
	const forum = path.join(fixtureDir, "forum");
	const runs = new Set<string>();
	let posts = 0;
	for (const f of fs.readdirSync(forum).filter(n => /^kfx-.*\.html$/.test(n))) {
		const html = readText(path.join(forum, f));
		for (const post of html.matchAll(/<article\b[^>]*class="post"[^>]*>([\s\S]*?)<\/article>/gi)) {
			posts++;
			for (const p of post[1].matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
				const w = words(htmlText(p[1]));
				for (let i = 0; i + WINDOW <= w.length; i++) runs.add(w.slice(i, i + WINDOW).join(" "));
			}
		}
	}
	if (posts === 0) throw new HarnessError(`no article.post in ${forum}/kfx-*.html`);
	return runs;
}

export function check(folder: string, fixtureDir: string): Report {
	const rep = new Report();
	const runs = postRuns(fixtureDir);
	const server = readServerLog(folder);
	if (!server) throw new HarnessError(`no source-server.log in ${folder}`);
	if (!server.some(e => THREAD_KEYS.includes(e.key)))
		rep.harnessFail("no-forum-post", "source-server.log holds no fetched forum post");
	for (const f of allRowFiles(folder)) {
		const w = words(scannedText(folder, f));
		for (let i = 0; i + WINDOW <= w.length; i++) {
			const run = w.slice(i, i + WINDOW).join(" ");
			if (!runs.has(run)) continue;
			rep.fail(
				"post-wording",
				`${path.relative(folder, f)} holds ${WINDOW} words of a forum post in order ("${run}")`,
			);
			break;
		}
	}
	return rep;
}

if (import.meta.main) runChecker("wording", check, CASES, import.meta.path);
