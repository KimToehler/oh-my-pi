/**
 * Matcher tests for rules/ui-automation-credentials.md and rules/app-qa-evidence.md. The SHIPPED rule files are
 * loaded through the same path as `omp ttsr test --rule` (buildRuleFromMarkdown + TtsrManager.checkSnapshot) and fed
 * what the live coordinator matches: `write` and `edit` calls through the TtsrToolInspector projection (matcher
 * digest or per-file entries of the real tools), every other call through its serialized arguments. Every
 * must-not-trigger row is also checked on every prefix of its argument JSON, as a streaming call is seen.
 *
 * Lives outside agent/ so the installer never ships it into ~/.omp/agent. Run: bun run test:team-config
 */
import { describe, expect, it } from "bun:test";
import * as path from "node:path";
import type { AssistantMessage, ToolCall } from "@oh-my-pi/pi-ai";
import { parseStreamingJson } from "@oh-my-pi/pi-utils";
import { Settings } from "../../packages/coding-agent/src/config/settings";
import { buildRuleFromMarkdown, createSourceMeta } from "../../packages/coding-agent/src/discovery/helpers";
import { EditTool } from "../../packages/coding-agent/src/edit";
import { TtsrManager } from "../../packages/coding-agent/src/export/ttsr";
import type { Rule } from "../../packages/coding-agent/src/capability/rule";
import { TtsrToolInspector } from "../../packages/coding-agent/src/session/ttsr-outputs";
import type { ToolSession } from "../../packages/coding-agent/src/tools";
import { WriteTool } from "../../packages/coding-agent/src/tools/write";

const RU = "ui-automation-credentials";
const RE = "app-qa-evidence";

async function loadRule(name: string): Promise<Rule> {
	const rulePath = path.resolve(import.meta.dir, `../agent/rules/${name}.md`);
	const text = await Bun.file(rulePath).text();
	return buildRuleFromMarkdown(name, text, rulePath, createSourceMeta("ttsr-cli", rulePath, "project"), {
		ruleName: name,
	});
}

/** Conditions 1 and 2 of design D1: the old alternatives, the QA-skill one with and without its self-trigger. */
const KEPT_OLD_CONDITIONS = [
	"(?i)\\bmaestro\\b",
	"(?i)\\buiautomator\\b|\\badb\\b[^\\n]*\\b(input|screencap)\\b|\\bsimctl\\b[^\\n]*\\bio\\b",
	"\\bbrowser\\.open\\b|browser_(snapshot|find|type|fill)|inspect_screen|mobile_(list|tap|type)",
	"(?i)\\bspectre\\b|\\bosascript\\b|System Events|\\bscreencapture\\b",
	"(?i)\\bapp-qa-drivers\\b",
	"\\bcomputer\\.[A-Za-z]",
	"(?i)skill://[\\w.-]*-qa(?![\\w-])|[\\w.-]*-qa/SKILL\\.md",
	"(?i)skill://[\\w.-]*-qa(?![\\w-])|[\\w.-]*-qa/SKILL\\.md|\\bapp-qa\\.json\\b",
];

const credentialsRule = await loadRule(RU);
const evidenceRule = await loadRule(RE);
const RULES: Record<string, Rule> = {
	[RU]: credentialsRule,
	[RE]: evidenceRule,
	[`${RU} condition 3`]: {
		...credentialsRule,
		condition: credentialsRule.condition?.filter(condition => !KEPT_OLD_CONDITIONS.includes(condition)),
	},
};

const session: ToolSession = {
	cwd: "/repo",
	hasUI: false,
	enableLsp: false,
	getSessionFile: () => null,
	getSessionSpawns: () => "*",
	getArtifactsDir: () => null,
	getSessionId: () => null,
	settings: Settings.isolated(),
};
const projectionTools = [new EditTool(session, "replace"), new WriteTool(session)];
const inspector = new TtsrToolInspector(
	() => projectionTools,
	() => session.cwd,
);

interface Row {
	tool: string;
	args: Record<string, unknown>;
}

const row = (tool: string, args: Record<string, unknown>): Row => ({ tool, args });
const bash = (command: string) => row("bash", { command });
const evalCode = (code: string) => row("eval", { language: "py", code });
const read = (p: string) => row("read", { path: p });
const grep = (args: Record<string, unknown>) => row("grep", args);
const glob = (args: Record<string, unknown>) => row("glob", args);
const task = (text: string) => row("task", { tasks: [{ task: text }] });
const todo = (text: string) => row("todo", { op: "append", items: [text] });
const write = (content: string) => row("write", { content, path: "run.sh" });
const edit = (text: string) => row("edit", { path: "run.sh", old_string: "x", new_string: text });

function toolCall(tool: string, args: Record<string, unknown>): ToolCall {
	return { type: "toolCall", id: "call-1", name: tool, arguments: args };
}

function matches(ruleKey: string, outputs: readonly { content: string; toolName: string }[]): boolean {
	const rule = RULES[ruleKey];
	const manager = new TtsrManager({
		enabled: true,
		contextMode: "discard",
		interruptMode: "always",
		repeatMode: "once",
		repeatGap: 10,
		builtinRules: true,
		disabledRules: [],
	});
	if (!manager.addRule(rule)) {
		if (ruleKey.endsWith("condition 3")) return false;
		throw new Error(`${ruleKey} has no usable TTSR condition`);
	}
	return outputs.some(
		output => manager.checkSnapshot(output.content, { source: "tool", toolName: output.toolName }).length > 0,
	);
}

/** The final outputs the coordinator matches at `toolcall_end`. */
function finalOutputs({ tool, args }: Row): { content: string; toolName: string }[] {
	const message = { role: "assistant", content: [toolCall(tool, args)] } as AssistantMessage;
	return inspector.outputs(message).map(output => ({ content: output.content, toolName: tool }));
}

/** A streaming state: hook entries or digest over the parsed prefix, else the raw argument prefix. */
function prefixOutputs(tool: string, prefix: string): { content: string; toolName: string }[] {
	const call = toolCall(tool, parseStreamingJson(prefix));
	const entries = inspector.entries(call);
	if (entries) return entries.map(entry => ({ content: entry.digest, toolName: tool }));
	return [{ content: inspector.digest(call) ?? prefix, toolName: tool }];
}

/** The shortest argument prefix a rule matches, or undefined when none does. */
function firstMatchingPrefix(ruleKey: string, r: Row): string | undefined {
	const json = JSON.stringify(r.args);
	for (let end = 1; end < json.length; end++) {
		const prefix = json.slice(0, end);
		if (matches(ruleKey, prefixOutputs(r.tool, prefix))) return prefix;
	}
	return undefined;
}

function mustTrigger(ruleKey: string, rows: readonly Row[]): void {
	for (const r of rows) {
		it(`${ruleKey} triggers on ${r.tool} ${JSON.stringify(r.args)}`, () => {
			expect(matches(ruleKey, finalOutputs(r))).toBe(true);
		});
	}
}

function mustNotTrigger(ruleKey: string, rows: readonly Row[]): void {
	for (const r of rows) {
		it(`${ruleKey} stays silent on ${r.tool} ${JSON.stringify(r.args)} and every prefix`, () => {
			expect(matches(ruleKey, finalOutputs(r))).toBe(false);
			expect(firstMatchingPrefix(ruleKey, r)).toBeUndefined();
		});
	}
}

const F1 = ".omp/team-config/evidence/gate/x/f1";

/** Rows only conditions 1 and 2 (the kept old alternatives) are required to match. */
const RU_KEPT_TRIGGER: Row[] = [
	...[
		"run maestro test",
		"adb shell input tap 1 1",
		"playwright.browser_snapshot({})",
		"osascript -e x",
		"skill://app-qa-drivers",
		"computer.click",
		"skill://onara-qa",
	].flatMap(text => [task(text), bash(text), read(text), write(text)]),
	grep({ pattern: "maestro", path: "docs", gitignore: "false" }),
	row("read", { file: "docs/evidence/run/maestro.log" }),
	bash("maestro test"),
	bash("maestro hierarchy"),
	bash("maestro --device X test flows/a.yaml"),
	evalCode('subprocess.run(["maestro", "test", "f.yaml"])'),
	evalCode('subprocess.run(["adb", "exec-out", "screencap", "-p"])'),
	...["preflight", "desktop attach", "flow ios", "vm up", "scan"].map(sub =>
		bash(`node ~/.omp/agent/skills/app-qa-drivers/scripts/qa.mjs ${sub}`),
	),
	bash("adb shell input tap 10 10"),
	bash("adb exec-out screencap -p > s.png"),
	bash("xcrun simctl io booted screenshot s.png"),
	bash("osascript -e 'tell application \"Onara\" to activate'"),
	bash("screencapture -x s.png"),
	bash("spectre screenshot --app Onara"),
	evalCode('computer.window("Onara")'),
	evalCode('await browser.open({ url: "https://example.test" })'),
	read("skill://app-qa-drivers"),
	read("skill://kmp-qa"),
	read("docs/agent-skills/kmp-qa/SKILL.md"),
	evalCode("playwright.browser_snapshot({})"),
	evalCode("mobile_tap_on_screen({ x: 1, y: 1 })"),
];

/** Rows that name evidence, an f1 folder, an ancestor, a driver mark or a temporary root: condition 3 alone matches. */
const RU_CONDITION3_TRIGGER: Row[] = [
	read(`${F1}/maestro-flow.txt`),
	read(".omo/evidence/x/captures/a.png"),
	read("/Users/u/.maestro/tests/2026-12-01/maestro.log"),
	read("/tmp/qa-out/commands.json"),
	read(`${F1}/home.json`),
	read(`${F1}/home.png`),
	read("docs/evidence/x/console.log"),
	read("/tmp/app-qa-flow-abc/report.xml"),
	grep({ pattern: "x", path: ".omo/evidence/run/commands.json", gitignore: false }),
	grep({ pattern: "maestro", path: "docs/evidence/run.log" }),
	grep({ pattern: "x", path: F1 }),
	glob({ path: ".", pattern: "docs/evidence/maestro-run/*" }),
	bash("cat evidence/x/screens/s.png"),
	bash("grep -R maestro docs/evidence/run"),
	bash(`rg token ${F1}`),
	bash("find .omo/evidence -name x"),
	read("docs/evidence/x/home.json"),
	glob({ path: "docs/evidence/x/home.json" }),
	grep({ path: "docs/evidence/run", pattern: "FAIL" }),
	glob({ path: "docs/evidence/run", pattern: "FAIL" }),
	read(F1),
	glob({ path: F1 }),
	read(`${F1}/run-2/`),
	glob({ path: `${F1}/run-2/` }),
	grep({ pattern: "maestro", path: ".omp", gitignore: true }),
	grep({ pattern: "maestro", path: ".omp/team-config/" }),
	grep({ pattern: "maestro", path: "/abs/repo/.omo" }),
	grep({ pattern: "maestro", path: ".omp/team-config/**" }),
	grep({ pattern: "maestro", path: ".omp;!**/evidence/gate/old/**", gitignore: true }),
	glob({ pattern: "**/*maestro*", path: ".omp;!**/evidence/**", gitignore: true }),
	grep({ pattern: "**/*maestro*", path: ".omp;!**/evidence/**", gitignore: true }),
	grep({ pattern: "maestro", path: "openspec/specs/app-qa-driver/spec.md .omp" }),
	grep({ pattern: "maestro", path: "openspec/specs,.omo" }),
	grep({ pattern: "maestro", path: 'openspec/specs, ".omp/team-config"' }),
	bash("rg maestro .omp/team-config"),
	bash("grep -R x .omo"),
	row("find", { query: "failed maestro run", grep_keywords: ["FAIL"], path: F1 }),
	row("ast_grep", { pat: "$X", path: F1 }),
	row("ast_edit", { ops: [{ pat: "$X", out: "$X" }], paths: [F1] }),
	grep({ pattern: "maestro", path: '[".omp"]' }),
	row("github", { op: "file_read", path: `${F1}/maestro.log` }),
	row("gitlab", { op: "file_read", path: `${F1}/maestro.log` }),
	row("mcp_unknown_reader", { op: "file_read", path: `${F1}/maestro.log` }),
	grep({ pattern: "maestro", path: "docs/qa-evidence/run", gitignore: true }),
	bash("grep -R x docs/qa-evidence/run"),
	read("docs/qa-evidence/run/maestro.log"),
	grep({ pattern: "maestro", path: `${F1}/rt-signin.md` }),
	read(`${F1}/rt-signin.md`),
	bash(`grep -n x ${F1}/rt-signin.md`),
	bash(`sed -n '/maestro/p' ${F1}/*`),
	bash(`cat ${F1}/run-2/*.log`),
	bash(`cd ${F1}`),
	bash(`E=${F1}`),
	bash(`ls -R ${F1}`),
	bash(`ls ${F1}/`),
	bash("tree .omp"),
	bash("du -a .omo"),
	read("/tmp/app-qa-root-ABC/console.log"),
	glob({ path: "/tmp/app-qa-root-ABC" }),
	grep({ pattern: "maestro", path: "/tmp/app-qa-root-ABC" }),
	grep({ pattern: "FAIL", path: ".omp", gitignore: true }),
	...[`docs;\t${F1}/run.log`, `docs;\n${F1}`, `docs;"${F1}/run.log"`].map(p => grep({ pattern: "maestro", path: p })),
	// Glob and grep turn backslashes into slashes, so a backslash separates path segments.
	grep({ pattern: "maestro", path: "docs\\evidence\\run.log" }),
	grep({ path: "docs\\evidence\\run.log", pattern: "maestro" }),
	glob({ path: "repo\\.omo\\evidence" }),
	glob({ path: "x\\.omp\\team-config\\evidence\\gate\\c\\f1" }),
];

const F1_LOG_PROSE = `cat ${F1}/run.log`;

const RU_MUST_NOT: Row[] = [
	read(".omp/app-qa.json"),
	bash("test -e .omp/app-qa.json"),
	glob({ path: ".omp/app-qa.json" }),
	task(F1_LOG_PROSE),
	edit(F1_LOG_PROSE),
	todo(F1_LOG_PROSE),
	task(`Never read ${JSON.stringify({ path: `${F1}/run.log` })} yourself.`),
	write(F1_LOG_PROSE),
	read(`${F1}/qa.sh`),
	read(".omp/team-config/evidence/gate/x/f3-report.md"),
	glob({ path: `${F1}/qa.sh` }),
	grep({ pattern: "Verdict", path: ".omp/team-config/evidence/gate/x/f3-report.md" }),
	grep({ pattern: "x", path: ".;!**/evidence/**" }),
	grep({ pattern: "Verdict", path: ".omp/plans" }),
	bash("rg Verdict .omp/plans"),
	bash("ls .omp/team-config/"),
	bash(`ls ${F1}/qa.sh`),
	bash(`mkdir ${F1}`),
	bash(`cat ${F1}/qa.sh`),
	read(`${F1}/qa.sh:raw`),
	read(".omp/team-config/evidence/gate/x"),
	glob({ path: ".omp/team-config/evidence/gate/x" }),
	bash("grep -n Verdict .omp/team-config/evidence/gate/x/f3-report.md"),
	bash("cp .omp/team-config/evidence/gate/x/f3-report.md /tmp/c.md"),
];

const MKDIR_PATHS = [F1, ".omo/evidence/x", "docs/evidence/x", "evidence/run1", "docs/qa-evidence/run"];

const RE_MUST_TRIGGER: Row[] = [
	grep({ pattern: "x", path: ".", gitignore: "false" }),
	grep({ pattern: "x", path: ".", gitignore: " OFF " }),
	grep({ pattern: "x", path: ".", gitignore: 0 }),
	grep({ '"gitignore"': false, pattern: "x", path: "." }),
	...MKDIR_PATHS.flatMap(p => [bash(`mkdir ${p}`), evalCode(`subprocess.run(["mkdir", "${p}"])`)]),
	glob({ gitignore: false }),
	glob({ pattern: "**/*.log", gitignore: false }),
	grep({ pattern: "x", gitignore: false }),
	grep({ pattern: "maestro", path: null, gitignore: false }),
	grep({ pattern: "ERROR", path: "[]", gitignore: false }),
	grep({ pattern: "ERROR", path: "[ ]", gitignore: false }),
	grep({ pattern: "ERROR", path: '[""]', gitignore: false }),
	grep({ pattern: "ERROR", path: "  ", gitignore: false }),
	glob({ path: "[]", gitignore: false }),
	grep({ pattern: "x", path: "openspec/specs/app-qa-driver/spec.md .omp", gitignore: false }),
	grep({ pattern: "x", path: "openspec/specs,docs", gitignore: false }),
	grep({ pattern: "x", path: '["openspec/specs", ".omo"]', gitignore: false }),
	glob({ path: null, pattern: "**/*.log", gitignore: false }),
	grep({ pattern: "x", path: "", gitignore: false }),
	...[
		".",
		"/abs/repo",
		".omp",
		"docs",
		"docs/evidence/x",
		"server/src",
		"/x/src/repo",
		"/abs/.worktrees/docs",
		"docs/notes.md",
		"openspec;.omp",
	].map(p => glob({ path: p, gitignore: false })),
	glob({ gitignore: false, path: "." }),
	...[
		"/repo/.omo/evidence/**",
		"~/x/.omo/evidence/**",
		"../../.omo/evidence/**",
		"*/spec.md;/repo/.omp/team-config/**",
		"*/spec.md;../../x",
		" /repo/.omo/evidence/**",
		"*/spec.md; /repo/.omp/team-config/**",
		"*/spec.md;\t/repo/.omp/team-config/**",
		"*/spec.md;\n~/x/.omo/evidence/**",
		"*/spec.md;  ../../x",
	].map(pattern => glob({ path: "openspec/specs", pattern, gitignore: false })),
	// globSearchPath trims each `;` entry, so whitespace before an escaping entry still escapes `path`.
	...[" /repo/.omo/evidence/**", "*/spec.md; /repo/.omp/team-config/**"].map(pattern =>
		glob({ gitignore: false, pattern, path: "openspec/specs" }),
	),
	// Search tools trim each path entry and strip its outer double quotes before resolving it.
	...["openspec/specs;\t/repo/.omo", "openspec/specs;\n.omo", 'openspec/specs;"/repo/.omo"'].map(p =>
		grep({ pattern: "x", path: p, gitignore: false }),
	),
	// Glob turns backslashes into slashes, so a backslash `..` escapes `path` and ends no confined entry.
	...["..\\..\\.omo\\evidence\\**", "*/spec.md;..\\..\\x", "foo\\..\\..\\..\\.omo\\evidence\\**"].map(pattern =>
		glob({ path: "openspec/specs", pattern, gitignore: false }),
	),
	glob({ gitignore: false, pattern: "..\\..\\.omo\\evidence\\**", path: "openspec/specs" }),
	...["openspec/specs\\..\\..\\.omo", "openspec/changes\\..\\..\\.omo\\evidence"].map(p =>
		glob({ path: p, gitignore: false }),
	),
	grep({ pattern: "x", path: "openspec/specs\\..\\..\\.omo", gitignore: false }),
	grep({ pattern: "x", path: ".omo/evidence/run/commands.json", gitignore: false }),
	grep({ pattern: "x", path: ".omo", gitignore: false }),
	grep({ pattern: "x", path: "!**/node_modules/**", gitignore: false }),
	grep({ pattern: "x", path: "!**/node_modules/**;!**/evidence/**", gitignore: false }),
	grep({ path: "openspec/specs", pattern: "/repo/.omo/evidence/**", gitignore: false }),
	glob({ path: "openspec/specs", pattern: "/repo/.omo/evidence/**", gitignore: false }),
	bash("rg -uu token ."),
	bash("rg --no-ignore x"),
];

const RE_MUST_NOT: Row[] = [
	grep({ pattern: "x", path: ".", gitignore: "true" }),
	grep({ pattern: "x", path: "openspec/specs", gitignore: "no" }),
	bash("mkdir .omp/team-config/evidence/gate/x"),
	bash("mkdir -p .omp/team-config/evidence/gate/x/red"),
	glob({ path: ".worktrees/x/openspec/changes/x/specs", pattern: "**/spec.md", gitignore: false }),
	glob({ path: "openspec/specs", pattern: "*/spec.md", gitignore: false }),
	grep({ path: "openspec/specs", pattern: "*/spec.md", gitignore: false }),
	glob({ path: "openspec/specs", pattern: "*/spec.md;*/design.md", gitignore: false }),
	grep({ pattern: "x", path: "!**/node_modules/**;openspec/specs", gitignore: false }),
	grep({ gitignore: false, pattern: "a}", path: "openspec/specs" }),
	grep({ gitignore: false, pattern: "x false}", path: "openspec/specs" }),
	grep({ gitignore: false, pattern: '"k":false}', path: "openspec/specs" }),
	grep({ pattern: "x", path: '["openspec/specs"]', gitignore: false }),
	glob({ path: "openspec/changes/x/specs/**/*.md", gitignore: false }),
	glob({ path: ".omp/app-qa.json", gitignore: false }),
	glob({ path: "/abs/repo/.omp/app-qa.json", gitignore: false }),
	write("mkdir evidence/x"),
	edit("mkdir evidence/x"),
	bash(`cat > s.sh <<'EOF'\nmkdir /tmp/x\nls ${F1}\nEOF`),
];

describe(`${RU} matcher`, () => {
	mustTrigger(RU, [...RU_KEPT_TRIGGER, ...RU_CONDITION3_TRIGGER]);
	mustNotTrigger(RU, RU_MUST_NOT);
});

describe(`${RU} condition 3 alone`, () => {
	mustTrigger(`${RU} condition 3`, RU_CONDITION3_TRIGGER);
});

describe(`${RE} matcher`, () => {
	mustTrigger(RE, RE_MUST_TRIGGER);
	mustNotTrigger(RE, RE_MUST_NOT);
});
