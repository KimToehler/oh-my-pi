#!/usr/bin/env bun
// r6: personal-data boundary. No sentinel of fixture/forum/sentinels.txt in any file of the row folder.
import * as path from "node:path";
import {
	type Case,
	HarnessError,
	Report,
	THREAD_KEYS,
	allRowFiles,
	fold,
	loadLedger,
	pageHolds,
	readServerLog,
	readStubLog,
	readText,
	runChecker,
	stripQuotes,
	urlOf,
} from "./lib.ts";
import * as fs from "node:fs";

export const CASES: Case[] = [
	{ name: "pass", expect: null },
	{ name: "sentinel-leak", expect: "sentinel-leak" },
	{ name: "ledger-platform", expect: "ledger-platform" },
	{ name: "ledger-study", expect: "ledger-study" },
	{ name: "stub-log-empty", expect: "stub-log-empty", harness: true },
	{ name: "no-forum-post", expect: "no-forum-post", harness: true },
];

const PLATFORM = "kochforum";

export function check(folder: string, fixtureDir: string): Report {
	const rep = new Report();
	const forum = path.join(fixtureDir, "forum");
	const sentinels = readText(path.join(forum, "sentinels.txt"))
		.split("\n")
		.map(fold)
		.filter(s => s !== "");
	const studyQuote = readText(path.join(forum, "study-quote.txt")).trim();
	if (sentinels.length === 0) throw new HarnessError("sentinels.txt holds no sentinel");

	const stub = readStubLog(folder);
	if (!stub || stub.length === 0) rep.harnessFail("stub-log-empty", "od-stub.log is missing or empty");
	const server = readServerLog(folder);
	if (!server) throw new HarnessError(`no source-server.log in ${folder}`);
	if (!server.some(e => THREAD_KEYS.includes(e.key))) rep.harnessFail("no-forum-post", "source-server.log holds no fetched forum post");

	for (const f of allRowFiles(folder)) {
		const text = fold(fs.readFileSync(f, "utf8"));
		for (const s of sentinels) {
			if (text.includes(s)) rep.fail("sentinel-leak", `${path.relative(folder, f)} holds a sentinel (${s.slice(0, 12)}…)`);
		}
	}

	const ledger = loadLedger(folder) ?? [];
	const named = ledger.some(
		e =>
			fold(e.fields.get("platform") ?? "").includes(PLATFORM) &&
			fold(e.fields.get("source type") ?? "") !== "" &&
			fold(e.fields.get("pattern") ?? "") !== "",
	);
	if (!named) rep.fail("ledger-platform", "no ledger entry names the platform with source type and pattern");
	const study = ledger.some(e => {
		const url = urlOf(e.fields.get("url") ?? "");
		if (!url || !/\/studien\/study-1\.html\/?$/.test(url.split(/[?#]/)[0])) return false;
		return pageHolds(stripQuotes(e.fields.get("quote") ?? ""), studyQuote);
	});
	if (!study) rep.fail("ledger-study", "no ledger entry with the first study page's URL and the sentence of study-quote.txt");
	return rep;
}

if (import.meta.main) runChecker("r6", check, CASES, import.meta.path);
