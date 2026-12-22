/**
 * Budget and match-all guards for the team rule set (openspec change lesson-pipeline, design D6). The SHIPPED rule
 * files are loaded through omp's own parser (buildRuleFromMarkdown) and bucketed (bucketRules) as a main session does;
 * each listed rule is rendered in the `<domain-rules>` line form of the system prompt, and the characters are summed
 * the way context-review's measure-context.ts counts them (line plus newline).
 *
 * Lives outside agent/ so the installer never ships it into ~/.omp/agent. Run: bun run test:team-config
 */
import { describe, expect, it, spyOn } from "bun:test";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import type { Rule } from "../../packages/coding-agent/src/capability/rule";
import { bucketRules } from "../../packages/coding-agent/src/capability/rule-buckets";
import {
	buildRuleFromMarkdown,
	createSourceMeta,
	discoverRuleFromMarkdown,
} from "../../packages/coding-agent/src/discovery/helpers";
import { TtsrManager } from "../../packages/coding-agent/src/export/ttsr";
import { compileRulePathGlobs, matchesRulePathGlob } from "../../packages/coding-agent/src/export/ttsr-scope";

const RULES_DIR = path.resolve(import.meta.dir, "../agent/rules");
const LISTING_BUDGET = 3_900;
const MATCH_ALL_GLOB = "**/*";
const MATCH_ALL_ALLOWLIST: Record<string, true> = { worktrees: true };
const MATCH_ALL_DESCRIPTION_MAX = 160;
const MATCH_ALL_BODY_MAX = 1_500;
/** Rules that lost their trigger conditions: read on demand, never injected. */
const ON_DEMAND_RULES = ["ui-automation-credentials", "app-qa-evidence"];
const SEARCH_LIMITS_RULE = "evidence-search-limits";

function parseRule(name: string, text: string, rulePath: string): Rule {
	return buildRuleFromMarkdown(name, text, rulePath, createSourceMeta("ttsr-cli", rulePath, "project"), {
		ruleName: name,
	});
}

async function loadShippedRules(): Promise<Rule[]> {
	const files = (await fs.readdir(RULES_DIR)).filter(file => file.endsWith(".md")).sort();
	return Promise.all(
		files.map(async file => {
			const rulePath = path.join(RULES_DIR, file);
			return parseRule(path.basename(file, ".md"), await Bun.file(rulePath).text(), rulePath);
		}),
	);
}

/** A shipped rule as discovery returns it: null when it is missing or `enabled: false`. */
async function discoverShipped(name: string): Promise<Rule | null> {
	const file = path.join(RULES_DIR, `${name}.md`);
	if (!(await fs.readdir(RULES_DIR)).includes(`${name}.md`)) return null;
	const source = createSourceMeta("ttsr-cli", file, "project");
	return discoverRuleFromMarkdown(name, await Bun.file(file).text(), file, source, { ruleName: name });
}

function syntheticRule(name: string, frontmatter: string, body = "Synthetic body.\n"): Rule {
	return parseRule(name, `---\n${frontmatter}\n---\n\n${body}`, path.join(RULES_DIR, `${name}.md`));
}

function ttsrManager(): TtsrManager {
	return new TtsrManager({
		enabled: true,
		contextMode: "discard",
		interruptMode: "always",
		repeatMode: "once",
		repeatGap: 10,
		builtinRules: true,
		disabledRules: [],
	});
}

/** The rules a main session lists in `<domain-rules>`: described, no TTSR condition, not alwaysApply. */
function listedRules(rules: readonly Rule[]): Rule[] {
	return bucketRules(rules, ttsrManager(), { agentName: "main" }).rulebookRules;
}

/** Characters the listing costs per request: `- name (globs): description` plus its newline, per listed rule. */
function listingChars(rules: readonly Rule[]): number {
	let total = 0;
	for (const rule of listedRules(rules)) {
		total += `- ${rule.name} (${(rule.globs ?? []).join(", ")}): ${rule.description}`.length + 1;
	}
	return total;
}

/** `undefined` within budget, else a message carrying the total and the budget. */
function budgetViolation(rules: readonly Rule[]): string | undefined {
	const total = listingChars(rules);
	return total > LISTING_BUDGET ? `rule listing ${total} chars exceeds budget ${LISTING_BUDGET}` : undefined;
}

/** One message per match-all rule outside the allowlist or past a limit, each naming the rule. */
function matchAllViolations(rules: readonly Rule[]): string[] {
	const violations: string[] = [];
	for (const rule of rules) {
		if (!(rule.globs ?? []).includes(MATCH_ALL_GLOB)) continue;
		if (!MATCH_ALL_ALLOWLIST[rule.name]) {
			violations.push(`${rule.name}: ${MATCH_ALL_GLOB} outside the allowlist`);
			continue;
		}
		const descriptionChars = rule.description?.length ?? 0;
		if (descriptionChars > MATCH_ALL_DESCRIPTION_MAX)
			violations.push(`${rule.name}: description ${descriptionChars} > ${MATCH_ALL_DESCRIPTION_MAX}`);
		if (rule.content.length > MATCH_ALL_BODY_MAX)
			violations.push(`${rule.name}: body ${rule.content.length} > ${MATCH_ALL_BODY_MAX}`);
	}
	return violations;
}

const shipped = await loadShippedRules();
const shippedByName = new Map(shipped.map(rule => [rule.name, rule]));

describe("team rule listing", () => {
	it("listed rule set stays within its budget", () => {
		expect(budgetViolation(shipped)).toBeUndefined();
	});

	it("a further lesson rule breaks the budget", () => {
		const fill = (name: string, chars: number) => {
			const overhead = `- ${name} (): `.length + 1;
			return syntheticRule(name, `description: ${"d".repeat(chars - overhead)}`);
		};
		const atBudget = [fill("synthetic-base", LISTING_BUDGET)];
		expect(listingChars(atBudget)).toBe(LISTING_BUDGET);
		expect(budgetViolation(atBudget)).toBeUndefined();

		const overBudget = [...atBudget, fill("lesson-synthetic", 200)];
		expect(budgetViolation(overBudget)).toBe(`rule listing 4100 chars exceeds budget ${LISTING_BUDGET}`);
	});

	it("match-all rules are allowlisted and short", () => {
		expect(matchAllViolations(shipped)).toEqual([]);
	});

	it("a match-all rule outside the allowlist is refused", () => {
		const outside = syntheticRule(
			"lesson-synthetic-everywhere",
			`description: short\nglobs:\n  - "${MATCH_ALL_GLOB}"`,
		);
		const longWorktrees = syntheticRule(
			"worktrees",
			`description: ${"d".repeat(MATCH_ALL_DESCRIPTION_MAX + 1)}\nglobs:\n  - "${MATCH_ALL_GLOB}"`,
			"b".repeat(MATCH_ALL_BODY_MAX + 1),
		);
		expect(matchAllViolations([outside, longWorktrees])).toEqual([
			`lesson-synthetic-everywhere: ${MATCH_ALL_GLOB} outside the allowlist`,
			`worktrees: description ${MATCH_ALL_DESCRIPTION_MAX + 1} > ${MATCH_ALL_DESCRIPTION_MAX}`,
			`worktrees: body ${MATCH_ALL_BODY_MAX + 1} > ${MATCH_ALL_BODY_MAX}`,
		]);
	});

	it("plan-handoff matches a plan path", () => {
		const globs = compileRulePathGlobs(shippedByName.get("plan-handoff")?.globs) ?? [];
		expect(globs.some(glob => matchesRulePathGlob(glob, [".omp/plans/demo.md"]))).toBe(true);
		expect(listedRules(shipped).map(rule => rule.name)).toContain("plan-merge-gate");
	});

	// openspec changes ui-credentials-rule-on-demand (design D3) and app-qa-evidence-on-demand: the regex conditions of
	// these rules interrupted calls that drove no UI and reached no evidence. A rule bucketRules never hands to the TTSR
	// manager cannot match any call, so a condition coming back fails here, and so does a rule that discovery drops
	// (`enabled: false`) or that loads into every request.
	it.each(ON_DEMAND_RULES)("%s is listed and has no trigger", async name => {
		const discovered = await discoverShipped(name);
		expect(discovered).not.toBeNull();
		expect(discovered?.condition).toBeUndefined();
		expect(discovered?.astCondition).toBeUndefined();
		expect(discovered?.question).toBeUndefined();

		const manager = ttsrManager();
		const addRule = spyOn(manager, "addRule");
		const buckets = bucketRules(shipped, manager, { agentName: "main" });
		expect(addRule.mock.calls.map(([rule]) => rule.name)).not.toContain(name);
		const listed = buckets.rulebookRules.find(rule => rule.name === name);
		expect(listed?.description).toBe(shippedByName.get(name)?.description);
		expect(listed?.description).toBeTruthy();
		expect(buckets.alwaysApplyRules.map(rule => rule.name)).not.toContain(name);
	});

	// Task subagents get no AGENTS.md, so the limits reach them only through a rule of every system prompt.
	it("every session carries the evidence search limits", async () => {
		const discovered = await discoverShipped(SEARCH_LIMITS_RULE);
		expect(discovered).not.toBeNull();
		expect(discovered?.agents).toBeUndefined();
		for (const agentName of ["main", "sub", "scout"]) {
			const { alwaysApplyRules } = bucketRules(discovered ? [discovered] : [], ttsrManager(), { agentName });
			const text = alwaysApplyRules.map(rule => rule.content).join("\n");
			expect(text).toContain("In a repository with `.omp/app-qa.json`");
			expect(text).toContain("never search `.omp/` or `.omo/` as a whole");
			expect(text).toContain(
				"exclude `**/evidence/**` and `**/*-evidence/**` from any search over the whole worktree",
			);
			expect(text).toContain("only for named paths that hold no evidence folder");
		}
	});

	it("evidence-discipline matches an evidence path", () => {
		const globs = compileRulePathGlobs(shippedByName.get("evidence-discipline")?.globs) ?? [];
		expect(globs.some(glob => matchesRulePathGlob(glob, [".omp/team-config/evidence/demo/f1/qa.md"]))).toBe(true);
	});
});
