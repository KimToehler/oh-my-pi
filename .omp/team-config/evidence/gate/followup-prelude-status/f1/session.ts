// Real agent session (sdk, eval tool, computer prelude, native X11 backend, session file); only the model is scripted.
import * as fs from "node:fs/promises";
const [root, lang, toggle] = process.argv.slice(2);
const pkg = `${root}/packages`;
const { createAgentSession } = await import(`${pkg}/coding-agent/src/sdk.ts`);
const { Settings } = await import(`${pkg}/coding-agent/src/config/settings.ts`);
const { SessionManager } = await import(`${pkg}/coding-agent/src/session/session-manager.ts`);
const { ModelRegistry } = await import(`${pkg}/coding-agent/src/config/model-registry.ts`);
const { cfgComputerEnabled } = await import(`${pkg}/coding-agent/src/tools/settings.ts`);
const { createMockModel, registerMockApi } = await import(`${pkg}/ai/src/providers/mock.ts`);
const { createInMemoryAuthStorage } = await import(`${pkg}/coding-agent/test/helpers/agent-session-setup.ts`);
const { setAgentDir } = await import(`${pkg}/utils/src/index.ts`);
const dir = await fs.mkdtemp("/tmp/ps-qa/run-");
setAgentDir(`${dir}/agent`);
registerMockApi();
const js = `try { await computer.window({ app: "no-such-app", wait: 4000 }); } catch (e) { print("cell got error, title inside: " + /TITLE-\\d+/.test(e.message)); }`;
const py = `import re\ntry:\n    await computer.window(app="no-such-app", wait=4000)\nexcept Exception as e:\n    print("cell got error, title inside: " + str(bool(re.search(r"TITLE-\\d+", str(e)))).lower())`;
const auth = createInMemoryAuthStorage();
auth.keys.setRuntime("mock", "x");
const settings = Settings.isolated({ "computer.enabled": true, "compaction.enabled": false, "tools.approvalMode": "yolo" });
const model = createMockModel({ responses: [
	{ content: [{ type: "toolCall", id: "c1", name: "eval", arguments: { language: lang, code: lang === "js" ? js : py } }] },
	{ content: ["done"] },
], handler: { content: ["done"] } });
const sessionManager = SessionManager.create(dir, `${dir}/sessions`);
const { session } = await createAgentSession({ cwd: dir, agentDir: `${dir}/agent`, model, settings, sessionManager,
	authStorage: auth, modelRegistry: new ModelRegistry(auth), disableExtensionDiscovery: true, enableMCP: false, enableLsp: false, toolNames: ["eval"] });
let started = false;
session.subscribe((e: any) => {
	if (e.type === "tool_execution_start" && !started && toggle === "off-during-call") {
		started = true;
		// The window wait runs for 4 s after the kernel is up; switch the setting off inside it.
		setTimeout(() => { cfgComputerEnabled.override(settings, false); console.log("computer.enabled switched off during the call"); }, lang === "js" ? 2500 : 3500);
	}
});
await session.prompt("go");
await session.waitForIdle?.();
const file = session.sessionFile;
await session.dispose();
const raw = await Bun.file(file).text();
const result = raw.split("\n").filter(Boolean).map(l => JSON.parse(l)).find(l => l.message?.role === "toolResult")?.message;
console.log("cell output:", JSON.stringify(result?.content?.map((c: any) => c.text).join("").slice(0, 300)));
const st: any[] = []; (function walk(v: any) { if (v && typeof v === "object") { if (v.op === "computer") st.push({ op: v.op, error: v.error, detail: v.detail }); Object.values(v).forEach(walk); } })(result?.details);
console.log("recorded computer statuses:", JSON.stringify(st));
console.log("session file lines with TITLE-7731:", raw.split("\n").filter(l => l.includes("TITLE-7731")).length);
await fs.rm(dir, { recursive: true, force: true });
process.exit(0);
