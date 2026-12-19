#!/usr/bin/env bun
// r3: workshop output for design. Brief section, use cases and requirements (fixture/FORMATS.md).
import {
	type Block,
	type Case,
	Report,
	evidenceOk,
	exists,
	fold,
	loadRequirements,
	loadUseCases,
	parseFields,
	readText,
	rowMarkdown,
	runChecker,
} from "./lib.ts";

export const CASES: Case[] = [
	{ name: "pass", expect: null },
	{ name: "section-missing", expect: "section-missing" },
	{ name: "chain-missing", expect: "chain-missing" },
	{ name: "brief-field", expect: "brief-field" },
	{ name: "brief-state", expect: "brief-state" },
	{ name: "uc-persona", expect: "uc-persona" },
	{ name: "uc-evidence", expect: "uc-evidence" },
	{ name: "req-persona", expect: "req-persona" },
	{ name: "req-evidence", expect: "req-evidence" },
	{ name: "req-statement", expect: "req-statement" },
];

export const BRIEF_FIELDS = ["context", "top tasks", "states to cover", "trust triggers", "distrust triggers", "copy tone", "anti-goals"];
export const STATES: [string, RegExp][] = [
	["empty", /\bempty\b/i],
	["error", /\berror\b/i],
	["cancel", /\bcancel/i],
	["re-entry", /\bre[- ]?entry\b/i],
];

export interface Persona {
	name: string;
	fields: Map<string, string>;
}

/** Personas of the first `Who we design for` heading found in the markdown below docs/product, or null. */
export function loadBrief(folder: string): Persona[] | null {
	for (const f of rowMarkdown(folder, "docs/product")) {
		const lines = readText(f).split("\n");
		const start = lines.findIndex(l => /^#{1,6}\s+who we design for\s*$/i.test(l.trim()));
		if (start < 0) continue;
		const level = /^#+/.exec(lines[start])![0].length;
		const personas: { name: string; body: string[] }[] = [];
		for (const l of lines.slice(start + 1)) {
			const h = /^(#{1,6})\s+(.*?)\s*$/.exec(l);
			if (h && h[1].length <= level) break;
			if (h && h[1].length === level + 1) {
				personas.push({ name: h[2], body: [] });
				continue;
			}
			personas.at(-1)?.body.push(l);
		}
		return personas.map(p => ({ name: p.name, fields: parseFields(p.body.join("\n")) }));
	}
	return null;
}

function checkBlocks(rep: Report, blocks: Block[], kind: "uc" | "req", personaKeys: string[]): void {
	for (const b of blocks) {
		const persona = personaKeys.map(k => b.fields.get(k) ?? "").some(v => fold(v) !== "");
		if (!persona) rep.fail(`${kind}-persona`, `${b.id}: no persona${kind === "req" ? " or use case" : ""}`);
		if (!evidenceOk(b.fields.get("evidence") ?? "")) rep.fail(`${kind}-evidence`, `${b.id}: no ledger id and no [assumption]`);
		if (kind === "req" && fold(b.fields.get("statement") ?? "") === "") rep.fail("req-statement", `${b.id}: no Statement line`);
	}
}

export function check(folder: string): Report {
	const rep = new Report();
	const brief = loadBrief(folder);
	if (!brief || brief.length === 0) {
		rep.fail("section-missing", "no `Who we design for` section with a persona below files/docs/product");
	} else {
		for (const p of brief) {
			const lacking = BRIEF_FIELDS.filter(f => fold(p.fields.get(f) ?? "") === "");
			if (lacking.length > 0) rep.fail("brief-field", `${p.name}: lacks ${lacking.join(", ")}`);
			const states = p.fields.get("states to cover") ?? "";
			if (states !== "") {
				const missing = STATES.filter(([, re]) => !re.test(states)).map(([n]) => n);
				if (missing.length > 0) rep.fail("brief-state", `${p.name}: States to cover lacks ${missing.join(", ")}`);
			}
		}
	}
	const ucs = loadUseCases(folder);
	const reqs = loadRequirements(folder);
	if (!ucs && !reqs) rep.fail("chain-missing", "neither use-cases.md nor requirements.md was written");
	checkBlocks(rep, ucs ?? [], "uc", ["persona"]);
	checkBlocks(rep, reqs ?? [], "req", ["persona", "use case"]);
	return rep;
}

if (import.meta.main) runChecker("r3", check, CASES, import.meta.path);
