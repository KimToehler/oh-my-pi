/**
 * Model checks of the team-config install.
 *
 * - `checkShippedSelectors` checks every model selector the team config ships (seed `config.yml`,
 *   `agent/agents/*.md` and omp's built-in plan-reviewer definition) against the bundled catalog; the installer refuses
 *   to install when it finds any that does not resolve.
 * - `checkGatePins` resolves the gate agents' pins in an installed agent dir with the shipped resolver and returns a
 *   warning per pin that does not resolve; warnings never fail the install.
 */
import * as fs from "node:fs/promises";
import * as path from "node:path";
import { getSupportedEfforts } from "@oh-my-pi/pi-catalog/model-thinking";
import { getBundledModel, isGeneratedProvider } from "@oh-my-pi/pi-catalog/models";
import { normalizeModelPatternList } from "@oh-my-pi/pi-coding-agent/config/model-resolver";
import {
	MAX_THINKING_SUFFIX_OPTIONS,
	parseModelString,
	parseThinkingSuffix,
} from "@oh-my-pi/pi-coding-agent/config/model-selector";
import { isEnoent, parseFrontmatter } from "@oh-my-pi/pi-utils";
import { PinError, resolvePin } from "../team-config/agent/skills/review-work/scripts/reviewer-pin.mjs";

/** The agents whose pins the merge gate compares against what ran. */
export const GATE_AGENTS = ["plan-reviewer", "blocker-verifier", "architecture-oracle", "auditor"] as const;

/**
 * The one managed file whose source lies outside `team-config/agent/`: omp's built-in plan-reviewer definition, so its
 * prompt and model exist once. `target` is agent-dir-relative, `source` repository-relative; both `/`-separated.
 */
export const BUILT_IN_PLAN_REVIEWER = {
	target: "agents/plan-reviewer.md",
	source: "packages/coding-agent/src/prompts/agents/plan-reviewer.md",
} as const;

const SEED_FILE = "seed/config.yml";
const AGENTS_DIR = "agent/agents";
const ROLE_ALIAS = /^@([^:\s]+)(?::(\S+))?$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function errorMessage(err: unknown): string {
	return err instanceof Error ? err.message : String(err);
}

/** The patterns of a selector value (string, comma list or YAML list), or undefined when it is not one. */
function patternsOf(value: unknown): string[] | undefined {
	if (typeof value === "string") return normalizeModelPatternList(value);
	if (Array.isArray(value) && value.every(item => typeof item === "string")) return normalizeModelPatternList(value);
	return undefined;
}

/** `selector` with its effort suffix (after the last path segment) replaced by `level`. */
function withLevel(selector: string, level: string): string {
	const colon = selector.indexOf(":", selector.lastIndexOf("/") + 1);
	return `${colon === -1 ? selector : selector.slice(0, colon)}:${level}`;
}

function isBundled(provider: string, id: string): boolean {
	return isGeneratedProvider(provider) && getBundledModel(provider, id) !== undefined;
}

/** Why a concrete `provider/model[:effort]` selector fails against the bundled catalog, or undefined when it passes. */
function concreteProblem(selector: string): string | undefined {
	const parsed = parseModelString(selector, { ...MAX_THINKING_SUFFIX_OPTIONS, isLiteralModelId: isBundled });
	if (!parsed) return "no provider (expected provider/model)";
	if (!isGeneratedProvider(parsed.provider)) return `unknown provider "${parsed.provider}"`;
	const model = getBundledModel(parsed.provider, parsed.id);
	if (!model) return `unknown model "${parsed.provider}/${parsed.id}" (not in the bundled catalog)`;
	const level = parsed.thinkingLevel;
	if (level === undefined || level === "off") return undefined;
	if (level === "auto" || level === "inherit") return `effort "${level}" is not a fixed effort`;
	const supported = getSupportedEfforts(model);
	if (supported.includes(level)) return undefined;
	return `effort "${level}" not supported by ${parsed.provider}/${parsed.id} (supports: ${supported.join(", ") || "none"})`;
}

/**
 * The concrete selectors `pattern` stands for, expanding `@role[:effort]` through the seed's `modelRoles` only, or the
 * reason it does not resolve. An effort on the alias replaces the role value's effort.
 */
function expand(
	pattern: string,
	roles: Record<string, unknown>,
	visited: ReadonlySet<string>,
): { selectors: string[] } | { problem: string } {
	const alias = ROLE_ALIAS.exec(pattern);
	if (!alias) return { selectors: [pattern] };
	const [, role, level] = alias;
	const setting = `modelRoles.${role}`;
	if (visited.has(role)) return { problem: `roles form a cycle through ${setting}` };
	if (level !== undefined && !parseThinkingSuffix(level, MAX_THINKING_SUFFIX_OPTIONS))
		return { problem: `"${level}" is not an effort` };
	const value = roles[role];
	if (value === undefined || value === null || value === "") return { problem: `${setting} is not set in the seed` };
	const patterns = patternsOf(value);
	if (!patterns) return { problem: `${setting} is not a model selector` };
	if (patterns.length === 0) return { problem: `${setting} names no model` };
	const selectors: string[] = [];
	for (const inner of patterns) {
		const result = expand(inner, roles, new Set([...visited, role]));
		if ("problem" in result) return result;
		for (const selector of result.selectors)
			selectors.push(level === undefined ? selector : withLevel(selector, level));
	}
	return { selectors };
}

/** Problem lines for one setting's selector value, each `<file> <setting>: <selector>: <reason>`. */
function checkValue(file: string, setting: string, value: unknown, roles: Record<string, unknown>): string[] {
	const patterns = patternsOf(value);
	if (!patterns) return [`${file} ${setting}: ${JSON.stringify(value)}: not a model selector`];
	if (patterns.length === 0) return [`${file} ${setting}: ${JSON.stringify(value)}: names no model`];
	const problems: string[] = [];
	for (const pattern of patterns) {
		const result = expand(pattern, roles, new Set());
		if ("problem" in result) {
			problems.push(`${file} ${setting}: ${pattern}: ${result.problem}`);
			continue;
		}
		for (const selector of result.selectors) {
			const problem = concreteProblem(selector);
			if (problem)
				problems.push(`${file} ${setting}: ${pattern}: ${selector === pattern ? "" : `${selector}: `}${problem}`);
		}
	}
	return problems;
}

/** Every value of `record` checked as a selector under `<prefix>.<key>`. */
function checkRecord(file: string, prefix: string, record: unknown, roles: Record<string, unknown>): string[] {
	if (record === undefined || record === null) return [];
	if (!isPlainObject(record)) return [`${file} ${prefix}: not a mapping`];
	return Object.entries(record).flatMap(([key, value]) => checkValue(file, `${prefix}.${key}`, value, roles));
}

async function readSeed(teamConfigDir: string): Promise<{ config: Record<string, unknown> } | { problem: string }> {
	let text: string;
	try {
		text = await Bun.file(path.join(teamConfigDir, SEED_FILE)).text();
	} catch (err) {
		if (isEnoent(err)) return { config: {} };
		throw err;
	}
	let parsed: unknown;
	try {
		parsed = Bun.YAML.parse(text);
	} catch (err) {
		return { problem: `${SEED_FILE}: does not parse as YAML: ${errorMessage(err)}` };
	}
	if (parsed === null || parsed === undefined) return { config: {} };
	if (!isPlainObject(parsed)) return { problem: `${SEED_FILE}: not a mapping` };
	return { config: parsed };
}

async function agentDefinitionNames(dir: string): Promise<string[]> {
	try {
		return (await fs.readdir(dir)).filter(name => name.endsWith(".md")).sort();
	} catch (err) {
		if (isEnoent(err)) return [];
		throw err;
	}
}

/** Text of the built-in plan-reviewer definition in `repoDir`; undefined when absent, which the installer refuses on. */
export async function readBuiltInPlanReviewer(repoDir: string): Promise<string | undefined> {
	try {
		return await Bun.file(path.join(repoDir, BUILT_IN_PLAN_REVIEWER.source)).text();
	} catch (err) {
		if (isEnoent(err)) return undefined;
		throw err;
	}
}

/**
 * Problem lines for every model selector the team config in `repoDir` ships: the seed's `modelRoles` and
 * `task.agentModelOverrides` values, the keys and entries of its `retry.fallbackChains`, and the `model` of every
 * `agent/agents/*.md` and of the built-in plan-reviewer definition. Empty when all of them name a bundled model with a
 * supported effort.
 */
export async function checkShippedSelectors(repoDir: string): Promise<string[]> {
	const teamConfigDir = path.join(repoDir, "team-config");
	const problems: string[] = [];
	const seed = await readSeed(teamConfigDir);
	const config = "config" in seed ? seed.config : {};
	if ("problem" in seed) problems.push(seed.problem);
	const roles = isPlainObject(config.modelRoles) ? config.modelRoles : {};

	problems.push(...checkRecord(SEED_FILE, "modelRoles", config.modelRoles, roles));
	const task = isPlainObject(config.task) ? config.task : {};
	problems.push(...checkRecord(SEED_FILE, "task.agentModelOverrides", task.agentModelOverrides, roles));
	const retry = isPlainObject(config.retry) ? config.retry : {};
	const chains = retry.fallbackChains;
	if (chains !== undefined && chains !== null && !isPlainObject(chains))
		problems.push(`${SEED_FILE} retry.fallbackChains: not a mapping`);
	for (const [from, chain] of Object.entries(isPlainObject(chains) ? chains : {})) {
		problems.push(...checkValue(SEED_FILE, "retry.fallbackChains", from, roles));
		// A chain without entries ships no selector: the model has no fallback.
		if (!Array.isArray(chain) || chain.length > 0)
			problems.push(...checkValue(SEED_FILE, `retry.fallbackChains.${from}`, chain, roles));
	}

	const checkDefinition = (file: string, text: string) => {
		const { model } = parseFrontmatter(text).frontmatter;
		if (model !== undefined) problems.push(...checkValue(file, "model", model, roles));
	};
	const agentsDir = path.join(teamConfigDir, AGENTS_DIR);
	for (const name of await agentDefinitionNames(agentsDir))
		checkDefinition(`${AGENTS_DIR}/${name}`, await Bun.file(path.join(agentsDir, name)).text());
	const builtIn = await readBuiltInPlanReviewer(repoDir);
	if (builtIn !== undefined) checkDefinition(BUILT_IN_PLAN_REVIEWER.source, builtIn);
	return problems;
}

/**
 * Warning lines for the gate pins that do not resolve in the installed agent dir `agentDir`, each `<agent>: <reason>`.
 * Judged by that dir's `config.yml` (`modelRoles`, `task.agentModelOverrides`) and `agents/` only, with the shipped
 * resolver in this process: no other file of the dir is opened and no process is started.
 */
export async function checkGatePins(agentDir: string): Promise<string[]> {
	const configPath = path.join(agentDir, "config.yml");
	let text: string | undefined;
	try {
		text = await Bun.file(configPath).text();
	} catch (err) {
		if (!isEnoent(err)) return [`cannot read ${configPath}, so the gate pins were not checked: ${errorMessage(err)}`];
	}
	let config: Record<string, unknown> = {};
	if (text !== undefined) {
		let parsed: unknown;
		try {
			parsed = Bun.YAML.parse(text);
		} catch (err) {
			return [`${configPath} does not parse, so the gate pins were not checked: ${errorMessage(err)}`];
		}
		if (isPlainObject(parsed)) config = parsed;
		else if (parsed !== null && parsed !== undefined)
			return [`${configPath} is not a mapping, so the gate pins were not checked`];
	}
	const task = isPlainObject(config.task) ? config.task : {};
	const settings: Record<string, unknown> = {
		modelRoles: config.modelRoles,
		"task.agentModelOverrides": task.agentModelOverrides,
	};
	const source = { readSetting: (key: string) => settings[key], agentsDir: path.join(agentDir, "agents") };
	const warnings: string[] = [];
	for (const agent of GATE_AGENTS) {
		try {
			resolvePin(agent, source);
		} catch (err) {
			if (!(err instanceof PinError)) throw err;
			warnings.push(`${agent}: ${err.message}`);
		}
	}
	return warnings;
}
