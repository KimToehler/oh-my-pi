/**
 * Setting check of the team-config install.
 *
 * `checkShippedSettingReferences` judges every omp setting the shipped Markdown (`team-config/agent/**\/*.md` and omp's
 * built-in plan-reviewer definition) names with omp's own settings registry: a name omp does not register, or a value
 * its setting does not accept, is a problem the installer refuses on. A name counts as a setting reference in four
 * forms: after `omp config get|set`, as a `cfg://` path, as a code span `` `KEY: VALUE` ``, and as a code span
 * `` `KEY` `` right after the word "setting(s)".
 * The last two count only for a dotted key whose first segment begins some registered setting id, so code such as
 * `self.lock: Mutex<()>` is no reference.
 */
import * as fs from "node:fs/promises";
import * as path from "node:path";
import "@oh-my-pi/pi-coding-agent/config/all-settings";
import { type AnySetting, all, lookup } from "@oh-my-pi/pi-coding-agent/config/registry";
import { resolveSegments } from "@oh-my-pi/pi-coding-agent/internal-urls/cfg-protocol";
import { parseCfgUrl } from "@oh-my-pi/pi-coding-agent/internal-urls/cfg-url";
import { BUILT_IN_PLAN_REVIEWER, readBuiltInPlanReviewer } from "./team-config-models";

const KEY = "[A-Za-z][A-Za-z0-9_]*(?:\\.[A-Za-z0-9_]+)*";
/** One shell word: bare characters and quoted parts, whose quotes the shell removes before omp sees the value. */
const SHELL_WORD = "(?:'[^'`]*'|\"[^\"`]*\"|[^\\s`])+";
/** One character of a name: anything but what quotes or encloses it. */
const NAME_CHAR = "[^\\s`\"'<>()[\\]{}|:]";
/** An index (`[0]`) belongs to the name it follows; a `]` without its `[` encloses the name. */
const INDEX = `\\[${NAME_CHAR}*\\]?`;
/** A `cfg://` path, never only its valid start. A `:` ends it, because it starts a line selector of `read`. */
const PATH = `(?:${NAME_CHAR}|${INDEX})*`;
/** The key of an `omp config` command, which takes no selector: a `:` belongs to it. */
const COMMAND_KEY = `[A-Za-z](?:${NAME_CHAR}|:|${INDEX})*`;
const CONFIG_COMMAND = new RegExp(`omp config (?:get (${COMMAND_KEY})|set (${COMMAND_KEY})(?: (${SHELL_WORD}))?)`, "g");
const SHELL_QUOTED = /'([^']*)'|"([^"]*)"/g;
const CFG_PATH = new RegExp(`cfg://(${PATH})`, "g");
/** Punctuation and emphasis of the running text after a name. */
const PROSE_END = /[.,:;!?…*]+$/;
const CODE_SPAN = /`([^`\n]+)`/g;
const KEY_VALUE = new RegExp(`^(${KEY}): (.+)$`);
const NAMED_SETTING = new RegExp(`\\bsettings? \`(${KEY})\``, "g");
/** A key of capitals alone (`KEY`, `SETTING.NAME`) is a placeholder, not a setting reference. */
const PLACEHOLDER = /^[A-Z0-9_.]+$/;

function errorReason(err: unknown): string {
	return (err instanceof Error ? err.message : String(err)).split("\n")[0];
}

/** Why `value` is no value of `setting`, in omp's words; undefined when the setting accepts it. */
function valueProblem(setting: AnySetting, value: string): string | undefined {
	try {
		setting.assertWritable(setting.parse(value));
		return undefined;
	} catch (err) {
		return errorReason(err);
	}
}

/** Why `key` (optionally with `value`) is no setting omp accepts; undefined when it is one. */
function keyProblem(key: string, value?: string): string | undefined {
	const setting = lookup(key);
	if (!setting) return "unknown setting";
	return value === undefined ? undefined : valueProblem(setting, value);
}

/** The setting references of one line with their problems: `[reference, reason]` pairs. */
function lineProblems(line: string, prefixes: ReadonlySet<string>): [string, string][] {
	const problems: [string, string][] = [];
	const add = (reference: string, reason: string | undefined) => {
		if (reason !== undefined) problems.push([reference, reason]);
	};
	const settingLike = (key: string) => key.includes(".") && prefixes.has(key.split(".")[0]) && !PLACEHOLDER.test(key);
	const spans = [...line.matchAll(CODE_SPAN)];
	/** The name a reference at `index` holds: all of it in a code span, in running text without the punctuation after it. */
	const nameAt = (index: number, name: string) =>
		spans.some(span => span.index < index && index < span.index + span[0].length)
			? name
			: name.replace(PROSE_END, "");

	for (const match of line.matchAll(CONFIG_COMMAND)) {
		const [reference, read, written, word] = match;
		const key = nameAt(match.index, read ?? written);
		if (PLACEHOLDER.test(key)) continue;
		// After punctuation in running text the next word belongs to the sentence, not to the command.
		const value = key === written ? word : undefined;
		add(reference, keyProblem(key, value?.replace(SHELL_QUOTED, "$1$2")));
	}
	for (const match of line.matchAll(CFG_PATH)) {
		const name = nameAt(match.index, match[1]);
		const target = parseCfgUrl(`cfg://${name}`);
		if (!target || PLACEHOLDER.test(name)) continue;
		try {
			resolveSegments(target.segments);
		} catch (err) {
			add(`cfg://${name}`, errorReason(err));
		}
	}
	for (const match of spans) {
		const pair = KEY_VALUE.exec(match[1]);
		if (pair && settingLike(pair[1])) add(match[1], keyProblem(pair[1], pair[2]));
	}
	for (const match of line.matchAll(NAMED_SETTING)) {
		if (settingLike(match[1])) add(match[1], keyProblem(match[1]));
	}
	return problems;
}

/**
 * Every setting reference problem in the shipped Markdown, as `<file>:<line> <reference>: <reason>`; `<file>` is
 * `agent/<path>`, or the repository path of the built-in plan-reviewer definition.
 */
export async function checkShippedSettingReferences(repoDir: string): Promise<string[]> {
	const agentRoot = path.join(repoDir, "team-config", "agent");
	const files = (await fs.readdir(agentRoot, { recursive: true }))
		.filter(rel => rel.endsWith(".md"))
		.map(rel => rel.split(path.sep).join("/"))
		.sort();
	const prefixes = new Set(all().map(setting => setting.id.split(".")[0]));
	const problems: string[] = [];
	const check = (file: string, text: string) => {
		text.split("\n").forEach((line, index) => {
			for (const [reference, reason] of lineProblems(line, prefixes))
				problems.push(`${file}:${index + 1} ${reference}: ${reason}`);
		});
	};
	for (const rel of files) check(`agent/${rel}`, await Bun.file(path.join(agentRoot, rel)).text());
	const builtIn = await readBuiltInPlanReviewer(repoDir);
	if (builtIn !== undefined) check(BUILT_IN_PLAN_REVIEWER.source, builtIn);
	return problems;
}
