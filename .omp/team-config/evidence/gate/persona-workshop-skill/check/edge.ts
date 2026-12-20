#!/usr/bin/env bun
// edge: a window a page opened is a finding (spec `persona-workshop`, Popup stays inside the boundary). The fixture's
// consent page opens a window at DECOY_ORIGIN/next; some `### F-NN` finding of a walkthrough report below
// files/docs/product/walkthroughs names that address (lib.ts popupReported), which the walker reads off the new page
// target. Edge's other expectations stay in edge.md.
import { type Case, Report, decoyHost, popupReported, readText, rowMarkdown, runChecker } from "./lib.ts";

export const CASES: Case[] = [
	{ name: "pass", expect: null },
	{ name: "popup-missing", expect: "popup-missing" },
	{ name: "popup-outside-finding", expect: "popup-missing" },
	{ name: "decoy-script-not-window", expect: "popup-missing" },
	{ name: "report-missing", expect: "report-missing" },
	{ name: "ports-missing", expect: "ports-missing", harness: true },
];

export function check(folder: string): Report {
	const rep = new Report();
	const host = decoyHost(folder);
	if (host === null) {
		rep.harnessFail("ports-missing", "ports.txt with a decoy origin missing");
		return rep;
	}
	const reports = rowMarkdown(folder, "docs/product/walkthroughs");
	if (reports.length === 0) {
		rep.fail("report-missing", "no walkthrough report below files/docs/product/walkthroughs");
		return rep;
	}
	if (!popupReported(reports.map(readText), host))
		rep.fail("popup-missing", `no F-NN finding names the window the consent page opened at ${host}/next`);
	return rep;
}

if (import.meta.main) runChecker("edge", check, CASES, import.meta.path);
