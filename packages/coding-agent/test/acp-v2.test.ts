/**
 * ACP protocol v2 over the wire.
 *
 * Every test drives `createAcpConnection(..., { maxVersion })` through a raw NDJSON client, so the exact bytes the
 * agent writes are what is asserted. Insertion and identity scenarios use a real `AgentSession` with the mock
 * provider. Every v2 frame is validated against the vendored schema; the last test asserts the suite-wide
 * mapping conformance (plan Verification 7).
 *
 * "Plan N" below is the numbered item in `.omp/plans/ACP_V2_BASELINE_PLAN.md` Verification.
 */
import { afterAll, afterEach, beforeAll, describe, expect, it, setDefaultTimeout, vi } from "bun:test";
import * as fs from "node:fs";
import * as path from "node:path";
import { type } from "@oh-my-pi/omptype";
import { Agent, type AgentTool } from "@oh-my-pi/pi-agent-core";
import type { SimpleStreamOptions } from "@oh-my-pi/pi-ai";
import { createMockModel, type MockCall, type MockResponse } from "@oh-my-pi/pi-ai/providers/mock";
import { getBundledModel } from "@oh-my-pi/pi-catalog/models";
import { AsyncJobManager } from "@oh-my-pi/pi-coding-agent/async";
import { ModelRegistry } from "@oh-my-pi/pi-coding-agent/config/model-registry";
import { Settings } from "@oh-my-pi/pi-coding-agent/config/settings";
import { ExtensionRuntime, loadExtensionFromFactory } from "@oh-my-pi/pi-coding-agent/extensibility/extensions/loader";
import { ExtensionRunner } from "@oh-my-pi/pi-coding-agent/extensibility/extensions/runner";
import type { ExtensionAskDialogResult, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent/extensibility/extensions";
import { ExtensionToolWrapper } from "@oh-my-pi/pi-coding-agent/extensibility/extensions/wrapper";
import * as skillsModule from "@oh-my-pi/pi-coding-agent/extensibility/skills";
import * as availableCommandsModule from "@oh-my-pi/pi-coding-agent/slash-commands/available-commands";
import * as memoryBackend from "@oh-my-pi/pi-coding-agent/memory-backend";
import { offBackend } from "@oh-my-pi/pi-coding-agent/memory-backend/off-backend";
import { ClientInputQueue, singleShotOutcome } from "@oh-my-pi/pi-coding-agent/modes/acp/acp-foreground";
import type { AcpSessionFactory } from "@oh-my-pi/pi-coding-agent/modes/acp/acp-mode";
import { AgentSession } from "@oh-my-pi/pi-coding-agent/session/agent-session";
import { CostGate } from "@oh-my-pi/pi-coding-agent/session/cost-gate";
import type { SubmissionOutcome } from "@oh-my-pi/pi-coding-agent/session/agent-session-types";
import { AuthStorage } from "@oh-my-pi/pi-coding-agent/session/auth-storage";
import { convertToLlm } from "@oh-my-pi/pi-coding-agent/session/messages";
import { SessionManager } from "@oh-my-pi/pi-coding-agent/session/session-manager";
import { TurnRecovery } from "@oh-my-pi/pi-coding-agent/session/turn-recovery";
import { EventBus } from "@oh-my-pi/pi-coding-agent/utils/event-bus";
import * as imageLoading from "@oh-my-pi/pi-coding-agent/utils/image-loading";
import { getAgentDbPath, isRecord } from "@oh-my-pi/pi-utils";
import { AgentSideConnectionV2 } from "@oh-my-pi/pi-utils/acp";
import {
	cleanupHarnessState,
	createV2WireHarness,
	eventLoopTurns,
	type RawAcpClient,
	type RawAcpRequestHandler,
	type RawAcpResponse,
	v2SuiteFrames,
	v2SuiteSchemaIssues,
	type V2WireHarness,
} from "./acp-test-harness";
import { settleOwnedJobs } from "./helpers/settle-owned-jobs";

setDefaultTimeout(20_000);

// ---------------------------------------------------------------------------
// Real-session rig: AgentSession + mock provider behind the ACP session factory
// ---------------------------------------------------------------------------

interface ModelCallGate {
	reached: PromiseWithResolvers<void>;
	release: PromiseWithResolvers<void>;
}

interface RigOptions {
	/** Model calls (0-based, across the rig) that block until released or aborted. */
	hold?: number[];
	/** Held calls keep waiting through an abort (a provider stream that does not honour the signal). */
	heldIgnoresAbort?: boolean;
	/** Scripted responses by model call index; other calls reply `reply <n>`. */
	script?: Record<number, MockResponse>;
	tools?: AgentTool[];
	/** Registers an extension command with this name; its handler calls `onExtensionCommand`. */
	extensionCommand?: string;
	onExtensionCommand?: () => void;
	/** Awaited by an extension's `before_agent_start` handler: the prompt is admitted, its turn has not started. */
	onTurnStart?: () => Promise<void>;
	/** Registers a `/skill:<name>` command backed by a real SKILL.md in the session cwd. */
	skill?: string;
	asyncJobManager?: AsyncJobManager;
	agentId?: string;
	settings?: Record<string, unknown>;
	/** Delays every `tool_execution_start` delivery to session subscribers until resolved. */
	holdToolStarts?: PromiseWithResolvers<void>;
	/** Receives the extension UI context the ACP layer installs for tools (it does so only for a form-capable client). */
	toolUi?: { current?: ExtensionUIContext };
	/** Wraps every tool in the approval gate over the session's runner (as production does) under this mode. */
	approvalMode?: "write" | "always-ask";
}

class RealSessionRig {
	readonly sessions: AgentSession[] = [];
	/** Every `onSubmissionOutcome` report the ACP layer's `session.prompt` calls received, in order. */
	readonly outcomes: SubmissionOutcome[] = [];
	readonly mockCalls: MockCall[][] = [];
	readonly #held: Set<number>;
	readonly #gates = new Map<number, ModelCallGate>();
	readonly #storages: AuthStorage[] = [];
	#calls = 0;

	constructor(readonly options: RigOptions = {}) {
		this.#held = new Set(options.hold ?? []);
	}

	get modelCalls(): number {
		return this.#calls;
	}

	gate(n: number): ModelCallGate {
		let gate = this.#gates.get(n);
		if (!gate) {
			gate = { reached: Promise.withResolvers<void>(), release: Promise.withResolvers<void>() };
			this.#gates.set(n, gate);
		}
		return gate;
	}

	sessionById(sessionId: string): AgentSession {
		const session = this.sessions.find(candidate => candidate.sessionId === sessionId);
		if (!session) throw new Error(`no session ${sessionId}`);
		return session;
	}

	readonly factory: AcpSessionFactory = async cwd => {
		const options = this.options;
		const model = getBundledModel("anthropic", "claude-sonnet-4-5");
		if (!model) throw new Error("Expected claude-sonnet-4-5 model to exist");
		// Reply as the session's own model so a resumed transcript records a restorable model, as in production.
		const mock = createMockModel({
			provider: model.provider,
			id: model.id,
			handler: async (_context, streamOptions?: SimpleStreamOptions) => {
				const n = this.#calls++;
				this.gate(n).reached.resolve();
				if (this.#held.has(n)) {
					if (options.heldIgnoresAbort) {
						await this.gate(n).release.promise;
					} else {
						const aborted = Promise.withResolvers<void>();
						streamOptions?.signal?.addEventListener("abort", () => aborted.resolve(), { once: true });
						await Promise.race([this.gate(n).release.promise, aborted.promise]);
						if (streamOptions?.signal?.aborted) return { throw: "aborted" };
					}
				}
				return options.script?.[n] ?? { content: [`reply ${n}`] };
			},
		});
		this.mockCalls.push(mock.calls as MockCall[]);
		const authStorage = await AuthStorage.create(":memory:");
		this.#storages.push(authStorage);
		authStorage.keys.setRuntime("anthropic", "test-key");
		const modelRegistry = new ModelRegistry(authStorage);
		const manager = SessionManager.create(cwd);
		let extensionRunner: ExtensionRunner | undefined;
		const { extensionCommand, onTurnStart } = options;
		if (extensionCommand || onTurnStart) {
			const runtime = new ExtensionRuntime();
			const extension = await loadExtensionFromFactory(
				pi => {
					if (extensionCommand)
						pi.registerCommand(extensionCommand, { handler: async () => options.onExtensionCommand?.() });
					if (onTurnStart) pi.on("before_agent_start", async () => await onTurnStart());
				},
				cwd,
				new EventBus(),
				runtime,
				"v2-test-command",
			);
			extensionRunner = new ExtensionRunner([extension], runtime, cwd, manager, modelRegistry);
		} else if (options.approvalMode) {
			extensionRunner = new ExtensionRunner([], new ExtensionRuntime(), cwd, manager, modelRegistry);
		}
		const runner = extensionRunner;
		const tools =
			options.approvalMode && runner
				? (options.tools ?? []).map(tool => new ExtensionToolWrapper(tool, runner) as AgentTool)
				: (options.tools ?? []);
		const agent = new Agent({
			getApiKey: () => "test-key",
			initialState: { model, systemPrompt: ["Test"], tools },
			convertToLlm,
			streamFn: mock.stream,
		});
		const skillDir = options.skill ? path.join(cwd, "skills", options.skill) : undefined;
		if (skillDir) {
			fs.mkdirSync(skillDir, { recursive: true });
			fs.writeFileSync(
				path.join(skillDir, "SKILL.md"),
				`---\nname: ${options.skill}\ndescription: test skill\n---\nDo the review.\n`,
			);
		}
		const session = new AgentSession({
			skillsSettings: { enableSkillCommands: true },
			skills:
				options.skill && skillDir
					? [
							{
								name: options.skill,
								description: "test skill",
								filePath: path.join(skillDir, "SKILL.md"),
								baseDir: skillDir,
								source: "project",
							},
						]
					: [],
			agent,
			sessionManager: manager,
			settings: Settings.isolated({
				"compaction.enabled": false,
				"retry.enabled": false,
				...(options.approvalMode ? { "tools.approvalMode": options.approvalMode } : {}),
				...options.settings,
			}),
			modelRegistry,
			extensionRunner,
			agentId: options.agentId,
			asyncJobManager: options.asyncJobManager,
			toolRegistry: new Map(tools.map(tool => [tool.name, tool])),
		});
		// Observe the submission-outcome seam without changing it: every report is recorded, then forwarded.
		const prompt = session.prompt.bind(session);
		session.prompt = (text, promptOptions) =>
			prompt(text, {
				...promptOptions,
				onSubmissionOutcome: outcome => {
					this.outcomes.push(outcome);
					promptOptions?.onSubmissionOutcome?.(outcome);
				},
			});
		const { holdToolStarts } = options;
		if (holdToolStarts) {
			// Delay `tool_execution_start` delivery to subscribers (the ACP surface) until released.
			const subscribe = session.subscribe.bind(session);
			session.subscribe = listener =>
				subscribe(event => {
					if (event.type === "tool_execution_start") void holdToolStarts.promise.then(() => listener(event));
					else listener(event);
				});
		}
		this.sessions.push(session);
		if (!options.toolUi) return session;
		const { toolUi } = options;
		return {
			session,
			setToolUIContext: uiContext => {
				toolUi.current = uiContext;
			},
		};
	};

	async dispose(): Promise<void> {
		for (const gate of this.#gates.values()) gate.release.resolve();
		for (const session of this.sessions) await session.dispose();
		for (const storage of this.#storages) storage.close();
	}
}

function fakeBashTool(): AgentTool & { executeCalls: number } {
	const tool = {
		name: "bash",
		label: "bash",
		description: "Fake bash",
		parameters: type({ "command?": "string" }),
		approval: "exec" as const,
		executeCalls: 0,
		async execute() {
			tool.executeCalls++;
			return { content: [{ type: "text" as const, text: "ok" }] };
		},
	};
	return tool;
}

// ---------------------------------------------------------------------------
// Wire helpers
// ---------------------------------------------------------------------------

const INFO = { name: "acp-v2-test", version: "0" };
const BASH_CALL: MockResponse = {
	content: [{ type: "toolCall", id: "call-bash", name: "bash", arguments: { command: "echo hi" } }],
};

interface Started {
	h: V2WireHarness;
	rig: RealSessionRig;
	client: RawAcpClient;
	sessionId: string;
	session: AgentSession;
}

const teardown: Array<() => Promise<void>> = [];

afterEach(async () => {
	for (const step of teardown.splice(0)) await step();
	await cleanupHarnessState();
	AsyncJobManager.resetForTests();
});

function resultOf(response: RawAcpResponse): Record<string, unknown> {
	if (response.error) throw new Error(`unexpected error ${response.error.code}: ${response.error.message}`);
	if (!isRecord(response.result)) throw new Error("expected an object result");
	return response.result;
}

async function initialize(
	client: RawAcpClient,
	capabilities: Record<string, unknown> = {},
): Promise<Record<string, unknown>> {
	return resultOf(await client.request("initialize", { protocolVersion: 2, info: INFO, capabilities }));
}

/** {@link startReal} for a client that negotiated protocol v1. */
async function startRealV1(rigOptions: RigOptions = {}): Promise<Started> {
	const rig = new RealSessionRig(rigOptions);
	const h = await createV2WireHarness({ factory: rig.factory, maxVersion: 1, validate: false });
	teardown.push(async () => {
		await h.close();
		await rig.dispose();
	});
	resultOf(await h.client.request("initialize", { protocolVersion: 1, clientCapabilities: {} }));
	const created = resultOf(await h.client.request("session/new", { cwd: h.cwd, mcpServers: [] }));
	const sessionId = String(created.sessionId);
	return { h, rig, client: h.client, sessionId, session: rig.sessionById(sessionId) };
}

async function startReal(
	rigOptions: RigOptions = {},
	onRequest?: RawAcpRequestHandler,
	capabilities: Record<string, unknown> = {},
): Promise<Started> {
	const rig = new RealSessionRig(rigOptions);
	const h = await createV2WireHarness({ factory: rig.factory, onRequest });
	teardown.push(async () => {
		await h.close();
		await rig.dispose();
	});
	await initialize(h.client, capabilities);
	const created = resultOf(await h.client.request("session/new", { cwd: h.cwd, mcpServers: [] }));
	const sessionId = String(created.sessionId);
	return { h, rig, client: h.client, sessionId, session: rig.sessionById(sessionId) };
}

function sendPrompt(client: RawAcpClient, sessionId: string, text: string): Promise<RawAcpResponse> {
	return client.request("session/prompt", { sessionId, prompt: [{ type: "text", text }] });
}

function messageIdOf(response: RawAcpResponse): string {
	const id = resultOf(response).messageId;
	if (typeof id !== "string" || id.length === 0) throw new Error("prompt result has no messageId");
	return id;
}

function userEntryIds(session: AgentSession): string[] {
	return session.sessionManager
		.getEntries()
		.filter(entry => entry.type === "message" && entry.message.role === "user")
		.map(entry => entry.id);
}

function contentText(content: unknown): string {
	if (Array.isArray(content)) return content.map(contentText).join("");
	if (isRecord(content) && typeof content.text === "string") return content.text;
	return "";
}

function kindOf(update: Record<string, unknown>): string {
	return String(update.sessionUpdate);
}

/** `user_message` (or chunk) updates for the session, in wire order. */
function userMessages(client: RawAcpClient, sessionId: string) {
	return client
		.updates(sessionId)
		.filter(entry => ["user_message", "user_message_chunk"].includes(kindOf(entry.update)))
		.map(entry => ({
			index: entry.index,
			messageId: entry.update.messageId,
			text: contentText(entry.update.content),
		}));
}

function agentChunkTexts(client: RawAcpClient, sessionId: string): Array<{ index: number; text: string }> {
	return client
		.updates(sessionId)
		.filter(entry => kindOf(entry.update) === "agent_message_chunk")
		.map(entry => ({ index: entry.index, text: contentText(entry.update.content) }));
}

function waitForIdle(client: RawAcpClient, sessionId: string, afterIndex = -1, count = 1): Promise<void> {
	return client.waitFor(
		c => c.states(sessionId).filter(state => state.state === "idle" && state.index > afterIndex).length >= count,
		"idle state_update",
	);
}

/**
 * The session bootstrap (commands, title of a named session, usage) goes out behind `ACP_BOOTSTRAP_RACE_GUARD_MS`;
 * a test that counts frames across an idle background delivery (held for the idle delivery window)
 * must let it land first, or the bootstrap frames show up inside the counted span.
 */
function waitForBootstrap(client: RawAcpClient, sessionId: string): Promise<void> {
	return client.waitFor(c => {
		const updates = c.updates(sessionId);
		const commands = updates.find(entry => kindOf(entry.update) === "available_commands_update");
		return (
			commands !== undefined &&
			updates.some(entry => entry.index > commands.index && kindOf(entry.update) === "usage_update")
		);
	}, "bootstrap available_commands_update and usage_update");
}

function stateNames(client: RawAcpClient, sessionId: string): string[] {
	return client.states(sessionId).map(state => state.state);
}

function allowOnceOptionId(params: unknown): string {
	if (isRecord(params) && Array.isArray(params.options)) {
		for (const option of params.options) {
			if (isRecord(option) && option.kind === "allow_once" && typeof option.optionId === "string") {
				return option.optionId;
			}
		}
	}
	throw new Error("permission request has no allow_once option");
}

function errorCode(response: RawAcpResponse): number | undefined {
	return response.error?.code;
}

beforeAll(() => {
	v2SuiteFrames.length = 0;
	v2SuiteSchemaIssues.length = 0;
});

afterAll(() => {
	vi.restoreAllMocks();
});

// ---------------------------------------------------------------------------
// Plan 1: negotiation
// ---------------------------------------------------------------------------

describe("negotiation (plan 1)", () => {
	it("answers a v2 initialize with a v2 InitializeResponse", async () => {
		// Guards: a client that asks for v2 gets a v1 response and never sees v2 semantics.
		const h = await createV2WireHarness();
		teardown.push(() => h.close());
		const result = await initialize(h.client);
		expect(result.protocolVersion).toBe(2);
		expect(isRecord(result.info) && result.info.name).toBe("omp");
		expect(result.authMethods).toContainEqual(expect.objectContaining({ methodId: "agent", type: "agent" }));
		// Air sends a mid-run v2 `session/prompt` as a steer only when initialize advertises steering.
		expect(result._meta).toEqual({ steering: { supported: true } });
		expect(h.client.schemaIssues).toEqual([]);
	});

	it("answers a request for a newer version with 2", async () => {
		// Guards: a client built for a later version is rejected instead of downgraded.
		const h = await createV2WireHarness();
		teardown.push(() => h.close());
		const response = resultOf(
			await h.client.request("initialize", { protocolVersion: 3, info: INFO, capabilities: {} }),
		);
		expect(response.protocolVersion).toBe(2);
	});

	it("rejects a missing, zero, or non-integer protocolVersion with -32602", async () => {
		// Guards: a malformed handshake is silently accepted as v1.
		const h = await createV2WireHarness();
		teardown.push(() => h.close());
		for (const params of [{ info: INFO }, { protocolVersion: 0, info: INFO }, { protocolVersion: "2", info: INFO }]) {
			expect(errorCode(await h.client.request("initialize", params))).toBe(-32602);
		}
		// The failed handshakes left the connection uninitialized, so a valid one still succeeds.
		expect((await initialize(h.client)).protocolVersion).toBe(2);
	});

	it("rejects a second initialize with -32600", async () => {
		// Guards: a re-initialize swaps protocol versions mid-session.
		const h = await createV2WireHarness();
		teardown.push(() => h.close());
		await initialize(h.client);
		expect(errorCode(await h.client.request("initialize", { protocolVersion: 2, info: INFO }))).toBe(-32600);
	});

	it("stays on v1 when the agent's maximum is 1 (GUARD)", async () => {
		// Guards: flag-off users are moved to v2.
		const h = await createV2WireHarness({ maxVersion: 1, validate: false });
		teardown.push(() => h.close());
		const result = resultOf(await h.client.request("initialize", { protocolVersion: 2, clientCapabilities: {} }));
		expect(result.protocolVersion).toBe(1);
		expect(result.agentCapabilities).toBeDefined();
	});
});

// ---------------------------------------------------------------------------
// Plan 2: submission outcome, acknowledged over the wire
// ---------------------------------------------------------------------------

describe("prompt acknowledgement (plan 2)", () => {
	it("resolves with the persisted user entry id while the turn still streams; user_message follows", async () => {
		// Guards: the client's message id differs from the replayed one, or the prompt blocks until turn end.
		const { rig, client, sessionId, session } = await startReal({ hold: [0] });
		const response = await sendPrompt(client, sessionId, "hello");
		const messageId = messageIdOf(response);
		expect(session.isStreaming).toBe(true);
		expect(client.states(sessionId).some(state => state.state === "idle")).toBe(false);
		expect(userEntryIds(session)).toEqual([messageId]);
		expect(rig.outcomes).toEqual([{ kind: "inserted", entryId: messageId }]);
		// Not before the response: the id was unknown to the client until it arrived.
		expect(userMessages(client, sessionId).filter(message => message.index < response.index)).toEqual([]);

		rig.gate(0).release.resolve();
		await waitForIdle(client, sessionId);
		const echoed = userMessages(client, sessionId);
		expect(echoed).toHaveLength(1);
		expect(echoed[0]).toMatchObject({ messageId, text: "hello" });
		expect(echoed[0]!.index).toBeGreaterThan(response.index);
		expect(rig.outcomes).toHaveLength(1);
	});

	it("rejects a prompt inside a JSON-RPC batch before admission and answers the other entries", async () => {
		// Guards: a batched prompt is admitted (foreground, `running`, persisted entry), so its echo waits on a batch
		// response that depends on unrelated requests.
		const { h, rig, client, sessionId, session } = await startReal();
		const [promptResponse, otherResponse] = await client.batch([
			{ method: "session/prompt", params: { sessionId, prompt: [{ type: "text", text: "hello" }] } },
			{ method: "session/new", params: { cwd: h.cwd, mcpServers: [] } },
		]);
		expect(errorCode(promptResponse!)).toBe(-32600);
		expect(typeof resultOf(otherResponse!).sessionId).toBe("string");
		await Bun.sleep(50);
		// Bootstrap updates (commands, config) may follow `session/new`; no turn frame may.
		const kinds = client.updates(sessionId).map(entry => kindOf(entry.update));
		expect(kinds.filter(kind => ["state_update", "user_message", "agent_message_chunk"].includes(kind))).toEqual([]);
		expect(userEntryIds(session)).toEqual([]);
		expect(rig.outcomes).toEqual([]);
		expect(rig.modelCalls).toBe(0);
		// The session still takes a single prompt afterwards.
		const single = await sendPrompt(client, sessionId, "again");
		expect(messageIdOf(single)).toBeTruthy();
		await waitForIdle(client, sessionId);
	});

	it("sends a single prompt's user_message and every later update after its response frame", async () => {
		// Guards: the echo (or a later state/content frame) overtakes the response frame carrying the messageId.
		const { rig, client, sessionId } = await startReal({ hold: [0] });
		const response = await sendPrompt(client, sessionId, "hello");
		const messageId = messageIdOf(response);
		await rig.gate(0).reached.promise;
		rig.gate(0).release.resolve();
		await waitForIdle(client, sessionId);
		const updates = client.updates(sessionId);
		// Before the response: only the initial `running`, which the foreground announces ahead of the echo.
		expect(updates.filter(entry => entry.index < response.index).map(entry => entry.update)).toEqual([
			{ sessionUpdate: "state_update", state: "running" },
		]);
		const echoed = userMessages(client, sessionId);
		expect(echoed).toHaveLength(1);
		expect(echoed[0]).toMatchObject({ messageId, text: "hello" });
		const after = updates.filter(entry => entry.index > response.index);
		expect(after[0]!.update.sessionUpdate).toBe("user_message");
		expect(client.states(sessionId).at(-1)?.state).toBe("idle");
	});

	it("maps a usage-preflight denial to a JSON-RPC error and does not block the next prompt", async () => {
		// Guards: a denied prompt is acknowledged (client shows a message that never exists) or wedges the session.
		const { rig, client, sessionId, session } = await startReal();
		let aborting: Promise<void> | undefined;
		const spy = vi.spyOn(TurnRecovery.prototype, "maybeApplyUsageAwareFallback").mockImplementation(async () => {
			aborting = session.abort();
			return false;
		});
		const denied = await sendPrompt(client, sessionId, "denied");
		await aborting;
		expect(denied.error).toBeDefined();
		expect(denied.error?.code).not.toBe(-32800);
		expect(userEntryIds(session)).toEqual([]);
		expect(userMessages(client, sessionId)).toEqual([]);
		expect(rig.outcomes).toEqual([{ kind: "dropped" }]);

		spy.mockRestore();
		const next = await sendPrompt(client, sessionId, "after denial");
		expect(userEntryIds(session)).toEqual([messageIdOf(next)]);
		await waitForIdle(client, sessionId);
	});

	it("answers requestCancelled for a steer cancelled before insertion and persists no entry", async () => {
		// Guards: a cancelled queued prompt is acknowledged, leaving the client with a phantom message.
		const { rig, client, sessionId, session } = await startReal({ hold: [0] });
		const first = messageIdOf(await sendPrompt(client, sessionId, "first"));
		const queued = sendPrompt(client, sessionId, "queued steer");
		await eventLoopTurns(10);
		await client.notify("session/cancel", { sessionId });
		expect(errorCode(await queued)).toBe(-32800);
		await waitForIdle(client, sessionId);
		expect(client.states(sessionId).at(-1)).toMatchObject({ state: "idle", stopReason: "cancelled" });
		expect(userEntryIds(session)).toEqual([first]);
		expect(userMessages(client, sessionId).map(message => message.text)).not.toContain("queued steer");
		expect(rig.outcomes.filter(outcome => outcome.kind === "dropped")).toHaveLength(1);
	});

	it("acknowledges an extension command with a live-only id and persists no entry", async () => {
		// Guards: `prompt() === false` mapped to an error, or the id pointing at a nonexistent entry.
		const { rig, client, sessionId, session } = await startReal({ extensionCommand: "noop" });
		const response = await sendPrompt(client, sessionId, "/noop");
		const messageId = messageIdOf(response);
		expect(session.sessionManager.getEntry(messageId)).toBeUndefined();
		expect(userEntryIds(session)).toEqual([]);
		expect(rig.outcomes).toEqual([{ kind: "command" }]);
		await waitForIdle(client, sessionId);
		expect(userMessages(client, sessionId).find(message => message.messageId === messageId)).toBeDefined();
	});

	it("acknowledges an ACP builtin with a live-only id framed by running and idle(end_turn)", async () => {
		// Guards: builtins leave the session `running` forever, or never reach the client as a message.
		const { client, sessionId, session } = await startReal();
		const response = await sendPrompt(client, sessionId, "/jobs");
		const messageId = messageIdOf(response);
		await waitForIdle(client, sessionId);
		expect(session.sessionManager.getEntry(messageId)).toBeUndefined();
		expect(stateNames(client, sessionId)).toEqual(["running", "idle"]);
		expect(client.states(sessionId).at(-1)).toMatchObject({ state: "idle", stopReason: "end_turn" });
		expect(userMessages(client, sessionId).find(message => message.messageId === messageId)).toBeDefined();
	});
});

// ---------------------------------------------------------------------------
// Plan 3: overlap
// ---------------------------------------------------------------------------

describe("overlapping prompts (plan 3)", () => {
	it("resolves a second prompt at its own insertion, with no idle between the two", async () => {
		// Guards: the second prompt waits for the first turn to finish, or the UI flickers idle between prompts.
		const { rig, client, sessionId, session } = await startReal({ hold: [0, 1] });
		const first = messageIdOf(await sendPrompt(client, sessionId, "one"));
		const secondPending = sendPrompt(client, sessionId, "two");
		await eventLoopTurns(10);
		rig.gate(0).release.resolve();
		const secondResponse = await secondPending;
		const second = messageIdOf(secondResponse);
		expect(second).not.toBe(first);
		expect(userEntryIds(session)).toEqual([first, second]);
		// The foreground is still running when the second prompt is acknowledged.
		expect(client.states(sessionId).filter(state => state.state === "idle")).toEqual([]);

		rig.gate(1).release.resolve();
		await waitForIdle(client, sessionId);
		expect(stateNames(client, sessionId)).toEqual(["running", "idle"]);
	});
});

describe("ordered state emission (F3 wave 3)", () => {
	it("sends a locally handled command's idle before the next foreground's running", async () => {
		// Guards: the command's deferred idle (behind its echo) lands after the successor's running, so the UI shows idle while the turn runs.
		const { rig, client, sessionId } = await startReal({ extensionCommand: "noop", hold: [0] });
		resultOf(await sendPrompt(client, sessionId, "/noop"));
		resultOf(await sendPrompt(client, sessionId, "work"));
		await rig.gate(0).reached.promise;
		await client.waitFor(c => c.states(sessionId).length >= 3, "running, idle, running state_updates");
		await eventLoopTurns(20);
		expect(stateNames(client, sessionId)).toEqual(["running", "idle", "running"]);
		rig.gate(0).release.resolve();
		await waitForIdle(client, sessionId, -1, 2);
		expect(stateNames(client, sessionId)).toEqual(["running", "idle", "running", "idle"]);
	});

	it("orders the successor's streamed content after the command's idle and its own running", async () => {
		// Guards: content sent outside the ordered path overtakes the queued idle/running behind the echo timer.
		const { rig, client, sessionId } = await startReal({
			extensionCommand: "noop",
			hold: [1],
			tools: [fakeBashTool()],
			script: {
				0: {
					content: [
						"streamed",
						{ type: "toolCall", id: "call-bash", name: "bash", arguments: { command: "echo hi" } },
					],
				},
			},
		});
		resultOf(await sendPrompt(client, sessionId, "/noop"));
		resultOf(await sendPrompt(client, sessionId, "work"));
		await rig.gate(1).reached.promise;
		await client.waitFor(
			c => c.updates(sessionId).some(entry => kindOf(entry.update) === "usage_update"),
			"usage_update of the first model call",
		);
		await eventLoopTurns(20);
		const kinds = client
			.updates(sessionId)
			.map(entry =>
				kindOf(entry.update) === "state_update" ? `state:${String(entry.update.state)}` : kindOf(entry.update),
			);
		expect(kinds).toEqual([
			"state:running",
			"user_message",
			"state:idle",
			"state:running",
			"user_message",
			"agent_message_chunk",
			"tool_call_update",
			"tool_call_update",
			"usage_update",
		]);
		rig.gate(1).release.resolve();
		await waitForIdle(client, sessionId, -1, 2);
	});
});

describe("skill command stop (F3 wave 3)", () => {
	it("runs nothing and sends no frame after idle(cancelled) when Stop arrives during the skill read", async () => {
		// Guards: a skill whose file read was in flight at Stop still calls the model and persists its message.
		const { rig, client, sessionId, session } = await startReal({ skill: "reviewer" });
		const original = skillsModule.loadSkillPromptBody;
		const reading = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		const spy = vi.spyOn(skillsModule, "loadSkillPromptBody").mockImplementation(async (...args) => {
			reading.resolve();
			await release.promise;
			return original(...args);
		});
		const dispatched: Array<Promise<unknown>> = [];
		const promptCustomMessage = session.promptCustomMessage.bind(session);
		session.promptCustomMessage = (...args) => {
			const result = promptCustomMessage(...args);
			dispatched.push(result);
			return result;
		};
		try {
			const pending = sendPrompt(client, sessionId, "/skill:reviewer go");
			await reading.promise;
			await client.notify("session/cancel", { sessionId });
			await waitForIdle(client, sessionId);
			expect(client.states(sessionId).at(-1)).toMatchObject({ state: "idle", stopReason: "cancelled" });
			release.resolve();
			await pending;
			// If the skill wrongly proceeds it reaches promptCustomMessage right after the read; await that dispatch.
			await eventLoopTurns(30);
			await Promise.all(dispatched);
			await Promise.race([rig.gate(0).reached.promise, eventLoopTurns(200)]);
			await session.waitForIdle();
			expect(rig.modelCalls).toBe(0);
			expect(session.sessionManager.getEntries().filter(entry => entry.type === "custom_message")).toEqual([]);
			expect(client.updates(sessionId).at(-1)!.update).toMatchObject({
				sessionUpdate: "state_update",
				state: "idle",
				stopReason: "cancelled",
			});
		} finally {
			spy.mockRestore();
		}
	});

	it("runs nothing and sends no frame after the close response when the session closes during the skill read", async () => {
		// Guards: a v2 close never cancels in-flight work, so the released skill read persists a message on the closed session.
		const { h, rig, client, sessionId, session } = await startReal({ skill: "reviewer" });
		const original = skillsModule.loadSkillPromptBody;
		const reading = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		const spy = vi.spyOn(skillsModule, "loadSkillPromptBody").mockImplementation(async (...args) => {
			reading.resolve();
			await release.promise;
			return original(...args);
		});
		const dispatched: Array<Promise<unknown>> = [];
		const promptCustomMessage = session.promptCustomMessage.bind(session);
		session.promptCustomMessage = (...args) => {
			const result = promptCustomMessage(...args);
			dispatched.push(result);
			return result;
		};
		try {
			const pending = sendPrompt(client, sessionId, "/skill:reviewer go");
			await reading.promise;
			await h.agent()!.closeSession({ sessionId });
			const framesAtClose = client.frames.length;
			release.resolve();
			await pending;
			await eventLoopTurns(30);
			await Promise.all(dispatched);
			await Promise.race([rig.gate(0).reached.promise, eventLoopTurns(200)]);
			expect(dispatched).toEqual([]);
			expect(rig.modelCalls).toBe(0);
			expect(session.sessionManager.getEntries().filter(entry => entry.type === "custom_message")).toEqual([]);
			expect(client.frames.slice(framesAtClose).filter(frame => JSON.stringify(frame).includes(sessionId))).toEqual(
				[],
			);
		} finally {
			spy.mockRestore();
		}
	});
});

// ---------------------------------------------------------------------------
// Plan 4: agent-initiated work
// ---------------------------------------------------------------------------

describe("agent-initiated work (plan 4)", () => {
	it("frames a background-job wake after idle with running, chunks, idle(end_turn) and no open prompt", async () => {
		// Guards: a wake turn streams into a session the client believes is idle, with no running/idle framing.
		const manager = new AsyncJobManager({});
		AsyncJobManager.setInstance(manager);
		const { rig, client, sessionId, session } = await startReal({ asyncJobManager: manager, agentId: "AcpOwner" });
		await sendPrompt(client, sessionId, "first");
		await waitForIdle(client, sessionId);
		await waitForBootstrap(client, sessionId);
		const base = client.frames.length;
		const callsBefore = rig.modelCalls;

		manager.register("bash", "owned job", async () => "WAKE RESULT", { id: "wake-job", ownerId: "AcpOwner" });
		await settleOwnedJobs(session, manager);
		await waitForIdle(client, sessionId, base - 1);

		expect(rig.modelCalls).toBe(callsBefore + 1);
		const wake = client.updates(sessionId).filter(entry => entry.index >= base);
		const firstWakeFrame = wake[0]!;
		expect(firstWakeFrame.update).toMatchObject({ sessionUpdate: "state_update", state: "running" });
		const chunks = agentChunkTexts(client, sessionId).filter(chunk => chunk.index >= base);
		expect(chunks.length).toBeGreaterThan(0);
		expect(chunks[0]!.index).toBeGreaterThan(firstWakeFrame.index);
		const idle = client.states(sessionId).at(-1)!;
		expect(idle).toMatchObject({ state: "idle", stopReason: "end_turn" });
		expect(idle.index).toBeGreaterThan(chunks.at(-1)!.index);
		// No prompt was open: the only requests the client sent are the earlier ones.
		expect(client.frames.slice(base).some(frame => "id" in frame && typeof frame.method === "string")).toBe(false);
	});

	it("starts no wake turn for a background job that completes while an idle session is closing", async () => {
		// Guards: closing an idle v2 session latches nothing, so a job finishing during teardown starts a model call.
		const manager = new AsyncJobManager({});
		AsyncJobManager.setInstance(manager);
		const { h, rig, client, sessionId, session } = await startReal({ asyncJobManager: manager, agentId: "AcpOwner" });
		await sendPrompt(client, sessionId, "first");
		await waitForIdle(client, sessionId);
		const callsBefore = rig.modelCalls;
		const jobGate = Promise.withResolvers<string>();
		manager.register("bash", "slow job", async () => await jobGate.promise, { id: "late-job", ownerId: "AcpOwner" });
		// Hold the session's teardown so the wake fires while the close is still awaiting.
		const teardownHeld = Promise.withResolvers<void>();
		const teardownEntered = Promise.withResolvers<void>();
		const dispose = session.dispose.bind(session);
		session.dispose = async options => {
			teardownEntered.resolve();
			await teardownHeld.promise;
			return await dispose(options);
		};
		teardown.unshift(async () => teardownHeld.resolve());
		const closing = h.agent()!.closeSession({ sessionId });
		await teardownEntered.promise;
		const framesAtClose = client.frames.length;
		jobGate.resolve("LATE RESULT");
		const settled = settleOwnedJobs(session, manager);
		await Promise.race([settled, Bun.sleep(1500)]);
		expect(rig.modelCalls).toBe(callsBefore);
		expect(client.frames.slice(framesAtClose).filter(frame => JSON.stringify(frame).includes(sessionId))).toEqual([]);
		teardownHeld.resolve();
		await closing;
		await settled;
		expect(rig.modelCalls).toBe(callsBefore);
	});

	it("streams a Goal continuation after the prompt returned, bounded by one running/idle pair", async () => {
		// Guards: continuation frames are lost (prompt-scoped subscription) or each continuation shows idle.
		const { rig, client, sessionId } = await startReal();
		resultOf(
			await client.request("session/set_config_option", {
				sessionId,
				configId: "mode",
				type: "id",
				value: "goal",
			}),
		);
		const response = await sendPrompt(client, sessionId, "Ship feature X");
		messageIdOf(response);
		await waitForIdle(client, sessionId);

		expect(rig.modelCalls).toBe(2);
		const texts = agentChunkTexts(client, sessionId);
		expect(texts.map(chunk => chunk.text)).toEqual(expect.arrayContaining(["reply 0", "reply 1"]));
		expect(texts.find(chunk => chunk.text === "reply 1")!.index).toBeGreaterThan(response.index);
		expect(stateNames(client, sessionId)).toEqual(["running", "idle"]);
		expect(client.states(sessionId).at(-1)).toMatchObject({ state: "idle", stopReason: "end_turn" });
	});

	it("ends the foreground with idle(end_turn) while a background job runs, then frames the wake separately", async () => {
		// Guards: a v2 foreground stays `running` for as long as an owner-scoped background job is pending.
		const manager = new AsyncJobManager({});
		AsyncJobManager.setInstance(manager);
		const jobGate = Promise.withResolvers<string>();
		// The job is started by a tool executing inside the prompt's turn, not before the prompt.
		const startJob: AgentTool = {
			name: "startjob",
			label: "startjob",
			description: "Starts an owner-scoped background job",
			parameters: type({}),
			async execute() {
				manager.register("bash", "slow job", async () => await jobGate.promise, {
					id: "slow-job",
					ownerId: "AcpOwner",
				});
				return { content: [{ type: "text" as const, text: "started" }] };
			},
		};
		const { rig, client, sessionId } = await startReal({
			asyncJobManager: manager,
			agentId: "AcpOwner",
			tools: [startJob],
			script: { 0: { content: [{ type: "toolCall", id: "call-job", name: "startjob", arguments: {} }] } },
		});
		await sendPrompt(client, sessionId, "start work");
		await waitForIdle(client, sessionId);
		const firstIdle = client.states(sessionId).at(-1)!;
		expect(firstIdle).toMatchObject({ state: "idle", stopReason: "end_turn" });
		expect(rig.modelCalls).toBe(2);

		jobGate.resolve("JOB RESULT");
		await waitForIdle(client, sessionId, firstIdle.index);
		expect(rig.modelCalls).toBe(3);
		const wake = client.states(sessionId).filter(state => state.index > firstIdle.index);
		expect(wake.map(state => state.state)).toEqual(["running", "idle"]);
		const chunks = agentChunkTexts(client, sessionId).filter(chunk => chunk.index > firstIdle.index);
		expect(chunks.length).toBeGreaterThan(0);
		expect(chunks[0]!.index).toBeGreaterThan(wake[0]!.index);
		expect(chunks.at(-1)!.index).toBeLessThan(wake[1]!.index);
	});
});

// ---------------------------------------------------------------------------
// Plan 5: cancel and errors
// ---------------------------------------------------------------------------

describe("cancel and errors (plan 5)", () => {
	it("emits idle(cancelled) after the pending updates, as the last frame", async () => {
		// Guards: idle(cancelled) overtakes in-flight updates, so the client renders a chunk after idle.
		const { client, sessionId } = await startReal({ hold: [0] });
		await sendPrompt(client, sessionId, "long task");
		await client.notify("session/cancel", { sessionId });
		await waitForIdle(client, sessionId);
		const states = client.states(sessionId);
		expect(states.at(-1)).toMatchObject({ state: "idle", stopReason: "cancelled" });
		await eventLoopTurns(20);
		const lastUpdate = client.updates(sessionId).at(-1)!;
		expect(lastUpdate.update).toMatchObject({
			sessionUpdate: "state_update",
			state: "idle",
			stopReason: "cancelled",
		});
	});

	for (const ending of ["cancel", "close"] as const) {
		it(`sends nothing after idle(cancelled) when a ${ending} lands between two updates of one event`, async () => {
			// Guards: a completed `todo` maps to tool_call_update then plan_update; a Stop or close while the first is
			// still being written ends the foreground, and the handler's second update then lands after the terminal idle.
			const todo: AgentTool = {
				name: "todo",
				label: "todo",
				description: "Updates the todo list",
				parameters: type({}),
				async execute() {
					return {
						content: [{ type: "text" as const, text: "updated" }],
						details: { phases: [{ name: "Work", tasks: [{ content: "step one", status: "in_progress" }] }] },
					};
				},
			};
			// An ordered transport whose write of the completed todo update blocks, as under client backpressure.
			const original = AgentSideConnectionV2.prototype.sessionUpdate;
			const writeHeld = Promise.withResolvers<void>();
			const releaseWrite = Promise.withResolvers<void>();
			const idleQueued = Promise.withResolvers<void>();
			let chain: Promise<unknown> = Promise.resolve();
			const spy = vi.spyOn(AgentSideConnectionV2.prototype, "sessionUpdate").mockImplementation(function (
				this: AgentSideConnectionV2,
				notification,
			) {
				const { update } = notification;
				const hold =
					update.sessionUpdate === "tool_call_update" &&
					update.toolCallId === "call-todo" &&
					update.status === "completed";
				if (update.sessionUpdate === "state_update" && update.state === "idle") idleQueued.resolve();
				const previous = chain;
				const write = (async () => {
					await previous;
					if (hold) {
						writeHeld.resolve();
						await releaseWrite.promise;
					}
					return await original.call(this, notification);
				})();
				chain = write.catch(() => {});
				return write;
			});
			teardown.unshift(async () => {
				releaseWrite.resolve();
				spy.mockRestore();
			});
			// Call 0 runs the todo tool; call 1 (the turn that follows) is held, so the foreground is still running.
			const { h, client, sessionId } = await startReal({
				hold: [1],
				tools: [todo],
				script: { 0: { content: [{ type: "toolCall", id: "call-todo", name: "todo", arguments: {} }] } },
			});
			await sendPrompt(client, sessionId, "plan it");
			await writeHeld.promise;
			const ended =
				ending === "cancel"
					? client.notify("session/cancel", { sessionId })
					: h.agent()!.closeSession({ sessionId });
			await idleQueued.promise;
			releaseWrite.resolve();
			await ended;
			await client.waitFor(
				c => c.states(sessionId).some(state => state.state === "idle" && state.stopReason === "cancelled"),
				"idle(cancelled)",
			);
			await eventLoopTurns(30);

			const kinds = client.updates(sessionId).map(entry => kindOf(entry.update));
			const idleAt = client
				.updates(sessionId)
				.findIndex(entry => kindOf(entry.update) === "state_update" && entry.update.state === "idle");
			expect(kinds.indexOf("tool_call_update")).toBeLessThan(idleAt);
			// Session metadata may follow; foreground content may not.
			const afterIdle = kinds
				.slice(idleAt + 1)
				.filter(kind => !["usage_update", "session_info_update"].includes(kind));
			expect(afterIdle).toEqual([]);
		});
	}

	it("answers every session/close only after the session's queued updates are written", async () => {
		// Guards: a close racing an inserted prompt's deferred `user_message` (its write held, as under client
		// backpressure) answered first, and the echo and `idle(cancelled)` reached the client after the close response;
		// a second close of the same session found no registered record and answered at once.
		const original = AgentSideConnectionV2.prototype.sessionUpdate;
		const writeHeld = Promise.withResolvers<void>();
		const releaseWrite = Promise.withResolvers<void>();
		const spy = vi.spyOn(AgentSideConnectionV2.prototype, "sessionUpdate").mockImplementation(async function (
			this: AgentSideConnectionV2,
			notification,
		) {
			if (notification.update.sessionUpdate === "user_message") {
				writeHeld.resolve();
				await releaseWrite.promise;
			}
			return await original.call(this, notification);
		});
		teardown.unshift(async () => {
			releaseWrite.resolve();
			spy.mockRestore();
		});
		const { client, sessionId } = await startReal({ hold: [0] });
		await sendPrompt(client, sessionId, "long task");
		await writeHeld.promise;
		const closes = [client.request("session/close", { sessionId }), client.request("session/close", { sessionId })];
		await eventLoopTurns(30);
		releaseWrite.resolve();
		const responses = await Promise.all(closes);
		for (const response of responses) resultOf(response);
		await eventLoopTurns(30);

		const sessionFrames = client.frames.flatMap((frame, index) =>
			frame.method === "session/update" && isRecord(frame.params) && frame.params.sessionId === sessionId
				? [{ index, kind: isRecord(frame.params.update) ? kindOf(frame.params.update) : "" }]
				: [],
		);
		expect(sessionFrames.map(frame => frame.kind)).toContain("user_message");
		for (const response of responses) {
			expect(sessionFrames.filter(frame => frame.index > response.index)).toEqual([]);
		}
	});

	for (const resume of ["after the close responses", "while the close disposes the session"] as const) {
		it(`sends nothing for a closed session when a bootstrap producer resumes ${resume}`, async () => {
			// Guards: the bootstrap `available_commands_update`, still in slash-command discovery when the client closed
			// the session, went out after both close responses: unordered once the close was done, or with its write
			// still pending (as under client backpressure) when it resumed after the drain, while the session was disposed.
			const { client, sessionId, session } = await startReal();
			const original = availableCommandsModule.buildAvailableSlashCommands;
			const building = Promise.withResolvers<void>();
			const release = Promise.withResolvers<void>();
			const built = Promise.withResolvers<void>();
			const build = vi
				.spyOn(availableCommandsModule, "buildAvailableSlashCommands")
				.mockImplementation(async (...args) => {
					building.resolve();
					await release.promise;
					try {
						return await original(...args);
					} finally {
						built.resolve();
					}
				});
			const releaseWrite = Promise.withResolvers<void>();
			const originalUpdate = AgentSideConnectionV2.prototype.sessionUpdate;
			const write = vi.spyOn(AgentSideConnectionV2.prototype, "sessionUpdate").mockImplementation(async function (
				this: AgentSideConnectionV2,
				notification,
			) {
				if (notification.update.sessionUpdate === "available_commands_update") await releaseWrite.promise;
				return await originalUpdate.call(this, notification);
			});
			const originalDispose = session.dispose.bind(session);
			const dispose = vi.spyOn(session, "dispose").mockImplementation(async (...args) => {
				if (resume === "while the close disposes the session") {
					release.resolve();
					await built.promise;
					await eventLoopTurns(10);
				}
				return await originalDispose(...args);
			});
			teardown.unshift(async () => {
				release.resolve();
				releaseWrite.resolve();
				build.mockRestore();
				write.mockRestore();
				dispose.mockRestore();
			});
			await building.promise;
			const responses = await Promise.all([
				client.request("session/close", { sessionId }),
				client.request("session/close", { sessionId }),
			]);
			for (const response of responses) resultOf(response);
			release.resolve();
			await built.promise;
			releaseWrite.resolve();
			await eventLoopTurns(30);

			const after = client.frames.flatMap((frame, index) =>
				frame.method === "session/update" &&
				isRecord(frame.params) &&
				frame.params.sessionId === sessionId &&
				responses.some(response => index > response.index)
					? [isRecord(frame.params.update) ? kindOf(frame.params.update) : ""]
					: [],
			);
			expect(after).toEqual([]);
		});
	}

	it("emits no running and no wake frames for a background job that completes after a cancel", async () => {
		// Guards: a stopped session restarts itself when a background job that was already running settles.
		const manager = new AsyncJobManager({});
		AsyncJobManager.setInstance(manager);
		const jobGate = Promise.withResolvers<string>();
		const startJob: AgentTool = {
			name: "startjob",
			label: "startjob",
			description: "Starts an owner-scoped background job",
			parameters: type({}),
			async execute() {
				manager.register("bash", "late job", async () => await jobGate.promise, {
					id: "late-job",
					ownerId: "AcpOwner",
				});
				return { content: [{ type: "text" as const, text: "started" }] };
			},
		};
		// Call 0 starts the job; call 1 (the turn that follows) is held, so the job is running when Stop arrives.
		const { rig, client, sessionId, session } = await startReal({
			hold: [1],
			asyncJobManager: manager,
			agentId: "AcpOwner",
			tools: [startJob],
			script: { 0: { content: [{ type: "toolCall", id: "call-job", name: "startjob", arguments: {} }] } },
		});
		await sendPrompt(client, sessionId, "work");
		await rig.gate(1).reached.promise;
		await client.notify("session/cancel", { sessionId });
		await waitForIdle(client, sessionId);
		await waitForBootstrap(client, sessionId);
		// The gate `AgentSession` reads before starting agent-initiated work is closed by the Stop itself.
		expect(session.clientBridge?.allowAgentInitiatedTurns?.()).toBe(false);
		const frames = client.frames.length;
		const calls = rig.modelCalls;

		jobGate.resolve("LATE RESULT");
		await settleOwnedJobs(session, manager);
		await eventLoopTurns(30);
		expect(rig.modelCalls).toBe(calls);
		expect(client.frames.length).toBe(frames);
		expect(client.states(sessionId).filter(state => state.state === "running")).toHaveLength(1);
	});

	it("keeps the prompt successful and ends with idle(error) carrying the message when the run fails after insertion", async () => {
		// Guards: a post-insertion failure rejects the already-acknowledged prompt or leaves the client `running`.
		const { client, sessionId } = await startReal({ script: { 0: { throw: "provider exploded" } } });
		const response = await sendPrompt(client, sessionId, "will fail");
		messageIdOf(response);
		await waitForIdle(client, sessionId);
		const idle = client.states(sessionId).at(-1)!;
		expect(idle.state).toBe("idle");
		expect(idle.stopReason).toBe("error");
		expect(typeof idle.error?.message).toBe("string");
		expect(idle.error?.message?.length).toBeGreaterThan(0);
	});

	it("settles a prompt whose Goal admission is held when Stop arrives and admits the next prompt before the hold is released", async () => {
		// Guards: Stop waits for the held admission to finish, so the request and the serialised prompt queue stay blocked.
		const { client, sessionId, session } = await startReal({ extensionCommand: "noop" });
		resultOf(
			await client.request("session/set_config_option", { sessionId, configId: "mode", type: "id", value: "goal" }),
		);
		// Hold the objective's Goal admission inside `createGoal`, before `session.prompt` can register an outcome.
		const entered = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		const runtime = session.goalRuntime;
		const createGoal = runtime.createGoal.bind(runtime);
		let heldCalls = 0;
		runtime.createGoal = async (...args: Parameters<typeof createGoal>) => {
			if (heldCalls++ === 0) {
				entered.resolve();
				await release.promise;
			}
			return await createGoal(...args);
		};
		teardown.unshift(async () => release.resolve());
		const held = sendPrompt(client, sessionId, "Ship feature X");
		await entered.promise;
		await client.notify("session/cancel", { sessionId });
		// Stop settles the request while the admission is still held.
		expect(errorCode(await held)).toBe(-32800);
		await waitForIdle(client, sessionId);
		expect(client.states(sessionId).at(-1)).toMatchObject({ state: "idle", stopReason: "cancelled" });

		// The queue slot is free: the next prompt (an extension command, which needs no Goal admission) is
		// answered while the first admission is still held.
		const answered = messageIdOf(await sendPrompt(client, sessionId, "/noop"));
		expect(answered.length).toBeGreaterThan(0);

		// The late continuation neither inserts the cancelled objective nor reports a second outcome.
		release.resolve();
		await eventLoopTurns(40);
		expect(userMessages(client, sessionId).map(message => message.text)).not.toContain("Ship feature X");
		expect(userEntryIds(session)).toEqual([]);
	});

	it("answers a prompt whose Goal admission is held when the session closes, and persists nothing after the release", async () => {
		// Guards: a v2 close never cancels the held admission, so the prompt stays unanswered or the objective is inserted later.
		const { h, client, sessionId, session } = await startReal();
		resultOf(
			await client.request("session/set_config_option", { sessionId, configId: "mode", type: "id", value: "goal" }),
		);
		const entered = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		const runtime = session.goalRuntime;
		const createGoal = runtime.createGoal.bind(runtime);
		let heldCalls = 0;
		runtime.createGoal = async (...args: Parameters<typeof createGoal>) => {
			if (heldCalls++ === 0) {
				entered.resolve();
				await release.promise;
			}
			return await createGoal(...args);
		};
		teardown.unshift(async () => release.resolve());
		const held = sendPrompt(client, sessionId, "Ship feature X");
		await entered.promise;
		await h.agent()!.closeSession({ sessionId });
		expect(errorCode(await held)).toBeDefined();
		const framesAtClose = client.frames.length;
		release.resolve();
		await eventLoopTurns(40);
		expect(userEntryIds(session)).toEqual([]);
		expect(client.frames.slice(framesAtClose).filter(frame => JSON.stringify(frame).includes(sessionId))).toEqual([]);
	});

	it("reports a submission outcome at most once", () => {
		// Guards: a builtin finishing after Stop invokes the submission callback twice (command, then dropped).
		const seen: SubmissionOutcome[] = [];
		const report = singleShotOutcome(outcome => seen.push(outcome));
		report?.({ kind: "command" });
		report?.({ kind: "dropped" });
		expect(seen).toEqual([{ kind: "command" }]);
		expect(singleShotOutcome(undefined)).toBeUndefined();
	});
});

// ---------------------------------------------------------------------------
// Plan 2 at the adapter boundary: submission lifecycle guarantees with a held provider
// ---------------------------------------------------------------------------

describe("submission lifecycle at the adapter boundary (plan 2)", () => {
	it("settles a steer lost with its delivery record at foreground end with one dropped, never inserting it", async () => {
		// Guards: a steer in the agent's delivery record (in no queue) leaves its request pending and later persists.
		const { rig, client, sessionId, session } = await startReal({ hold: [0] });
		// The run dequeues the steer for its next model call and holds that call before the transcript records the steer.
		const held = Promise.withResolvers<void>();
		const releaseHeld = Promise.withResolvers<void>();
		let hookCalls = 0;
		const removeGate = session.agent.addBeforeModelCallHook(async () => {
			if (hookCalls++ === 0) return;
			held.resolve();
			await releaseHeld.promise;
		});
		teardown.push(async () => releaseHeld.resolve());
		const first = messageIdOf(await sendPrompt(client, sessionId, "first"));
		await rig.gate(0).reached.promise;
		const steer = sendPrompt(client, sessionId, "steer A");
		await eventLoopTurns(10);
		await session.sessionManager.flush();
		const sessionFile = session.sessionManager.getSessionFile();
		if (!sessionFile) throw new Error("Expected a file-backed session");
		rig.gate(0).release.resolve();
		await held.promise;
		expect(session.agent.peekSteeringQueue()).toEqual([]);

		// A switch disconnects the run from the transcript, so its emission of the steer is never recorded;
		// the forced failure then rolls back to queues that never held the steer's record.
		vi.spyOn(session.sessionManager, "setSessionFile").mockRejectedValueOnce(new Error("forced switch failure"));
		const switching = session.switchSession(sessionFile);
		releaseHeld.resolve();
		await expect(switching).rejects.toThrow("forced switch failure");
		removeGate();

		// Once nothing can resume the run it ends on its own, and the foreground's closure settles
		// the steer that sits in no queue: dropped without a cancel.
		expect(errorCode(await steer)).toBe(-32603);
		await waitForIdle(client, sessionId);
		expect(client.states(sessionId).at(-1)).toMatchObject({ state: "idle", stopReason: "end_turn" });
		expect(rig.outcomes.filter(outcome => outcome.kind === "dropped")).toHaveLength(1);
		expect(rig.outcomes.filter(outcome => outcome.kind === "inserted")).toHaveLength(1);
		await eventLoopTurns(20);
		expect(userEntryIds(session)).toEqual([first]);
		expect(userMessages(client, sessionId).map(message => message.text)).not.toContain("steer A");
	});

	it("drops a steer once when the cleanup timeout closes the session, and a late emission persists nothing and sends no frame", async () => {
		// Guards: a cancel whose cleanup times out never closes the session, or a run released after the close writes to a closed client.
		// Negative control (RED): removing the `#closeManagedSession` call in `AcpAgent.cancel` leaves the session undisposed.
		// The held steer is already withdrawn by Stop, so the tombstone control lives in the dispose-under-a-held-turn test below.
		const { h, rig, client, sessionId, session } = await startReal({ hold: [0, 1], heldIgnoresAbort: true });
		const appendSpy = vi.spyOn(session.sessionManager, "appendMessage");
		h.agent()?.setCancelCleanupTimeoutForTesting(1);
		// The abort never completes, so the cleanup barrier is still pending when its timeout fires.
		const stuckAbort = Promise.withResolvers<void>();
		const abort = session.abort.bind(session);
		session.abort = async options => {
			await stuckAbort.promise;
			return await abort(options);
		};
		teardown.push(async () => stuckAbort.resolve());
		messageIdOf(await sendPrompt(client, sessionId, "first"));
		await client.waitFor(c => userMessages(c, sessionId).length === 1, "user_message echo of the first prompt");
		await rig.gate(0).reached.promise;
		const steer = sendPrompt(client, sessionId, "steer A");
		await eventLoopTurns(10);
		rig.gate(0).release.resolve();
		await rig.gate(1).reached.promise;
		// The run holds the steer in its delivery record while the provider stream ignores the abort.
		expect(session.agent.peekSteeringQueue()).toEqual([]);

		await client.notify("session/cancel", { sessionId });
		expect(errorCode(await steer)).toBeDefined();
		// The cleanup timeout elapses and the adapter closes (disposes) the session.
		while (!session.isDisposed) await eventLoopTurns(1);
		const framesAtClose = client.frames.length;
		expect(rig.outcomes.filter(outcome => outcome.kind === "dropped")).toHaveLength(1);

		rig.gate(1).release.resolve();
		await eventLoopTurns(40);
		expect(client.frames.length).toBe(framesAtClose);
		expect(rig.outcomes.filter(outcome => outcome.kind === "dropped")).toHaveLength(1);
		expect(rig.outcomes.filter(outcome => outcome.kind === "inserted")).toHaveLength(1);
		const appendedUserTexts = appendSpy.mock.calls
			.map(([message]) => message)
			.filter(message => message.role === "user")
			.map(message => contentText(message.content));
		expect(appendedUserTexts).toEqual(["first"]);
	});

	it("drops a held steer once when the connection closes under a running turn, and a late emission persists nothing", async () => {
		// Guards: the tombstone is missing, so a run released after close inserts the steer the closure already dropped.
		const { h, rig, client, sessionId, session } = await startReal({ hold: [0, 1], heldIgnoresAbort: true });
		const appendSpy = vi.spyOn(session.sessionManager, "appendMessage");
		messageIdOf(await sendPrompt(client, sessionId, "first"));
		await client.waitFor(c => userMessages(c, sessionId).length === 1, "user_message echo of the first prompt");
		await rig.gate(0).reached.promise;
		const steer = sendPrompt(client, sessionId, "steer A");
		await eventLoopTurns(10);
		rig.gate(0).release.resolve();
		await rig.gate(1).reached.promise;
		// The run holds the steer in its delivery record while the provider stream ignores the abort.
		expect(session.agent.peekSteeringQueue()).toEqual([]);

		const closing = h.agent()?.dispose();
		expect(errorCode(await steer)).toBeDefined();
		while (!session.isDisposed) await eventLoopTurns(1);
		expect(rig.outcomes.filter(outcome => outcome.kind === "dropped")).toHaveLength(1);
		const framesAtClose = client.frames.length;

		rig.gate(1).release.resolve();
		await closing;
		await eventLoopTurns(40);
		expect(client.frames.length).toBe(framesAtClose);
		expect(rig.outcomes.filter(outcome => outcome.kind === "dropped")).toHaveLength(1);
		expect(rig.outcomes.filter(outcome => outcome.kind === "inserted")).toHaveLength(1);
		const appendedUserTexts = appendSpy.mock.calls
			.map(([message]) => message)
			.filter(message => message.role === "user")
			.map(message => contentText(message.content));
		expect(appendedUserTexts).toEqual(["first"]);
	});
});

describe("goal commands", () => {
	/** Texts of the user entries the model is given, in transcript order. */
	function userTexts(session: AgentSession): string[] {
		return session.sessionManager
			.getEntries()
			.flatMap(entry =>
				entry.type === "message" && entry.message.role === "user" ? [contentText(entry.message.content)] : [],
			);
	}

	/** Tool whose call leaves one owner-scoped background job running until `finish`. */
	function backgroundJobTool() {
		const manager = new AsyncJobManager({});
		AsyncJobManager.setInstance(manager);
		const gate = Promise.withResolvers<string>();
		const tool: AgentTool = {
			name: "startjob",
			label: "startjob",
			description: "Starts an owner-scoped background job",
			parameters: type({}),
			async execute() {
				manager.register("bash", "goal job", async () => await gate.promise, {
					id: "goal-job",
					ownerId: "AcpOwner",
				});
				return { content: [{ type: "text" as const, text: "started" }] };
			},
		};
		return { manager, tool, finish: gate.resolve };
	}

	it("goal-command objective: Protocol v2", async () => {
		const { rig, client, sessionId, session } = await startReal();
		const response = await sendPrompt(client, sessionId, "/goal Ship feature X");
		messageIdOf(response);
		await waitForIdle(client, sessionId);
		await eventLoopTurns(20);

		expect(session.getGoalModeState()?.goal.objective).toBe("Ship feature X");
		expect(userTexts(session)).toEqual(["Ship feature X"]);
		// The objective turn, then one continuation that makes no progress.
		expect(rig.modelCalls).toBe(2);
		const texts = agentChunkTexts(client, sessionId);
		expect(texts.map(chunk => chunk.text)).toEqual(["reply 0", "reply 1"]);
		expect(texts[0]!.index).toBeGreaterThan(response.index);
		expect(stateNames(client, sessionId)).toEqual(["running", "idle"]);
	});

	/** Hold the next goal replacement before it changes anything. */
	function holdReplace(session: AgentSession) {
		const entered = Promise.withResolvers<void>();
		const gate = Promise.withResolvers<void>();
		const runtime = session.goalRuntime;
		const replaceGoal = runtime.replaceGoal.bind(runtime);
		runtime.replaceGoal = async (...args: Parameters<typeof replaceGoal>) => {
			entered.resolve();
			await gate.promise;
			return await replaceGoal(...args);
		};
		teardown.unshift(async () => gate.resolve());
		return { entered: entered.promise, release: gate.resolve };
	}

	/** The last message model call `n` was given. */
	function lastMessageOf(rig: RealSessionRig, n: number): string {
		return JSON.stringify(rig.mockCalls[0]![n]!.context.messages.at(-1)!.content);
	}

	it("goal-command steer: Replace over protocol v2", async () => {
		const { rig, client, sessionId, session } = await startReal({ hold: [0, 1] });
		await sendPrompt(client, sessionId, "/goal Ship feature X");
		await rig.gate(0).reached.promise;
		const setup = holdReplace(session);
		messageIdOf(await sendPrompt(client, sessionId, "/goal set Ship feature Y"));
		await setup.entered;
		rig.gate(0).release.resolve();
		await client.waitFor(() => !session.isStreaming, "the end of the replaced goal's turn");
		await eventLoopTurns(40);
		expect(stateNames(client, sessionId)).toEqual(["running"]);
		expect(rig.modelCalls).toBe(1);
		setup.release();

		await rig.gate(1).reached.promise;
		expect(lastMessageOf(rig, 1)).toContain("Ship feature Y");
		expect(session.getGoalModeState()?.goal).toMatchObject({ objective: "Ship feature Y", status: "active" });
		await eventLoopTurns(40);
		expect(stateNames(client, sessionId)).toEqual(["running"]);
		rig.gate(1).release.resolve();
		await waitForIdle(client, sessionId);
		await eventLoopTurns(40);

		expect(userTexts(session)).toEqual(["Ship feature X", "Ship feature Y"]);
		// Both objectives, then one continuation without progress: the first turn was not cancelled.
		expect(agentChunkTexts(client, sessionId).map(chunk => chunk.text)).toEqual(["reply 0", "reply 1", "reply 2"]);
		expect(stateNames(client, sessionId)).toEqual(["running", "idle"]);
		expect(client.states(sessionId).at(-1)).toMatchObject({ stopReason: "end_turn" });
	});

	it("goal-command steer: Pause while the replacement's turn runs", async () => {
		const { rig, client, sessionId, session } = await startRealV1({ hold: [0, 1] });
		const updates = (kind: string) =>
			client.updates(sessionId).filter(update => update.update.sessionUpdate === kind);
		const toolsBefore = session.getEnabledToolNames();
		const prompt = client.request("session/prompt", {
			sessionId,
			prompt: [{ type: "text", text: "/goal Ship feature X" }],
		});
		await rig.gate(0).reached.promise;
		const setup = holdReplace(session);
		await steer(client, sessionId, "/goal set Ship feature Y");
		await setup.entered;
		rig.gate(0).release.resolve();
		await client.waitFor(() => !session.isStreaming, "the end of the replaced goal's turn");
		setup.release();
		await rig.gate(1).reached.promise;
		expect(lastMessageOf(rig, 1)).toContain("Ship feature Y");

		await steer(client, sessionId, "/goal pause");
		await client.waitFor(
			() => JSON.stringify(updates("agent_message_chunk")).includes("Goal paused."),
			"the pause's confirmation",
			2000,
		);
		expect(session.isStreaming).toBe(true);
		expect(session.getGoalModeState()?.goal).toMatchObject({ objective: "Ship feature Y", status: "paused" });
		expect(session.getEnabledToolNames()).toEqual(toolsBefore);
		expect(updates("current_mode_update").at(-1)?.update).toMatchObject({ currentModeId: "default" });
		rig.gate(1).release.resolve();

		expect(resultOf(await prompt)).toMatchObject({ stopReason: "end_turn" });
		await eventLoopTurns(40);
		expect(rig.modelCalls).toBe(2);
	});

	const IMAGE = { type: "image", data: "aGVsbG8=", mimeType: "image/png" };

	async function steer(client: RawAcpClient, sessionId: string, text: string, ...blocks: unknown[]) {
		const prompt = [{ type: "text", text }, ...blocks];
		expect(resultOf(await client.request("_session/steering", { sessionId, prompt }))).toMatchObject({
			outcome: "injected",
		});
	}

	/** Hold every image a prompt carries while it is prepared for the model, then fail with `failure` if one is given. */
	function holdImages(failure?: Error) {
		const entered = Promise.withResolvers<void>();
		const gate = Promise.withResolvers<void>();
		let held = 0;
		const spy = vi.spyOn(imageLoading, "normalizeModelContextImages").mockImplementation(async images => {
			if (images?.length) {
				held++;
				entered.resolve();
				await gate.promise;
				if (failure) throw failure;
			}
			return images;
		});
		teardown.unshift(async () => {
			gate.resolve();
			spy.mockRestore();
		});
		return { entered: entered.promise, release: gate.resolve, held: () => held };
	}

	it("goal-command overlap: Stop while a steered objective is prepared", async () => {
		const { rig, client, sessionId, session } = await startRealV1({ hold: [0] });
		const prompt = client.request("session/prompt", {
			sessionId,
			prompt: [{ type: "text", text: "/goal Ship feature X" }],
		});
		await rig.gate(0).reached.promise;
		const images = holdImages();
		await steer(client, sessionId, "/goal set Ship feature Y", IMAGE);
		await images.entered;
		await client.notify("session/cancel", { sessionId });
		expect(resultOf(await prompt)).toMatchObject({ stopReason: "cancelled" });
		images.release();
		await eventLoopTurns(40);

		expect(session.queuedMessageCount).toBe(0);
		expect(rig.modelCalls).toBe(1);
		expect(session.getGoalModeState()?.goal).toMatchObject({ objective: "Ship feature Y", status: "paused" });

		const later = { sessionId, prompt: [{ type: "text", text: "what is the state?" }] };
		expect(resultOf(await client.request("session/prompt", later))).toMatchObject({ stopReason: "end_turn" });
		await eventLoopTurns(40);
		expect(userTexts(session)).not.toContain("Ship feature Y");
		expect(userTexts(session).at(-1)).toBe("what is the state?");
		expect(session.getGoalModeState()?.goal.status).toBe("active");
	});

	it("goal-command overlap: Default selected while the objective is prepared", async () => {
		for (const sentAs of ["prompted", "steered"]) {
			const { rig, client, sessionId, session } = await startRealV1({ hold: sentAs === "steered" ? [0] : [] });
			const images = holdImages();
			const objective = { type: "text", text: "/goal Ship feature X" };
			let reply: Promise<RawAcpResponse>;
			if (sentAs === "prompted") {
				reply = client.request("session/prompt", { sessionId, prompt: [objective, IMAGE] });
			} else {
				reply = client.request("session/prompt", { sessionId, prompt: [{ type: "text", text: "hello" }] });
				await rig.gate(0).reached.promise;
				await steer(client, sessionId, objective.text, IMAGE);
			}
			await images.entered;
			resultOf(await client.request("session/set_mode", { sessionId, modeId: "default" }));
			images.release();
			await eventLoopTurns(40);

			expect(session.queuedMessageCount).toBe(0);
			expect(session.getGoalModeState()).toMatchObject({ enabled: false, goal: { status: "paused" } });
			rig.gate(0).release.resolve();
			const stopReason = sentAs === "prompted" ? "cancelled" : "end_turn";
			expect(resultOf(await reply)).toMatchObject({ stopReason });
			await eventLoopTurns(40);
			expect(userTexts(session)).toEqual(sentAs === "prompted" ? [] : ["hello"]);
			if (sentAs === "prompted") expect(rig.modelCalls).toBe(0);
			expect(JSON.stringify(session.sessionManager.getEntries())).not.toContain("goal-continuation");
			const modes = client.updates(sessionId).filter(entry => entry.update.sessionUpdate === "current_mode_update");
			expect(modes.at(-1)?.update).toMatchObject({ currentModeId: "default" });
		}
	});

	/** Send a v2 prompt without waiting for its response. */
	const request = (client: RawAcpClient, sessionId: string, text: string, ...blocks: unknown[]) =>
		client.request("session/prompt", { sessionId, prompt: [{ type: "text", text }, ...blocks] });

	const pauseConfirmed = (client: RawAcpClient) =>
		client.waitFor(() => JSON.stringify(client.frames).includes("Goal paused."), "the pause's confirmation");

	it("goal-command order: Stop while a command waits for the plan model switch", async () => {
		const h = await createV2WireHarness();
		teardown.push(() => h.close());
		await initialize(h.client);
		const created = resultOf(await h.client.request("session/new", { cwd: h.cwd, mcpServers: [] }));
		const sessionId = String(created.sessionId);
		const session = h.sessions.find(candidate => candidate.sessionId === sessionId)!;
		vi.spyOn(session.settings, "getModelRole").mockReturnValue("plan-model");
		const idle = Promise.withResolvers<void>();
		session.waitForIdleBlocker = () => idle.promise;
		const setMode = async (value: string) =>
			resultOf(
				await h.client.request("session/set_config_option", { sessionId, configId: "mode", type: "id", value }),
			);
		// The switch into Plan waits for a running turn, and the way back to Default waits behind it.
		session.isStreaming = true;
		await setMode("plan");
		await setMode("default");
		session.isStreaming = false;

		const command = request(h.client, sessionId, "/goal Ship feature X");
		await eventLoopTurns(10);
		await h.client.notify("session/cancel", { sessionId });
		idle.resolve();
		await command;
		await eventLoopTurns(40);

		expect(session.goalModeState).toBeUndefined();
		expect(session.promptCalls).toEqual([]);
	});

	it("goal-command order: Pause while the objective is prepared", async () => {
		for (const protocol of ["v1", "v2"]) {
			const { rig, client, sessionId, session } = await (protocol === "v1" ? startRealV1() : startReal());
			const images = holdImages();
			const objective = request(client, sessionId, "/goal Ship feature X", IMAGE);
			await images.entered;
			if (protocol === "v1") await steer(client, sessionId, "/goal pause");
			else messageIdOf(await request(client, sessionId, "/goal pause"));
			await pauseConfirmed(client);
			images.release();
			if (protocol === "v1") expect(resultOf(await objective)).toMatchObject({ stopReason: "end_turn" });
			else await waitForIdle(client, sessionId);
			await eventLoopTurns(40);

			expect(rig.modelCalls).toBe(0);
			expect(userTexts(session)).toEqual([]);
			expect(session.getGoalModeState()?.goal.status).toBe("paused");
		}
	});

	it("goal-command order: Replace while the objective is prepared", async () => {
		const { rig, client, sessionId, session } = await startReal({ hold: [0] });
		const images = holdImages();
		messageIdOf(await request(client, sessionId, "/goal Ship feature X", IMAGE));
		await images.entered;
		messageIdOf(await request(client, sessionId, "/goal set Ship feature Y"));
		await rig.gate(0).reached.promise;
		images.release();
		await eventLoopTurns(40);
		// The replaced command must not end the foreground the replacement's turn runs in.
		expect(stateNames(client, sessionId)).toEqual(["running"]);
		rig.gate(0).release.resolve();
		await waitForIdle(client, sessionId);
		await eventLoopTurns(40);

		expect(userTexts(session)).toEqual(["Ship feature Y"]);
		// The replacement's turn, then one continuation without progress.
		expect(rig.modelCalls).toBe(2);
		expect(session.getGoalModeState()?.goal).toMatchObject({ objective: "Ship feature Y", status: "active" });
		expect(stateNames(client, sessionId)).toEqual(["running", "idle"]);
	});

	it("goal-command order: Resume after pausing an objective still in preparation", async () => {
		const { rig, client, sessionId, session } = await startReal();
		const images = holdImages();
		messageIdOf(await request(client, sessionId, "/goal Ship feature X", IMAGE));
		await images.entered;
		messageIdOf(await request(client, sessionId, "/goal pause"));
		await pauseConfirmed(client);
		messageIdOf(await request(client, sessionId, "/goal resume"));
		images.release();
		await client.waitFor(() => rig.modelCalls > 0, "the resumed goal's turn", 2000);
		await waitForIdle(client, sessionId);
		await eventLoopTurns(40);

		expect(userTexts(session)).toEqual([]);
		expect(JSON.stringify(session.sessionManager.getEntries())).toContain("goal-continuation");
	});

	for (const later of ["/goal drop", "/goal Ship feature Y"]) {
		it(`goal-command withdraw: ${later} while ${later === "/goal drop" ? "the objective" : "an interview"} is prepared`, async () => {
			const { client, sessionId, session } = await startReal();
			const images = holdImages();
			const first = later === "/goal drop" ? "/goal Ship feature X" : "/guided-goal faster startup";
			messageIdOf(await request(client, sessionId, first, IMAGE));
			await images.entered;
			messageIdOf(await request(client, sessionId, later));
			await client.waitFor(
				() => JSON.stringify(client.frames).includes("Goal dropped.") || userTexts(session).length > 0,
				"the later command's effect",
			);
			images.release();
			await waitForIdle(client, sessionId);
			await eventLoopTurns(40);

			expect(userTexts(session)).toEqual(later === "/goal drop" ? [] : ["Ship feature Y"]);
		});
	}

	for (const protocol of ["v1", "v2"]) {
		it(`goal-command refusal: Cost cap reached over ${protocol}`, async () => {
			// Guards: no turn follows the acknowledged command, and the session stays busy until a Stop.
			for (const command of ["/goal Ship feature X", "/guided-goal faster startup"]) {
				const { rig, client, sessionId, session } = await (protocol === "v1" ? startRealV1() : startReal());
				const cap = vi
					.spyOn(CostGate.prototype, "check")
					.mockReturnValue({ spent: 2, cap: 1, message: "Cost cap reached: test" });
				const response = await Promise.race([request(client, sessionId, command), Bun.sleep(1000)]);
				if (!response) throw new Error("timed out waiting for the command's response");
				if (protocol === "v1") expect(JSON.stringify(response.error)).toContain("Cost cap reached: test");
				else {
					await waitForIdle(client, sessionId);
					expect(client.states(sessionId).at(-1)).toMatchObject({ state: "idle", stopReason: "error" });
					expect(JSON.stringify(client.frames)).toContain("Cost cap reached: test");
				}
				await eventLoopTurns(40);
				expect(rig.modelCalls).toBe(0);
				expect(userTexts(session)).toEqual([]);

				cap.mockRestore();
				const next = await sendPrompt(client, sessionId, "hello");
				if (protocol === "v1") expect(resultOf(next)).toMatchObject({ stopReason: "end_turn" });
				else await waitForIdle(client, sessionId);
				expect(userTexts(session)).toEqual(["hello"]);
			}
		});
	}

	it("goal-command refusal: Cost cap reached behind a running turn", async () => {
		// Guards: the running prompt ends as a success although the command sent into it was refused.
		for (const protocol of ["v1", "v2"]) {
			const { rig, client, sessionId, session } = await (protocol === "v1" ? startRealV1 : startReal)({ hold: [0] });
			const first = request(client, sessionId, "/goal Ship feature X");
			await rig.gate(0).reached.promise;
			const setup = holdReplace(session);
			if (protocol === "v1") await steer(client, sessionId, "/goal set Ship feature Y");
			else messageIdOf(await request(client, sessionId, "/goal set Ship feature Y"));
			await setup.entered;
			// Before the turn ends: with room under the cap the active goal would continue on its own here.
			vi.spyOn(CostGate.prototype, "check").mockReturnValue({ spent: 2, cap: 1, message: "Cost cap reached: test" });
			rig.gate(0).release.resolve();
			await client.waitFor(() => !session.isStreaming, "the end of the first turn");
			await eventLoopTurns(40);
			setup.release();
			if (protocol === "v1") expect(JSON.stringify(await first)).toContain("Cost cap reached: test");
			else {
				await waitForIdle(client, sessionId);
				expect(client.states(sessionId).at(-1)).toMatchObject({ state: "idle", stopReason: "error" });
			}
			await eventLoopTurns(40);
			expect(rig.modelCalls).toBe(1);
			expect(userTexts(session)).toEqual(["Ship feature X"]);
			vi.restoreAllMocks();
		}
	});

	it("goal-command already paused: /goal pause withdraws an objective still in preparation", async () => {
		// Guards: the pause is confirmed, but the earlier command's objective is still sent and paid for.
		const { rig, client, sessionId, session } = await startReal({ hold: [0] });
		messageIdOf(await request(client, sessionId, "/goal Ship feature X"));
		await rig.gate(0).reached.promise;
		const images = holdImages();
		messageIdOf(await request(client, sessionId, "/goal set Ship feature Y", IMAGE));
		await images.entered;
		// What the agent's `goal` tool does for its pause operation.
		await session.goalRuntime.pauseGoal();
		messageIdOf(await request(client, sessionId, "/goal pause"));
		await pauseConfirmed(client);
		images.release();
		await eventLoopTurns(40);
		rig.gate(0).release.resolve();
		await waitForIdle(client, sessionId);
		await eventLoopTurns(40);

		expect(userTexts(session)).toEqual(["Ship feature X"]);
		expect(session.getGoalModeState()?.goal.status).toBe("paused");
	});

	/** The ways a goal command can be sent. */
	const ENTRIES = {
		"a v1 prompt": { protocol: "v1", running: false },
		"a v1 steer": { protocol: "v1", running: true },
		"a v2 prompt": { protocol: "v2", running: false },
		"a v2 prompt during a run": { protocol: "v2", running: true },
	} as const;

	describe("goal-command matrix:", () => {
		// Guards: a later goal command or a Stop took effect for the client, and the objective before it still reaches the
		// model and is paid for. Every way in, against everything that can follow while the objective is prepared.
		const LATER = [
			{ first: "/goal set Ship feature Y", later: "/goal pause", confirmed: "Goal paused.", reaches: [] },
			{ first: "/goal set Ship feature Y", later: "/goal drop", confirmed: "Goal dropped.", reaches: [] },
			{ first: "/goal set Ship feature Y", later: "/goal set Ship feature Z", reaches: ["Ship feature Z"] },
			// Refused while a goal is set, so it calls nothing off.
			{
				first: "/goal set Ship feature Y",
				later: "/guided-goal faster startup",
				confirmed: "Goal mode is already active.",
				reaches: ["Ship feature Y"],
			},
			{ first: "/goal set Ship feature Y", later: "a Stop", reaches: [] },
			{ first: "/guided-goal faster startup", later: "/goal set Ship feature Z", reaches: ["Ship feature Z"] },
			{ first: "/guided-goal faster startup", later: "a Stop", reaches: [] },
		];

		for (const [entry, { protocol, running }] of Object.entries(ENTRIES)) {
			for (const { first, later, confirmed, reaches } of LATER) {
				it(`${first} as ${entry}, then ${later}`, async () => {
					const start = protocol === "v1" ? startRealV1 : startReal;
					const { rig, client, sessionId, session } = await start({ hold: running ? [0] : [] });
					const send = async (text: string, ...blocks: unknown[]) => {
						if (protocol === "v1") await steer(client, sessionId, text, ...blocks);
						else messageIdOf(await request(client, sessionId, text, ...blocks));
					};
					const images = holdImages();
					let opened: Promise<RawAcpResponse>;
					const opening = first.startsWith("/goal") ? "/goal Ship feature X" : "hi";
					if (running) {
						opened = request(client, sessionId, opening);
						await rig.gate(0).reached.promise;
						await send(first, IMAGE);
					} else opened = request(client, sessionId, first, IMAGE);
					await images.entered;

					if (later === "a Stop") await client.notify("session/cancel", { sessionId });
					else {
						await send(later);
						// It must not wait for the objective it may call off.
						await client.waitFor(
							() =>
								confirmed === undefined
									? session.queuedMessageCount > 0 || rig.modelCalls > Number(running)
									: JSON.stringify(client.frames).includes(confirmed),
							"the later command's effect while the image is prepared",
							2000,
						);
					}
					images.release();
					await eventLoopTurns(40);
					rig.gate(0).release.resolve();
					if (protocol === "v1") {
						const stopReason = later === "a Stop" ? "cancelled" : "end_turn";
						expect(resultOf(await opened)).toMatchObject({ stopReason });
					} else await waitForIdle(client, sessionId);
					await eventLoopTurns(40);

					const before = running ? [opening.replace("/goal ", "")] : [];
					expect(userTexts(session)).toEqual([...before, ...reaches]);
					expect(session.queuedMessageCount).toBe(0);

					// The session is left usable.
					const next = await request(client, sessionId, "hello");
					if (protocol === "v1") expect(resultOf(next)).toMatchObject({ stopReason: "end_turn" });
					else await waitForIdle(client, sessionId);
					expect(userTexts(session)).toContain("hello");
				});
			}
		}

		// Guards: the abort a compaction starts with silently loses the objective that is still being prepared, also when a
		// goal command that calls nothing off follows it.
		for (const [entry, { protocol, running }] of Object.entries(ENTRIES)) {
			if (!running) continue;
			for (const after of [undefined, "/goal", "/guided-goal faster startup"]) {
				it(`/goal set Ship feature Y as ${entry}, then /compact${after ? ` and ${after}` : ""}`, async () => {
					const { rig, client, sessionId, session } = await (protocol === "v1" ? startRealV1 : startReal)({
						hold: [0],
					});
					const send = async (text: string, ...blocks: unknown[]) => {
						if (protocol === "v1") await steer(client, sessionId, text, ...blocks);
						else messageIdOf(await request(client, sessionId, text, ...blocks));
					};
					const opened = request(client, sessionId, "/goal Ship feature X");
					await rig.gate(0).reached.promise;
					const images = holdImages();
					await send("/goal set Ship feature Y", IMAGE);
					await images.entered;
					// Behind the objective: on v2 the replies come once the objective has its place.
					const later = [send("/compact"), ...(after ? [send(after)] : [])];
					await eventLoopTurns(40);
					images.release();
					await Promise.all(later);
					await eventLoopTurns(40);
					rig.gate(0).release.resolve();
					if (protocol === "v1") expect(resultOf(await opened)).toMatchObject({ stopReason: "end_turn" });
					else await waitForIdle(client, sessionId);
					await eventLoopTurns(40);
					expect(userTexts(session)).toEqual(["Ship feature X", "Ship feature Y"]);
				});
			}
		}

		it("/goal set Ship feature Y as a v1 steer, then /compact and /goal pause", async () => {
			// Guards: the pause waits behind the compaction, which waits for the objective the pause calls off.
			const { rig, client, sessionId, session } = await startRealV1({ hold: [0] });
			const opened = request(client, sessionId, "/goal Ship feature X");
			await rig.gate(0).reached.promise;
			const images = holdImages();
			await steer(client, sessionId, "/goal set Ship feature Y", IMAGE);
			await images.entered;
			await steer(client, sessionId, "/compact");
			await steer(client, sessionId, "/goal pause");
			await pauseConfirmed(client);
			images.release();
			rig.gate(0).release.resolve();
			expect(resultOf(await opened)).toMatchObject({ stopReason: "end_turn" });
			expect(userTexts(session)).toEqual(["Ship feature X"]);
			expect(session.getGoalModeState()?.goal.status).toBe("paused");
		});
	});

	describe("goal-first-turn", () => {
		// Guards: something sent behind a goal command reaches the model before the goal's own first turn, runs after a Stop,
		// or is answered as accepted and then lost.
		type Entry = keyof typeof ENTRIES;
		const EVERY_ENTRY = Object.keys(ENTRIES) as Entry[];
		const IDLE_ENTRIES = EVERY_ENTRY.filter(entry => !ENTRIES[entry].running);
		const V2_ENTRIES = EVERY_ENTRY.filter(entry => ENTRIES[entry].protocol === "v2");
		const OBJECTIVE = "Ship feature Y";
		const REQUEST_CANCELLED = -32800;

		const each = (name: string, entries: Entry[], run: (entry: Entry) => Promise<void>) => {
			for (const entry of entries) it(`goal-first-turn ${name} (${entry})`, async () => await run(entry));
		};

		/** `promise`, or a failure that says what never came. */
		async function within<T>(promise: Promise<T>, what: string): Promise<T> {
			const late = Bun.sleep(3000).then(() => {
				throw new Error(`timed out waiting for ${what}`);
			});
			return await Promise.race([promise, late]);
		}

		/** Which of the texts these tests send the model was given in its latest call, in order. */
		function received(rig: RealSessionRig): string[] {
			const sent = [
				"hi",
				OBJECTIVE,
				"Ship feature Z",
				"guidance",
				"more",
				"interview",
				"skill",
				"/skill:myskill go",
				"what is the state?",
			];
			const messages = rig.mockCalls.flat().at(-1)?.context.messages ?? [];
			return messages
				.filter(message => message.role === "user")
				.map(message => contentText(message.content))
				.map(text =>
					text.startsWith("`/guided-goal`") ? "interview" : text.includes("Do the review.") ? "skill" : text,
				)
				.filter(text => sent.includes(text));
		}

		/** Send `command` with an image as `entry` says, and stop while the image is prepared. */
		async function begin(entry: Entry, options: { command?: string; failure?: Error; rig?: RigOptions } = {}) {
			const { protocol, running } = ENTRIES[entry];
			const started = await (protocol === "v1" ? startRealV1 : startReal)({
				hold: running ? [0] : [],
				...options.rig,
			});
			const { rig, client, sessionId, session } = started;
			/** What a client uses for anything after the first prompt: steering on v1, another prompt on v2. */
			const send = (text: string, ...blocks: unknown[]): Promise<RawAcpResponse> =>
				protocol === "v1"
					? client.request("_session/steering", { sessionId, prompt: [{ type: "text", text }, ...blocks] })
					: request(client, sessionId, text, ...blocks);
			const images = holdImages(options.failure);
			const command = options.command ?? `/goal set ${OBJECTIVE}`;
			/** The prompt the command belongs to. */
			let opened: Promise<RawAcpResponse>;
			if (running) {
				opened = request(client, sessionId, "hi");
				await rig.gate(0).reached.promise;
				void send(command, IMAGE);
			} else opened = request(client, sessionId, command, IMAGE);
			await within(images.entered, "the image's preparation");
			/** The answers of `replies`, then the end of all work; the prompt the command belongs to must have ended. */
			const settle = async (...replies: Promise<RawAcpResponse>[]) => {
				await eventLoopTurns(40);
				rig.gate(0).release.resolve();
				const answers: RawAcpResponse[] = [];
				for (const reply of replies) answers.push(await within(reply, "an answer"));
				const response = await within(opened, "the end of the command's prompt");
				await client.waitFor(
					() => !session.isStreaming && (protocol === "v1" || client.states(sessionId).at(-1)?.state === "idle"),
					"the end of all work",
					3000,
				);
				await eventLoopTurns(40);
				return { answers, response };
			};
			return { ...started, protocol, before: running ? ["hi"] : [], send, images, opened, settle };
		}

		const accepted = (protocol: "v1" | "v2", response: RawAcpResponse) => {
			if (protocol === "v1") expect(resultOf(response)).toMatchObject({ outcome: "injected" });
			else messageIdOf(response);
		};
		const notDelivered = (protocol: "v1" | "v2", response: RawAcpResponse) => {
			if (protocol === "v1") expect(resultOf(response)).toMatchObject({ outcome: "failed" });
			else expect(errorCode(response)).toBe(REQUEST_CANCELLED);
		};
		/** The message was answered by the model while the prompt that carried the command was still open. */
		const answeredInside = (client: RawAcpClient, sessionId: string, prompt: RawAcpResponse) =>
			expect(agentChunkTexts(client, sessionId).filter(chunk => chunk.index < prompt.index)).not.toEqual([]);
		/** Whether the objective can no longer be lost or overtaken. */
		const placed = (session: AgentSession) =>
			userTexts(session).includes(OBJECTIVE) || session.queuedMessageCount > 0;

		/** Hold the next compaction before it does anything. */
		function holdCompaction(session: AgentSession) {
			const entered = Promise.withResolvers<void>();
			const gate = Promise.withResolvers<void>();
			const compact = session.compact.bind(session);
			session.compact = async (...args: Parameters<typeof compact>) => {
				entered.resolve();
				await gate.promise;
				return await compact(...args);
			};
			teardown.unshift(async () => gate.resolve());
			return { entered: entered.promise, release: gate.resolve };
		}

		/** A v1 session whose prompt `hi` has answered and stays open for a background job until `finish`. */
		async function openForJob() {
			const started = await startRealV1();
			const { client, sessionId, session } = started;
			const waiting = Promise.withResolvers<void>();
			const job = Promise.withResolvers<void>();
			let owed = true;
			const runActive = Object.getOwnPropertyDescriptor(AgentSession.prototype, "isRunActive")!.get!;
			Object.defineProperty(session, "isRunActive", { get: () => owed || runActive.call(session) });
			const waitForRunEnd = session.waitForRunEnd.bind(session);
			session.waitForRunEnd = async () => {
				if (owed) {
					waiting.resolve();
					await job.promise;
				}
				await waitForRunEnd();
			};
			const finish = () => {
				owed = false;
				job.resolve();
			};
			teardown.unshift(async () => finish());
			const opened = request(client, sessionId, "hi");
			await within(waiting.promise, "the wait for the job");
			const sendSteer = (text: string) =>
				client.request("_session/steering", { sessionId, prompt: [{ type: "text", text }] });
			return { ...started, opened, finish, sendSteer };
		}

		// ---- order ----

		each("order: Message after an objective", EVERY_ENTRY, async entry => {
			const { rig, protocol, before, send, images, settle } = await begin(entry);
			const guidance = send("guidance");
			await eventLoopTurns(40);
			images.release();
			const { answers } = await settle(guidance);
			accepted(protocol, answers[0]!);
			expect(received(rig)).toEqual([...before, OBJECTIVE, "guidance"]);
		});

		each("order: Message after an interview", EVERY_ENTRY, async entry => {
			const { rig, protocol, before, send, images, settle } = await begin(entry, {
				command: "/guided-goal faster startup",
			});
			const guidance = send("guidance");
			await eventLoopTurns(40);
			images.release();
			const { answers } = await settle(guidance);
			accepted(protocol, answers[0]!);
			expect(received(rig)).toEqual([...before, "interview", "guidance"]);
		});

		each("order: Skill after an objective", EVERY_ENTRY, async entry => {
			const { rig, protocol, before, send, images, settle } = await begin(entry, { rig: { skill: "myskill" } });
			const skill = send("/skill:myskill go");
			await eventLoopTurns(40);
			images.release();
			const { answers } = await settle(skill);
			accepted(protocol, answers[0]!);
			// Steering expands no skill.
			expect(received(rig)).toEqual([...before, OBJECTIVE, protocol === "v1" ? "/skill:myskill go" : "skill"]);
		});

		each("order: Extension command after an objective", V2_ENTRIES, async entry => {
			const runs: boolean[] = [];
			const started: { session?: AgentSession } = {};
			const { session, send, images, settle } = await begin(entry, {
				rig: { extensionCommand: "extcmd", onExtensionCommand: () => void runs.push(placed(started.session!)) },
			});
			started.session = session;
			const command = send("/extcmd");
			await eventLoopTurns(40);
			images.release();
			const { answers } = await settle(command);
			messageIdOf(answers[0]!);
			expect(runs).toEqual([true]);
			expect(userTexts(session)).toContain(OBJECTIVE);
		});

		each("order: Compact and a message after an objective", EVERY_ENTRY, async entry => {
			const { rig, session, before, send, images, settle } = await begin(entry);
			const compactions: boolean[] = [];
			const compact = session.compact.bind(session);
			session.compact = async (...args: Parameters<typeof compact>) => {
				compactions.push(placed(session));
				return await compact(...args);
			};
			const later = [send("/compact"), send("guidance")];
			await eventLoopTurns(40);
			images.release();
			await settle(...later);
			expect(compactions).toEqual([true]);
			expect(received(rig)).toEqual([...before, OBJECTIVE, "guidance"]);
		});

		it("goal-first-turn order: Message sent while earlier input still waits", async () => {
			const { rig, session, send, images, settle } = await begin("a v1 steer");
			const compaction = holdCompaction(session);
			const later = [send("/compact"), send("guidance")];
			await eventLoopTurns(40);
			images.release();
			await within(compaction.entered, "the compaction");
			later.push(send("more"));
			await eventLoopTurns(40);
			compaction.release();
			await settle(...later);
			expect(received(rig)).toEqual(["hi", OBJECTIVE, "guidance", "more"]);
		});

		it("goal-first-turn order: Goal command waits for the open prompt to end", async () => {
			const { rig, client, sessionId, opened, finish, sendSteer } = await openForJob();
			const goal = request(client, sessionId, `/goal set ${OBJECTIVE}`);
			await eventLoopTurns(20);
			const guidance = sendSteer("guidance");
			await eventLoopTurns(40);
			expect(rig.modelCalls).toBe(1);
			finish();
			expect(resultOf(await within(opened, "the older prompt's end"))).toMatchObject({ stopReason: "end_turn" });
			accepted("v1", await within(guidance, "the message's answer"));
			expect(resultOf(await within(goal, "the goal prompt's end"))).toMatchObject({ stopReason: "end_turn" });
			expect(received(rig)).toEqual(["hi", OBJECTIVE, "guidance"]);
		});

		// ---- overtake ----

		each("overtake: Pause overtakes a waiting message", EVERY_ENTRY, async entry => {
			const { rig, client, session, protocol, before, send, images, settle } = await begin(entry);
			const guidance = send("guidance");
			await eventLoopTurns(20);
			const pause = send("/goal pause");
			await client.waitFor(
				() => JSON.stringify(client.frames).includes("Goal paused."),
				"the pause while the image is prepared",
				2000,
			);
			images.release();
			const { answers } = await settle(guidance, pause);
			accepted(protocol, answers[0]!);
			expect(received(rig)).toEqual([...before, "guidance"]);
			expect(session.getGoalModeState()?.goal.status).toBe("paused");
		});

		each("overtake: Replacement overtakes a waiting message", EVERY_ENTRY, async entry => {
			const { rig, client, session, protocol, before, send, images, settle } = await begin(entry);
			const guidance = send("guidance");
			await eventLoopTurns(20);
			const replacement = send("/goal set Ship feature Z");
			await client.waitFor(
				() => session.getGoalModeState()?.goal.objective === "Ship feature Z",
				"the replacement while the image is prepared",
				2000,
			);
			// The goal changes a moment before the replaced objective is withdrawn.
			await eventLoopTurns(20);
			images.release();
			const { answers } = await settle(guidance, replacement);
			accepted(protocol, answers[0]!);
			expect(received(rig)).toEqual([...before, "Ship feature Z", "guidance"]);
		});

		for (const { later, reaches } of [
			{ later: "/goal pause", reaches: ["guidance"] },
			{ later: "/goal set Ship feature Z", reaches: ["Ship feature Z", "guidance"] },
		]) {
			it(`goal-first-turn overtake: Goal command sent as a new prompt overtakes a waiting message (${later})`, async () => {
				const { rig, client, sessionId, session, send, images, settle } = await begin("a v1 prompt");
				const guidance = send("guidance");
				await eventLoopTurns(20);
				const second = request(client, sessionId, later);
				await client.waitFor(
					() =>
						later === "/goal pause"
							? JSON.stringify(client.frames).includes("Goal paused.")
							: session.getGoalModeState()?.goal.objective === "Ship feature Z",
					"the later command's effect while the image is prepared",
					2000,
				);
				await eventLoopTurns(20);
				images.release();
				const { answers, response } = await settle(guidance, second);
				accepted("v1", answers[0]!);
				expect(resultOf(answers[1]!)).toMatchObject({ stopReason: "end_turn" });
				expect(resultOf(response)).toMatchObject({ stopReason: "end_turn" });
				expect(received(rig)).toEqual(reaches);
			});
		}

		it("goal-first-turn overtake: Steered goal command follows one sent as a new prompt", async () => {
			const { rig, client, sessionId, session, send, images, settle } = await begin("a v1 prompt");
			const second = request(client, sessionId, "/goal set Ship feature Z", IMAGE);
			await eventLoopTurns(20);
			const pause = send("/goal pause");
			await client.waitFor(
				() => JSON.stringify(client.frames).includes("Goal paused."),
				"the pause while the images are prepared",
				2000,
			);
			images.release();
			await settle(second, pause);
			expect(session.getGoalModeState()?.goal).toMatchObject({ objective: "Ship feature Z", status: "paused" });
			expect(rig.modelCalls).toBe(0);
			expect(userTexts(session)).toEqual([]);
		});

		it("goal-first-turn overtake: Goal command sent as a new prompt while an earlier one still waits", async () => {
			const { rig, client, sessionId, session, opened, finish, sendSteer } = await openForJob();
			const images = holdImages();
			const goal = request(client, sessionId, `/goal set ${OBJECTIVE}`, IMAGE);
			await eventLoopTurns(20);
			const guidance = sendSteer("guidance");
			await eventLoopTurns(20);
			const pause = request(client, sessionId, "/goal pause");
			await eventLoopTurns(20);
			finish();
			await within(images.entered, "the image's preparation");
			await client.waitFor(
				() => JSON.stringify(client.frames).includes("Goal paused."),
				"the pause while the image is prepared",
				2000,
			);
			images.release();
			for (const prompt of [opened, goal, pause]) {
				expect(resultOf(await within(prompt, "a prompt's end"))).toMatchObject({ stopReason: "end_turn" });
			}
			accepted("v1", await within(guidance, "the message's answer"));
			expect(received(rig)).toEqual(["hi", "guidance"]);
			expect(session.getGoalModeState()?.goal.status).toBe("paused");
		});

		// ---- stop ----

		each("stop: Stop while a message waits", EVERY_ENTRY, async entry => {
			const { rig, client, sessionId, protocol, before, send, images, opened } = await begin(entry);
			const guidance = send("guidance");
			await eventLoopTurns(40);
			await client.notify("session/cancel", { sessionId });
			notDelivered(protocol, await within(guidance, "the message's answer"));
			if (protocol === "v1") expect(resultOf(await opened)).toMatchObject({ stopReason: "cancelled" });
			else await waitForIdle(client, sessionId);

			// Everything up to here happened while the image was held. The next prompt waits for the abort, which waits for it.
			const ask = async (text: string) => {
				const stopped = client.states(sessionId).at(-1)?.index;
				const reply = request(client, sessionId, text);
				await eventLoopTurns(20);
				images.release();
				const response = await within(reply, "a later prompt's answer");
				if (protocol === "v1") expect(resultOf(response)).toMatchObject({ stopReason: "end_turn" });
				else await waitForIdle(client, sessionId, stopped);
				await eventLoopTurns(40);
			};
			await ask("what is the state?");
			expect(received(rig)).toEqual([...before, "what is the state?"]);
			// Goal commands go through the same waiting line.
			await ask("/goal set Ship feature Z");
			expect(received(rig)).toEqual([...before, "what is the state?", "Ship feature Z"]);
			expect(JSON.stringify(rig.mockCalls)).not.toContain('"guidance"');
		});

		each("stop: Stop in another session of the connection", IDLE_ENTRIES, async entry => {
			// Guards: a Stop in one session rejects, releases or reorders what waits behind a goal command in another.
			const { h, rig, client, sessionId, protocol, send, images } = await begin(entry);
			const dropped = send("what is the state?");
			const created = resultOf(await client.request("session/new", { cwd: h.cwd, mcpServers: [] }));
			const other = String(created.sessionId);
			const goal = request(client, other, `/goal set ${OBJECTIVE}`, IMAGE);
			await client.waitFor(() => images.held() === 2, "both objectives in preparation");
			// A message started too early can park unseen until the goal's turn is live, so watch the waiting line itself.
			const line = { joined: 0, started: 0 };
			const add = ClientInputQueue.prototype.add;
			const spy = vi.spyOn(ClientInputQueue.prototype, "add").mockImplementation(function <T>(
				this: ClientInputQueue,
				...[kind, run]: Parameters<typeof add<T>>
			) {
				line.joined++;
				return add.call(this, kind, input => {
					line.started++;
					return run(input);
				}) as Promise<T>;
			});
			teardown.unshift(async () => spy.mockRestore());
			const waiting = ["guidance", "more"].map(text =>
				protocol === "v1"
					? client.request("_session/steering", { sessionId: other, prompt: [{ type: "text", text }] })
					: request(client, other, text),
			);
			let answered = 0;
			for (const reply of waiting) void reply.then(() => answered++);
			await client.waitFor(() => line.joined === 2, "both messages in the waiting line");

			await client.notify("session/cancel", { sessionId });
			notDelivered(protocol, await within(dropped, "the stopped session's answer"));
			await eventLoopTurns(40);
			expect(line.started).toBe(0);
			expect(answered).toBe(0);
			expect(rig.modelCalls).toBe(0);

			images.release();
			for (const reply of waiting) accepted(protocol, await within(reply, "a waiting message's answer"));
			const response = await within(goal, "the end of the other session's goal prompt");
			if (protocol === "v1") expect(resultOf(response)).toMatchObject({ stopReason: "end_turn" });
			else await waitForIdle(client, other);
			await eventLoopTurns(40);
			expect(userTexts(rig.sessionById(sessionId))).toEqual([]);
			expect(userTexts(rig.sessionById(other))).toEqual([OBJECTIVE, "guidance", "more"]);
			expect(received(rig)).toEqual([OBJECTIVE, "guidance", "more"]);
		});

		each("stop: Session closed while a message waits", EVERY_ENTRY, async entry => {
			const { rig, client, sessionId, protocol, before, send, images } = await begin(entry);
			const guidance = send("guidance");
			await eventLoopTurns(40);
			const closed = client.request("session/close", { sessionId });
			notDelivered(protocol, await within(guidance, "the message's answer"));
			images.release();
			resultOf(await within(closed, "the close"));
			await eventLoopTurns(100);
			expect(received(rig)).toEqual(before);
			expect(rig.modelCalls).toBe(before.length);
		});

		it("goal-first-turn stop: Stop while a message waits for the plan model switch", async () => {
			const h = await createV2WireHarness();
			teardown.push(() => h.close());
			await initialize(h.client);
			const created = resultOf(await h.client.request("session/new", { cwd: h.cwd, mcpServers: [] }));
			const sessionId = String(created.sessionId);
			const session = h.sessions.find(candidate => candidate.sessionId === sessionId)!;
			vi.spyOn(session.settings, "getModelRole").mockReturnValue("plan-model");
			const idle = Promise.withResolvers<void>();
			session.waitForIdleBlocker = () => idle.promise;
			// The switch into Plan waits for a running turn.
			session.isStreaming = true;
			const plan = { sessionId, configId: "mode", type: "id", value: "plan" };
			resultOf(await h.client.request("session/set_config_option", plan));
			session.isStreaming = false;

			const guidance = request(h.client, sessionId, "guidance");
			await eventLoopTurns(10);
			await h.client.notify("session/cancel", { sessionId });
			await eventLoopTurns(10);
			idle.resolve();
			notDelivered("v2", await within(guidance, "the message's answer"));
			await eventLoopTurns(40);
			expect(session.promptCalls).toEqual([]);
		});

		it("goal-first-turn stop: New prompt replaces the running turn while a message waits", async () => {
			const { rig, client, sessionId, send, images, opened } = await begin("a v1 steer");
			const guidance = send("guidance");
			await eventLoopTurns(40);
			const next = request(client, sessionId, "what is the state?");
			notDelivered("v1", await within(guidance, "the message's answer"));
			expect(resultOf(await within(opened, "the replaced prompt's end"))).toMatchObject({ stopReason: "cancelled" });
			images.release();
			expect(resultOf(await within(next, "the new prompt's end"))).toMatchObject({ stopReason: "end_turn" });
			await eventLoopTurns(100);
			expect(received(rig)).toEqual(["hi", "what is the state?"]);
		});

		// ---- dropped ----

		each("dropped: Mode change while a message waits", EVERY_ENTRY, async entry => {
			const { rig, client, sessionId, session, protocol, before, send, images, settle } = await begin(entry);
			const guidance = send("guidance");
			await eventLoopTurns(40);
			if (protocol === "v1") resultOf(await client.request("session/set_mode", { sessionId, modeId: "default" }));
			else {
				const mode = { sessionId, configId: "mode", type: "id", value: "default" };
				resultOf(await client.request("session/set_config_option", mode));
			}
			images.release();
			const { answers, response } = await settle(guidance);
			accepted(protocol, answers[0]!);
			expect(received(rig)).toEqual([...before, "guidance"]);
			if (entry === "a v1 prompt") answeredInside(client, sessionId, response);
			expect(session.getGoalModeState()).toMatchObject({ enabled: false, goal: { status: "paused" } });
		});

		each("dropped: Preparation fails while a message waits", EVERY_ENTRY, async entry => {
			const { rig, client, sessionId, protocol, before, send, images, settle } = await begin(entry, {
				failure: new Error("bad image"),
			});
			const guidance = send("guidance");
			await eventLoopTurns(40);
			images.release();
			const { answers, response } = await settle(guidance);
			accepted(protocol, answers[0]!);
			expect(received(rig)).toEqual([...before, "guidance"]);
			if (entry !== "a v1 prompt") return;
			expect(JSON.stringify(response.error)).toContain("bad image");
			answeredInside(client, sessionId, response);
		});

		each("dropped: Refused first turn while a message waits", IDLE_ENTRIES, async entry => {
			const { rig, client, sessionId, session, protocol, send, images, settle } = await begin(entry);
			vi.spyOn(CostGate.prototype, "check").mockReturnValueOnce({
				spent: 2,
				cap: 1,
				message: "Cost cap reached: test",
			});
			const guidance = send("guidance");
			await eventLoopTurns(40);
			expect(rig.modelCalls).toBe(0);
			images.release();
			const { answers, response } = await settle(guidance);
			accepted(protocol, answers[0]!);
			expect(received(rig)).toEqual(["guidance"]);
			expect(userTexts(session)).toEqual(["guidance"]);
			if (protocol === "v2") return;
			expect(JSON.stringify(response.error)).toContain("Cost cap reached: test");
			answeredInside(client, sessionId, response);
		});

		each("dropped: Pause before the preparation fails", IDLE_ENTRIES, async entry => {
			const { rig, client, session, send, images, settle } = await begin(entry, { failure: new Error("bad image") });
			const pause = send("/goal pause");
			await pauseConfirmed(client);
			// The pause is done and already waits for the prompt's end when the preparation fails.
			await eventLoopTurns(40);
			images.release();
			await settle(pause);
			expect(rig.modelCalls).toBe(0);
			expect(session.getGoalModeState()?.goal.status).toBe("paused");
		});

		// ---- startup ----

		/** Send the objective to an idle session, then `guidance`, and stop while the objective's turn starts up. */
		async function beginStartup(
			entry: Entry,
			options: { duringFirstRun?: (session: AgentSession) => Promise<unknown>; hold?: number[] } = {},
		) {
			const { duringFirstRun } = options;
			const { protocol } = ENTRIES[entry];
			const entered = Promise.withResolvers<void>();
			const gate = Promise.withResolvers<void>();
			teardown.unshift(async () => gate.resolve());
			let holdStart = !duringFirstRun;
			const onTurnStart = async () => {
				if (!holdStart) return;
				holdStart = false;
				entered.resolve();
				await gate.promise;
			};
			const hold = options.hold ?? (duringFirstRun ? [0] : []);
			const started = await (protocol === "v1" ? startRealV1 : startReal)({ onTurnStart, hold });
			const { rig, client, sessionId, session } = started;
			if (duringFirstRun) {
				const first = request(client, sessionId, "hi");
				await rig.gate(0).reached.promise;
				await duringFirstRun(session);
				rig.gate(0).release.resolve();
				resultOf(await within(first, "the first run"));
				await client.waitFor(() => !session.isStreaming, "the end of the first run");
				await eventLoopTurns(40);
				holdStart = true;
			}
			const send = (text: string): Promise<RawAcpResponse> =>
				protocol === "v1"
					? client.request("_session/steering", { sessionId, prompt: [{ type: "text", text }] })
					: request(client, sessionId, text);
			const opened = request(client, sessionId, `/goal set ${OBJECTIVE}`);
			await within(entered.promise, "the start of the objective's turn");
			const guidance = send("guidance");
			await eventLoopTurns(40);
			/** Let the turn start, then wait for the end of all work. */
			const finish = async () => {
				await eventLoopTurns(40);
				gate.resolve();
				accepted(protocol, await within(guidance, "the answer to the message"));
				const response = await within(opened, "the end of the command's prompt");
				await client.waitFor(
					() => !session.isStreaming && (protocol === "v1" || client.states(sessionId).at(-1)?.state === "idle"),
					"the end of all work",
					3000,
				);
				await eventLoopTurns(40);
				return response;
			};
			return { ...started, protocol, send, finish, startTurn: gate.resolve };
		}

		const MEMORY_CHANGE = "A recalled memory changed.";

		/** A memory backend with a changed recall to report. It does so once, when the prompt that carries it is committed. */
		function reportMemoryChange() {
			let reported = false;
			vi.spyOn(memoryBackend, "resolveMemoryBackend").mockResolvedValue({
				...offBackend,
				async beforeAgentStartPrompt(_session, prompt) {
					if (reported || prompt === "hi") return undefined;
					return {
						notice: { content: MEMORY_CHANGE, details: { scope: "test", memories: [] } },
						commit: () => (reported = true),
						withdraw: () => {
							reported = false;
						},
					};
				},
			});
		}

		/** Everything the model was given with its latest call. */
		const lastContext = (rig: RealSessionRig) => JSON.stringify(rig.mockCalls.flat().at(-1)?.context.messages);

		each("startup: Pause while the first turn starts", IDLE_ENTRIES, async entry => {
			// Only the objective is called off: what was to accompany its turn still reaches the model, once.
			const NOTE = "a note for the next turn";
			reportMemoryChange();
			const { rig, client, sessionId, session, send, finish } = await beginStartup(entry, {
				duringFirstRun: running =>
					running.sendCustomMessage(
						{ customType: "note", content: NOTE, display: false },
						{ deliverAs: "nextTurn" },
					),
			});
			void send("/goal pause");
			await pauseConfirmed(client);
			const response = await finish();
			expect(response.error).toBeUndefined();
			expect(received(rig)).toEqual(["hi", "guidance"]);
			expect(userTexts(session)).toEqual(["hi", "guidance"]);
			expect(session.getGoalModeState()?.goal.status).toBe("paused");
			expect(lastContext(rig)).toContain(MEMORY_CHANGE);

			resultOf(await within(request(client, sessionId, "more"), "the next prompt"));
			await client.waitFor(() => received(rig).includes("more") && !session.isStreaming, "the next prompt's turn");
			const delivered = lastContext(rig);
			expect(delivered.split(NOTE)).toHaveLength(2);
			expect(delivered.split(MEMORY_CHANGE)).toHaveLength(2);
		});

		each("startup: Drop while the first turn starts", IDLE_ENTRIES, async entry => {
			const { rig, client, session, send, finish } = await beginStartup(entry);
			void send("/goal drop");
			await client.waitFor(() => JSON.stringify(client.frames).includes("Goal dropped."), "the drop's confirmation");
			const response = await finish();
			expect(response.error).toBeUndefined();
			expect(received(rig)).toEqual(["guidance"]);
			expect(userTexts(session)).toEqual(["guidance"]);
		});

		each("startup: Replacement while the first turn starts", IDLE_ENTRIES, async entry => {
			const { rig, client, session, send, finish } = await beginStartup(entry);
			void send("/goal set Ship feature Z");
			await client.waitFor(() => session.getGoalModeState()?.goal.objective === "Ship feature Z", "the new goal");
			const response = await finish();
			expect(response.error).toBeUndefined();
			expect(received(rig)).toEqual(["Ship feature Z", "guidance"]);
			expect(userTexts(session)).toEqual(["Ship feature Z", "guidance"]);
		});

		each("startup: Mode change while the first turn starts", IDLE_ENTRIES, async entry => {
			const { rig, client, sessionId, session, protocol, finish } = await beginStartup(entry);
			if (protocol === "v1") resultOf(await client.request("session/set_mode", { sessionId, modeId: "default" }));
			else {
				const mode = { sessionId, configId: "mode", type: "id", value: "default" };
				resultOf(await client.request("session/set_config_option", mode));
			}
			const response = await finish();
			expect(response.error).toBeUndefined();
			expect(received(rig)).toEqual(["guidance"]);
			expect(session.getGoalModeState()).toMatchObject({ enabled: false, goal: { status: "paused" } });
		});

		each("withdrawn: Pause while the first turn waits for another turn to end", IDLE_ENTRIES, async entry => {
			const { rig, client, session, send, startTurn, finish } = await beginStartup(entry, { hold: [0] });
			// A turn of the agent's own claims the agent while the objective's turn is set up.
			session.queueDeferredMessage({
				role: "custom",
				customType: "background",
				content: "background work",
				display: false,
				attribution: "agent",
				timestamp: Date.now(),
			});
			await within(rig.gate(0).reached.promise, "the other turn");
			startTurn();
			await eventLoopTurns(40);
			void send("/goal pause");
			await pauseConfirmed(client);
			rig.gate(0).release.resolve();
			const response = await finish();
			expect(response.error).toBeUndefined();
			expect(received(rig)).toEqual(["guidance"]);
			expect(userTexts(session)).toEqual(["guidance"]);
		});

		each("withdrawn: Memory is switched off before the next turn", IDLE_ENTRIES, async entry => {
			// What one memory store reported does not reach a turn that runs without it.
			reportMemoryChange();
			const { rig, client, send, finish } = await beginStartup(entry);
			void send("/goal pause");
			await pauseConfirmed(client);
			vi.spyOn(memoryBackend, "resolveMemoryBackend").mockResolvedValue(offBackend);
			await finish();
			expect(received(rig)).toEqual(["guidance"]);
			expect(lastContext(rig)).not.toContain(MEMORY_CHANGE);
		});

		// ---- joined ----

		for (const { later, reaches } of [
			{ later: "/goal pause", reaches: ["guidance"] },
			{ later: "/goal set Ship feature Z", reaches: ["Ship feature Z", "guidance"] },
		]) {
			const effect = (client: RawAcpClient, session: AgentSession) =>
				client.waitFor(
					() =>
						later === "/goal pause"
							? JSON.stringify(client.frames).includes("Goal paused.")
							: session.getGoalModeState()?.goal.objective === "Ship feature Z",
					"the later command's effect before the first turn",
				);

			it(`goal-first-turn joined: New goal prompt while the first turn starts (${later})`, async () => {
				const { rig, client, sessionId, session, finish } = await beginStartup("a v1 prompt");
				const second = request(client, sessionId, later);
				await effect(client, session);
				expect(resultOf(await finish())).toMatchObject({ stopReason: "end_turn" });
				expect(resultOf(await within(second, "the new prompt's end"))).toMatchObject({ stopReason: "end_turn" });
				expect(received(rig)).toEqual(reaches);
			});

			it(`goal-first-turn joined: New goal prompt while a steered objective waits in a running turn (${later})`, async () => {
				const { rig, client, sessionId, session, send, images, settle } = await begin("a v1 steer");
				const guidance = send("guidance");
				await eventLoopTurns(20);
				const second = request(client, sessionId, later);
				await effect(client, session);
				await eventLoopTurns(20);
				images.release();
				const { answers, response } = await settle(guidance, second);
				accepted("v1", answers[0]!);
				expect(resultOf(answers[1]!)).toMatchObject({ stopReason: "end_turn" });
				expect(resultOf(response)).toMatchObject({ stopReason: "end_turn" });
				expect(received(rig)).toEqual(["hi", ...reaches]);
			});
		}

		// ---- echo ----

		each("echo: Waiting message is answered before it is echoed", V2_ENTRIES, async entry => {
			// Guards: the client sees the message under an id it was not told yet.
			const { client, sessionId, send, images, settle } = await begin(entry);
			const guidance = send("guidance");
			await eventLoopTurns(40);
			images.release();
			const { answers } = await settle(guidance);
			const messageId = messageIdOf(answers[0]!);
			const echoes = userMessages(client, sessionId).filter(message => message.messageId === messageId);
			expect(echoes).toHaveLength(1);
			expect(echoes[0]!.index).toBeGreaterThan(answers[0]!.index);
		});
	});

	it("goal-command resume: Resume over protocol v2 after a Stop", async () => {
		const job = backgroundJobTool();
		const { rig, client, sessionId, session } = await startReal({
			hold: [0],
			asyncJobManager: job.manager,
			agentId: "AcpOwner",
			tools: [job.tool],
			// Call 0 is the stopped turn; the resumed turn (call 1) starts the job.
			script: { 1: { content: [{ type: "toolCall", id: "call-job", name: "startjob", arguments: {} }] } },
		});
		await sendPrompt(client, sessionId, "/goal Ship feature X");
		await rig.gate(0).reached.promise;
		await client.waitFor(() => userTexts(session).length === 1, "the objective's transcript entry");
		await client.notify("session/cancel", { sessionId });
		await waitForIdle(client, sessionId);
		await client.waitFor(() => session.getGoalModeState()?.goal.status === "paused", "the goal's pause");
		const stopped = client.states(sessionId).at(-1)!;

		messageIdOf(await sendPrompt(client, sessionId, "/goal resume"));
		await waitForIdle(client, sessionId, stopped.index);
		const resumed = client.states(sessionId).at(-1)!;
		const streamed = agentChunkTexts(client, sessionId).filter(chunk => chunk.index > stopped.index);
		expect(streamed.map(chunk => chunk.text)).toEqual(expect.arrayContaining(["Goal mode resumed.", "reply 2"]));
		const calls = rig.modelCalls;

		job.finish("JOB RESULT");
		await settleOwnedJobs(session, job.manager);
		await waitForIdle(client, sessionId, resumed.index);
		expect(rig.modelCalls).toBeGreaterThan(calls);
		expect(JSON.stringify(rig.mockCalls[0]![calls]!.context.messages)).toContain("JOB RESULT");
		expect(userTexts(session)).toEqual(["Ship feature X"]);
	});
});

// ---------------------------------------------------------------------------
// Plan 6: requires_action
// ---------------------------------------------------------------------------

describe("requires_action (plan 6)", () => {
	interface PendingPermission {
		answer: PromiseWithResolvers<unknown>;
		requests: unknown[];
		onRequest: (method: string, params: unknown) => Promise<unknown>;
	}

	function pendingPermission(outcome: (params: unknown) => unknown): PendingPermission {
		const answer = Promise.withResolvers<unknown>();
		const requests: unknown[] = [];
		return {
			answer,
			requests,
			onRequest: async (method, params) => {
				if (method !== "session/request_permission") throw new Error(`unexpected agent request ${method}`);
				requests.push(params);
				await answer.promise;
				return { outcome: outcome(params) };
			},
		};
	}

	const allow = (params: unknown) => ({ outcome: "selected", optionId: allowOnceOptionId(params) });

	it("reports requires_action while a permission is pending and running once it is answered", async () => {
		// Guards: the client shows a spinner while the agent silently waits for the user.
		const permission = pendingPermission(allow);
		const bash = fakeBashTool();
		const { client, sessionId } = await startReal(
			{ tools: [bash], script: { 0: BASH_CALL }, approvalMode: "write" },
			permission.onRequest,
		);
		await sendPrompt(client, sessionId, "run it");
		await client.waitFor(c => c.states(sessionId).some(s => s.state === "requires_action"), "requires_action");
		expect(client.states(sessionId).at(-1)?.state).toBe("requires_action");
		const request = client.agentRequests().find(frame => frame.method === "session/request_permission")!;
		const params = request.params;
		expect(isRecord(params) && typeof params.title === "string" && params.title.length > 0).toBe(true);
		expect(isRecord(params) && isRecord(params.subject) && params.subject.type).toBe("tool_call");

		const pendingIndex = client.states(sessionId).at(-1)!.index;
		permission.answer.resolve(undefined);
		await waitForIdle(client, sessionId);
		const after = client.states(sessionId).filter(state => state.index > pendingIndex);
		expect(after[0]).toMatchObject({ state: "running" });
		expect(after.at(-1)).toMatchObject({ state: "idle", stopReason: "end_turn" });
		expect(bash.executeCalls).toBe(1);
	});

	it.each([
		["allow_once", 1],
		["reject_once", 0],
	] as const)(
		"an ordinary bash request offers the four session options, and %s decides the call",
		async (optionId, runs) => {
			// Guards: the gate's prompt reaches a v2 client with the TUI title and choices, and the choice decides the call.
			const permission = pendingPermission(() => ({ outcome: "selected", optionId }));
			const bash = fakeBashTool();
			const { client, sessionId } = await startReal(
				{ tools: [bash], script: { 0: BASH_CALL }, approvalMode: "write" },
				permission.onRequest,
			);
			await sendPrompt(client, sessionId, "run it");
			await client.waitFor(() => permission.requests.length > 0, "permission request");
			const params = permission.requests[0];
			if (!isRecord(params) || !Array.isArray(params.options)) throw new Error("expected permission options");
			expect(params.options.map(option => (isRecord(option) ? option.optionId : undefined))).toEqual([
				"allow_once",
				"allow_always",
				"reject_once",
				"reject_always",
			]);
			expect(params.title).toBe("Allow tool: bash");
			permission.answer.resolve(undefined);
			await waitForIdle(client, sessionId);
			expect(bash.executeCalls).toBe(runs);
			expect(client.schemaIssues).toEqual([]);
		},
	);

	it("reports a cancelled permission answer as a cancelled call, not a denial", async () => {
		// Guards: a v2 `cancelled` outcome folded into reject_once surfaces as "denied by user".
		const permission = pendingPermission(() => ({ outcome: "cancelled" }));
		const bash = fakeBashTool();
		const { client, sessionId } = await startReal(
			{ tools: [bash], script: { 0: BASH_CALL }, approvalMode: "write" },
			permission.onRequest,
		);
		await sendPrompt(client, sessionId, "run it");
		await client.waitFor(() => permission.requests.length > 0, "permission request");
		permission.answer.resolve(undefined);
		await waitForIdle(client, sessionId);
		expect(bash.executeCalls).toBe(0);
		const callUpdates = client
			.updates(sessionId)
			.map(frame => frame.update)
			.filter(update => isRecord(update) && update.toolCallId === "call-bash");
		expect(JSON.stringify(callUpdates)).toContain("Permission request cancelled");
		expect(client.schemaIssues).toEqual([]);
	});

	it("sends a v2 elicitation/create for a tool question, reports requires_action while open, and returns the answer", async () => {
		// Guards: a v2 client that negotiated elicitation.form never gets the question (UI disabled) or gets a v1-shaped one.
		const toolUi: { current?: ExtensionUIContext } = {};
		const answers: boolean[] = [];
		const asker: AgentTool = {
			name: "asker",
			label: "asker",
			description: "Asks the user to confirm",
			parameters: type({}),
			async execute() {
				const confirmed = (await toolUi.current?.confirm("Proceed?", "This is irreversible.")) ?? "no ui";
				answers.push(confirmed === true);
				return { content: [{ type: "text" as const, text: String(confirmed) }] };
			},
		};
		const answer = Promise.withResolvers<void>();
		const requests: unknown[] = [];
		const { client, sessionId } = await startReal(
			{
				tools: [asker],
				toolUi,
				script: { 0: { content: [{ type: "toolCall", id: "call-ask", name: "asker", arguments: {} }] } },
			},
			async (method, params) => {
				if (method !== "elicitation/create") throw new Error(`unexpected agent request ${method}`);
				requests.push(params);
				await answer.promise;
				return { action: "accept", content: { value: true } };
			},
			{ elicitation: { form: {} } },
		);
		await sendPrompt(client, sessionId, "ask me");
		await client.waitFor(c => c.states(sessionId).some(s => s.state === "requires_action"), "requires_action");
		expect(requests).toHaveLength(1);
		expect(requests[0]).toMatchObject({
			mode: "form",
			sessionId,
			requestedSchema: { type: "object", properties: { value: { type: "boolean" } }, required: ["value"] },
		});
		expect(client.states(sessionId).at(-1)?.state).toBe("requires_action");
		// The outbound request was validated against the alpha.9 request schema by the harness.
		expect(client.agentRequests().some(frame => frame.method === "elicitation/create")).toBe(true);
		expect(client.schemaIssues).toEqual([]);

		answer.resolve();
		await waitForIdle(client, sessionId);
		expect(answers).toEqual([true]);
		expect(client.states(sessionId).map(state => state.state)).toEqual([
			"running",
			"requires_action",
			"running",
			"idle",
		]);
	});

	it("ask free text: a v2 client's select value outside the options reaches the tool as free text", async () => {
		// Guards: a v2 client that folds the `__other` companion into the select returns the typed text as `q0`.
		const toolUi: { current?: ExtensionUIContext } = {};
		const answers: ExtensionAskDialogResult[] = [];
		const asker: AgentTool = {
			name: "asker",
			label: "asker",
			description: "Asks the user a question",
			parameters: type({}),
			async execute() {
				const result = await toolUi.current?.askDialog?.([
					{ id: "proof", question: "How?", options: [{ label: "A" }, { label: "B" }] },
				]);
				if (result) answers.push(result);
				return { content: [{ type: "text" as const, text: "asked" }] };
			},
		};
		const requests: unknown[] = [];
		const { client, sessionId } = await startReal(
			{
				tools: [asker],
				toolUi,
				script: { 0: { content: [{ type: "toolCall", id: "call-ask", name: "asker", arguments: {} }] } },
			},
			async (method, params) => {
				if (method !== "elicitation/create") throw new Error(`unexpected agent request ${method}`);
				requests.push(params);
				return { action: "accept", content: { q0: "typed text" } };
			},
			{ elicitation: { form: {} } },
		);
		await sendPrompt(client, sessionId, "ask me");
		await waitForIdle(client, sessionId);

		expect(requests).toHaveLength(1);
		const request = requests[0];
		const requestedSchema = isRecord(request) ? request.requestedSchema : undefined;
		if (!isRecord(requestedSchema) || !isRecord(requestedSchema.properties)) {
			throw new Error("expected a form elicitation with requestedSchema.properties");
		}
		expect(Object.keys(requestedSchema.properties)).toEqual(["q0", "q0__other"]);
		expect(requestedSchema.properties.q0__other).toEqual({ type: "string", title: "Other (type your own)" });
		expect(requestedSchema.required ?? []).not.toContain("q0__other");
		expect(answers).toHaveLength(1);
		expect(answers[0]?.kind === "submit" ? answers[0].results[0] : undefined).toMatchObject({
			selectedOptions: [],
			customInput: "typed text",
		});
		expect(client.schemaIssues).toEqual([]);
	});

	it("counts a plan-approval elicitation as an open interaction, live and on resume", async () => {
		// Guards: the v2 plan approval waits on the client but the aggregate state stays `running`.
		const approval = Promise.withResolvers<void>();
		const { h, rig, client, sessionId, session } = await startReal(
			{ hold: [0] },
			async method => {
				if (method !== "elicitation/create") throw new Error(`unexpected agent request ${method}`);
				await approval.promise;
				return { action: "cancel" };
			},
			{ elicitation: { form: {} } },
		);
		resultOf(
			await client.request("session/set_config_option", { sessionId, configId: "mode", type: "id", value: "plan" }),
		);
		await sendPrompt(client, sessionId, "plan it");
		await client.waitFor(() => rig.modelCalls === 1, "held model call");
		const handler = session.peekPlanProposalHandler();
		if (!handler) throw new Error("expected a plan proposal handler in plan mode");
		const proposal = handler(
			{ planFilePath: "local://words-counter-plan.md", planContent: "# Words counter", title: "words-counter" },
			() => true,
		);
		await client.waitFor(c => c.states(sessionId).some(s => s.state === "requires_action"), "requires_action");
		const base = client.frames.length;
		const resumed = await client.request("session/resume", { sessionId, cwd: h.cwd });
		resultOf(resumed);
		const snapshot = client.states(sessionId).filter(state => state.index >= base && state.index < resumed.index);
		expect(snapshot.at(-1)).toMatchObject({ state: "requires_action" });

		const pendingIndex = client.states(sessionId).at(-1)!.index;
		approval.resolve();
		await proposal;
		await client.waitFor(
			c => c.states(sessionId).some(s => s.index > pendingIndex && s.state === "running"),
			"running after the answer",
		);
		expect(client.schemaIssues).toEqual([]);
		rig.gate(0).release.resolve();
		await waitForIdle(client, sessionId);
	});

	it("snapshots requires_action when a session is resumed while its permission is pending", async () => {
		// Guards: a client that reconnects mid-permission sees `idle` and never learns it must act.
		const permission = pendingPermission(allow);
		const { h, client, sessionId } = await startReal(
			{ tools: [fakeBashTool()], script: { 0: BASH_CALL }, approvalMode: "write" },
			permission.onRequest,
		);
		await sendPrompt(client, sessionId, "run it");
		await client.waitFor(c => c.states(sessionId).some(s => s.state === "requires_action"), "requires_action");
		const base = client.frames.length;

		const resumed = await client.request("session/resume", { sessionId, cwd: h.cwd });
		resultOf(resumed);
		const snapshot = client.states(sessionId).filter(state => state.index >= base && state.index < resumed.index);
		expect(snapshot.at(-1)).toMatchObject({ state: "requires_action" });

		permission.answer.resolve(undefined);
		await waitForIdle(client, sessionId);
	});

	it("treats an unknown permission outcome as a rejection (PORT)", async () => {
		// Guards: a malformed client answer executes the gated tool.
		const permission = pendingPermission(() => ({ outcome: "bogus" }));
		const bash = fakeBashTool();
		const { client, sessionId } = await startReal(
			{ tools: [bash], script: { 0: BASH_CALL }, approvalMode: "write" },
			permission.onRequest,
		);
		await sendPrompt(client, sessionId, "run it");
		await client.waitFor(c => c.states(sessionId).some(s => s.state === "requires_action"), "requires_action");
		permission.answer.resolve(undefined);
		await waitForIdle(client, sessionId);
		expect(bash.executeCalls).toBe(0);
	});

	it("stays running while another tool still runs, then reports requires_action, then running once answered", async () => {
		// Guards: an open permission flips the aggregate state although a sibling tool is still progressing.
		const permission = pendingPermission(allow);
		const bash = fakeBashTool();
		const slowGate = Promise.withResolvers<void>();
		const slowStarted = Promise.withResolvers<void>();
		const slow: AgentTool = {
			name: "slow",
			label: "slow",
			description: "Slow tool",
			approval: "read",
			parameters: type({}),
			async execute() {
				slowStarted.resolve();
				await slowGate.promise;
				return { content: [{ type: "text" as const, text: "done" }] };
			},
		};
		const script: MockResponse = {
			content: [
				{ type: "toolCall", id: "call-bash", name: "bash", arguments: { command: "echo hi" } },
				{ type: "toolCall", id: "call-slow", name: "slow", arguments: {} },
			],
		};
		const { client, sessionId } = await startReal(
			{ tools: [bash, slow], script: { 0: script }, approvalMode: "write" },
			permission.onRequest,
		);
		await sendPrompt(client, sessionId, "run both");
		await slowStarted.promise;
		await client.waitFor(() => permission.requests.length > 0, "permission request");
		await eventLoopTurns(20);
		expect(stateNames(client, sessionId)).not.toContain("requires_action");

		slowGate.resolve();
		await client.waitFor(c => c.states(sessionId).some(s => s.state === "requires_action"), "requires_action");
		const pendingIndex = client.states(sessionId).at(-1)!.index;
		permission.answer.resolve(undefined);
		await waitForIdle(client, sessionId);
		const after = client.states(sessionId).filter(state => state.index > pendingIndex);
		expect(after[0]).toMatchObject({ state: "running" });
		expect(after.at(-1)).toMatchObject({ state: "idle", stopReason: "end_turn" });
	});

	it("reevaluates on every interaction change when two tools wait on separate permissions", async () => {
		// Guards: the aggregate state only follows the 0→1 and 1→0 interaction boundaries, so answering one of two
		// pending permissions leaves `requires_action` visible while that tool progresses.
		const requests: { answer: PromiseWithResolvers<unknown>; params: unknown }[] = [];
		const onRequest = async (method: string, params: unknown): Promise<unknown> => {
			if (method !== "session/request_permission") throw new Error(`unexpected agent request ${method}`);
			const answer = Promise.withResolvers<unknown>();
			requests.push({ answer, params });
			await answer.promise;
			return { outcome: allow(params) };
		};
		const bashGate = Promise.withResolvers<void>();
		const bash = fakeBashTool();
		const gatedExecute = bash.execute.bind(bash);
		bash.execute = async (...args) => {
			await bashGate.promise;
			return await gatedExecute(...args);
		};
		const slowGate = Promise.withResolvers<void>();
		const slowStarted = Promise.withResolvers<void>();
		const slow: AgentTool = {
			name: "slow",
			label: "slow",
			description: "Slow tool",
			approval: "read",
			parameters: type({}),
			async execute() {
				slowStarted.resolve();
				await slowGate.promise;
				return { content: [{ type: "text" as const, text: "done" }] };
			},
		};
		const script: MockResponse = {
			content: [
				{ type: "toolCall", id: "call-a", name: "bash", arguments: { command: "echo a" } },
				{ type: "toolCall", id: "call-b", name: "bash", arguments: { command: "echo b" } },
				{ type: "toolCall", id: "call-c", name: "slow", arguments: {} },
			],
		};
		const { h, client, sessionId } = await startReal(
			{ tools: [bash, slow], script: { 0: script }, approvalMode: "write" },
			onRequest,
		);
		await sendPrompt(client, sessionId, "run three");
		await slowStarted.promise;
		await client.waitFor(() => requests.length === 2, "both permission requests");
		await eventLoopTurns(20);
		// C still runs: two open permissions do not make the aggregate wait on the client.
		expect(stateNames(client, sessionId)).not.toContain("requires_action");

		/** Resumes the session and returns the snapshot `state_update` that precedes the resume response. */
		const snapshotNow = async () => {
			const base = client.frames.length;
			const resumed = await client.request("session/resume", { sessionId, cwd: h.cwd });
			resultOf(resumed);
			return client.states(sessionId).filter(state => state.index >= base && state.index < resumed.index);
		};

		slowGate.resolve();
		await client.waitFor(c => c.states(sessionId).some(s => s.state === "requires_action"), "requires_action");
		expect((await snapshotNow()).at(-1)).toMatchObject({ state: "requires_action" });

		// A is answered and executes (held by the gate) while B still waits: the aggregate progresses again.
		const countBefore = client.states(sessionId).length;
		requests[0]!.answer.resolve(undefined);
		await client.waitFor(
			c =>
				c
					.states(sessionId)
					.slice(countBefore)
					.some(s => s.state === "running"),
			"running",
		);
		await eventLoopTurns(20);
		expect(
			client
				.states(sessionId)
				.slice(countBefore)
				.map(s => s.state),
		).not.toContain("requires_action");
		expect((await snapshotNow()).at(-1)).toMatchObject({ state: "running" });

		requests[1]!.answer.resolve(undefined);
		bashGate.resolve();
		await waitForIdle(client, sessionId);
		expect(client.states(sessionId).at(-1)).toMatchObject({ state: "idle", stopReason: "end_turn" });
	});

	it("snapshots the settled state when resumed between an interaction opening and its settle callback", async () => {
		// Guards: a resume in the settle window announces `requires_action` while the live stream still says `running`,
		// exposing the transient blocked state the settle delay exists to hide (sibling starts not yet delivered).
		const permission = pendingPermission(allow);
		const slowGate = Promise.withResolvers<void>();
		const slow: AgentTool = {
			name: "slow",
			label: "slow",
			description: "Slow tool",
			approval: "read",
			parameters: type({}),
			async execute() {
				await slowGate.promise;
				return { content: [{ type: "text" as const, text: "done" }] };
			},
		};
		const script: MockResponse = {
			content: [
				{ type: "toolCall", id: "call-bash", name: "bash", arguments: { command: "echo hi" } },
				{ type: "toolCall", id: "call-slow", name: "slow", arguments: {} },
			],
		};
		// Hold the settle callback and the sibling `tool_execution_start` deliveries so the window is deterministic.
		const settleCallbacks: Array<() => void> = [];
		const realSetTimeout = globalThis.setTimeout;
		vi.spyOn(globalThis, "setTimeout").mockImplementation(((handler: () => void, ms?: number) => {
			if (typeof handler === "function" && new Error().stack?.includes("#reevaluateState")) {
				settleCallbacks.push(handler);
				return realSetTimeout(() => {}, 0);
			}
			return realSetTimeout(handler, ms);
		}) as unknown as typeof setTimeout);
		const holdToolStarts = Promise.withResolvers<void>();
		const { h, client, sessionId } = await startReal(
			{ tools: [fakeBashTool(), slow], script: { 0: script }, holdToolStarts, approvalMode: "write" },
			permission.onRequest,
		);
		await sendPrompt(client, sessionId, "run both");
		await client.waitFor(() => permission.requests.length > 0, "permission request");
		expect(settleCallbacks.length).toBeGreaterThan(0);

		const base = client.frames.length;
		const resumed = await client.request("session/resume", { sessionId, cwd: h.cwd });
		resultOf(resumed);
		const snapshot = client.states(sessionId).filter(state => state.index >= base && state.index < resumed.index);
		expect(snapshot.at(-1)).toMatchObject({ state: "running" });

		holdToolStarts.resolve();
		await eventLoopTurns(20);
		for (const callback of settleCallbacks) callback();
		await eventLoopTurns(20);
		expect(stateNames(client, sessionId)).not.toContain("requires_action");
		permission.answer.resolve(undefined);
		slowGate.resolve();
		await waitForIdle(client, sessionId);
		expect(stateNames(client, sessionId)).not.toContain("requires_action");
	});
});

// ---------------------------------------------------------------------------
// Plan 8: identity across resume
// ---------------------------------------------------------------------------

describe("identity across resume (plan 8)", () => {
	/** Two identical same-millisecond prompts on a real file-backed session; returns the ids the client received. */
	async function seedTwoIdenticalPrompts() {
		const started = await startReal({ hold: [0] });
		const { rig, client, sessionId, session } = started;
		const now = vi.spyOn(Date, "now").mockReturnValue(1_800_000_000_000);
		const first = messageIdOf(await sendPrompt(client, sessionId, "same words"));
		const secondPending = sendPrompt(client, sessionId, "same words");
		await eventLoopTurns(10);
		rig.gate(0).release.resolve();
		const second = messageIdOf(await secondPending);
		now.mockRestore();
		await waitForIdle(client, sessionId);
		await session.sessionManager.flush();
		return { ...started, ids: [first, second] };
	}

	it("gives two identical same-millisecond prompts two entries and two distinct messageIds", async () => {
		// Guards: dedup of a pending submission drops the second prompt and its acknowledgement.
		const { ids, session } = await seedTwoIdenticalPrompts();
		expect(ids[0]).not.toBe(ids[1]);
		expect(userEntryIds(session)).toEqual(ids);
	});

	it("replays both messages with the live ids after a reload when replayFrom is start", async () => {
		// Guards: replayed ids differ from live ids, so a client cannot match its own transcript after reconnect.
		const { ids, sessionId, h } = await seedTwoIdenticalPrompts();
		const reconnected = await h.reconnect();
		await initialize(reconnected);
		resultOf(
			await reconnected.request("session/resume", {
				sessionId,
				cwd: h.cwd,
				replayFrom: { type: "start" },
			}),
		);
		const replayed = userMessages(reconnected, sessionId);
		expect(replayed.map(message => message.messageId)).toEqual(ids);
		expect(replayed.map(message => message.text)).toEqual(["same words", "same words"]);
		// Guards: replay spells user messages as chunks while the live echo is one `user_message`.
		const kinds = reconnected.updates(sessionId).map(entry => kindOf(entry.update));
		expect(kinds.filter(kind => kind === "user_message")).toHaveLength(2);
		expect(kinds).not.toContain("user_message_chunk");
	});

	it("sends only the state snapshot when resume has no cursor", async () => {
		// Guards: every reconnect re-streams the whole transcript.
		const { sessionId, h } = await seedTwoIdenticalPrompts();
		const reconnected = await h.reconnect();
		await initialize(reconnected);
		resultOf(await reconnected.request("session/resume", { sessionId, cwd: h.cwd }));
		const kinds = reconnected.updates(sessionId).map(entry => kindOf(entry.update));
		expect(kinds).not.toContain("user_message");
		expect(kinds).not.toContain("user_message_chunk");
		expect(kinds).not.toContain("agent_message_chunk");
		expect(reconnected.states(sessionId).at(-1)).toMatchObject({ state: "idle" });
	});

	it("rejects an unknown replayFrom cursor with -32602", async () => {
		// Guards: an unsupported cursor silently replays from the start (or nothing).
		const { sessionId, h } = await seedTwoIdenticalPrompts();
		const reconnected = await h.reconnect();
		await initialize(reconnected);
		const response = await reconnected.request("session/resume", {
			sessionId,
			cwd: h.cwd,
			replayFrom: { type: "_custom" },
		});
		expect(errorCode(response)).toBe(-32602);
	});
});

// ---------------------------------------------------------------------------
// Plan 9: auth
// ---------------------------------------------------------------------------

describe("auth (plan 9)", () => {
	it("advertises the terminal method only to a client with capabilities.auth.terminal", async () => {
		// Guards: clients that cannot open a terminal are offered a method they cannot run.
		const h = await createV2WireHarness();
		teardown.push(() => h.close());
		const without = await initialize(h.client);
		expect(JSON.stringify(without.authMethods)).not.toContain('"terminal"');

		const second = await h.reconnect();
		const withTerminal = await initialize(second, { auth: { terminal: {} } });
		expect(withTerminal.authMethods).toContainEqual(
			expect.objectContaining({ methodId: "terminal", type: "terminal", args: ["--acp-terminal-auth"] }),
		);
		expect(withTerminal.authMethods).toContainEqual(expect.objectContaining({ methodId: "agent", type: "agent" }));
	});

	it("leaves the credential store byte-identical on logout", async () => {
		// Guards: auth/logout wipes the user's shared provider credentials.
		const h = await createV2WireHarness();
		teardown.push(() => h.close());
		const dbPath = getAgentDbPath(h.agentDir);
		const storage = await AuthStorage.create(dbPath);
		await storage.credentials.set("anthropic", { type: "api_key", key: "sk-keep-me" });
		storage.close();
		const before = fs.readFileSync(dbPath);
		expect(path.dirname(dbPath).startsWith(h.root)).toBe(true);

		await initialize(h.client);
		const logout = resultOf(await h.client.request("auth/logout", {}));
		expect(logout).toEqual({ _meta: { omp: { credentialsRetained: true } } });
		expect(Buffer.compare(before, fs.readFileSync(dbPath))).toBe(0);
	});

	it("rejects an unknown login method and accepts the agent method (PORT)", async () => {
		// Guards: a bogus method id looks authenticated and fails later as a model error.
		const h = await createV2WireHarness();
		teardown.push(() => h.close());
		await initialize(h.client);
		expect((await h.client.request("auth/login", { methodId: "nope" })).error).toBeDefined();
		expect((await h.client.request("auth/login", { methodId: "agent" })).error).toBeUndefined();
	});
});

// ---------------------------------------------------------------------------
// Plan 10: resource links (v2 side)
// ---------------------------------------------------------------------------

describe("resource links (plan 10)", () => {
	it("forwards a resource_link uri to the model", async () => {
		// Guards: the link's title replaces its uri, so the model never learns which file the user attached.
		const { rig, client, sessionId } = await startReal();
		const response = await client.request("session/prompt", {
			sessionId,
			prompt: [{ type: "resource_link", name: "n", title: "t", uri: "file:///x" }],
		});
		messageIdOf(response);
		await waitForIdle(client, sessionId);
		const seen = rig.mockCalls.flat().map(call => JSON.stringify(call.context.messages));
		expect(seen.some(messages => messages.includes("file:///x"))).toBe(true);
	});
});

describe("tool progress updates", () => {
	it("tool progress updates: v2 progress frames carry no rawOutput and unchanged ones are sent once", async () => {
		// Guards: a v2 client receives every repeated progress tick, each carrying the call's whole details as rawOutput.
		const tick = (text: string) => ({
			content: [{ type: "text" as const, text }],
			details: { progress: [{ task: "brief" }] },
		});
		const progressTool: AgentTool = {
			name: "progress",
			label: "progress",
			description: "Reports progress",
			parameters: type({}),
			async execute(_id, _params, _signal, onUpdate) {
				for (let i = 0; i < 3; i++) onUpdate?.(tick("A"));
				onUpdate?.(tick("B"));
				return { content: [{ type: "text" as const, text: "done" }], details: { brief: "x" } };
			},
		};
		const { client, sessionId } = await startReal({
			tools: [progressTool],
			script: { 0: { content: [{ type: "toolCall", id: "call-progress", name: "progress", arguments: {} }] } },
		});
		await sendPrompt(client, sessionId, "report progress");
		await waitForIdle(client, sessionId);

		const calls = client
			.updates(sessionId)
			.map(entry => entry.update)
			.filter(update => kindOf(update) === "tool_call_update" && update.toolCallId === "call-progress");
		const running = calls.filter(update => update.status === "in_progress");
		// Tool call content blocks wrap the text block: `{ type: "content", content: { type: "text", text } }`.
		const texts = running.map(update =>
			(Array.isArray(update.content) ? update.content : [])
				.map(block => contentText(isRecord(block) ? block.content : undefined))
				.join(""),
		);
		expect(texts).toEqual(["A", "B"]);
		expect(running.filter(update => Object.hasOwn(update, "rawOutput"))).toEqual([]);
		expect(calls.find(update => update.status === "completed")?.rawOutput).toMatchObject({ details: { brief: "x" } });
		expect(client.schemaIssues).toEqual([]);
	});
});

// ---------------------------------------------------------------------------
// Plan 7: suite-wide mapping conformance. Must stay the last test in the file.
// ---------------------------------------------------------------------------

describe("mapping conformance across the suite (plan 7)", () => {
	it("emitted no schema issues, no v1-only updates, and no fs/terminal client requests", () => {
		// Guards: any v2 frame the suite produced that a spec-following client would reject or misread.
		expect(v2SuiteFrames.length).toBeGreaterThan(0);
		expect(v2SuiteSchemaIssues).toEqual([]);
		const kinds = new Set<string>();
		for (const frame of v2SuiteFrames) {
			if (frame.method === "session/update" && isRecord(frame.params) && isRecord(frame.params.update)) {
				kinds.add(kindOf(frame.params.update));
			}
			if (typeof frame.method === "string" && "id" in frame) {
				expect(frame.method.startsWith("fs/") || frame.method.startsWith("terminal/")).toBe(false);
			}
		}
		for (const forbidden of ["tool_call", "plan", "current_mode_update"]) expect(kinds.has(forbidden)).toBe(false);
		// Not vacuous: the suite exercised state and message frames.
		expect(kinds.has("state_update")).toBe(true);
		expect(kinds.has("agent_message_chunk")).toBe(true);
	});
});
