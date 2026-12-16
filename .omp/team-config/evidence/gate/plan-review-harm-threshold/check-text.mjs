#!/usr/bin/env node
// Checks that the texts of plan-review-harm-threshold design.md D1-D7 are in their target files, and the sentences the
// decisions remove are gone. Whitespace is compared collapsed, so wrapped YAML block lines match the one-line quotes.
//
//   check-text.mjs check [--ids D1,D3] [--root <dir>]   one line per id, `ok <id>` or `FAIL <id> <file>: ...`; exit 1 on a FAIL
//   check-text.mjs selftest                             runs check on generated passing and failing copies
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(import.meta.url);
const REPO = path.resolve(path.dirname(SCRIPT), "..", "..", "..", "..", "..");

const REVIEWER = "packages/coding-agent/src/prompts/agents/plan-reviewer.md";
const VERIFIER = "team-config/agent/agents/blocker-verifier.md";
const SCHEMA = "team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml";
const TEMPLATE = "team-config/agent/skills/review-work/openspec/schemas/omp-gated/templates/review.md";
const PLANNING = "team-config/agent/skills/review-work/references/openspec-planning.md";
const BRIEFS = "team-config/agent/skills/review-work/references/phase-2-briefs.md";

// Regions of schema.yaml: [first line marker, marker that ends the region].
const FULL_BRIEF = ["Review every file in the change directory except review.md", "All scopes (the single `standard` item):"];
const DELTA_BRIEF = ["Review this fix delta.", "`{RECORDING COMMIT}` is the commit of step 5"];
const ALL_SCOPES = ["All scopes (the single `standard` item):", "Scope A (item 1 of a `risky` round):"];
const SCOPE_A = ["Scope A (item 1 of a `risky` round):", "Scope B (item 2 of a `risky` round):"];
const APPLY = ["\napply:\n", null];

const D2_SENTENCE = "Nothing is implemented yet: apply repairs the plan's proof commands under a record, and F2 judges each repair.";
const D4_SENTENCE =
	"an auth, crypto or protocol mechanism it covers that the plan introduces without its subsection in design.md, a subsection for one that misses a line or a candidate fact the paragraph's form asks for, a Decision still open, or a build or reject verdict without a gap meets the blocking threshold, because it opens a security path the cheaper stages would have closed. Report it as a blocker. The same gaps for any other covered mechanism are notes: apply builds or adopts what the design says, and the record only shows that the search was made.";
const D4_REMOVED = [
	"reject verdict without a gap meets the blocking threshold, because it breaks the plan's value proof: apply builds or adopts the mechanism as designed, without the record that the cheaper stages were searched. Report it as a blocker, not a note.",
];

/** Per decision id: the places its text must hold. `region` limits the search to the text between two markers. */
const CHECKS = {
	D1: [
		{
			file: REVIEWER,
			add: [
				"Limb (a) reads differently before implementation, as the next point says.",
				"- Before implementation, the plan's own proof machinery can still be repaired. When the assignment says that apply repairs the plan's proof commands under a record, a defect in how the plan carries out a proof it states is a note: a Verify command that would not run or would pass without exercising its target, a checker or fixture that would reject good evidence, a missing record field, task order, wording. The implementer meets such a defect when the step runs, repairs it under the record, and F2 judges the repair. There, limb (a) means harm: users or API consumers would see wrong behaviour or lose data, an existing consumer or contract breaks, or the goal is missed, even with every planned check green. A missing proof blocks when a behaviour that matters to users, consumers or a protected asset has no planned check that could fail when it breaks; a repairable command that runs that check does not. Without that statement in the assignment, and in every fix delta of a merge gate, the plan's checks are the gate's evidence and limb (a) applies in full.",
				"A note reaches the implementer; a blocker costs another review round, and late rounds still find real product defects, so spend blockers where harm would follow.",
				"(a test that cannot fail when the feature is broken is a defect; <decision> says when it blocks)",
				"A boundary you cannot locate leaves its criterion unchecked; judge it by <decision> like any other gap in a planned proof.",
				'"Every finding below the blocking threshold that changes what the author or implementer does next, one line each with why it does not block, e.g. \\"unverified: <claim>\\""',
				"A note for every finding below the threshold that changes what the author or implementer does next.",
			],
			remove: [
				"A false note costs nothing; a false blocker costs a fix wave.",
				"A boundary you cannot locate is a blocker.",
				"At most 5 short non-blocking notes",
				"Up to 5 short notes.",
				"(a test that cannot fail when the feature is broken is a defect)",
			],
		},
	],
	D2: [
		{ file: SCHEMA, region: FULL_BRIEF, add: [`the gate classification against openspec/config.yaml. ${D2_SENTENCE}`] },
		{
			file: SCHEMA,
			region: DELTA_BRIEF,
			add: [
				D2_SENTENCE,
				"(b) whether the delta introduces a new defect or contradiction in the plan, checked against the repository and the unchanged plan text.",
			],
			remove: ["(b) whether the delta introduces a new defect, contradiction or broken Verify command in the plan"],
		},
	],
	D3: [
		{
			file: VERIFIER,
			add: [
				"4. **Blocking threshold.** A realistic trigger leads to it and the result (a) means harm: users or API consumers would see wrong behaviour or lose data, an existing consumer or contract breaks, or the goal is missed, even with every planned check green; or (b) reaches a protected asset or opens a security or privacy path.",
				"A missing proof of a material behaviour meets it: a behaviour that matters to users, consumers or a protected asset has no planned check that could fail when it breaks. Nothing is implemented yet when you triage, and apply repairs the plan's proof commands under a record that F2 judges, so a defect in how the plan carries out a proof it states does not meet it by itself: a Verify command that would not run or would pass without exercising its target, a checker or fixture that would reject good evidence, a missing record field, task order or wording. A plan that pays for full-stack runs that cannot change the verdict, as the brief's Verification plan clause names, meets it: one such run costs more than a review round. A gap in the Build-vs-adopt record of an auth, crypto or protocol mechanism, as the brief's Build vs. adopt clause names it (a missing subsection, line or candidate fact, an open Decision, a verdict without a gap), meets it too: it opens a security path.",
			],
			remove: [
				"(a) breaks the goal, the value proof, a merge-gate criterion or an existing consumer, or (b) reaches a protected asset.",
				"A missing proof of a material behaviour breaks the value proof.",
			],
		},
	],
	D4: [
		{ file: SCHEMA, region: ALL_SCOPES, add: [D4_SENTENCE], remove: D4_REMOVED },
		{ file: SCHEMA, region: SCOPE_A, add: [D4_SENTENCE], remove: D4_REMOVED },
	],
	D5: [
		{
			file: TEMPLATE,
			add: [
				"## Notes\n\n<none, or every note of every counted plan-reviewer dispatch of this review, verbatim, each under its subagent id and round: the notes the replaced record holds first, then this round's>",
			],
		},
		{
			file: SCHEMA,
			region: APPLY,
			add: [
				"Read review.md's Notes and Residuals before the first task: they are findings below the plan-review threshold that plan review left to apply. Handle each where its task runs.",
			],
		},
	],
	D6: [
		{
			file: SCHEMA,
			region: APPLY,
			add: [
				"When a task's Verify command cannot run as written, or cannot fail on the failure its task names, repair it instead of editing the plan or asking for another review: replace the command in its row, run the new command on a state without the row's work and keep that failing run under the change's evidence directory, add the entry to repairs.md, and run `validate-openspec-change.mjs --reviewed <change-dir>`, which must pass; when it fails, the repair is a plan edit, so stop and re-run the review. Write checker scripts and other files a task creates outside the change folder, under the change's evidence directory. Any other plan edit makes the review stale.",
			],
		},
		{
			file: PLANNING,
			add: [
				"Plan the check as a checker script in the change's evidence directory (`.omp/team-config/evidence/gate/<change>/`), never in the change folder, whose bytes the review binds; give it a selftest mode on negative fixtures, and have Verify run `selftest && check`.",
			],
			remove: ["Plan the check as a checker script in the change folder with a selftest mode on negative fixtures, and have Verify run `selftest && check`."],
		},
	],
	D7: [
		{
			file: BRIEFS,
			add: [
				"If the plan's change folder holds repairs.md, judge each entry under section 4: does the new command prove what its task row and the design's Verification plan entry promise, and does the cited run show it failing without the row's work? A repair that proves less breaks a `## Merge gate` criterion.",
			],
		},
	],
};

const collapse = text => text.replace(/\s+/g, " ").trim();
const head = sentence => {
	const flat = collapse(sentence);
	return flat.length > 90 ? `${flat.slice(0, 90)}...` : flat;
};

/** The text between a region's markers (start marker included), or undefined when a marker is missing. */
function regionText(text, region) {
	if (region === undefined) return text;
	const [start, end] = region;
	const from = text.indexOf(start);
	if (from === -1) return undefined;
	if (end === null) return text.slice(from);
	const to = text.indexOf(end, from + start.length);
	return to === -1 ? undefined : text.slice(from, to);
}

function check(root, ids) {
	const cache = new Map();
	const read = file => {
		if (!cache.has(file)) {
			try {
				cache.set(file, readFileSync(path.join(root, file), "utf8"));
			} catch (error) {
				if (error?.code !== "ENOENT") throw error;
				cache.set(file, undefined);
			}
		}
		return cache.get(file);
	};
	let failed = false;
	for (const id of ids) {
		const defects = [];
		for (const { file, region, add = [], remove = [] } of CHECKS[id]) {
			const text = read(file);
			if (text === undefined) {
				defects.push(`${file}: missing file`);
				continue;
			}
			const scope = regionText(text, region);
			if (scope === undefined) {
				defects.push(`${file}: region starting "${region[0]}" not found`);
				continue;
			}
			const flat = collapse(scope);
			for (const sentence of add) if (!flat.includes(collapse(sentence))) defects.push(`${file}: missing "${head(sentence)}"`);
			for (const sentence of remove) if (flat.includes(collapse(sentence))) defects.push(`${file}: kept "${head(sentence)}"`);
		}
		if (defects.length === 0) console.log(`ok ${id}`);
		else {
			failed = true;
			for (const defect of defects) console.log(`FAIL ${id} ${defect}`);
		}
	}
	return failed ? 1 : 0;
}

/** A tree holding every added sentence of every check inside its region markers, and no removed sentence. */
function passingTree(root) {
	const files = new Map();
	for (const entries of Object.values(CHECKS)) {
		for (const { file, region, add = [] } of entries) {
			const body = add.join("\n\n");
			const block = region === undefined ? body : `${region[0]}\n${body}\n${region[1] ?? ""}`;
			files.set(file, `${files.get(file) ?? ""}\n${block}\n`);
		}
	}
	for (const [file, text] of files) {
		mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
		writeFileSync(path.join(root, file), text);
	}
}

function edited(root, file, change) {
	const at = path.join(root, file);
	writeFileSync(at, change(readFileSync(at, "utf8")));
}

function selftest() {
	const run = root => spawnSync(process.execPath, [SCRIPT, "check", "--root", root], { encoding: "utf8" });
	const cases = [
		["passing copy", () => {}, 0, null],
		[
			"an added sentence dropped",
			root => edited(root, VERIFIER, text => text.replace(CHECKS.D3[0].add[1], "")),
			1,
			"FAIL D3",
		],
		[
			"a removed sentence kept",
			root => edited(root, REVIEWER, text => `${text}\nA false note costs nothing; a false blocker costs a fix wave.\n`),
			1,
			"FAIL D1",
		],
		[
			"the D2 sentence in only one brief",
			root => edited(root, SCHEMA, text => {
				const at = text.indexOf(DELTA_BRIEF[0]);
				return text.slice(0, at) + text.slice(at).replace(D2_SENTENCE, "");
			}),
			1,
			"FAIL D2",
		],
	];
	let failures = 0;
	for (const [name, damage, exitCode, marker] of cases) {
		const root = mkdtempSync(path.join(os.tmpdir(), "check-text-"));
		try {
			passingTree(root);
			damage(root);
			const result = run(root);
			const lines = result.stdout.trim().split("\n");
			const failing = lines.filter(line => line.startsWith("FAIL"));
			const ok =
				result.status === exitCode &&
				(marker === null
					? failing.length === 0 && lines.length === Object.keys(CHECKS).length
					: failing.length > 0 && failing.every(line => line.startsWith(`${marker} `)));
			console.log(`${ok ? "ok" : "FAIL"} selftest: ${name} (exit ${result.status})`);
			if (!ok) {
				failures++;
				console.log(result.stdout + result.stderr);
			}
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	}
	return failures === 0 ? 0 : 1;
}

const [mode, ...rest] = process.argv.slice(2);
let root = REPO;
let ids = Object.keys(CHECKS);
for (let i = 0; i < rest.length; i++) {
	if (rest[i] === "--root") root = rest[++i];
	else if (rest[i] === "--ids") ids = rest[++i].split(",");
	else {
		console.error(`unknown argument: ${rest[i]}`);
		process.exit(2);
	}
}
const unknown = ids.filter(id => !(id in CHECKS));
if (unknown.length > 0 || (mode !== "check" && mode !== "selftest")) {
	console.error("usage: check-text.mjs check [--ids D1,D3] [--root <dir>] | selftest");
	process.exit(2);
}
process.exitCode = mode === "check" ? check(root, ids) : selftest();
