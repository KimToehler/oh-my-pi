/**
 * Trigger test for rules/instruction-writing.md (openspec change instruction-writing-guidance, design Decision 1). The
 * SHIPPED rule is loaded through omp's own parser (buildRuleFromMarkdown) and fed what the live coordinator matches at
 * `toolcall_end`: the TtsrToolInspector outputs of each call with their full match context, file paths included, from
 * the real WriteTool and the real EditTool in every edit mode, each edit call under the name its mode gives it
 * (`apply_patch` for apply_patch, `edit` otherwise).
 *
 * Lives outside agent/ so the installer never ships it into ~/.omp/agent. Run: bun run test:team-config
 */
import { describe, expect, it } from "bun:test";
import * as path from "node:path";
import type { AssistantMessage, ToolCall } from "@oh-my-pi/pi-ai";
import type { Rule } from "../../packages/coding-agent/src/capability/rule";
import { bucketRules } from "../../packages/coding-agent/src/capability/rule-buckets";
import { Settings } from "../../packages/coding-agent/src/config/settings";
import { buildRuleFromMarkdown, createSourceMeta } from "../../packages/coding-agent/src/discovery/helpers";
import { EditTool } from "../../packages/coding-agent/src/edit";
import { EDIT_MODES } from "../../packages/coding-agent/src/edit/settings";
import { TtsrManager } from "../../packages/coding-agent/src/export/ttsr";
import { TtsrToolInspector } from "../../packages/coding-agent/src/session/ttsr-outputs";
import type { ToolSession } from "../../packages/coding-agent/src/tools";
import { WriteTool } from "../../packages/coding-agent/src/tools/write";

const RULE_NAME = "instruction-writing";
const RULES_DIR = path.resolve(import.meta.dir, "../agent/rules");
const CWD = "/repo";

type Mode = (typeof EDIT_MODES)[number] | "magic";
const MODES: readonly Mode[] = [...EDIT_MODES, "magic"];
/** The modes whose one call can edit several files; `replace` and `patch` take a single path. */
const MULTI_FILE_MODES: readonly Mode[] = ["apply_patch", "hashline", "sloppy", "magic"];

function parseRule(name: string, rulePath: string, text: string): Rule {
	return buildRuleFromMarkdown(name, text, rulePath, createSourceMeta("ttsr-cli", rulePath, "project"), {
		ruleName: name,
	});
}

/** Read per test, so a missing rule fails each case by name instead of the whole file. */
async function shippedRule(): Promise<Rule> {
	const rulePath = path.join(RULES_DIR, `${RULE_NAME}.md`);
	return parseRule(RULE_NAME, rulePath, await Bun.file(rulePath).text());
}

function newManager(): TtsrManager {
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

async function managerWithRule(): Promise<{ manager: TtsrManager; rule: Rule }> {
	const rule = await shippedRule();
	const manager = newManager();
	if (!manager.addRule(rule)) throw new Error(`${RULE_NAME} has no usable TTSR condition`);
	return { manager, rule };
}

function sessionFor(mode: Mode): ToolSession {
	return {
		cwd: CWD,
		hasUI: false,
		enableLsp: false,
		getSessionFile: () => null,
		getSessionSpawns: () => "*",
		getArtifactsDir: () => null,
		getSessionId: () => null,
		settings: mode === "magic" ? Settings.isolated({ "edit.mode": "magic" }) : Settings.isolated(),
	};
}

/** The edit tool, its call name and an argument builder for one mode; each payload rewrites one line of every file. */
function editSetup(mode: Mode): { inspector: TtsrToolInspector; editCall: (...files: string[]) => ToolCall } {
	const session = sessionFor(mode);
	const editTool = mode === "magic" ? new EditTool(session) : new EditTool(session, mode);
	const tools = [editTool, new WriteTool(session)];
	const inspector = new TtsrToolInspector(
		() => tools,
		() => CWD,
	);
	const name = editTool.customWireName ?? "edit";
	const args = (files: readonly string[]): Record<string, unknown> => {
		const [file] = files;
		const sections = (section: (file: string) => string) => files.map(section).join("\n");
		switch (mode) {
			case "replace":
				return { path: file, old_string: "old", new_string: "new wording" };
			case "patch":
				return { path: file, edits: [{ op: "update", diff: "@@\n-old\n+new wording" }] };
			case "apply_patch":
				return {
					input: `*** Begin Patch\n${sections(f => `*** Update File: ${f}\n@@\n-old\n+new wording`)}\n*** End Patch\n`,
				};
			case "hashline":
				return { input: `${sections(f => `[${f}#ABCD]\nPUT 1-1:\n+new wording`)}\n` };
			case "sloppy":
				return { input: sections(f => `@@:open ${f}\n@@:find\nold\n@@:rep\nnew wording`) };
			case "magic":
				return { input: sections(f => `# ${f}\n- Reword the first line.`) };
		}
	};
	return { inspector, editCall: (...files) => toolCall(name, args(files)) };
}

function toolCall(name: string, args: Record<string, unknown>): ToolCall {
	return { type: "toolCall", id: `call-${name}`, name, arguments: args };
}

/** The rules the call triggers, matched as the coordinator matches a completed call. */
function triggered(manager: TtsrManager, inspector: TtsrToolInspector, call: ToolCall): Rule[] {
	const message = { role: "assistant", content: [call] } as AssistantMessage;
	return inspector.outputs(message).flatMap(output => manager.checkSnapshot(output.content, output.context));
}

const write = (file: string) => toolCall("write", { path: file, content: "# Demo\n\nNew wording.\n" });

const EDITED_INSTRUCTIONS = [
	"team-config/agent/skills/demo/SKILL.md",
	"/repo/.omp/skills/demo/references/a.md",
	"AGENTS.md",
];
const WRITTEN_INSTRUCTIONS = [".omp/rules/demo.md", ".claude/agents/demo.md", "CLAUDE.md", "docs/roadmap-demo.md"];
const PATHLESS_INSTRUCTION_CALLS = [
	toolCall("manage_skill", {
		action: "create",
		name: "demo",
		description: "Reviewing dependency upgrades",
		body: "Look at the changelog.",
	}),
	toolCall("learn", { memory: "Run the migration before the deploy that needs it." }),
];
const SILENT_CALLS = [
	write("README.md"),
	toolCall("read", { path: "team-config/agent/skills/demo/SKILL.md" }),
	toolCall("bash", { command: "cat team-config/agent/skills/demo/SKILL.md" }),
	toolCall("task", {
		context: "Docs",
		tasks: [{ task: "Edit team-config/agent/skills/demo/SKILL.md", solutionSpace: "one fix" }],
	}),
];
const describeCall = (call: ToolCall) => `${call.name} ${JSON.stringify(call.arguments)}`;

describe(`${RULE_NAME} triggers`, () => {
	for (const mode of MODES) {
		const { inspector, editCall } = editSetup(mode);
		for (const file of EDITED_INSTRUCTIONS) {
			it(`interrupts an edit of ${file} in ${mode} mode`, async () => {
				const { manager, rule } = await managerWithRule();
				expect(triggered(manager, inspector, editCall(file)).map(r => r.name)).toEqual([RULE_NAME]);
				expect(manager.interrupts(rule, "tool")).toBe(true);
			});
		}
		it(`stays silent on an edit of src/app.ts in ${mode} mode`, async () => {
			const { manager } = await managerWithRule();
			expect(triggered(manager, inspector, editCall("src/app.ts"))).toEqual([]);
		});
	}

	for (const mode of MULTI_FILE_MODES) {
		it(`interrupts one ${mode} call that edits src/app.ts first and AGENTS.md second`, async () => {
			const { inspector, editCall } = editSetup(mode);
			const { manager } = await managerWithRule();
			expect(triggered(manager, inspector, editCall("src/app.ts", "AGENTS.md")).map(r => r.name)).toEqual([RULE_NAME]);
		});
	}

	const { inspector } = editSetup("sloppy");
	for (const call of [...WRITTEN_INSTRUCTIONS.map(write), ...PATHLESS_INSTRUCTION_CALLS]) {
		it(`interrupts ${describeCall(call)}`, async () => {
			const { manager } = await managerWithRule();
			expect(triggered(manager, inspector, call).map(r => r.name)).toEqual([RULE_NAME]);
		});
	}
	for (const call of SILENT_CALLS) {
		it(`stays silent on ${describeCall(call)}`, async () => {
			const { manager } = await managerWithRule();
			expect(triggered(manager, inspector, call)).toEqual([]);
		});
	}

	it("arrives once per session: after injection a second instruction write does not trigger", async () => {
		const { manager } = await managerWithRule();
		const first = triggered(manager, inspector, write(".omp/rules/demo.md"));
		expect(first.map(r => r.name)).toEqual([RULE_NAME]);
		manager.markInjected(first);
		expect(triggered(manager, inspector, PATHLESS_INSTRUCTION_CALLS[0])).toEqual([]);
		expect(triggered(manager, inspector, write("AGENTS.md"))).toEqual([]);
	});

	it("guidance rule is not listed", async () => {
		const rule = await shippedRule();
		const manager = newManager();
		const buckets = bucketRules([rule], manager, { agentName: "main" });
		expect(buckets.rulebookRules.map(r => r.name)).toEqual([]);
		expect(buckets.alwaysApplyRules.map(r => r.name)).toEqual([]);
		// Bucketed as a TTSR rule instead: the same manager now fires on an instruction write.
		expect(triggered(manager, inspector, write("CLAUDE.md")).map(r => r.name)).toEqual([RULE_NAME]);
	});
});
