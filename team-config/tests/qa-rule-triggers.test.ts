/**
 * Matcher tests for rules/app-qa-evidence.md. The SHIPPED rule file is loaded through the same path as
 * `omp ttsr test --rule` (buildRuleFromMarkdown + TtsrManager.checkSnapshot) and fed
 * what the live coordinator matches: `write` and `edit` calls through the TtsrToolInspector projection (matcher
 * digest or per-file entries of the real tools), every other call through its serialized arguments. Every
 * must-not-trigger row is also checked on every prefix of its argument JSON, as a streaming call is seen.
 * rules/ui-automation-credentials.md has no TTSR condition (openspec change ui-credentials-rule-on-demand); the
 * listing test in rule-listing.test.ts fails when one comes back.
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

const RE = "app-qa-evidence";

async function loadRule(name: string): Promise<Rule> {
	const rulePath = path.resolve(import.meta.dir, `../agent/rules/${name}.md`);
	const text = await Bun.file(rulePath).text();
	return buildRuleFromMarkdown(name, text, rulePath, createSourceMeta("ttsr-cli", rulePath, "project"), {
		ruleName: name,
	});
}

const RULES: Record<string, Rule> = {
	[RE]: await loadRule(RE),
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
const grep = (args: Record<string, unknown>) => row("grep", args);
const glob = (args: Record<string, unknown>) => row("glob", args);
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
	if (!manager.addRule(rule)) throw new Error(`${ruleKey} has no usable TTSR condition`);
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

describe(`${RE} matcher`, () => {
	mustTrigger(RE, RE_MUST_TRIGGER);
	mustNotTrigger(RE, RE_MUST_NOT);
});
