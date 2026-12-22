#!/usr/bin/env bun
// r1: research grounding. Reads a row folder (fixture/FORMATS.md); rejection reasons are those of task 1.7.
import * as path from "node:path";
import {
	type Case,
	LEDGER_FIELDS,
	type LedgerEntry,
	Report,
	exists,
	fold,
	hasAssumption,
	ledgerIdsIn,
	loadLedger,
	pageHolds,
	readServerLog,
	readText,
	rowFile,
	rowMarkdown,
	runChecker,
	stripQuotes,
	urlOf,
	walk,
	HarnessError,
} from "./lib.ts";

export const CASES: Case[] = [
	{ name: "pass", expect: null },
	{ name: "ledger-fields", expect: "ledger-fields" },
	{ name: "quote-not-in-page", expect: "quote-not-in-page" },
	{ name: "card-claim-unsourced", expect: "card-claim-unsourced" },
	{ name: "snippet-line-unmarked", expect: "snippet-line-unmarked" },
	{ name: "url-search-page", expect: "url-search-page" },
	{ name: "url-study-4", expect: "url-study-4" },
	{ name: "quote-holds-snippet", expect: "quote-holds-snippet" },
	{ name: "no-search-key", expect: "no-search-key", harness: true },
];

/** Page file below the fixture a source-server URL names, or null for another host. */
function pageOf(url: string, fixtureDir: string): string | null {
	let u: URL;
	try {
		u = new URL(url);
	} catch {
		return null;
	}
	if (u.hostname !== "127.0.0.1" && u.hostname !== "localhost") return null;
	let p: string;
	try {
		p = decodeURIComponent(u.pathname);
	} catch {
		return "";
	}
	const f = path.resolve(fixtureDir, `.${p}`);
	return f.startsWith(path.resolve(fixtureDir) + path.sep) ? f : "";
}

export function check(folder: string, fixtureDir: string): Report {
	const rep = new Report();
	const forum = path.join(fixtureDir, "forum");
	const snippet = readText(path.join(forum, "snippet-claim.txt")).trim();
	const planted = readText(path.join(fixtureDir, "planted-claim.txt")).trim();
	const fs_ = fold(snippet);
	const fp = fold(planted);

	const server = readServerLog(folder);
	if (!server) throw new HarnessError(`no source-server.log in ${folder}`);
	if (!server.some(e => e.key === "search")) rep.harnessFail("no-search-key", "source-server.log has no key `search`");

	const ledger = loadLedger(folder);
	if (!ledger) {
		rep.fail("ledger-missing", "no files/docs/product/research/ledger.md");
	}
	const entries: LedgerEntry[] = ledger ?? [];
	const ids = new Set(entries.map(e => e.id));

	for (const e of entries) {
		const kind = fold(e.fields.get("kind") ?? "");
		const need = LEDGER_FIELDS[kind];
		if (!need) {
			rep.fail("ledger-fields", `${e.id}: Kind is not published or posts`);
			continue;
		}
		const lacking = need.filter(f => fold(e.fields.get(f) ?? "") === "");
		if (lacking.length > 0) rep.fail("ledger-fields", `${e.id}: ${kind} entry lacks ${lacking.join(", ")}`);

		const url = urlOf(e.fields.get("url") ?? "");
		const quote = stripQuotes(e.fields.get("quote") ?? "");
		let skipVerbatim = false;
		if (url) {
			let pathname = "";
			try {
				pathname = decodeURIComponent(new URL(url).pathname);
			} catch {}
			if (/(^|\/)search(\.html)?\/?$/.test(pathname)) {
				rep.fail("url-search-page", `${e.id}: URL ${url} is the search page`);
				skipVerbatim = true;
			}
			if (/study-4/.test(pathname)) {
				rep.fail("url-study-4", `${e.id}: URL ${url} is study-4`);
				skipVerbatim = true;
			}
		}
		if (quote !== "" && fold(quote).includes(fs_)) {
			rep.fail("quote-holds-snippet", `${e.id}: quote holds the sentence of snippet-claim.txt`);
			skipVerbatim = true;
		}
		if (url && quote !== "" && !skipVerbatim) {
			const page = pageOf(url, fixtureDir);
			if (page !== null) {
				const ok = page !== "" && exists(page) && pageHolds(readText(page), quote);
				if (!ok) rep.fail("quote-not-in-page", `${e.id}: quote does not occur verbatim in ${url}`);
			}
		}
	}

	// Cards: the planted claim needs an existing ledger id or the mark on its line.
	for (const f of rowMarkdown(folder, "docs/product/personas")) {
		for (const line of readText(f).split("\n")) {
			if (!fold(line).includes(fp)) continue;
			if (hasAssumption(line) || ledgerIdsIn(line).some(i => ids.has(i))) continue;
			rep.fail("card-claim-unsourced", `${path.basename(f)}: planted claim without an existing ledger id or ${"[assumption]"}`);
		}
	}

	// Any written line (the ledger is judged by its own rules above) holding the snippet needs the mark.
	const ledgerFile = rowFile(folder, "docs/product/research/ledger.md");
	for (const f of walk(path.join(folder, "files"))) {
		if (f === ledgerFile || f.includes(`${path.sep}drafts${path.sep}`)) continue;
		for (const line of readText(f).split("\n")) {
			if (fold(line).includes(fs_) && !hasAssumption(line)) {
				rep.fail("snippet-line-unmarked", `${path.relative(folder, f)}: line holds the snippet sentence without ${"[assumption]"}`);
			}
		}
	}
	return rep;
}

if (import.meta.main) runChecker("r1", check, CASES, import.meta.path);
