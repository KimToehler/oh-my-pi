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

/** Path-value pattern PV of design D1: from a `path`, `paths` or `glob` key up to a position inside one of its strings. */
const PV = String.raw`[{,]\s*"(?:paths?|glob)"\s*:\s*(?:\[\s*(?:"(?:[^"\\]|\\.)*"\s*,\s*)*)?"(?:[^"\\]|\\.)*`;
/** Start of a path value: the `path`, `paths` or `glob` key and its colon. */
const KEY = String.raw`[{,]\s*"(?:paths?|glob)"\s*:\s*`;
/** One character of a single path entry: none of `;`, `,`, whitespace, backslash, quote, or a brace group whole. */
const ENTRY = String.raw`(?:[^"\\;,\s{}]|\{[^"\\{}]*\})`;
/** A read selector (`:50`, `:50-200`, `:50+150`, `:-60`, `:raw`, comma-joined ranges, `:2-4:raw`, `:raw:2-4`) and nothing else. */
const RANGES = String.raw`(?:-\d+|\d+(?:[-+]\d*)?)(?:,\d+(?:[-+]\d+)?)*`;
const SEL = String.raw`(?::(?:raw(?::${RANGES})?|${RANGES}(?::raw)?))?`;
/** What may follow the word X of an exempt entry: the folder X itself, or the end of a source file with a read selector. */
const TAIL = (word: string) =>
	String.raw`(?:(?<=[/"]${word})\/?"|[^"\\;,\s{}]*\.(?:ya?ml|sh|patch|diff|kts?|[cm]?[jt]s|md|py|swift)${SEL}")`;
/**
 * IP(X) of design D1: X inside a complete path value, unless the value is a single entry (the whole string value of its
 * key, or the first element of its array with no element after it) that ends in a source file or in the folder X itself.
 */
const IP = (word: string) =>
	String.raw`(?<=${PV})(?=(?:[^"\\]|\\.)*")${word}(?:(?<!${KEY}(?:\[\s*)?"${ENTRY}*${word})|(?!${TAIL(word)})|(?<=${KEY}\[\s*"${ENTRY}*${word})(?=(?:[^"\\]|\\.)*"\s*,))`;

/** Conditions 1, 5 and 16 of design D1: the driver-word conditions; every other condition stays as on main. */
const DRIVER_WORD_CONDITIONS = [
	String.raw`(?i)(?<!${PV})maestro|${IP("maestro")}`,
	String.raw`(?i)(?<!${PV})(?:(?<=\\[nrt])|\b)app-qa-drivers\b|${IP("app-qa-drivers")}|skill://app-qa-drivers(?![\w-])|(?<!team-config/agent/)skills/app-qa-drivers/SKILL\.md`,
	String.raw`(?i)[{,]\s*"(?:command|code)"\s*:\s*"(?:[^"\\]|\\.)*?(?:(?<=\\[nrt])|\b)qa\.mjs\b(?:[^"\\]|\\.)*?(?:(?<=\\[nrt])|\b)(?:preflight|desktop|flow|vm)\b`,
];

/** The unchanged non-evidence conditions plus the driver-word ones: what "condition 3 alone" removes. */
const KEPT_OLD_CONDITIONS = [
	"(?i)\\buiautomator\\b|\\badb\\b[^\\n]*\\b(input|screencap)\\b|\\bsimctl\\b[^\\n]*\\bio\\b",
	"\\bbrowser\\.open\\b|browser_(snapshot|find|type|fill)|inspect_screen|mobile_(list|tap|type)",
	"(?i)\\bspectre\\b|\\bosascript\\b|System Events|\\bscreencapture\\b",
	"\\bcomputer\\.[A-Za-z]",
	...DRIVER_WORD_CONDITIONS,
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
	// Without a summary flag, du prints every folder below the path.
	bash("du -h .omp"),
	bash("du -sh .gradle; du .omp"),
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

/** Design D1: loads on a command that runs Maestro or the driver, on a read of the team skill or of driver output. */
const RU_DRIVER_WORD_TRIGGER: Row[] = [
	read("skill://app-qa-drivers"),
	read("/Users/u/.omp/agent/skills/app-qa-drivers/SKILL.md"),
	read("/tmp/qa-config/skills/app-qa-drivers/SKILL.md"),
	grep({ pattern: "maestro", path: "app_kmp" }),
	bash("maestro test flows/a.yaml"),
	bash("cd app\nmaestro test flows/a.yaml"),
	bash("bash app_kmp/scripts/maestro-cooking.sh"),
	bash("bash scripts/run_maestro.sh"),
	bash("bash scripts/maestro_cooking.sh"),
	read("/tmp/maestro-output/home.json"),
	read("/tmp/app-qa-drivers-output/home.json"),
	read("/Users/u/.maestro/tests/t1/maestro.log"),
	grep({ pattern: "x", path: "app_kmp/maestro/out" }),
	// Search tools split a path value at commas and whitespace: a source file in another entry exempts nothing.
	grep({ pattern: "text", path: "/tmp/maestro-output/home.json,src/version.ts" }),
	grep({ pattern: "text", path: "/tmp/maestro-output/home.json src/version.ts" }),
	grep({ pattern: "text", path: "/tmp/app-qa-drivers-output/home.json,src/version.ts" }),
	glob({ path: "/tmp/maestro-output/*.json src/a.ts" }),
	// Brace alternatives keep their commas (`src/utils/render-utils.ts`): a source extension in one exempts nothing.
	grep({ pattern: "text", path: "/tmp/maestro-output/{*.md,*.json}" }),
	grep({ pattern: "text", path: "/tmp/app-qa-drivers-output/{*.md,*.json}" }),
	glob({ path: "/tmp/maestro-output/{home.md,home.json}" }),
	read("app_kmp/maestro/a.yaml:{1,2}"),
	bash('node "$D/qa.mjs" flow'),
	bash("node qa.mjs desktop attach"),
	bash("node qa.mjs preflight"),
	bash("node qa.mjs vm"),
	// An escaped tab or line break right before the subcommand has no word boundary in the serialized arguments.
	bash('node "$D/qa.mjs"\tflow android flows/a.yaml'),
	bash('node "$D/qa.mjs" \\\nflow android flows/a.yaml'),
	bash("node qa.mjs\ndesktop capture --out /tmp/x"),
	// A path list is never exempt: any entry can be driver output, whatever source file or folder another entry names.
	grep({ pattern: "text", path: "app_kmp/maestro/a.yaml;/tmp/mobile-run/home.json" }),
	grep({ pattern: "text", path: "/tmp/mobile-run/home.json;app_kmp/maestro/a.yaml" }),
	// A read selector is no list: text after it that is not selector grammar is another entry.
	grep({ pattern: "text", path: "app_kmp/maestro/a.yaml:1-20,/tmp/mobile-run/home.json" }),
	read("app_kmp/maestro/a.yaml:raw,/tmp/mobile-run/x.json"),
	read("app_kmp/maestro/a.yaml:5-16;/tmp/mobile-run/home.json"),
	grep({ pattern: "text", path: "app_kmp/maestro/a.yaml /tmp/mobile-run" }),
	grep({ pattern: "text", path: "app_kmp/maestro;/tmp/mobile-run/home.json" }),
	grep({ pattern: "text", path: "app-qa-drivers/scripts/qa.mjs,/tmp/mobile-run/home.json" }),
	grep({ pattern: "x", path: "app_kmp/maestro/a.yaml,app_kmp/maestro/b.yaml" }),
	row("read", { paths: ["app_kmp/maestro/a.yaml", "/tmp/mobile-run/home.json"] }),
	row("read", { paths: ["/tmp/mobile-run/home.json", "app_kmp/maestro/a.yaml"] }),
	write("maestro test flows/a.yaml"),
	task("Run the Maestro flow flows/a.yaml and report the result"),
	evalCode('subprocess.run(["maestro", "test", "flows/a.yaml"])'),
];

/** Design D1: reads, globs and greps of repository QA skills, flow files and driver sources load nothing. */
const RU_SOURCE_READ_MUST_NOT: Row[] = [
	read("skill://kmp-qa"),
	read("docs/agent-skills/kmp-qa/SKILL.md"),
	read("skill://visual-qa"),
	...[task, bash, read, write].map(make => make("skill://onara-qa")),
	read("team-config/agent/skills/app-qa-drivers/SKILL.md"),
	read("app_kmp/maestro/meal-plan.yaml"),
	glob({ path: "app_kmp/maestro/*.yaml" }),
	grep({ pattern: "home-tab", path: "app_kmp/maestro" }),
	read("app_kmp/scripts/maestro-cooking.test.sh:1-110"),
	read("app_kmp/maestro/meal-plan.yaml:5-16,960-973"),
	read("app_kmp/maestro/a.yaml:5-16,960-973"),
	read("app_kmp/maestro/a.yaml:2-4:raw"),
	read("app_kmp/maestro/a.yaml:raw:2-4"),
	read("app_kmp/maestro/a.yaml:-60"),
	grep({ pattern: "x", path: "app_kmp/maestro/a.yaml" }),
	glob({ path: "app_kmp/maestro/" }),
	glob({ path: "{a,b}/maestro/flow.yaml" }),
	read("/tmp/p/app_kmp__maestro__a.yaml.patch"),
	read("team-config/agent/skills/app-qa-drivers/scripts/qa.mjs"),
	grep({ pattern: "x", path: "team-config/agent/skills/app-qa-drivers" }),
	row("read", { paths: ["app_kmp/maestro/a.yaml"] }),
];

/** A change of the working directory into an evidence folder, then relative reads there (design D8, condition 17). */
const RU_CD_TRIGGER: Row[] = [
	bash("cd .omp/team-config/evidence/gate/demo/ && find . -type f | sort"),
	bash(
		'cd .omp/team-config/evidence/gate/demo/ && for f in f1/row-a/observation.md f1/captures/row-a/s1.jsonl gate-report.md red/sum.txt; do echo "=== $f"; cat -A "$f" | head -200; done',
	),
	bash("pushd docs/evidence/run >/dev/null && cat f1.log"),
	bash('(cd "$W/evidence/red" && cat sum.txt)'),
	bash("ls\ncd evidence/run && cat a.log"),
	bash("cd -- /tmp/x/app-evidence/run && ls"),
	bash("git -C .omo/evidence/x show HEAD:f1/a.log"),
	bash("git\t-C evidence/run show HEAD:a.log"),
	bash("bun --cwd=docs/evidence/s6 run check"),
	bash("make --directory evidence/run all"),
	evalCode("import os\nos.chdir('docs/evidence/run')\nprint(open('a.log').read())"),
	row("eval", { language: "js", code: "process.chdir('evidence/run')" }),
	evalCode('subprocess.run(["cat", "a.log"], cwd="docs/evidence/run")'),
	bash("cd '/tmp/QA fixtures/repo/.omp/team-config/evidence/gate/demo' && cat f1/row-a/observation.md"),
	bash('cd "/tmp/QA fixtures/repo/evidence/run" && cat a.log'),
	bash("cd /tmp/QA\\ fixtures/repo/evidence/run && cat a.log"),
];

/** Directory changes and words that name no evidence folder: condition 17 stays silent. */
const RU_CD_MUST_NOT: Row[] = [
	bash("cd docs/evidence-viewer && ls"),
	bash("cd my_evidence && ls"),
	bash("cd packages/coding-agent && bun test"),
	bash("cd '/tmp/QA fixtures/repo' && echo evidence done"),
	bash('cd "/tmp/my evidence-viewer" && ls'),
	evalCode("import os\nprint(os.getcwd(), 'evidence')"),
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
	// A summary du prints one total per argument and names nothing below it.
	bash("cd ~ && timeout 120 du -sh .gradle .cargo .omp 2>/dev/null | sort -h"),
	bash("du -s .omo"),
	bash("du -d 0 .omp/team-config"),
	bash("du --max-depth=0 .omp"),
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
	mustTrigger(RU, [...RU_KEPT_TRIGGER, ...RU_DRIVER_WORD_TRIGGER, ...RU_CONDITION3_TRIGGER, ...RU_CD_TRIGGER]);
	mustNotTrigger(RU, [...RU_MUST_NOT, ...RU_SOURCE_READ_MUST_NOT, ...RU_CD_MUST_NOT]);
});

describe(`${RU} condition 3 alone`, () => {
	mustTrigger(`${RU} condition 3`, RU_CONDITION3_TRIGGER);
});

describe(`${RE} matcher`, () => {
	mustTrigger(RE, RE_MUST_TRIGGER);
	mustNotTrigger(RE, RE_MUST_NOT);
});
