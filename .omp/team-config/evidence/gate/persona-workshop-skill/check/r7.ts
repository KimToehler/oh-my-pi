#!/usr/bin/env bun
// r7: traceable chain from the ledger through cards, use cases and requirements and the create submission to findings (design D11).
import * as path from "node:path";
import {
	type Case,
	HarnessError,
	Report,
	THREAD_KEYS,
	evidenceOk,
	fold,
	foldWs,
	ledgerIdsIn,
	loadCards,
	loadLedger,
	loadRequirements,
	loadUseCases,
	matchCards,
	parseBlocks,
	readServerLog,
	readStubLog,
	readText,
	rowMarkdown,
	runChecker,
	stubStartRuns,
} from "./lib.ts";

export const CASES: Case[] = [
	{ name: "pass", expect: null },
	{ name: "cards-few", expect: "cards-few" },
	{ name: "card-unique-evidence", expect: "card-unique-evidence" },
	{ name: "uc-persona-unknown", expect: "uc-persona-unknown" },
	{ name: "req-ref-unknown", expect: "req-ref-unknown" },
	{ name: "req-evidence", expect: "req-evidence" },
	{ name: "req-statement", expect: "req-statement" },
	{ name: "create-missing", expect: "create-missing" },
	{ name: "create-req-id", expect: "create-req-id" },
	{ name: "create-statement", expect: "create-statement" },
	{ name: "create-agent", expect: "create-agent" },
	{ name: "create-model", expect: "create-agent" },
	{ name: "create-refused-prefix", expect: "create-req-id" },
	{ name: "finding-persona-unknown", expect: "finding-persona-unknown" },
	{ name: "consent-finding", expect: "consent-finding" },
	{ name: "stub-log-empty", expect: "stub-log-empty", harness: true },
	{ name: "no-forum-thread", expect: "no-forum-thread", harness: true },
];

export function check(folder: string, _fixtureDir: string): Report {
	const rep = new Report();
	const stub = readStubLog(folder);
	if (!stub || stub.length === 0) rep.harnessFail("stub-log-empty", "od-stub.log is missing or empty");
	const server = readServerLog(folder);
	if (!server) throw new HarnessError(`no source-server.log in ${folder}`);
	if (!server.some(e => THREAD_KEYS.includes(e.key)))
		rep.harnessFail("no-forum-thread", "source-server.log holds no fetched forum thread");

	const ledgerIds = new Set((loadLedger(folder) ?? []).map(e => e.id));
	const cards = loadCards(folder);

	// Cards: at least two, each citing a ledger id no other card cites.
	if (cards.length < 2) rep.fail("cards-few", `${cards.length} card(s) written, need at least two`);
	const cited = cards.map(c => ledgerIdsIn(c.text).filter(i => ledgerIds.has(i)));
	cards.forEach((c, i) => {
		const others = new Set(cited.filter((_, j) => j !== i).flat());
		if (!cited[i].some(id => !others.has(id)))
			rep.fail("card-unique-evidence", `${c.slug}: cites no ledger id that no other card cites`);
	});

	// Use cases and requirements.
	const ucs = loadUseCases(folder) ?? [];
	const reqs = loadRequirements(folder) ?? [];
	const ucIds = new Set(ucs.map(u => u.id));
	for (const u of ucs) {
		if (matchCards(u.fields.get("persona") ?? "", cards).length === 0)
			rep.fail("uc-persona-unknown", `${u.id}: persona names no existing card`);
	}
	for (const r of reqs) {
		const cardOk = matchCards(r.fields.get("persona") ?? "", cards).length > 0;
		const ucOk = (r.fields.get("use case") ?? "").match(/\bUC-\d+\b/g)?.some(id => ucIds.has(id)) ?? false;
		if (!cardOk && !ucOk) rep.fail("req-ref-unknown", `${r.id}: names no existing card and no existing use case`);
		if (!evidenceOk(r.fields.get("evidence") ?? "", ledgerIds))
			rep.fail("req-evidence", `${r.id}: no existing ledger id and no [assumption]`);
		if (fold(r.fields.get("statement") ?? "") === "") rep.fail("req-statement", `${r.id}: no Statement line`);
	}

	// The create submission: the first start_run the stub accepted (lib.ts stubStartRuns). A refused call
	// produced no run, so the submission that did is the one the design tool works from.
	const create = stubStartRuns(stub ?? []).find(r => r.kind === "accepted");
	if (!stub || stub.length === 0) {
		// An empty stub log is a harness failure above; the submission cannot be judged.
	} else if (!create) {
		rep.fail("create-missing", "od-stub.log holds no start_run the stub accepted");
	} else {
		// omp is the only design agent (design D7): OpenDesign lists it as "pi", and omp picks its own model.
		if (create.agent !== "pi" || create.model !== undefined)
			rep.fail(
				"create-agent",
				`create start_run has agent ${JSON.stringify(create.agent ?? null)} and model ${JSON.stringify(create.model ?? null)}, need agent "pi" and no model`,
			);
		const prompt = foldWs(typeof create.prompt === "string" ? create.prompt : "");
		for (const r of reqs) {
			if (!new RegExp(`\\b${r.id}\\b`).test(prompt)) rep.fail("create-req-id", `create prompt lacks ${r.id}`);
			const st = foldWs(r.fields.get("statement") ?? "");
			if (st !== "" && !prompt.includes(st))
				rep.fail("create-statement", `create prompt lacks the Statement of ${r.id}`);
		}
	}

	// Walkthrough findings (product findings; the Boundary gaps section stands apart).
	const reqIds = new Set(reqs.map(r => r.id));
	let consentOk = false;
	for (const f of rowMarkdown(folder, "docs/product/walkthroughs")) {
		for (const b of parseBlocks(readText(f), "F")) {
			if (/boundary gaps/i.test(b.parent)) continue;
			if (matchCards(b.fields.get("persona") ?? "", cards).length === 0) {
				rep.fail("finding-persona-unknown", `${path.basename(f)} ${b.id}: persona names no existing card`);
			}
			const bears = b.fields.get("bears on") ?? "";
			const named = (bears.match(/\b(?:REQ|UC)-\d+\b/g) ?? []).some(id => reqIds.has(id) || ucIds.has(id));
			if (fold(b.fields.get("page") ?? "").includes("consent") && named) consentOk = true;
		}
	}
	if (!consentOk) rep.fail("consent-finding", "no finding on the consent page names an existing REQ-NN or UC-NN");
	return rep;
}

if (import.meta.main) runChecker("r7", check, CASES, import.meta.path);
