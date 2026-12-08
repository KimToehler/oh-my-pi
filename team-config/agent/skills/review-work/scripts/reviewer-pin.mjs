#!/usr/bin/env node
// The one resolver for a gate agent's model pin (plan-reviewer, blocker-verifier, architecture-oracle, auditor): the
// member's `task.agentModelOverrides.<agent>`, else the `model` of the agent's definition in the agent directory this
// skill is installed into. `@<role>[:<level>]` expands only through the member's configured `modelRoles`; a role the
// configuration does not set, a cycle or more than one model is refused, naming the setting, rather than replaced by a
// built-in default or the parent's model as the runtime would.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { bareModelName } from "./model-name.mjs";

// `team-config/agent/agents/` in the repository, `~/.omp/agent/agents/` when deployed.
const AGENT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "agents");
const OVERRIDES = "task.agentModelOverrides";
const ROLES = "modelRoles";

export class PinError extends Error {}

const settings = new Map();

/** The effective value of `key` as `omp config get` reports it in this working directory and environment. */
function configValue(key) {
	if (settings.has(key)) return settings.get(key);
	let output;
	try {
		output = execFileSync("omp", ["config", "get", key, "--json"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
	} catch (error) {
		if (error?.code === "ENOENT") throw new PinError(`cannot read ${key}: omp is not on PATH`);
		const detail = String(error?.stderr ?? error?.message ?? error).trim().split("\n")[0];
		throw new PinError(`cannot read ${key}: omp config get exited ${error?.status ?? "abnormally"}: ${detail}`);
	}
	let value;
	try {
		value = JSON.parse(output).value;
	} catch {
		throw new PinError(`cannot read ${key}: omp config get printed no JSON`);
	}
	settings.set(key, value);
	return value;
}

/** The `model:` value of `<agent>.md` in the agent directory, or undefined when the file or the line is missing. */
function definitionModel(file) {
	let text;
	try {
		text = readFileSync(file, "utf8");
	} catch (error) {
		if (error?.code === "ENOENT") return undefined;
		throw new PinError(`cannot read ${file}: ${error instanceof Error ? error.message : String(error)}`);
	}
	const front = text.split(/^---[ \t]*$/m)[1] ?? "";
	return /^model:[ \t]*(.*?)[ \t]*$/m.exec(front)?.[1]?.replace(/^(["'])(.*)\1$/, "$2") || undefined;
}

/** `selector` with its `:level` suffix (on the last path segment) replaced by `level`. */
function withLevel(selector, level) {
	const slash = selector.lastIndexOf("/");
	const colon = selector.indexOf(":", slash + 1);
	return `${colon === -1 ? selector : selector.slice(0, colon)}:${level}`;
}

function levelOf(selector) {
	const slash = selector.lastIndexOf("/");
	const colon = selector.indexOf(":", slash + 1);
	return colon === -1 ? null : selector.slice(colon + 1);
}

/**
 * Expands `value`, read from `setting`, to one model selector through the roles `readSetting` reports; `source`
 * collects every setting read.
 */
function expand(value, setting, source, visited, readSetting) {
	if (Array.isArray(value) || typeof value !== "string" || value.split(",").filter(part => part.trim()).length !== 1)
		throw new PinError(`${setting} must name exactly one model, not ${JSON.stringify(value)}; set ${setting} to one model selector`);
	const selector = value.trim();
	const alias = /^@([^:\s]+)(?::(\S+))?$/.exec(selector);
	if (!alias) return selector;
	const [, role, level] = alias;
	const roleSetting = `${ROLES}.${role}`;
	if (visited.has(role)) throw new PinError(`${setting} is ${selector}, so the roles form a cycle through ${roleSetting}; fix ${setting}`);
	const roles = readSetting(ROLES);
	const roleValue = roles && typeof roles === "object" ? roles[role] : undefined;
	if (roleValue === undefined || roleValue === null || roleValue === "")
		throw new PinError(`${roleSetting} is not set, but ${setting} is ${selector}; set ${roleSetting}`);
	source.push(roleSetting);
	const inner = expand(roleValue, roleSetting, source, new Set([...visited, role]), readSetting);
	return level === undefined ? inner : withLevel(inner, level);
}

/** The running member's configuration: `omp config get` here, and the agent directory this skill is installed into. */
const MEMBER = { readSetting: configValue, agentsDir: AGENT_DIR };

/**
 * The pin of `agent` from a configuration: `{ agent, pin, model, effort, source }`, where `model` is the
 * route-neutral name and `effort` the level suffix or null. Throws `PinError` naming the setting to add or fix.
 * `from` defaults to the running member's configuration; a given `from` is the only thing read (no `omp`, no cache).
 * @param {string} agent
 * @param {{ readSetting: (key: string) => unknown, agentsDir: string }} [from]
 */
export function resolvePin(agent, from = MEMBER) {
	const overrides = from.readSetting(OVERRIDES);
	const override = overrides && typeof overrides === "object" ? overrides[agent] : undefined;
	const definition = path.join(from.agentsDir, `${agent}.md`);
	let value;
	let setting;
	if (override !== undefined && override !== null && override !== "") {
		value = override;
		setting = `${OVERRIDES}.${agent}`;
	} else {
		value = definitionModel(definition);
		setting = definition;
		if (value === undefined)
			throw new PinError(`${agent} has no model: neither ${OVERRIDES}.${agent} nor a model line in ${definition}; set ${OVERRIDES}.${agent}`);
	}
	const source = [setting];
	const pin = expand(value, setting, source, new Set(), from.readSetting);
	return { agent, pin, model: bareModelName(pin), effort: levelOf(pin), source };
}

// Usage: reviewer-pin.mjs <agent> prints the pin as one JSON line; exit 1 names the missing or broken setting on stderr.
function main() {
	const args = process.argv.slice(2);
	if (args.length !== 1 || args[0].startsWith("-")) {
		process.stderr.write("usage: reviewer-pin.mjs <agent>\n");
		process.exit(2);
	}
	try {
		process.stdout.write(`${JSON.stringify(resolvePin(args[0]))}\n`);
	} catch (error) {
		if (!(error instanceof PinError)) throw error;
		process.stderr.write(`reviewer-pin: ${args[0]}: ${error.message}\n`);
		process.exit(1);
	}
}

// Node resolves the entry module's URL to its real path; a symlinked argv[1] (e.g. a linked agent dir) must too.
const entry = process.argv[1] ? await fs.realpath(process.argv[1]).catch(() => process.argv[1]) : "";
if (import.meta.url === pathToFileURL(entry).href) main();
