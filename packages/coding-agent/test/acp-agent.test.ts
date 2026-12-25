import { afterEach, describe, expect, it, spyOn, vi } from "bun:test";
import * as fs from "node:fs";
import * as path from "node:path";
import { type } from "@oh-my-pi/omptype";
import { AgentBusyError, type AgentTool } from "@oh-my-pi/pi-agent-core";
import { Database } from "bun:sqlite";
import { AuthStorage, type Message, type Model, SqliteAuthCredentialStore } from "@oh-my-pi/pi-ai";
import { Settings } from "@oh-my-pi/pi-coding-agent/config/settings";
import type { MockResponse } from "@oh-my-pi/pi-ai/providers/mock";
import { cfgExtensions } from "@oh-my-pi/pi-coding-agent/extensibility/settings";
import { resolveLocalUrlToPath } from "@oh-my-pi/pi-coding-agent/internal-urls";
import * as oauthFlowModule from "@oh-my-pi/pi-coding-agent/mcp/oauth-flow";
import * as statsDashboard from "@oh-my-pi/pi-coding-agent/slash-commands/helpers/stats-dashboard";
import { createAcpExtensionUiContext } from "@oh-my-pi/pi-coding-agent/modes/acp/acp-agent";
import { createAcpConnection } from "@oh-my-pi/pi-coding-agent/modes/acp/acp-mode";
import { type AgentRef, AgentRegistry } from "@oh-my-pi/pi-coding-agent/registry/agent-registry";
import type { AgentSessionEvent, RoleModelCycle } from "@oh-my-pi/pi-coding-agent/session/agent-session";
import {
	type CustomMessage,
	type HookMessage,
	SILENT_ABORT_MARKER,
	USER_INTERRUPT_LABEL,
} from "@oh-my-pi/pi-coding-agent/session/messages";
import { SessionManager } from "@oh-my-pi/pi-coding-agent/session/session-manager";
import { TaskTool } from "@oh-my-pi/pi-coding-agent/task";
import type {
	AgentSideConnection,
	ClientCapabilities,
	CreateElicitationRequest,
	CreateElicitationResponse,
	ElicitationPropertySchema,
	InitializeRequest,
	PromptRequest,
	RequestPermissionRequest,
	SessionConfigOption,
	SessionNotification,
	SessionUpdate,
} from "@oh-my-pi/pi-utils/acp";
import {
	ClientSideConnection,
	ndJsonStream,
	RequestError,
	zForkSessionResponse,
	zLoadSessionResponse,
	zNewSessionResponse,
	zPromptResponse,
} from "@oh-my-pi/pi-utils/acp";
import { TOOL_NAME as DELAYED_MCP_TOOL_NAME } from "./fixtures/delayed-tool-mcp";
import { createTestSession, disposeTestSessions, harnessDir } from "./helpers/t-agent-session-7";

import { cfgMcpAcpServers, cfgMcpStartupTimeoutMs } from "@oh-my-pi/pi-coding-agent/mcp/settings";
import { cfgPlanAutosave, cfgPlanAutosaveDir, cfgPlanEnabled } from "@oh-my-pi/pi-coding-agent/plan-mode/settings";
import { cfgGoalContinuationModes, cfgGoalEnabled } from "@oh-my-pi/pi-coding-agent/goals/settings";
import type { GoalHostSession } from "@oh-my-pi/pi-coding-agent/goals/host-controller";
import { AcpGoalActor } from "@oh-my-pi/pi-coding-agent/modes/acp/acp-goal";
import type { Goal } from "@oh-my-pi/pi-coding-agent/tools/details/goal";

import {
	advanceBootstrapGuard,
	cleanupHarnessState,
	cleanupRoots,
	createHarness,
	createTaskSession,
	expectAcpNotifications,
	expectAcpStructure,
	expectSupersededProposal,
	FakeAgentSession,
	getChunkMessageId,
	holdPromptStreaming,
	makeAssistantMessage,
	proposePlan,
	TEST_MODELS,
	eventLoopTurns,
	type AgentHarness,
} from "./acp-test-harness";

afterEach(cleanupHarnessState);

/** A client with an elicitation form whose user approves every plan on the current model. */
const APPROVING_CLIENT = {
	elicitationHandler: async (): Promise<CreateElicitationResponse> => ({
		action: "accept",
		content: { value: "approve" },
	}),
};

describe("ACP agent", () => {
	it("keeps the ACP handle after the durable session changes", async () => {
		const elicitations: CreateElicitationRequest[] = [];
		const permissions: RequestPermissionRequest[] = [];
		const harness = await createHarness({
			extensionRunners: true,
			elicitationHandler: async request => {
				elicitations.push(request);
				return { action: "accept", content: { value: "Yes" } };
			},
			requestPermission: async request => {
				permissions.push(request);
				return { outcome: { outcome: "cancelled" } };
			},
		});
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		// This harness reset delegates to the real SessionManager, as extension
		// ctx.newSession does, and rolls the durable identifier in place.
		await session.newSession();
		expect(session.sessionId).not.toBe(created.sessionId);

		const response = await harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "ping" }],
		});
		expect(response.stopReason).toBe("end_turn");
		expect(session.promptCalls).toContain("ping");
		expect(harness.updates.some(update => update.update.sessionUpdate === "agent_message_chunk")).toBe(true);
		expect(harness.updates.every(update => update.sessionId === created.sessionId)).toBe(true);

		expect(await session.extensionRunner?.getUIContext().select("Continue?", ["Yes", "No"])).toBe("Yes");
		expect(elicitations).toHaveLength(1);
		expect(elicitations[0]).toMatchObject({ sessionId: created.sessionId });
		await session.clientBridge?.requestPermission?.({ toolCallId: "call", toolName: "test", title: "Run tool" }, []);
		expect(permissions).toHaveLength(1);
		expect(permissions[0]?.sessionId).toBe(created.sessionId);

		// After the handle closes (as across an agent restart), loading it reopens the conversation that continued under it.
		const continued = session.sessionId;
		await harness.agent.closeSession({ sessionId: created.sessionId });
		await harness.agent.loadSession({ sessionId: created.sessionId, cwd: harness.cwdA, mcpServers: [] });
		expect(harness.sessions.at(-1)?.sessionId).toBe(continued);
		await harness.agent.dispose();
	});

	/** Opens one `session/new` on a fresh harness; `setup` runs before the session is created. */
	async function openNewSession(options: Parameters<typeof createHarness>[0] = {}, setup?: () => void) {
		const harness = await createHarness(options);
		setup?.();
		const { sessionId } = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		return { harness, sessionId, session: harness.findSession(sessionId)! };
	}

	/** The current values of the named config options, in order. */
	function configValues(options: ReadonlyArray<{ id: string }> | null | undefined, ...ids: string[]): unknown[] {
		return ids.map(
			id => (options?.find(option => option.id === id) as { currentValue?: unknown } | undefined)?.currentValue,
		);
	}

	/** Config options carried by the latest `config_option_update` for `sessionId`. */
	function lastConfigUpdate(harness: AgentHarness, sessionId: string): ReadonlyArray<{ id: string }> {
		const update = harness.updates
			.filter(n => n.sessionId === sessionId && n.update.sessionUpdate === "config_option_update")
			.at(-1)?.update;
		if (update?.sessionUpdate !== "config_option_update") throw new Error("expected a config_option_update");
		return update.configOptions;
	}

	const MODEL_A = `${TEST_MODELS[0]!.provider}/${TEST_MODELS[0]!.id}`;
	const MODEL_B = `${TEST_MODELS[1]!.provider}/${TEST_MODELS[1]!.id}`;
	const enablePlanRole = (planModel: string) => () => {
		cfgPlanEnabled.set(Settings.instance, true);
		Settings.instance.setModelRole("plan", planModel);
	};

	it("keeps an unprompted session/new out of session/list and deletes it on close", async () => {
		const { harness, sessionId, session } = await openNewSession();
		const sessionFile = session.sessionManager.getSessionFile()!;
		expect(fs.existsSync(sessionFile)).toBe(true);

		const listed = await harness.agent.listSessions({ cwd: harness.cwdA });
		expect(listed.sessions.map(info => info.sessionId)).not.toContain(sessionId);

		await harness.agent.closeSession({ sessionId });
		expect(fs.existsSync(sessionFile)).toBe(false);
	});

	it("keeps an unprompted session/new loadable after the connection ends", async () => {
		const { harness, session } = await openNewSession();
		const sessionFile = session.sessionManager.getSessionFile()!;

		await harness.agent.dispose();
		expect(fs.existsSync(sessionFile)).toBe(true);
	});

	it("lists and keeps a session/new once it holds a conversation", async () => {
		const { harness, sessionId, session } = await openNewSession();
		session.sessionManager.appendMessage({ role: "user", content: "hi", timestamp: Date.now() });
		session.sessionManager.appendMessage(makeAssistantMessage("hello"));
		await session.sessionManager.flush();
		const sessionFile = session.sessionManager.getSessionFile()!;

		await harness.agent.closeSession({ sessionId });
		expect(fs.existsSync(sessionFile)).toBe(true);
		const listed = await harness.agent.listSessions({ cwd: harness.cwdA });
		expect(listed.sessions.map(info => info.sessionId)).toContain(sessionId);
	});

	it("switches plan mode through /plan like the mode selector", async () => {
		const { harness, sessionId, session } = await openNewSession({}, () =>
			cfgPlanEnabled.set(Settings.instance, true),
		);
		const modeIds = () =>
			harness.updates.flatMap(n =>
				n.sessionId === sessionId && n.update.sessionUpdate === "current_mode_update"
					? [n.update.currentModeId]
					: [],
			);
		await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "/plan on" }] });
		expect(session.planModeState?.enabled).toBe(true);
		expect(modeIds().at(-1)).toBe("plan");
		await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "/plan off" }] });
		expect(session.planModeState).toBeUndefined();
		expect(modeIds().at(-1)).toBe("default");
	});

	it("reports the configured plan model and restores the active model and effort on Default", async () => {
		const { harness, sessionId } = await openNewSession({}, enablePlanRole(`${MODEL_B}:high`));
		await harness.agent.setSessionConfigOption({ sessionId, configId: "thinking", value: "low" });
		const entered = await harness.agent.setSessionConfigOption({ sessionId, configId: "mode", value: "plan" });
		expect(configValues(entered.configOptions, "mode", "model", "thinking")).toEqual(["plan", MODEL_B, "high"]);
		expect(configValues(lastConfigUpdate(harness, sessionId), "model", "thinking")).toEqual([MODEL_B, "high"]);

		await harness.agent.setSessionMode({ sessionId, modeId: "plan" });
		await harness.agent.setSessionMode({ sessionId, modeId: "default" });
		expect(configValues(lastConfigUpdate(harness, sessionId), "mode", "model", "thinking")).toEqual([
			"default",
			MODEL_A,
			"low",
		]);
	});

	it("defers the plan model switch until the current ACP turn ends", async () => {
		const { harness, sessionId, session } = await openNewSession({}, enablePlanRole(`${MODEL_B}:high`));
		const idle = Promise.withResolvers<void>();
		session.waitForIdleBlocker = () => idle.promise;
		const prompt = session.prompt.bind(session);
		let promptModel: string | undefined;
		session.prompt = async (text, options) => {
			promptModel = session.model?.id;
			return prompt(text, options);
		};
		session.isStreaming = true;
		try {
			const entered = await harness.agent.setSessionConfigOption({ sessionId, configId: "mode", value: "plan" });
			expect(configValues(entered.configOptions, "mode", "model")).toEqual(["plan", MODEL_A]);
			session.isStreaming = false;
			let settled = false;
			const nextTurn = harness.agent
				.prompt({ sessionId, prompt: [{ type: "text", text: "Draft a plan" }] })
				.finally(() => {
					settled = true;
				});
			await eventLoopTurns(5);
			expect(settled).toBe(false);
			idle.resolve();
			expect((await nextTurn).stopReason).toBe("end_turn");
		} finally {
			session.isStreaming = false;
			idle.resolve();
		}
		// The next turn ran on the plan model, not the one active before the switch.
		expect(promptModel).toBe(TEST_MODELS[1]!.id);
		expect(configValues(lastConfigUpdate(harness, sessionId), "model", "thinking")).toEqual([MODEL_B, "high"]);
	});

	it("restores the pre-plan effort when a plain approval exits plan mode", async () => {
		const { harness, sessionId, session } = await openNewSession(APPROVING_CLIENT, enablePlanRole(`${MODEL_A}:high`));
		await harness.agent.setSessionMode({ sessionId, modeId: "plan" });
		expect(session.thinkingLevel).toBe("high");
		const localOptions = {
			getArtifactsDir: () => session.sessionManager.getArtifactsDir(),
			getSessionId: () => session.sessionManager.getSessionId(),
		};
		cleanupRoots.push(resolveLocalUrlToPath("local://", localOptions));
		await Bun.write(resolveLocalUrlToPath("local://restore-plan.md", localOptions), "# Restore\n\nSteps.");

		await proposePlan(session, "restore");
		expect(session.planModeState).toBeUndefined();
		expect(configValues(lastConfigUpdate(harness, sessionId), "mode", "thinking")).toEqual(["default", "off"]);
	});

	it("supports multiple live ACP sessions with model and lifecycle handlers", async () => {
		const harness = await createHarness();
		const first = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const second = await harness.agent.newSession({ cwd: harness.cwdB, mcpServers: [] });
		expectAcpStructure(zNewSessionResponse, first);
		expectAcpStructure(zNewSessionResponse, second);

		const modelOption = first.configOptions?.find(opt => opt.id === "model");
		expect(modelOption?.type).toBe("select");
		expect((modelOption as any).options?.map((opt: any) => opt.value)).toEqual(
			TEST_MODELS.map(model => `${model.provider}/${model.id}`),
		);

		await harness.agent.setSessionConfigOption({
			sessionId: first.sessionId,
			configId: "model",
			value: `${TEST_MODELS[1]!.provider}/${TEST_MODELS[1]!.id}`,
		});
		await harness.agent.setSessionConfigOption({
			sessionId: first.sessionId,
			configId: "thinking",
			value: "high",
		});
		// Both model and thinking-level changes must surface as ACP
		// `config_option_update` notifications scoped to the right session;
		// the schema check alone would still pass if either method stopped
		// emitting notifications entirely.
		const configUpdatesForFirst = harness.updates.filter(
			n => n.sessionId === first.sessionId && n.update.sessionUpdate === "config_option_update",
		);
		expect(configUpdatesForFirst.length).toBeGreaterThanOrEqual(2);
		expectAcpNotifications(harness.updates);

		const firstSession = harness.findSession(first.sessionId);
		const secondSession = harness.findSession(second.sessionId);
		expect(firstSession?.model?.id).toBe(TEST_MODELS[1]!.id);
		expect(firstSession?.thinkingLevel).toBe("high");
		expect(secondSession?.model?.id).toBe(TEST_MODELS[0]!.id);
		expect(secondSession?.thinkingLevel).toBeUndefined();

		firstSession?.sessionManager.appendMessage({ role: "user", content: "fork me", timestamp: Date.now() });
		await firstSession?.sessionManager.flush();

		const forked = await harness.agent.unstable_forkSession({
			sessionId: first.sessionId,
			cwd: harness.cwdA,
			mcpServers: [],
		});
		expectAcpStructure(zForkSessionResponse, forked);
		const forkedSession = harness.findSession(forked.sessionId);
		const forkedMessages = forkedSession?.sessionManager.buildSessionContext().messages ?? [];
		expect(forked.sessionId).not.toBe(first.sessionId);
		expect(forkedMessages.some(message => message.role === "user" && message.content === "fork me")).toBe(true);

		await harness.agent.closeSession({ sessionId: forked.sessionId });
		await expect(
			harness.agent.setSessionMode({ sessionId: forked.sessionId, modeId: "default" }),
		).rejects.toMatchObject({
			code: -32002,
		});

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("advertises plan mode and emits schema-valid mode updates", async () => {
		const harness = await createHarness();
		cfgPlanEnabled.set(Settings.instance, true);

		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		expectAcpStructure(zNewSessionResponse, created);
		expect(created.modes?.availableModes.map(mode => mode.id)).toEqual(["default", "plan", "goal"]);
		const initialModeConfig = created.configOptions?.find(option => option.id === "mode") as
			| { currentValue?: unknown; options?: Array<{ value: string }> }
			| undefined;
		expect(initialModeConfig?.currentValue).toBe("default");
		expect(initialModeConfig?.options?.map(option => option.value)).toEqual(["default", "plan", "goal"]);

		await harness.agent.setSessionMode({ sessionId: created.sessionId, modeId: "plan" });

		const session = harness.findSession(created.sessionId)!;
		expect(session.planModeState).toEqual(
			expect.objectContaining({ enabled: true, planFilePath: "local://PLAN.md", workflow: "parallel" }),
		);
		const modeNotifications = harness.updates.filter(
			notification =>
				notification.sessionId === created.sessionId &&
				(notification.update.sessionUpdate === "current_mode_update" ||
					notification.update.sessionUpdate === "config_option_update"),
		);
		expectAcpNotifications(modeNotifications);
		expect(
			modeNotifications.some(
				notification =>
					notification.update.sessionUpdate === "current_mode_update" &&
					notification.update.currentModeId === "plan",
			),
		).toBe(true);
		const configNotification = modeNotifications.findLast(
			notification => notification.update.sessionUpdate === "config_option_update",
		);
		const currentModeConfig =
			configNotification?.update.sessionUpdate === "config_option_update"
				? (configNotification.update.configOptions.find(option => option.id === "mode") as
						| { currentValue?: unknown }
						| undefined)
				: undefined;
		expect(currentModeConfig?.currentValue).toBe("plan");

		// Regression for #1869: entering plan mode must wire a plan-proposal
		// handler so `propose` has a gate to dispatch to instead of erroring
		// with no approval path.
		expect(typeof session.planProposalHandler).toBe("function");

		await harness.agent.setSessionMode({ sessionId: created.sessionId, modeId: "default" });
		expect(session.planModeState).toBeUndefined();
		expect(session.planProposalHandler).toBeUndefined();

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	/** Persists a session holding one user message, as a conversation an earlier connection left behind. */
	async function storeSession(harness: AgentHarness): Promise<FakeAgentSession> {
		const stored = new FakeAgentSession(harness.cwdA);
		harness.sessions.push(stored);
		stored.sessionManager.appendMessage({ role: "user", content: "plan this", timestamp: Date.now() });
		await stored.sessionManager.ensureOnDisk();
		await stored.sessionManager.flush();
		return stored;
	}

	function loadSession(harness: AgentHarness, sessionId: string) {
		return harness.agent.loadSession({ sessionId, cwd: harness.cwdA, mcpServers: [] });
	}

	function promptText(harness: AgentHarness, sessionId: string, text: string) {
		return harness.agent.prompt({ sessionId, prompt: [{ type: "text", text }] });
	}

	it("journals plan mode with the pre-plan selection and journals its exit", async () => {
		const { harness, sessionId, session } = await openNewSession({}, enablePlanRole(`${MODEL_B}:high`));
		session.thinkingLevel = "low";
		await harness.agent.setSessionMode({ sessionId, modeId: "plan" });
		const entered = session.sessionManager.buildSessionContext();
		expect([entered.mode, entered.modeData]).toEqual([
			"plan",
			{ planFilePath: "local://PLAN.md", prePlanModelIdentity: MODEL_A, prePlanThinkingLevel: "low" },
		]);

		await harness.agent.setSessionMode({ sessionId, modeId: "default" });
		expect(session.sessionManager.buildSessionContext().mode).toBe("none");
	});

	it("reopens a session closed in plan mode on its pre-plan model and effort", async () => {
		const harness = await createHarness();
		const stored = await storeSession(harness);
		// The fake reopens on TEST_MODELS[0]; the journal says the session was on MODEL_B before planning.
		stored.sessionManager.appendModeChange("plan", {
			planFilePath: "local://PLAN.md",
			prePlanModelIdentity: MODEL_B,
			prePlanThinkingLevel: "low",
		});
		await stored.sessionManager.flush();

		const loaded = await loadSession(harness, stored.sessionId);
		const reopened = harness.sessions.at(-1)!;
		expect(configValues(loaded.configOptions, "mode", "model", "thinking")).toEqual(["default", MODEL_B, "low"]);
		expect(reopened.sessionManager.buildSessionContext().mode).toBe("none");
	});

	it("waits for model discovery before restoring the pre-plan model of a reopened session", async () => {
		const late: Model = { ...TEST_MODELS[0]!, id: "claude-late", name: "Claude Late" };
		const harness = await createHarness({
			prepareSession: session => {
				session.undiscoveredModels = [late];
			},
		});
		const stored = await storeSession(harness);
		stored.sessionManager.appendModeChange("plan", {
			planFilePath: "local://PLAN.md",
			prePlanModelIdentity: `${late.provider}/${late.id}`,
		});
		await stored.sessionManager.flush();

		const loaded = await loadSession(harness, stored.sessionId);
		expect(configValues(loaded.configOptions, "model")).toEqual([`${late.provider}/${late.id}`]);
	});

	it("restores the pre-plan model on reload when the session closed before a deferred exit landed", async () => {
		const { harness, sessionId, session } = await openNewSession({}, enablePlanRole(`${MODEL_A}:high`));
		await harness.agent.setSessionConfigOption({ sessionId, configId: "model", value: MODEL_B });
		session.thinkingLevel = "low";
		await promptText(harness, sessionId, "plan this");
		await harness.agent.setSessionMode({ sessionId, modeId: "plan" });
		expect([session.model?.id, session.thinkingLevel]).toEqual([TEST_MODELS[0]!.id, "high"]);

		// Default mid-turn defers the restore; closing first drops it.
		const idle = Promise.withResolvers<void>();
		session.waitForIdleBlocker = () => idle.promise;
		session.isStreaming = true;
		await harness.agent.setSessionMode({ sessionId, modeId: "default" });
		await harness.agent.closeSession({ sessionId });
		session.isStreaming = false;
		idle.resolve();

		// The fake reopens on TEST_MODELS[0], the plan model the closed session was left on.
		const loaded = await loadSession(harness, sessionId);
		expect(configValues(loaded.configOptions, "mode", "model", "thinking")).toEqual(["default", MODEL_B, "low"]);
	});

	it("journals the pre-plan selection a deferred plan switch captures", async () => {
		const { harness, sessionId, session } = await openNewSession({}, enablePlanRole(`${MODEL_B}:high`));
		session.thinkingLevel = "low";
		await promptText(harness, sessionId, "start");

		// Plan mid-turn defers the switch; the effort changes before it lands.
		const idle = Promise.withResolvers<void>();
		session.waitForIdleBlocker = () => idle.promise;
		session.isStreaming = true;
		await harness.agent.setSessionMode({ sessionId, modeId: "plan" });
		await harness.agent.setSessionConfigOption({ sessionId, configId: "thinking", value: "medium" });
		session.isStreaming = false;
		idle.resolve();
		await promptText(harness, sessionId, "plan this");
		expect(session.model?.id).toBe(TEST_MODELS[1]!.id);
		await harness.agent.closeSession({ sessionId });

		const loaded = await loadSession(harness, sessionId);
		expect(configValues(loaded.configOptions, "model", "thinking")).toEqual([MODEL_A, "medium"]);
	});

	it("does not journal a pre-plan selection for a plan switch that never ran", async () => {
		const { harness, sessionId, session } = await openNewSession({}, enablePlanRole(`${MODEL_B}:high`));
		session.thinkingLevel = "low";
		await promptText(harness, sessionId, "start");

		// Plan mid-turn defers the switch; the effort changes and the session closes before it lands.
		const idle = Promise.withResolvers<void>();
		session.waitForIdleBlocker = () => idle.promise;
		session.isStreaming = true;
		await harness.agent.setSessionMode({ sessionId, modeId: "plan" });
		await harness.agent.setSessionConfigOption({ sessionId, configId: "thinking", value: "medium" });
		await harness.agent.closeSession({ sessionId });
		session.isStreaming = false;
		idle.resolve();

		// The fake reopens with no effort of its own; a stale snapshot would put back `low`.
		const loaded = await loadSession(harness, sessionId);
		expect(configValues(loaded.configOptions, "mode", "thinking")).toEqual(["default", "off"]);
	});

	it("plan-proposal handler approves the agent-named plan and exits plan mode on submit", async () => {
		const harness = await createHarness(APPROVING_CLIENT);
		cfgPlanEnabled.set(Settings.instance, true);

		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		await harness.agent.setSessionMode({ sessionId: created.sessionId, modeId: "plan" });

		const localOptions = {
			getArtifactsDir: () => session.sessionManager.getArtifactsDir(),
			getSessionId: () => session.sessionManager.getSessionId(),
		};
		cleanupRoots.push(resolveLocalUrlToPath("local://", localOptions));
		// On Windows, long artifact roots are shortened by the local:// resolver to
		// avoid MAX_PATH. Write through the same resolver the ACP handler reads from.
		const planPath = resolveLocalUrlToPath("local://words-counter-plan.md", localOptions);
		await Bun.write(planPath, "# Words Counter\n\nFile contents.");

		const updatesBefore = harness.updates.length;
		const result = (await proposePlan(session, "words-counter")) as {
			content: Array<{ type: string; text: string }>;
			details: { planFilePath: string; title: string; planExists: boolean };
		};

		// Plan-approval payload is shaped for `event-controller` / ACP renderers.
		expect(result.details.title).toBe("words-counter");
		expect(result.details.planFilePath).toBe("local://words-counter-plan.md");
		expect(result.details.planExists).toBe(true);
		expect(result.content[0]?.text).toMatch(/Plan approved/);
		// Plan file keeps its agent-chosen name — no rename.
		expect(await Bun.file(planPath).exists()).toBe(true);
		// Mode + handler are cleared; the agent regains write tools next turn.
		expect(session.planModeState).toBeUndefined();
		expect(session.planProposalHandler).toBeUndefined();
		expect(session.planReferencePath).toBe("local://words-counter-plan.md");
		expect(session.adoptedPlans).toEqual([]);
		const exits = session.sessionManager
			.getBranch()
			.flatMap(entry => (entry.type === "mode_change" && entry.mode === "none" ? [entry.data] : []));
		expect(exits[0]).toMatchObject({ approvedPlanFilePath: "local://words-counter-plan.md" });
		const approvalUpdates = harness.updates.slice(updatesBefore);
		// Mode-change notifications reached the client so Zed's UI and config
		// selector both reflect the approval-driven exit.
		expect(
			approvalUpdates.some(
				notification =>
					notification.update.sessionUpdate === "current_mode_update" &&
					notification.update.currentModeId === "default",
			),
		).toBe(true);
		const configUpdate = approvalUpdates.find(
			notification => notification.update.sessionUpdate === "config_option_update",
		);
		if (configUpdate?.update.sessionUpdate !== "config_option_update") {
			throw new Error("expected config_option_update after plan approval");
		}
		const modeConfig = configUpdate.update.configOptions.find(option => option.id === "mode") as
			| { currentValue?: unknown }
			| undefined;
		expect(modeConfig?.currentValue).toBe("default");

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("plan-proposal handler executes a reviewed plan from its snapshot and names that snapshot", async () => {
		const harness = await createHarness(APPROVING_CLIENT);
		const { session } = await enterPlanWithPlanFile(harness);

		const result = (await proposePlan(session, "words-counter", { reviewed: true })) as {
			content: Array<{ type: string; text: string }>;
			details: { planFilePath: string };
		};

		expect(session.adoptedPlans.map(plan => plan.planContent)).toEqual(["# Words Counter\n\nFile contents."]);
		const snapshotUrl = session.planReferencePath ?? "";
		expect(snapshotUrl).not.toBe("local://words-counter-plan.md");
		expect(result.content[0]?.text).toContain(snapshotUrl);
		expect(result.details.planFilePath).toBe("local://words-counter-plan.md");

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("plan-proposal without elicitation form refuses, keeps plan mode on, and points at the Default mode switch", async () => {
		const elicitations: CreateElicitationRequest[] = [];
		// Explicit empty capabilities: the client advertises no elicitation.form, but the
		// handler records any elicitation/create request the agent makes anyway.
		const harness = await createHarness({
			clientCapabilities: {},
			elicitationHandler: async request => {
				elicitations.push(request);
				return { action: "cancel" };
			},
		});
		const { session } = await enterPlanWithPlanFile(harness);

		const result = (await proposePlan(session, "words-counter")) as { content: Array<{ text: string }> };
		const text = result.content[0]?.text ?? "";
		// A resumed session plans against the reviewed path, not the entry-time one.
		expect(session.sessionManager.buildSessionContext().modeData?.planFilePath).toBe("local://words-counter-plan.md");

		expect(session.planModeState?.enabled).toBe(true);
		expect(elicitations).toHaveLength(0);
		// The refusal reaches the agent only as this tool result: it must stop the agent from calling
		// `propose` again on this client and name the client's mode selector as the way forward.
		expect(text).toMatch(/Do not call propose again/);
		expect(text).toMatch(/switch the session to Default mode/);
		expect(text).not.toMatch(/Plan refinement requested/);

		harness.abortController.abort();
	});

	it("plan-proposal refusal keeps plan mode off after a Default switch during the plan read", async () => {
		const harness = await createHarness({ clientCapabilities: {} });
		cfgPlanEnabled.set(Settings.instance, true);
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		await harness.agent.setSessionMode({ sessionId: created.sessionId, modeId: "plan" });
		const localOptions = {
			getArtifactsDir: () => session.sessionManager.getArtifactsDir(),
			getSessionId: () => session.sessionManager.getSessionId(),
		};
		cleanupRoots.push(resolveLocalUrlToPath("local://", localOptions));
		await Bun.write(resolveLocalUrlToPath("local://words-counter-plan.md", localOptions), "# Words Counter");

		const resolving = Promise.withResolvers<void>();
		const pending = proposePlan(session, "words-counter", { resolving: resolving.promise });
		// The switch lands while the proposal still reads the plan.
		await harness.agent.setSessionMode({ sessionId: created.sessionId, modeId: "default" });
		resolving.resolve();
		const result = (await pending) as { content: Array<{ text: string }> };

		expect(session.planModeState?.enabled).toBeFalsy();
		expect(result.content[0]?.text ?? "").not.toMatch(/Plan mode stays on/);

		harness.abortController.abort();
	});

	it("plan-proposal handler autosaves the approved plan without leaking the path", async () => {
		const harness = await createHarness(APPROVING_CLIENT);
		cfgPlanEnabled.set(Settings.instance, true);
		cfgPlanAutosave.set(Settings.instance, true);

		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		await harness.agent.setSessionMode({ sessionId: created.sessionId, modeId: "plan" });

		const localOptions = {
			getArtifactsDir: () => session.sessionManager.getArtifactsDir(),
			getSessionId: () => session.sessionManager.getSessionId(),
		};
		cleanupRoots.push(resolveLocalUrlToPath("local://", localOptions));
		const planPath = resolveLocalUrlToPath("local://words-counter-plan.md", localOptions);
		await Bun.write(planPath, "# Words Counter\n\nFile contents.");

		const result = (await proposePlan(session, "words-counter")) as {
			content: Array<{ type: string; text: string }>;
			details: { planFilePath: string; title: string; planExists: boolean };
		};

		expect(result.details.planExists).toBe(true);
		expect(result.content[0]?.text).toMatch(/Plan approved/);
		expect(result.content[0]?.text).not.toContain(harness.cwdA);
		expect(result.content[0]?.text).not.toContain("autosaved to");
		const saved = path.join(harness.cwdA, ".omp", "plans", "WORDS_COUNTER_PLAN.md");
		expect(await Bun.file(saved).text()).toBe("# Words Counter\n\nFile contents.");
		expect(session.planModeState).toBeUndefined();

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("plan-proposal handler approves and notes autosave failure without the path", async () => {
		const harness = await createHarness(APPROVING_CLIENT);
		cfgPlanEnabled.set(Settings.instance, true);
		const blocker = path.join(harness.cwdA, "blocker");
		await Bun.write(blocker, "x");
		cfgPlanAutosave.set(Settings.instance, true);
		cfgPlanAutosaveDir.set(Settings.instance, path.join(blocker, "sub"));

		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		await harness.agent.setSessionMode({ sessionId: created.sessionId, modeId: "plan" });

		const localOptions = {
			getArtifactsDir: () => session.sessionManager.getArtifactsDir(),
			getSessionId: () => session.sessionManager.getSessionId(),
		};
		cleanupRoots.push(resolveLocalUrlToPath("local://", localOptions));
		const planPath = resolveLocalUrlToPath("local://words-counter-plan.md", localOptions);
		await Bun.write(planPath, "# Words Counter\n\nFile contents.");

		const result = (await proposePlan(session, "words-counter")) as {
			content: Array<{ type: string; text: string }>;
		};
		const text = result.content[0]?.text ?? "";

		expect(text).toMatch(/Plan approved/);
		expect(text).toMatch(/autosave failed/);
		expect(text).not.toContain(harness.cwdA);
		expect(session.planModeState).toBeUndefined();
		expect(session.planReferencePath).toBe("local://words-counter-plan.md");

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("plan-proposal handler treats dismissed elicitation as refine, never approves", async () => {
		// Regression for the P1 review finding on #1870: when a form-capable
		// ACP client dismissed/cancelled the elicitation, the handler was
		// returning the dismissal as approval — silently granting write
		// access without explicit consent. Dismissal MUST fall through to
		// refine semantics: plan mode stays active, the plan file stays put,
		// and no mode/config updates are emitted.
		const harness = await createHarness({
			elicitationHandler: async () => ({ action: "cancel" }),
		});
		cfgPlanEnabled.set(Settings.instance, true);

		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		await harness.agent.setSessionMode({ sessionId: created.sessionId, modeId: "plan" });

		const localOptions = {
			getArtifactsDir: () => session.sessionManager.getArtifactsDir(),
			getSessionId: () => session.sessionManager.getSessionId(),
		};
		cleanupRoots.push(resolveLocalUrlToPath("local://", localOptions));
		const planPath = resolveLocalUrlToPath("local://PLAN.md", localOptions);
		await Bun.write(planPath, "# Words Counter\n\nFile contents.");

		const updatesBefore = harness.updates.length;
		const result = (await proposePlan(session, "words-counter")) as {
			content: Array<{ type: string; text: string }>;
		};

		// The agent gets back the reviewed plan to iterate on, not an approval.
		expect(result).toMatchObject({
			details: { planFilePath: "local://PLAN.md", title: "words-counter", planExists: true },
		});
		// Plan file stays put; no rename, no write-access grant.
		expect(await Bun.file(planPath).exists()).toBe(true);
		expect(await Bun.file(resolveLocalUrlToPath("local://words-counter.md", localOptions)).exists()).toBe(false);
		// Plan mode + proposal handler stay active so the agent can iterate.
		expect(session.planModeState?.enabled).toBe(true);
		expect(typeof session.planProposalHandler).toBe("function");
		expect(session.planReferencePath).toBeUndefined();
		expect(session.adoptedPlans).toEqual([]);
		// No mode-exit notifications were emitted.
		const postDismissUpdates = harness.updates.slice(updatesBefore);
		expect(
			postDismissUpdates.some(
				notification =>
					notification.update.sessionUpdate === "current_mode_update" &&
					notification.update.currentModeId === "default",
			),
		).toBe(false);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	/** ACP session in plan mode with `local://words-counter-plan.md` written; returns the plan's absolute path. */
	async function enterPlanWithPlanFile(
		harness: AgentHarness,
	): Promise<{ session: FakeAgentSession; planPath: string }> {
		cfgPlanEnabled.set(Settings.instance, true);
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		await harness.agent.setSessionMode({ sessionId: created.sessionId, modeId: "plan" });
		const localOptions = {
			getArtifactsDir: () => session.sessionManager.getArtifactsDir(),
			getSessionId: () => session.sessionManager.getSessionId(),
		};
		cleanupRoots.push(resolveLocalUrlToPath("local://", localOptions));
		const planPath = resolveLocalUrlToPath("local://words-counter-plan.md", localOptions);
		await Bun.write(planPath, "# Words Counter\n\nFile contents.");
		return { session, planPath };
	}

	/** The single `value` field of a form elicitation; throws for non-form requests. */
	function planApprovalField(request: CreateElicitationRequest | undefined): ElicitationPropertySchema {
		if (!request || !("requestedSchema" in request) || !request.requestedSchema) {
			throw new Error("expected a form elicitation");
		}
		return request.requestedSchema.properties.value;
	}

	const TWO_TIERS: RoleModelCycle = {
		models: [
			{ role: "default", model: TEST_MODELS[0], explicitThinkingLevel: false },
			{ role: "task", model: TEST_MODELS[1], explicitThinkingLevel: false },
		],
		currentIndex: 0,
	};

	it("plan-proposal elicitation is a single plain line with the plan path in the field description", async () => {
		const requests: CreateElicitationRequest[] = [];
		const harness = await createHarness({
			elicitationHandler: async request => {
				requests.push(request);
				return { action: "accept", content: { value: "approve" } };
			},
		});
		const { session, planPath } = await enterPlanWithPlanFile(harness);

		const result = (await proposePlan(session, "words-counter")) as {
			content: Array<{ type: string; text: string }>;
		};

		expect(requests).toHaveLength(1);
		const message = requests[0].message;
		expect(message).not.toContain("\n");
		expect(message).not.toContain("# Words Counter");
		expect(message).not.toContain("File contents.");
		const field = planApprovalField(requests[0]);
		expect(field.description).toContain(path.basename(planPath));
		expect(result.content[0]?.text).toMatch(/Plan approved/);
		expect(session.planModeState).toBeUndefined();

		harness.abortController.abort();
	});

	it("plan approval publishes the plan file as a clickable read location before the dialog", async () => {
		const updatesAtElicit: SessionNotification[] = [];
		const harness: AgentHarness = await createHarness({
			elicitationHandler: async () => {
				updatesAtElicit.push(...harness.updates);
				return { action: "accept", content: { value: "approve" } };
			},
		});
		const { session, planPath } = await enterPlanWithPlanFile(harness);

		await proposePlan(session, "words-counter");

		const toolCalls = updatesAtElicit
			.map(notification => notification.update)
			.filter(update => update.sessionUpdate === "tool_call");
		expect(toolCalls).toHaveLength(1);
		expect(toolCalls[0]).toMatchObject({
			kind: "read",
			status: "completed",
			title: "Plan — words-counter",
			locations: [{ path: planPath }],
		});

		harness.abortController.abort();
	});

	it("plan approval offers one approve option per cycle role, preselects default, and applies the chosen tier", async () => {
		const requests: CreateElicitationRequest[] = [];
		const harness = await createHarness({
			elicitationHandler: async request => {
				requests.push(request);
				return { action: "accept", content: { value: "approve:task" } };
			},
		});
		const { session } = await enterPlanWithPlanFile(harness);
		session.roleModelCycle = TWO_TIERS;

		const result = (await proposePlan(session, "words-counter")) as {
			content: Array<{ type: string; text: string }>;
		};

		const field = planApprovalField(requests[0]);
		expect(field.oneOf).toEqual([
			{ const: "approve:default", title: "Approve → default · Claude Sonnet" },
			{ const: "approve:task", title: "Approve → task · GPT-5.4" },
			{ const: "refine", title: "Refine plan" },
		]);
		expect(field.default).toBe("approve:default");
		expect(session.appliedRoleModels.map(entry => entry.role)).toEqual(["task"]);
		expect(session.model).toBe(TEST_MODELS[1]);
		expect(result.content[0]?.text).toContain("Implementation model: task");
		expect(session.planModeState).toBeUndefined();

		harness.abortController.abort();
	});

	it("plan approval on the already-active tier applies no model switch", async () => {
		const harness = await createHarness({
			elicitationHandler: async () => ({ action: "accept", content: { value: "approve:default" } }),
		});
		const { session } = await enterPlanWithPlanFile(harness);
		session.roleModelCycle = TWO_TIERS;

		const result = (await proposePlan(session, "words-counter")) as {
			content: Array<{ type: string; text: string }>;
		};

		expect(session.appliedRoleModels).toEqual([]);
		expect(result.content[0]?.text).not.toContain("Implementation model");
		expect(session.planModeState).toBeUndefined();

		harness.abortController.abort();
	});

	it("plan approval preselects the active tier when no default role is configured", async () => {
		const requests: CreateElicitationRequest[] = [];
		const harness = await createHarness({
			elicitationHandler: async request => {
				requests.push(request);
				return { action: "cancel" };
			},
		});
		const { session } = await enterPlanWithPlanFile(harness);
		session.roleModelCycle = {
			models: [
				{ role: "task", model: TEST_MODELS[1], explicitThinkingLevel: false },
				{ role: "slow", model: TEST_MODELS[0], explicitThinkingLevel: false },
			],
			currentIndex: 1,
		};

		await proposePlan(session, "words-counter");

		expect(planApprovalField(requests[0]).default).toBe("approve:slow");

		harness.abortController.abort();
	});

	it("plan approval with tiers keeps plan mode and the model on dismissal or an unknown role", async () => {
		const answers: CreateElicitationResponse[] = [
			{ action: "cancel" },
			{ action: "accept", content: { value: "approve:ghost" } },
			{ action: "accept", content: { value: "refine" } },
		];
		const harness = await createHarness({ elicitationHandler: async () => answers.shift()! });
		const { session } = await enterPlanWithPlanFile(harness);
		session.roleModelCycle = TWO_TIERS;

		for (let attempt = 0; attempt < 3; attempt++) {
			const result = (await proposePlan(session, "words-counter")) as {
				content: Array<{ type: string; text: string }>;
			};
			expect(result.content[0]?.text).toMatch(/refinement requested/i);
			expect(session.planModeState?.enabled).toBe(true);
		}
		expect(session.appliedRoleModels).toEqual([]);
		expect(session.model).toBe(TEST_MODELS[0]);

		harness.abortController.abort();
	});

	/** A harness whose approval dialog stays open until `answer` is called; `opened` resolves once the client was asked. */
	async function pendingApprovalHarness(value: string) {
		const opened = Promise.withResolvers<void>();
		const answered = Promise.withResolvers<void>();
		const harness = await createHarness({
			elicitationHandler: async () => {
				opened.resolve();
				await answered.promise;
				return { action: "accept", content: { value } };
			},
		});
		const { session } = await enterPlanWithPlanFile(harness);
		return { harness, session, opened: opened.promise, answer: () => answered.resolve() };
	}

	it("a rejection answered after the client selected Goal leaves Plan disabled and Goal armed", async () => {
		const { harness, session, opened, answer } = await pendingApprovalHarness("refine");
		const pending = proposePlan(session, "words-counter") as Promise<{ content: Array<{ text: string }> }>;
		await opened;

		await harness.agent.setSessionMode({ sessionId: session.sessionId, modeId: "goal" });
		answer();
		expectSupersededProposal(await pending);

		expect(session.planModeState).toBeUndefined();
		await harness.agent.prompt({ sessionId: session.sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
		expect(session.goalModeState?.goal.objective).toBe("Ship feature X");

		harness.abortController.abort();
	});

	for (const reviewed of [false, true]) {
		it(`an approval answered after Goal and a new Plan were selected leaves the new Plan enabled (reviewed: ${reviewed})`, async () => {
			const { harness, session, opened, answer } = await pendingApprovalHarness("approve");
			const pending = proposePlan(session, "words-counter", { reviewed }) as Promise<{
				content: Array<{ text: string }>;
			}>;
			await opened;

			await harness.agent.setSessionMode({ sessionId: session.sessionId, modeId: "goal" });
			await harness.agent.setSessionMode({ sessionId: session.sessionId, modeId: "plan" });
			answer();
			expectSupersededProposal(await pending);

			expect(session.planModeState?.enabled).toBe(true);
			expect(session.planReferencePath).toBeUndefined();

			harness.abortController.abort();
		});
	}

	it("a reviewed approval whose snapshot creation straddles a mode selection writes no plan reference and exits nothing", async () => {
		const { harness, session, answer } = await pendingApprovalHarness("approve");
		const adoptStarted = Promise.withResolvers<void>();
		const adoptRelease = Promise.withResolvers<void>();
		const createSnapshot = session.createApprovedPlanSnapshot.bind(session);
		session.createApprovedPlanSnapshot = async plan => {
			adoptStarted.resolve();
			await adoptRelease.promise;
			return createSnapshot(plan);
		};
		const pending = proposePlan(session, "words-counter", { reviewed: true }) as Promise<{
			content: Array<{ text: string }>;
		}>;
		answer();
		await adoptStarted.promise;

		await harness.agent.setSessionMode({ sessionId: session.sessionId, modeId: "goal" });
		await harness.agent.setSessionMode({ sessionId: session.sessionId, modeId: "plan" });
		adoptRelease.resolve();
		expectSupersededProposal(await pending);

		expect(session.planModeState?.enabled).toBe(true);
		expect(session.planReferencePath).toBeUndefined();

		harness.abortController.abort();
	});

	it("a proposal still resolving when Goal and then a new Plan were selected writes nothing into the new Plan", async () => {
		const asked = vi.fn();
		const harness = await createHarness({
			elicitationHandler: async () => {
				asked();
				return { action: "accept", content: { value: "refine" } };
			},
		});
		const { session } = await enterPlanWithPlanFile(harness);
		const newPlanPath = session.planModeState?.planFilePath;
		const resolving = Promise.withResolvers<void>();
		const pending = proposePlan(session, "words-counter", { resolving: resolving.promise }) as Promise<{
			content: Array<{ text: string }>;
		}>;

		await harness.agent.setSessionMode({ sessionId: session.sessionId, modeId: "goal" });
		await harness.agent.setSessionMode({ sessionId: session.sessionId, modeId: "plan" });
		resolving.resolve();
		expectSupersededProposal(await pending);

		expect(asked).not.toHaveBeenCalled();
		expect(session.planModeState?.enabled).toBe(true);
		expect(session.planModeState?.planFilePath).toBe(newPlanPath);
		expect(session.planReferencePath).toBeUndefined();

		harness.abortController.abort();
	});

	for (const modeId of ["goal", "default"]) {
		it(`a proposal still resolving when ${modeId} was selected directly from Plan resolves without asking or writing`, async () => {
			const asked = vi.fn();
			const harness = await createHarness({
				elicitationHandler: async () => {
					asked();
					return { action: "accept", content: { value: "approve" } };
				},
			});
			const { session } = await enterPlanWithPlanFile(harness);
			const resolving = Promise.withResolvers<void>();
			const pending = proposePlan(session, "words-counter", { resolving: resolving.promise, reviewed: true });

			await harness.agent.setSessionMode({ sessionId: session.sessionId, modeId });
			expect(session.planModeState).toBeUndefined();
			resolving.resolve();
			expectSupersededProposal(await pending);

			expect(asked).not.toHaveBeenCalled();
			expect(session.planModeState).toBeUndefined();
			expect(session.planReferencePath).toBeUndefined();

			harness.abortController.abort();
		});
	}

	for (const value of ["refine", "approve"]) {
		it(`a ${value} answered after the transcript switched while the dialog was open writes nothing into the new transcript`, async () => {
			const { harness, session, opened, answer } = await pendingApprovalHarness(value);
			const planBefore = session.planModeState;
			const pending = proposePlan(session, "words-counter", { reviewed: true }) as Promise<{
				content: Array<{ text: string }>;
			}>;
			await opened;

			await session.newSession();
			answer();
			expectSupersededProposal(await pending);

			expect(session.planModeState).toEqual(planBefore);
			expect(session.planReferencePath).toBeUndefined();
			expect(session.adoptedPlans).toEqual([]);

			harness.abortController.abort();
		});
	}

	it("a newer approval's plan reference survives an older reviewed approval still creating its snapshot", async () => {
		const { harness, session, answer } = await pendingApprovalHarness("approve");
		const snapshotStarted = Promise.withResolvers<void>();
		const snapshotRelease = Promise.withResolvers<void>();
		const createSnapshot = session.createApprovedPlanSnapshot.bind(session);
		session.createApprovedPlanSnapshot = async plan => {
			snapshotStarted.resolve();
			await snapshotRelease.promise;
			return createSnapshot(plan);
		};
		const older = proposePlan(session, "words-counter", { reviewed: true }) as Promise<{
			content: Array<{ text: string }>;
		}>;
		answer();
		await snapshotStarted.promise;

		await harness.agent.setSessionMode({ sessionId: session.sessionId, modeId: "goal" });
		await harness.agent.setSessionMode({ sessionId: session.sessionId, modeId: "plan" });
		session.createApprovedPlanSnapshot = createSnapshot;
		await proposePlan(session, "words-counter");
		expect(session.planReferencePath).toBe("local://words-counter-plan.md");
		snapshotRelease.resolve();
		expectSupersededProposal(await older);

		expect(session.planReferencePath).toBe("local://words-counter-plan.md");
		expect(session.planModeState).toBeUndefined();

		harness.abortController.abort();
	});

	const INTELLIJ_CLIENT_INFO = { name: "JetBrains.IntelliJ IDEA", version: "262", _meta: { platform: "intellij" } };

	async function approvePlanOnTaskTier(
		clientInfo?: InitializeRequest["clientInfo"],
	): Promise<{ harness: AgentHarness; session: FakeAgentSession }> {
		const harness = await createHarness({
			elicitationHandler: async () => ({ action: "accept", content: { value: "approve:task" } }),
			clientInfo,
		});
		const { session } = await enterPlanWithPlanFile(harness);
		session.roleModelCycle = TWO_TIERS;
		await proposePlan(session, "words-counter");
		expect(session.planModeState).toBeUndefined();
		expect(session.model).toBe(TEST_MODELS[1]);
		return { harness, session };
	}

	/** The model value the IDE stored before approval switched to the `task` tier. */
	const PRE_APPROVAL_MODEL_VALUE = `${TEST_MODELS[0]!.provider}/${TEST_MODELS[0]!.id}`;

	/** What a JetBrains IDE sends before every prompt: its stored dropdown choices. */
	async function reassertStoredChoices(harness: AgentHarness, sessionId: string): Promise<void> {
		await harness.agent.setSessionConfigOption({ sessionId, configId: "mode", value: "plan" });
		await harness.agent.setSessionConfigOption({ sessionId, configId: "model", value: PRE_APPROVAL_MODEL_VALUE });
	}

	it("ignores a JetBrains client re-sending the pre-approval mode and model, across a resume", async () => {
		const { harness, session } = await approvePlanOnTaskTier(INTELLIJ_CLIENT_INFO);
		const sessionId = session.sessionId;

		await reassertStoredChoices(harness, sessionId);
		expect(session.planModeState).toBeUndefined();
		expect(session.model).toBe(TEST_MODELS[1]);

		// Agent restart: the guard must come back from the session file, not memory.
		await session.sessionManager.flush();
		await harness.agent.closeSession({ sessionId });
		const resumed = await harness.agent.resumeSession({ sessionId, cwd: harness.cwdA, mcpServers: [] });
		const modeOption = resumed.configOptions?.find(option => option.id === "mode");
		expect(modeOption?.currentValue).toBe("default");
		const resumedSession = harness.sessions.at(-1)!;
		await resumedSession.setModel(TEST_MODELS[1]!);
		await reassertStoredChoices(harness, sessionId);
		expect(resumedSession.planModeState).toBeUndefined();
		expect(resumedSession.model).toBe(TEST_MODELS[1]);

		harness.abortController.abort();
	});

	it("applies plan mode again once the JetBrains user picks another mode first", async () => {
		const { harness, session } = await approvePlanOnTaskTier(INTELLIJ_CLIENT_INFO);
		const sessionId = session.sessionId;

		await harness.agent.setSessionConfigOption({ sessionId, configId: "mode", value: "default" });
		await harness.agent.setSessionConfigOption({ sessionId, configId: "mode", value: "plan" });
		expect(session.planModeState?.enabled).toBe(true);
		// The model guard is independent: re-sending the old model is still ignored.
		await harness.agent.setSessionConfigOption({ sessionId, configId: "model", value: PRE_APPROVAL_MODEL_VALUE });
		expect(session.model).toBe(TEST_MODELS[1]);

		harness.abortController.abort();
	});

	it("applies the same mode and model requests from clients that do not re-send stored choices", async () => {
		const { harness, session } = await approvePlanOnTaskTier();

		await reassertStoredChoices(harness, session.sessionId);
		expect(session.planModeState?.enabled).toBe(true);
		expect(session.model).toBe(TEST_MODELS[0]);

		harness.abortController.abort();
	});

	it("keeps running when the client is gone before the bootstrap updates go out", async () => {
		// A client that disconnects right after `session/new` fails every later write.
		let disconnected = false;
		const refused = Promise.withResolvers<void>();
		const harness = await createHarness({
			sessionUpdateHook: () => {
				if (!disconnected) return;
				refused.resolve();
				throw new TypeError("Cannot write to a WritableStream that is closing or closed");
			},
		});
		vi.useFakeTimers();
		const { sessionId } = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		disconnected = true;
		await advanceBootstrapGuard();
		vi.useRealTimers();
		// Building the command list reads skills and commands from disk: the first write lands later.
		// An unhandled rejection from that write fails this test; one macrotask lets it surface.
		await refused.promise;
		await Bun.sleep(1);
		// The session survives the failed delivery.
		expect(harness.findSession(sessionId)).toBeDefined();
		harness.abortController.abort();
	});

	it("buffers compaction notifications until the client knows the session", async () => {
		const harness = await createHarness();
		vi.useFakeTimers();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const emit = (event: AgentSessionEvent) => {
			for (const listener of session.listeners()) listener(event);
		};

		emit({ type: "auto_compaction_start", reason: "threshold", action: "context-full" });
		expect(harness.extNotifications).toEqual([]);
		await advanceBootstrapGuard();
		emit({ type: "auto_compaction_end", action: "context-full", result: undefined, aborted: false, willRetry: true });
		await Promise.resolve();

		expect(harness.extNotifications).toEqual([
			{
				method: "_omp/compaction/start",
				params: { sessionId: created.sessionId, reason: "threshold", action: "context-full" },
			},
			{
				method: "_omp/compaction/end",
				params: expect.objectContaining({
					sessionId: created.sessionId,
					action: "context-full",
					aborted: false,
					willRetry: true,
				}),
			},
		]);
	});

	it("buffers retry notifications until the client knows the session and strips local error diagnostics", async () => {
		const harness = await createHarness();
		vi.useFakeTimers();
		const { sessionId } = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(sessionId)!;
		const emit = (event: AgentSessionEvent) => {
			for (const listener of session.listeners()) listener(event);
		};
		const errorMessage = "503 Service Unavailable";
		const contextFit = "Fallback skipped for context fit: local/tiny-window.";

		emit({
			type: "auto_retry_start",
			attempt: 1,
			maxAttempts: 2,
			delayMs: 500,
			errorMessage: `${errorMessage}\nraw-http-request=/tmp/omp-test-request.json`,
		});
		expect(harness.extNotifications).toEqual([]);
		await advanceBootstrapGuard();
		emit({
			type: "auto_retry_end",
			success: false,
			attempt: 1,
			finalError: `${errorMessage}\nraw-http-request-save-failed=permission denied\n\n${contextFit}`,
		});
		await Promise.resolve();

		expect(harness.extNotifications).toEqual([
			{ method: "_omp/retry/start", params: { sessionId, attempt: 1, maxAttempts: 2, delayMs: 500, errorMessage } },
			{
				method: "_omp/retry/end",
				params: { sessionId, attempt: 1, success: false, finalError: `${errorMessage}\n\n${contextFit}` },
			},
		]);
	});

	it("pushes config_option_update when thinking level changes internally", async () => {
		// Internal callers (slash commands, model auto-adjust, extension UI) call
		// AgentSession.setThinkingLevel directly without going through the ACP
		// setSessionConfigOption surface. Once lifetime delivery opens after the
		// bootstrap guard, those changes must surface to clients as
		// `config_option_update` so TORTAS-style fleet views stay in sync.
		const harness = await createHarness();
		vi.useFakeTimers();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		// Open lifetime delivery before driving an internal thinking-level change.
		await advanceBootstrapGuard();

		const updatesBefore = harness.updates.length;
		session.setThinkingLevel("high");

		const pushedAfter = harness.updates.slice(updatesBefore);
		const configUpdates = pushedAfter.filter(
			notification =>
				notification.sessionId === created.sessionId &&
				notification.update.sessionUpdate === "config_option_update",
		);
		expect(configUpdates.length).toBeGreaterThanOrEqual(1);
		expectAcpNotifications(configUpdates);
		const firstUpdate = configUpdates[0]!.update;
		if (firstUpdate.sessionUpdate !== "config_option_update") {
			throw new Error("expected config_option_update");
		}
		const thinkingConfig = firstUpdate.configOptions.find(option => option.id === "thinking") as
			| { currentValue?: unknown }
			| undefined;
		expect(thinkingConfig?.currentValue).toBe("high");

		// Setting to the same level must not produce a redundant notification.
		const updatesBeforeRedundant = harness.updates.length;
		session.setThinkingLevel("high");
		expect(harness.updates.length).toBe(updatesBeforeRedundant);

		vi.useRealTimers();
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("suppresses lifetime config_option_update during the bootstrap window", async () => {
		// Regression for codex review on #1060: an extension `session_start`
		// handler calling `setThinkingLevel` must not push a
		// `config_option_update` for a session id the client has not been told
		// about yet (matches Zed's `Received session notification for unknown
		// session` race that `#scheduleBootstrapUpdates` already guards).
		// The fake harness lets us simulate that pre-bootstrap window by
		// driving the change before advancing past the 50ms guard.
		const harness = await createHarness();
		vi.useFakeTimers();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;

		const updatesBefore = harness.updates.length;
		// Without a prompt or the bootstrap timer firing, lifetime delivery
		// remains gated even though event capture is already installed.
		session.setThinkingLevel("high");

		const beforeBootstrap = harness.updates
			.slice(updatesBefore)
			.filter(
				notification =>
					notification.sessionId === created.sessionId &&
					notification.update.sessionUpdate === "config_option_update",
			);
		expect(beforeBootstrap.length).toBe(0);
		// Opening delivery lets subsequent internal changes reach the client.
		await advanceBootstrapGuard();
		const baseline = harness.updates.length;
		session.setThinkingLevel("medium");
		const afterBootstrap = harness.updates
			.slice(baseline)
			.filter(
				notification =>
					notification.sessionId === created.sessionId &&
					notification.update.sessionUpdate === "config_option_update",
			);
		expect(afterBootstrap.length).toBeGreaterThanOrEqual(1);

		vi.useRealTimers();
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("emits a single config_option_update per setSessionConfigOption(thinking) call", async () => {
		// Client-initiated thinking changes flow through #setThinkingLevelById,
		// which fires `thinking_level_changed` and lets the lifetime subscription
		// push the notification. The ACP surface must not also push a duplicate
		// `config_option_update` of its own.
		const harness = await createHarness();
		vi.useFakeTimers();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		// Open lifetime delivery so setSessionConfigOption produces exactly one
		// notification through the session listener.
		await advanceBootstrapGuard();

		const updatesBefore = harness.updates.length;
		const response = await harness.agent.setSessionConfigOption({
			sessionId: created.sessionId,
			configId: "thinking",
			value: "high",
		});

		const configUpdates = harness.updates
			.slice(updatesBefore)
			.filter(
				notification =>
					notification.sessionId === created.sessionId &&
					notification.update.sessionUpdate === "config_option_update",
			);
		expect(configUpdates.length).toBe(1);
		expectAcpNotifications(configUpdates);

		// The response still carries the fresh configOptions tree so the caller
		// gets the new state without relying on the notification.
		const thinkingOption = response.configOptions.find(option => option.id === "thinking") as
			| { currentValue?: unknown }
			| undefined;
		expect(thinkingOption?.currentValue).toBe("high");

		vi.useRealTimers();
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("emits a single config_option_update per /effort change", async () => {
		// `/effort <level>` calls AgentSession.setThinkingLevel, which fires
		// `thinking_level_changed`; the lifetime subscription turns that into a
		// `config_option_update`. The command's explicit notifyConfigChanged
		// must not add a second identical push, or clients redraw their config
		// UI twice per change.
		const harness = await createHarness();
		vi.useFakeTimers();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		await advanceBootstrapGuard();

		const updatesBefore = harness.updates.length;
		await harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/effort high" }],
		});

		const configUpdates = harness.updates
			.slice(updatesBefore)
			.filter(
				notification =>
					notification.sessionId === created.sessionId &&
					notification.update.sessionUpdate === "config_option_update",
			);
		expect(session.thinkingLevel).toBe("high");
		expect(configUpdates.length).toBe(1);
		expectAcpNotifications(configUpdates);
		const update = configUpdates[0]!.update;
		if (update.sessionUpdate !== "config_option_update") {
			throw new Error("expected config_option_update");
		}
		const thinkingOption = update.configOptions.find(option => option.id === "thinking") as
			| { currentValue?: unknown }
			| undefined;
		expect(thinkingOption?.currentValue).toBe("high");

		vi.useRealTimers();
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("delivers the thinking config update before resolving the command", async () => {
		const blocked = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		let holdConfig = false;
		const harness = await createHarness({
			sessionUpdateHook: async notification => {
				if (holdConfig && notification.update.sessionUpdate === "config_option_update") {
					blocked.resolve();
					await release.promise;
				}
			},
		});
		vi.useFakeTimers();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		await advanceBootstrapGuard();
		vi.useRealTimers();
		holdConfig = true;
		const baseline = harness.updates.length;
		const prompt = harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/effort high" }],
		});
		await blocked.promise;
		try {
			expect(await Promise.race([prompt.then(() => true), Bun.sleep(0).then(() => false)])).toBe(false);
			release.resolve();
			expect((await prompt).stopReason).toBe("end_turn");
			const updates = harness.updates.slice(baseline).filter(n => n.update.sessionUpdate === "config_option_update");
			expect(updates).toHaveLength(1);
			const update = updates[0]!.update;
			if (update.sessionUpdate !== "config_option_update") throw new Error("Expected config update");
			expect(update.configOptions.find(option => option.id === "thinking")?.currentValue).toBe("high");
		} finally {
			release.resolve();
			await prompt;
			harness.abortController.abort();
			await Bun.sleep(0);
		}
	});

	it("pushes config_option_update for /effort before the bootstrap timer fires", async () => {
		// An early client prompt opens lifetime delivery; /effort must emit
		// exactly one config update without waiting for the bootstrap timer.
		const harness = await createHarness();
		vi.useFakeTimers();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		// Do not advance the guard: the prompt itself establishes that
		// the client already knows this session.

		const updatesBefore = harness.updates.length;
		await harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/effort high" }],
		});

		const configUpdates = harness.updates
			.slice(updatesBefore)
			.filter(
				notification =>
					notification.sessionId === created.sessionId &&
					notification.update.sessionUpdate === "config_option_update",
			);
		expect(configUpdates.length).toBe(1);

		vi.useRealTimers();
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("pushes config_option_update when the model changes internally", async () => {
		// Internal callers (prewalk hand-offs, retry-fallback, model cycling)
		// change AgentSession's model directly without going through the ACP
		// setSessionConfigOption surface. Once lifetime delivery is ready,
		// those changes must surface to clients as
		// `config_option_update` — otherwise a client's model indicator (e.g.
		// Zed's status bar) goes stale the moment prewalk hands off to a
		// cheaper model mid-session.
		const harness = await createHarness();
		vi.useFakeTimers();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		await advanceBootstrapGuard();

		const updatesBefore = harness.updates.length;
		await session.setModel(TEST_MODELS[1]!);

		const pushedAfter = harness.updates.slice(updatesBefore);
		const configUpdates = pushedAfter.filter(
			notification =>
				notification.sessionId === created.sessionId &&
				notification.update.sessionUpdate === "config_option_update",
		);
		expect(configUpdates.length).toBeGreaterThanOrEqual(1);
		expectAcpNotifications(configUpdates);
		const firstUpdate = configUpdates[0]!.update;
		if (firstUpdate.sessionUpdate !== "config_option_update") {
			throw new Error("expected config_option_update");
		}
		const modelConfig = firstUpdate.configOptions.find(option => option.id === "model") as
			| { currentValue?: unknown }
			| undefined;
		expect(modelConfig?.currentValue).toBe(`${TEST_MODELS[1]!.provider}/${TEST_MODELS[1]!.id}`);

		// Setting to the same model must not produce a redundant notification.
		const updatesBeforeRedundant = harness.updates.length;
		await session.setModel(TEST_MODELS[1]!);
		expect(harness.updates.length).toBe(updatesBeforeRedundant);

		vi.useRealTimers();
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("emits a single config_option_update per setSessionConfigOption(model) call", async () => {
		// Client-initiated model changes flow through #setModelById, which now
		// changes the session model and fires `model_changed`, letting the
		// lifetime subscription push the notification. The ACP surface must not
		// also push a duplicate `config_option_update` of its own.
		const harness = await createHarness();
		vi.useFakeTimers();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		await advanceBootstrapGuard();

		const updatesBefore = harness.updates.length;
		const response = await harness.agent.setSessionConfigOption({
			sessionId: created.sessionId,
			configId: "model",
			value: `${TEST_MODELS[1]!.provider}/${TEST_MODELS[1]!.id}`,
		});

		const configUpdates = harness.updates
			.slice(updatesBefore)
			.filter(
				notification =>
					notification.sessionId === created.sessionId &&
					notification.update.sessionUpdate === "config_option_update",
			);
		expect(configUpdates.length).toBe(1);
		expectAcpNotifications(configUpdates);

		const modelOption = response.configOptions.find(option => option.id === "model") as
			| { currentValue?: unknown }
			| undefined;
		expect(modelOption?.currentValue).toBe(`${TEST_MODELS[1]!.provider}/${TEST_MODELS[1]!.id}`);

		vi.useRealTimers();
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("lists role selectors for ACP mobile voice settings", async () => {
		const harness = await createHarness();

		const result = (await harness.agent.extMethod("speech.models.list", {})) as Record<string, unknown> & {
			speechToText: { models: Array<{ value: string }> };
			textToSpeech: {
				models: Array<{ value: string; voices: unknown[] }>;
				voices: unknown[];
				speeds: Array<{ value: unknown }>;
			};
		};

		expect(result).toMatchObject({
			settings: {
				speechToTextModel: "modelRoles.dictation",
				textToSpeechModel: "modelRoles.speech",
				textToSpeechVoice: "tts.localVoice",
				speechVoice: "speech.voice",
				textToSpeechSpeed: "tts.localSpeed",
				speechSpeed: "speech.speed",
			},
			defaults: {
				speechToTextModel: "local/fluid-speech-pro",
				textToSpeechModel: "local/phonon-31m",
				voice: "harper",
				speed: 1,
			},
			speechToText: {
				setting: "modelRoles.dictation",
				defaultValue: "local/fluid-speech-pro",
			},
			textToSpeech: {
				modelSetting: "modelRoles.speech",
				voiceSetting: "tts.localVoice",
				speechVoiceSetting: "speech.voice",
				speedSetting: "tts.localSpeed",
				speechSpeedSetting: "speech.speed",
				defaultModel: "local/phonon-31m",
				defaultVoice: "harper",
				defaultSpeed: 1,
				speedRange: { min: 0.8, max: 1.3 },
			},
		});
		expect(result.speechToText.models).toContainEqual(
			expect.objectContaining({ value: "local/nemotron-streaming-en-0.6b" }),
		);
		expect(result.textToSpeech.models.map(model => model.value)).toEqual(["local/phonon-31m"]);
		expect(result.textToSpeech.models[0]?.voices).toEqual(result.textToSpeech.voices);
		// Speed presets are numbers so clients can write them straight into the numeric settings.
		expect(result.textToSpeech.speeds.map(speed => speed.value)).toEqual([0.8, 0.9, 1, 1.1, 1.2, 1.3]);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("accepts OMP extension methods and rejects unknown unprefixed methods", async () => {
		const harness = await createHarness();

		const result = await harness.agent.extMethod("_omp/sessions/listAll", { limit: 2 });

		expect(Array.isArray(result.sessions)).toBe(true);
		expect(typeof result.total).toBe("number");
		await expect(harness.agent.extMethod("omp/sessions/listAll", { limit: 2 })).rejects.toThrow(
			"Unknown ACP ext method",
		);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("advertises steering support for IntelliJ in initialize _meta", async () => {
		const harness = await createHarness();
		const response = await harness.agent.initialize({ protocolVersion: 1, clientCapabilities: {} } as Parameters<
			typeof harness.agent.initialize
		>[0]);
		expect(response._meta).toEqual({ steering: { supported: true } });
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("advertises resume but not loadSession to IntelliJ clients", async () => {
		// Given/When: a JetBrains client identifies itself via clientInfo._meta.platform.
		const harness = await createHarness();
		const response = await harness.agent.initialize({
			protocolVersion: 1,
			clientCapabilities: {},
			clientInfo: { name: "JetBrains.IntelliJ IDEA", version: "262", _meta: { platform: "intellij", jbai: false } },
		});
		// Then: no session/load replay path is offered; session/resume remains.
		expect(response.agentCapabilities).toMatchObject({ loadSession: false, sessionCapabilities: { resume: {} } });
		await harness.agent.dispose();
	});

	it("advertises resume but not loadSession to an air-plugin client without _meta", async () => {
		// Given/When: the current JetBrains Air plugin identifies itself only through
		// clientInfo.name ("air-plugin:<ide>") and sends no _meta at all.
		const harness = await createHarness();
		const response = await harness.agent.initialize({
			protocolVersion: 1,
			clientCapabilities: {},
			clientInfo: { name: "air-plugin:idea", title: "262.10968.63", version: "IntelliJ IDEA 2026.2.3" },
		});
		// Then: it is still recognized, so the replay path that breaks its turn
		// tracking stays unadvertised.
		expect(response.agentCapabilities).toMatchObject({ loadSession: false, sessionCapabilities: { resume: {} } });
		await harness.agent.dispose();
	});

	it.each([
		["IntelliJ", INTELLIJ_CLIENT_INFO],
		["air-plugin", { name: "air-plugin:idea", version: "2026.2.3" }],
		["Zed", { name: "zed", version: "1" }],
	])("offers %s no auto thought_level and a currentValue in the list", async (_label, clientInfo) => {
		// Clients map each select value onto a closed enum, so an OMP-only `auto`
		// fails the whole setup ("Couldn't load session settings" on JetBrains).
		const harness = await createHarness({
			clientInfo,
			prepareSession: session => {
				session.thinkingLevel = "auto";
			},
		});
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		expectAcpStructure(zNewSessionResponse, created);
		for (const option of created.configOptions ?? []) {
			if (option.type !== "select") continue;
			const values = option.options.map(entry => entry.value);
			expect(new Set(values).size, option.id).toBe(values.length);
			expect(values, option.id).toContain(option.currentValue);
		}
		const thinking = created.configOptions?.find(option => option.id === "thinking");
		expect(thinking?.type).toBe("select");
		if (thinking?.type !== "select") throw new Error("expected thinking select");
		expect(thinking.options.map(entry => entry.value)).not.toContain("auto");
		expect(thinking.currentValue).toBe("off");
		await harness.agent.dispose();
	});

	it("keeps advertising loadSession to non-JetBrains clients", async () => {
		const harness = await createHarness();
		const response = await harness.agent.initialize({
			protocolVersion: 1,
			clientCapabilities: {},
			clientInfo: { name: "zed", version: "1" },
		});
		expect(response.agentCapabilities?.loadSession).toBe(true);
		await harness.agent.dispose();
	});

	it("reports integer context usage before the first prompt", async () => {
		const usageSeen = Promise.withResolvers<SessionNotification>();
		const harness = await createHarness({
			sessionUpdateHook: notification => {
				if (notification.update.sessionUpdate === "usage_update") usageSeen.resolve(notification);
			},
		});
		vi.useFakeTimers();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		harness.findSession(created.sessionId)!.contextUsage = { tokens: 1234.6, contextWindow: 200_000, percent: 0.6 };
		await advanceBootstrapGuard();
		vi.useRealTimers();

		const usage = await usageSeen.promise;
		expect(usage.sessionId).toBe(created.sessionId);
		expect(usage.update).toEqual({ sessionUpdate: "usage_update", used: 1235, size: 200_000 });

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("reports context usage after each model turn while the prompt is still running", async () => {
		const usageSeen = Promise.withResolvers<SessionNotification>();
		const harness = await createHarness({
			sessionUpdateHook: notification => {
				if (notification.update.sessionUpdate === "usage_update") usageSeen.resolve(notification);
			},
		});
		// Bootstrap guard never fires, so the only usage_update must come from turn_end.
		vi.useFakeTimers();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		session.contextUsage = { tokens: 4_000, contextWindow: 100_000, percent: 4 };
		const gate = Promise.withResolvers<void>();
		session.promptGate = gate.promise;

		let settled = false;
		const prompt = harness.agent
			.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "work" }] })
			.finally(() => {
				settled = true;
			});
		await session.promptEntered.promise;
		for (const listener of session.listeners()) {
			listener({ type: "turn_end", message: makeAssistantMessage("step"), toolResults: [] } as AgentSessionEvent);
		}

		const midTurn = await usageSeen.promise;
		expect(settled).toBe(false);
		expect(midTurn.update).toEqual({ sessionUpdate: "usage_update", used: 4_000, size: 100_000 });

		gate.resolve();
		await prompt;
		vi.useRealTimers();
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("lists extension modules configured for the requested project, not the ACP process", async () => {
		const harness = await createHarness();
		const other = path.join(harness.cwdA, "other");
		const target = path.join(harness.cwdB, "fleet");
		await Bun.write(path.join(other, "package.json"), JSON.stringify({ omp: { extensions: ["./wrong.ts"] } }));
		await Bun.write(path.join(other, "wrong.ts"), "export default function wrong() {}\n");
		await Bun.write(path.join(target, "package.json"), JSON.stringify({ omp: { extensions: ["./hello.ts"] } }));
		await Bun.write(path.join(target, "hello.ts"), "export default function hello() {}\n");
		await Bun.write(path.join(harness.cwdA, ".omp", "config.yml"), "extensions:\n  - ./other\n");
		await Bun.write(
			path.join(harness.cwdB, ".omp", "config.yml"),
			"extensions:\n  - ./fleet\ndisabledExtensions:\n  - extension-module:hello\n",
		);
		cfgExtensions.set(Settings.instance, [other]);

		const result = await harness.agent.extMethod("_omp/extensions", { cwd: harness.cwdB });
		expect(result.extensions).toEqual(
			expect.arrayContaining([
				expect.objectContaining({
					id: "extension-module:hello",
					path: path.join(target, "hello.ts"),
					state: "disabled",
					disabledReason: "item-disabled",
					source: expect.objectContaining({ level: "project" }),
				}),
			]),
		);
		expect(result.extensions).not.toEqual(
			expect.arrayContaining([expect.objectContaining({ id: "extension-module:wrong" })]),
		);
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("steers a running turn through _session/steering", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		session.isStreaming = true;

		const result = await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [
				{ type: "text", text: "use the existing parser" },
				{ type: "image", data: "aW1hZ2U=", mimeType: "image/png" },
				{ type: "resource_link", uri: "file:///plan.md", name: "plan" },
			],
		});

		// Admission goes through AgentSession.joinActiveTurn — the atomic
		// check+enqueue primitive — never a raw steer() plus bridge heuristics.
		expect(result).toEqual({ outcome: "injected", queue: "steering" });
		expect(session.joinActiveTurnCalls).toEqual([
			{
				text: "use the existing parser\n\n[plan](file:///plan.md)",
				images: [{ type: "image", data: "aW1hZ2U=", mimeType: "image/png" }],
				queue: "steering",
			},
		]);
		expect(session.steerCalls).toEqual([
			{
				text: "use the existing parser\n\n[plan](file:///plan.md)",
				images: [{ type: "image", data: "aW1hZ2U=", mimeType: "image/png" }],
			},
		]);
		expect(session.followUpCalls).toEqual([]);
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("forwards a resource_link's uri to the model alongside its title", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;

		await harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "resource_link", name: "n", title: "t", uri: "file:///x" }],
		});

		expect(session.promptCalls).toEqual(["[t](file:///x)"]);
		harness.abortController.abort();
	});

	it("injects _session/steering into a running turn", async () => {
		const harness = await createHarness({ clientInfo: INTELLIJ_CLIENT_INFO });
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const gate = Promise.withResolvers<void>();
		session.promptGate = gate.promise;

		const prompt = harness.agent.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "work" }] });
		await session.promptEntered.promise;
		const steered = await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "also check X" }],
		});

		expect(steered).toEqual({ outcome: "injected" });
		expect(session.steerCalls).toEqual([{ text: "also check X", images: [] }]);
		expect(session.promptCalls).toEqual(["work"]);

		gate.resolve();
		expect((await prompt).stopReason).toBe("end_turn");
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("starts a new turn for _session/steering while idle", async () => {
		const harness = await createHarness({ clientInfo: INTELLIJ_CLIENT_INFO });
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;

		const steered = await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "start over" }],
		});
		await session.promptEntered.promise;

		expect(steered).toEqual({ outcome: "startedNewTurn" });
		expect(session.steerCalls).toEqual([]);
		expect(session.promptCalls).toEqual(["start over"]);
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("targets the follow-up queue when _meta.steering.queue is followUp", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		session.isStreaming = true;

		// A bare string prompt is accepted defensively for off-spec clients.
		const result = await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: "then run the tests",
			_meta: { steering: { queue: "followUp" } },
		});

		expect(result).toEqual({ outcome: "injected", queue: "followUp" });
		expect(session.joinActiveTurnCalls).toEqual([{ text: "then run the tests", images: [], queue: "followUp" }]);
		expect(session.followUpCalls).toEqual([{ text: "then run the tests", images: [] }]);
		expect(session.steerCalls).toEqual([]);
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("steers a turn whose prompt is still dispatching instead of queueing a second prompt", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		// Hold the turn inside AgentSession.prompt — the same window the real
		// session occupies in flight (#beginInFlight at prompt entry), so
		// joinActiveTurn classifies it live and the steer joins it.
		const dispatchHeld = Promise.withResolvers<void>();
		session.prompt = async (text: string) => {
			session.promptCalls.push(text);
			session.isStreaming = true;
			await dispatchHeld.promise;
			return true;
		};

		const clientPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "original task" }],
		});
		void clientPrompt.catch(() => undefined);
		await Bun.sleep(1);

		const result = await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "use the existing parser" }],
		});

		expect(result).toEqual({ outcome: "injected", queue: "steering" });
		expect(session.steerCalls).toEqual([{ text: "use the existing parser", images: [] }]);
		// Only the client's own prompt was ever started — the steer joins that
		// turn rather than queueing a second prompt behind it.
		expect(session.promptCalls).toEqual(["original task"]);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("hands a steer that outlives its turn back to the host instead of stranding it", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		// The run settles while joinActiveTurn is still admitting the message
		// (image preprocessing awaits real time before the enqueue): the
		// message must classify as not-admitted and never reach an idle queue.
		session.isStreaming = true;
		const realJoin = session.joinActiveTurn.bind(session);
		session.joinActiveTurn = async (
			text: string,
			images?: unknown[],
			options?: { queue?: "steering" | "followUp" },
		) => {
			session.isStreaming = false;
			return await realJoin(text, images, options);
		};

		const raced = await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "use the existing parser" }],
		});
		const racedFollowUp = await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "and then the tests" }],
			_meta: { steering: { queue: "followUp" } },
		});

		expect(raced).toEqual({ outcome: "promptRequired", queue: "steering" });
		expect(racedFollowUp).toEqual({ outcome: "promptRequired", queue: "followUp" });
		expect(session.joinActiveTurnCalls).toEqual([
			{ text: "use the existing parser", images: [], queue: "steering" },
			{ text: "and then the tests", images: [], queue: "followUp" },
		]);
		// Nothing was enqueued on the now-idle session: no autonomous
		// continuation can claim content the client still owns.
		expect(session.steerCalls).toEqual([]);
		expect(session.followUpCalls).toEqual([]);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	/** Yield macrotasks until `predicate` holds; fails instead of hanging. */
	async function waitUntil(predicate: () => boolean): Promise<void> {
		for (let attempt = 0; attempt < 200; attempt++) {
			if (predicate()) return;
			await eventLoopTurns(1);
		}
		throw new Error("condition not reached");
	}

	function hasChunk(harness: AgentHarness, sessionId: string, text: string): boolean {
		return harness.updates.some(
			n =>
				n.sessionId === sessionId &&
				n.update.sessionUpdate === "agent_message_chunk" &&
				n.update.content.type === "text" &&
				n.update.content.text === text,
		);
	}

	it("runs a steered /compact as a command and settles on the resumed run's agent_end", async () => {
		const harness = await createHarness({ clientInfo: INTELLIJ_CLIENT_INFO });
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const gate = Promise.withResolvers<void>();
		session.promptGate = gate.promise;

		let settled = false;
		const prompt = harness.agent
			.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "work" }] })
			.finally(() => {
				settled = true;
			});
		await session.promptEntered.promise;
		const steered = await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/compact" }],
		});

		expect(steered).toEqual({ outcome: "injected" });
		await waitUntil(() => hasChunk(harness, created.sessionId, "Compacted."));
		expect(session.compactCalls).toEqual([undefined]);
		expect(session.steerCalls).toEqual([]);
		// The run is still streaming (models the resumed turn): the prompt stays open.
		await eventLoopTurns(10);
		expect(settled).toBe(false);

		gate.resolve();
		expect((await prompt).stopReason).toBe("end_turn");
		harness.abortController.abort();
		await eventLoopTurns(1);
	});

	it("settles the prompt when a steered /compact ends the run without a resume", async () => {
		const harness = await createHarness({ clientInfo: INTELLIJ_CLIENT_INFO });
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		// Never released: the aborted run's agent_end never reaches ACP.
		session.promptGate = Promise.withResolvers<void>().promise;
		session.compactImpl = async () => {
			session.isStreaming = false;
		};

		const prompt = harness.agent.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "work" }] });
		await session.promptEntered.promise;
		await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/compact" }],
		});

		expect((await prompt).stopReason).toBe("end_turn");
		harness.abortController.abort();
		await eventLoopTurns(1);
	});

	it("runs steered builtins in arrival order and holds the prompt open across the original agent_end", async () => {
		const harness = await createHarness({ clientInfo: INTELLIJ_CLIENT_INFO });
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const gate = Promise.withResolvers<void>();
		session.promptGate = gate.promise;
		const compactGate = Promise.withResolvers<void>();
		session.compactImpl = () => compactGate.promise;

		let settled = false;
		const prompt = harness.agent
			.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "work" }] })
			.finally(() => {
				settled = true;
			});
		await session.promptEntered.promise;
		const steer = (text: string) =>
			harness.agent.extMethod("_session/steering", {
				sessionId: created.sessionId,
				prompt: [{ type: "text", text }],
			});
		expect(await steer("/compact first")).toEqual({ outcome: "injected" });
		await waitUntil(() => session.compactCalls.length === 1);
		expect(await steer("/compact second")).toEqual({ outcome: "injected" });

		// The original run ends while `second` still waits behind `first`.
		gate.resolve();
		await eventLoopTurns(10);
		expect(session.compactCalls).toEqual(["first"]);
		expect(settled).toBe(false);

		compactGate.resolve();
		expect((await prompt).stopReason).toBe("end_turn");
		expect(session.compactCalls).toEqual(["first", "second"]);
		harness.abortController.abort();
		await eventLoopTurns(1);
	});

	it("runs an idle steered /compact as its own prompt and releases the session", async () => {
		const harness = await createHarness({ clientInfo: INTELLIJ_CLIENT_INFO });
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;

		const steered = await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/compact" }],
		});

		expect(steered).toEqual({ outcome: "startedNewTurn" });
		await waitUntil(() => hasChunk(harness, created.sessionId, "Compacted."));
		expect(session.compactCalls).toEqual([undefined]);
		expect(session.promptCalls).toEqual([]);

		const next = await harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "next" }],
		});
		expect(next.stopReason).toBe("end_turn");
		expect(session.promptCalls).toEqual(["next"]);
		harness.abortController.abort();
		await eventLoopTurns(1);
	});

	it("settles the prompt when a steered command fails after the run went idle", async () => {
		// The client connection drops the command's own output: `/compact` rejects
		// after the aborted run went idle, with no agent_end and no resume.
		const harness = await createHarness({
			clientInfo: INTELLIJ_CLIENT_INFO,
			sessionUpdateHook: notification => {
				const update = notification.update;
				if (
					update.sessionUpdate === "agent_message_chunk" &&
					update.content.type === "text" &&
					update.content.text === "Compacted."
				) {
					throw new Error("client gone");
				}
			},
		});
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		session.promptGate = Promise.withResolvers<void>().promise;
		session.compactImpl = async () => {
			session.isStreaming = false;
		};

		let settled = false;
		const prompt = harness.agent
			.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "work" }] })
			.finally(() => {
				settled = true;
			});
		await session.promptEntered.promise;
		await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/compact" }],
		});

		await waitUntil(() => settled);
		expect((await prompt).stopReason).toBe("end_turn");
		expect(hasChunk(harness, created.sessionId, "Command /compact failed: client gone")).toBe(true);
		harness.abortController.abort();
		await eventLoopTurns(1);
	});

	it("drops builtins queued in a cancelled prompt without cancelling the next prompt", async () => {
		const harness = await createHarness({ clientInfo: INTELLIJ_CLIENT_INFO });
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		session.promptGate = Promise.withResolvers<void>().promise;
		const compactGate = Promise.withResolvers<void>();
		session.compactImpl = () => compactGate.promise;

		const promptA = harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "a" }],
		});
		await session.promptEntered.promise;
		const steer = (text: string) =>
			harness.agent.extMethod("_session/steering", {
				sessionId: created.sessionId,
				prompt: [{ type: "text", text }],
			});
		await steer("/compact first");
		await waitUntil(() => session.compactCalls.length === 1);
		await steer("/compact second");
		await harness.agent.cancel({ sessionId: created.sessionId });
		expect((await promptA).stopReason).toBe("cancelled");

		const gateB = Promise.withResolvers<void>();
		session.promptGate = gateB.promise;
		let settledB = false;
		const promptB = harness.agent
			.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "b" }] })
			.finally(() => {
				settledB = true;
			});
		await waitUntil(() => session.promptCalls.length === 2);

		compactGate.resolve();
		await eventLoopTurns(10);
		expect(session.compactCalls).toEqual(["first"]);
		expect(settledB).toBe(false);
		expect(hasChunk(harness, created.sessionId, "Compacted.")).toBe(false);

		gateB.resolve();
		expect((await promptB).stopReason).toBe("end_turn");
		harness.abortController.abort();
		await eventLoopTurns(1);
	});

	it("never starts a steered builtin queued behind its prompt's own command once that prompt is cancelled", async () => {
		const harness = await createHarness({ clientInfo: INTELLIJ_CLIENT_INFO });
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		// Prompt A is itself a slow builtin that ignores the cancel.
		const releaseA = Promise.withResolvers<void>();
		session.compactImpl = () => (session.compactCalls.length === 1 ? releaseA.promise : Promise.resolve());

		const promptA = harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/compact own" }],
		});
		await waitUntil(() => session.compactCalls.length === 1);
		expect(
			await harness.agent.extMethod("_session/steering", {
				sessionId: created.sessionId,
				prompt: [{ type: "text", text: "/compact steered" }],
			}),
		).toEqual({ outcome: "injected" });
		await harness.agent.cancel({ sessionId: created.sessionId });
		expect((await promptA).stopReason).toBe("cancelled");

		const gateB = Promise.withResolvers<void>();
		session.promptGate = gateB.promise;
		const promptB = harness.agent.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "b" }] });
		await waitUntil(() => session.promptCalls.length === 1);

		releaseA.resolve();
		await eventLoopTurns(10);
		expect(session.compactCalls).toEqual(["own"]);

		gateB.resolve();
		expect((await promptB).stopReason).toBe("end_turn");
		expect(session.compactCalls).toEqual(["own"]);
		expect(session.steerCalls).toEqual([]);
		harness.abortController.abort();
		await eventLoopTurns(1);
	});

	it("runs a steered builtin against session state its prompt's earlier command left behind", async () => {
		const harness = await createHarness({ clientInfo: INTELLIJ_CLIENT_INFO });
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const releaseOwn = Promise.withResolvers<void>();
		// The prompt's own command relocates the session (as `/move` does) while
		// a steered `/session info` waits behind it.
		session.compactImpl = async () => {
			await releaseOwn.promise;
			spyOn(session.sessionManager, "getCwd").mockReturnValue(harness.cwdB);
		};

		const promptA = harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/compact own" }],
		});
		await waitUntil(() => session.compactCalls.length === 1);
		await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/session info" }],
		});

		releaseOwn.resolve();
		expect((await promptA).stopReason).toBe("end_turn");
		const info = harness.updates.find(
			n =>
				n.update.sessionUpdate === "agent_message_chunk" &&
				n.update.content.type === "text" &&
				n.update.content.text.startsWith("Session: "),
		);
		expect(info?.update).toMatchObject({ content: { text: expect.stringContaining(`CWD: ${harness.cwdB}`) } });
		harness.abortController.abort();
		await eventLoopTurns(1);
	});

	it("rejects with the prompt command's error only after a steered command's resumed run ended", async () => {
		const harness = await createHarness({ clientInfo: INTELLIJ_CLIENT_INFO });
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const releaseOwn = Promise.withResolvers<void>();
		const resumeGate = Promise.withResolvers<void>();
		const failure = new Error("own command blew up");
		let failNextUsageRead = false;
		// The prompt's own `/compact` rejects when it reads usage after compacting.
		spyOn(session, "getContextUsage").mockImplementation(() => {
			if (!failNextUsageRead) return undefined;
			failNextUsageRead = false;
			throw failure;
		});
		session.compactImpl = async () => {
			if (session.compactCalls.length === 1) {
				await releaseOwn.promise;
				failNextUsageRead = true;
				return;
			}
			// The steered `/compact` resumes a run that streams into the same reply.
			session.isStreaming = true;
			void resumeGate.promise.then(() => {
				const resumed = makeAssistantMessage("resumed");
				for (const listener of session.listeners()) {
					listener({
						type: "message_update",
						message: resumed,
						assistantMessageEvent: { type: "text_delta", delta: "resumed" },
					} as AgentSessionEvent);
				}
				for (const listener of session.listeners()) {
					listener({ type: "agent_end", messages: [resumed] } as AgentSessionEvent);
				}
				session.isStreaming = false;
			});
		};

		let settled = false;
		const promptA = harness.agent
			.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "/compact own" }] })
			.finally(() => {
				settled = true;
			});
		const outcome = promptA.then(
			() => "resolved" as const,
			(error: unknown) => error,
		);
		await waitUntil(() => session.compactCalls.length === 1);
		await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/compact steered" }],
		});

		releaseOwn.resolve();
		await waitUntil(() => session.compactCalls.length === 2);
		await eventLoopTurns(10);
		expect(settled).toBe(false);

		resumeGate.resolve();
		expect(await outcome).toBe(failure);
		expect(hasChunk(harness, created.sessionId, "resumed")).toBe(true);
		harness.abortController.abort();
		await eventLoopTurns(1);
	});

	it("keeps a locally handled prompt open until the builtins steered into it ran", async () => {
		const harness = await createHarness({ clientInfo: INTELLIJ_CLIENT_INFO });
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const releaseOwn = Promise.withResolvers<void>();
		session.compactImpl = () => (session.compactCalls.length === 1 ? releaseOwn.promise : Promise.resolve());

		let settled = false;
		const promptA = harness.agent
			.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "/compact own" }] })
			.finally(() => {
				settled = true;
			});
		await waitUntil(() => session.compactCalls.length === 1);
		await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [
				{ type: "text", text: "/force read secret-from-a" },
				{ type: "image", data: "aGk=", mimeType: "image/png" },
			],
		});

		releaseOwn.resolve();
		// The steered `/force` runs inside A (its residual goes to A's session
		// steer) before A finishes; nothing is left for a later prompt.
		expect((await promptA).stopReason).toBe("end_turn");
		expect(settled).toBe(true);
		expect(session.forcedToolChoice).toBe("read");
		expect(session.steerCalls).toEqual([
			{ text: "secret-from-a", images: [{ type: "image", data: "aGk=", mimeType: "image/png" }] },
		]);

		const promptB = await harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "b" }],
		});
		expect(promptB.stopReason).toBe("end_turn");
		expect(session.steerCalls).toHaveLength(1);
		expect(session.promptCalls).toEqual(["b"]);
		harness.abortController.abort();
		await eventLoopTurns(1);
	});

	it("never overlaps a builtin still running for a cancelled prompt, and keeps later prompts usable", async () => {
		const harness = await createHarness({ clientInfo: INTELLIJ_CLIENT_INFO });
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		session.promptGate = Promise.withResolvers<void>().promise;
		// A's handler ignores the cancel and never returns.
		session.compactImpl = () => Promise.withResolvers<void>().promise;
		const notRun = "Command /compact not run: /compact from an earlier reply is still running.";
		const notRunCount = () =>
			harness.updates.filter(
				n =>
					n.update.sessionUpdate === "agent_message_chunk" &&
					n.update.content.type === "text" &&
					n.update.content.text === notRun,
			).length;

		const promptA = harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "a" }],
		});
		await session.promptEntered.promise;
		await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/compact stuck" }],
		});
		await waitUntil(() => session.compactCalls.length === 1);
		await harness.agent.cancel({ sessionId: created.sessionId });
		await promptA;

		// Steered into prompt B: refused, B stays usable and ends normally.
		const gateB = Promise.withResolvers<void>();
		session.promptGate = gateB.promise;
		const promptB = harness.agent.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "b" }] });
		await waitUntil(() => session.promptCalls.length === 2);
		await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/compact" }],
		});
		await waitUntil(() => notRunCount() === 1);
		gateB.resolve();
		expect((await promptB).stopReason).toBe("end_turn");

		// Sent as its own prompt C: refused the same way, C settles.
		const promptC = await harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/compact" }],
		});
		expect(promptC.stopReason).toBe("end_turn");
		expect(notRunCount()).toBe(2);
		expect(session.compactCalls).toEqual(["stuck"]);
		harness.abortController.abort();
		await eventLoopTurns(1);
	});

	it("steers a builtin's residual text with the original images into the running turn", async () => {
		const harness = await createHarness({ clientInfo: INTELLIJ_CLIENT_INFO });
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const gate = Promise.withResolvers<void>();
		session.promptGate = gate.promise;

		const prompt = harness.agent.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "work" }] });
		await session.promptEntered.promise;
		await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [
				{ type: "text", text: "/force read inspect this" },
				{ type: "image", data: "aGk=", mimeType: "image/png" },
			],
		});

		await waitUntil(() => session.steerCalls.length === 1);
		expect(session.steerCalls).toEqual([
			{ text: "inspect this", images: [{ type: "image", data: "aGk=", mimeType: "image/png" }] },
		]);
		expect(session.forcedToolChoice).toBe("read");
		expect(session.promptCalls).toEqual(["work"]);

		gate.resolve();
		expect((await prompt).stopReason).toBe("end_turn");
		harness.abortController.abort();
		await eventLoopTurns(1);
	});

	it("drops a builtin's residual text when its prompt was cancelled while the command ran", async () => {
		// Hold `/force`'s own status output so the command is still running when
		// the user stops prompt A and starts prompt B.
		const outputEntered = Promise.withResolvers<void>();
		const releaseOutput = Promise.withResolvers<void>();
		const harness = await createHarness({
			clientInfo: INTELLIJ_CLIENT_INFO,
			sessionUpdateHook: async notification => {
				const update = notification.update;
				if (
					update.sessionUpdate === "agent_message_chunk" &&
					update.content.type === "text" &&
					update.content.text === "Next turn forced to use read."
				) {
					outputEntered.resolve();
					await releaseOutput.promise;
				}
			},
		});
		// The cancelled response waits for accepted updates up to this bound; the client holds one.
		harness.agent.setCancelCleanupTimeoutForTesting(20);
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		session.promptGate = Promise.withResolvers<void>().promise;

		const promptA = harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "a" }],
		});
		await session.promptEntered.promise;
		await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [
				{ type: "text", text: "/force read secret-from-a" },
				{ type: "image", data: "aGk=", mimeType: "image/png" },
			],
		});
		await outputEntered.promise;
		await harness.agent.cancel({ sessionId: created.sessionId });
		expect((await promptA).stopReason).toBe("cancelled");

		const gateB = Promise.withResolvers<void>();
		session.promptGate = gateB.promise;
		const promptB = harness.agent.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "b" }] });
		await waitUntil(() => session.promptCalls.length === 2);

		releaseOutput.resolve();
		await eventLoopTurns(10);
		expect(session.steerCalls).toEqual([]);

		gateB.resolve();
		expect((await promptB).stopReason).toBe("end_turn");
		expect(session.steerCalls).toEqual([]);
		harness.abortController.abort();
		await eventLoopTurns(1);
	});

	it("rejects malformed _session/steering params as invalid params", async () => {
		const harness = await createHarness();
		await expect(harness.agent.extMethod("_session/steering", { sessionId: 1, prompt: [] })).rejects.toMatchObject({
			code: -32602,
		});
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("leaves an idle prompt unconsumed whether or not idleBehavior is set", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;

		// agent-shell sends idleBehavior: "promptRequired"; a client that omits
		// it must not get a detached startedNewTurn turn it cannot observe or
		// cancel — idle steering is always the host's to submit.
		const withMeta = await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "fresh task" }],
			_meta: { steering: { idleBehavior: "promptRequired" } },
		});
		const withoutMeta = await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "another task" }],
		});

		expect(withMeta).toEqual({ outcome: "promptRequired", queue: "steering" });
		expect(withoutMeta).toEqual({ outcome: "promptRequired", queue: "steering" });
		expect(session.steerCalls).toEqual([]);
		expect(session.followUpCalls).toEqual([]);
		expect(session.promptCalls).toEqual([]);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("reports a failed outcome when the session refuses the steer", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		session.isStreaming = true;
		session.steer = async () => {
			throw new Error("cannot steer");
		};

		const result = await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "please" }],
		});

		expect(result).toEqual({ outcome: "failed", reason: "cannot steer" });

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("rejects _session/steering for unknown sessions and empty or malformed prompts", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });

		// An unknown session is a client error, not a server fault: it must
		// surface as -32602 invalid params, not the generic -32603 a plain
		// Error becomes.
		await expect(
			harness.agent.extMethod("_session/steering", {
				sessionId: "missing-session",
				prompt: [{ type: "text", text: "hi" }],
			}),
		).rejects.toThrow("unknown session");
		// Null/non-object params map to the method's -32602 contract, not the
		// -32603 a TypeError dereference would surface as.
		for (const badParams of [null, "steer", 42] as never[]) {
			const error = await harness.agent.extMethod("_session/steering", badParams).then(
				() => undefined,
				(rejection: unknown) => rejection,
			);
			expect(error).toBeInstanceOf(RequestError);
			expect((error as RequestError).code).toBe(-32602);
		}
		await expect(
			harness.agent.extMethod("_session/steering", { sessionId: created.sessionId, prompt: 42 }),
		).rejects.toThrow("Invalid params");
		await expect(
			harness.agent.extMethod("_session/steering", { sessionId: created.sessionId, prompt: [] }),
		).rejects.toThrow("Invalid params");
		await expect(
			harness.agent.extMethod("_session/steering", { prompt: [{ type: "text", text: "hi" }] }),
		).rejects.toThrow("Invalid params");

		// Block-level malformations must surface as typed invalid-params errors
		// on the wire (code -32602), not TypeErrors or silently queued
		// undefined fields — including inherited names like `constructor`.
		for (const prompt of [
			[null],
			[{ type: "image" }],
			[{ type: "text" }],
			[{ type: "resource" }],
			[{ type: "resource", resource: { uri: "file:///x" } }],
			[{ type: "resource", resource: { uri: "file:///x", mimeType: "text/plain" } }],
			// A non-string arm that used to pass validation as long as the
			// *other* arm was a string: the converter selects whichever arm
			// it sees, so `text: 7` would have replaced the image blob with
			// the raw number in model input. Each malformed arm rejects on
			// its own row.
			[{ type: "resource", resource: { uri: "file:///x", blob: "<base64>", mimeType: "image/png", text: 7 } }],
			[{ type: "resource", resource: { uri: "file:///x", text: 7 } }],
			// Optional resource.mimeType is typed string (never null): a
			// present non-string value must reject instead of slipping into
			// the converter's image arm.
			[{ type: "resource", resource: { uri: "file:///x", blob: "<base64>", mimeType: 7 } }],
			[{ type: "nope", text: "hi" }],
			[{ type: "constructor" }],
			[{ type: "resource_link", uri: "file:///x", title: 5 }],
			// resource_link optional fields per the ACP schema: mimeType and
			// description are string|null, size is number|null — anything
			// else present rejects.
			[{ type: "resource_link", uri: "file:///x", mimeType: 7 }],
			[{ type: "resource_link", uri: "file:///x", description: 7 }],
			[{ type: "resource_link", uri: "file:///x", size: "large" }],
		] as unknown[]) {
			const error = await harness.agent
				.extMethod("_session/steering", { sessionId: created.sessionId, prompt })
				.then(
					() => undefined,
					(rejection: unknown) => rejection,
				);
			expect(error).toBeInstanceOf(RequestError);
			expect((error as RequestError).code).toBe(-32602);
		}

		// Both arms present and string is legal: only a malformed *selected*
		// arm rejects — never simultaneous valid arms. The text arm wins
		// conversion and the steer queues normally.
		const bothArms = await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "resource", resource: { uri: "file:///x", blob: "<base64>", text: "text wins" } }],
		});
		expect(bothArms).toEqual({ outcome: "promptRequired", queue: "steering" });
		// A `resource_link` `title`/`name` of `null` is legal (the ACP schema
		// types them `string | null`): treated exactly like an absent field,
		// never rejected as malformed.
		const nullTitle = await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "resource_link", uri: "file:///x", title: null }],
		});
		expect(nullTitle).toEqual({ outcome: "promptRequired", queue: "steering" });
		const unknownSessionError = await harness.agent
			.extMethod("_session/steering", {
				sessionId: "missing-session",
				prompt: [{ type: "text", text: "hi" }],
			})
			.then(
				() => undefined,
				(rejection: unknown) => rejection,
			);
		expect(unknownSessionError).toBeInstanceOf(RequestError);
		expect((unknownSessionError as RequestError).code).toBe(-32602);
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("replays stored plain-string user prompts without changing their text", async () => {
		const text = " \tKeep this spacing.\r\nSecond line.\n\n";
		const harness = await createHarness();
		const stored = new FakeAgentSession(harness.cwdA);
		harness.sessions.push(stored);
		stored.sessionManager.appendMessage({ role: "user", content: text, timestamp: Date.now() });
		stored.sessionManager.appendMessage({ role: "user", content: "", timestamp: Date.now() });
		stored.sessionManager.appendMessage(makeAssistantMessage("Stored reply."));
		await stored.sessionManager.ensureOnDisk();
		await stored.sessionManager.flush();

		await harness.agent.loadSession({ sessionId: stored.sessionId, cwd: harness.cwdA, mcpServers: [] });
		const replayed = harness.updates.filter(update => update.sessionId === stored.sessionId);
		const userChunks = replayed.filter(n => n.update.sessionUpdate === "user_message_chunk");
		const agentTexts = replayed.flatMap(({ update }) =>
			update.sessionUpdate === "agent_message_chunk" && update.content.type === "text" ? [update.content.text] : [],
		);

		expect(
			userChunks.map(({ update }) => (update.sessionUpdate === "user_message_chunk" ? update.content : update)),
		).toEqual([{ type: "text", text }]);
		expect(getChunkMessageId(userChunks[0]!)).toBeDefined();
		expect(agentTexts).toEqual(["Stored reply."]);
		expectAcpNotifications(harness.updates);
	});

	it("omits internal reminders from ACP history without filtering identical user text", async () => {
		const text = "<system-reminder>Update the todo list.</system-reminder>";
		const timestamp = Date.now();
		const harness = await createHarness();
		const stored = new FakeAgentSession(harness.cwdA);
		harness.sessions.push(stored);
		const messages: Array<Message | CustomMessage | HookMessage> = [
			{ role: "user", content: "Check the build", timestamp },
			{ role: "developer", content: [{ type: "text", text }], timestamp },
			{ role: "custom", customType: "ttsr-injection", content: "Style reminder", display: false, timestamp },
			{ role: "hookMessage", customType: "legacy", content: "\n", display: false, timestamp },
			{ role: "user", content: text, timestamp },
		];
		for (const message of messages) stored.sessionManager.appendMessage(message);
		await stored.sessionManager.ensureOnDisk();
		await stored.sessionManager.flush();

		await harness.agent.loadSession({ sessionId: stored.sessionId, cwd: harness.cwdA, mcpServers: [] });
		const userChunks = harness.updates.flatMap(({ sessionId, update }) =>
			sessionId === stored.sessionId && update.sessionUpdate === "user_message_chunk" ? [update.content] : [],
		);

		expect(userChunks).toEqual([
			{ type: "text", text: "Check the build" },
			{ type: "text", text },
		]);
	});

	it("replays messageIds and returns turn usage for prompts", async () => {
		const harness = await createHarness();
		const stored = new FakeAgentSession(harness.cwdA);
		harness.sessions.push(stored);
		stored.sessionManager.appendMessage({ role: "user", content: "hello", timestamp: Date.now() });
		stored.sessionManager.appendMessage(makeAssistantMessage("reply", "reasoning"));
		await stored.sessionManager.ensureOnDisk();
		await stored.sessionManager.flush();

		const loaded = await harness.agent.loadSession({
			sessionId: stored.sessionId,
			cwd: harness.cwdA,
			mcpServers: [],
		});
		expectAcpStructure(zLoadSessionResponse, loaded);
		const replayChunks = harness.updates.filter(
			update =>
				update.sessionId === stored.sessionId &&
				(update.update.sessionUpdate === "user_message_chunk" ||
					update.update.sessionUpdate === "agent_message_chunk" ||
					update.update.sessionUpdate === "agent_thought_chunk"),
		);
		const replayAssistantChunks = replayChunks.filter(
			update =>
				update.update.sessionUpdate === "agent_message_chunk" ||
				update.update.sessionUpdate === "agent_thought_chunk",
		);

		expect(
			replayChunks.every(
				update => typeof getChunkMessageId(update) === "string" && getChunkMessageId(update)!.length > 0,
			),
		).toBe(true);
		expect(new Set(replayAssistantChunks.map(update => getChunkMessageId(update))).size).toBe(1);

		const live = await harness.agent.newSession({ cwd: harness.cwdB, mcpServers: [] });
		const response = await harness.agent.prompt({
			sessionId: live.sessionId,
			prompt: [{ type: "text", text: "ping" }],
		});
		expectAcpStructure(zPromptResponse, response);
		expectAcpNotifications(harness.updates);

		const liveChunks = harness.updates.filter(
			update => update.sessionId === live.sessionId && update.update.sessionUpdate === "agent_message_chunk",
		);
		expect(response.usage).toEqual({
			inputTokens: 10,
			outputTokens: 5,
			cachedReadTokens: 2,
			cachedWriteTokens: 1,
			totalTokens: 18,
		});
		expect(
			liveChunks.some(
				update => typeof getChunkMessageId(update) === "string" && getChunkMessageId(update)!.length > 0,
			),
		).toBe(true);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("adds background subagent spend to usage_update cost (#19102)", async () => {
		const harness = await createHarness();
		const live = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(live.sessionId)!;
		(session as { getContextUsage(): unknown }).getContextUsage = () => ({ contextWindow: 1000, tokens: 10 });
		const costing = (total: number) => {
			const message = makeAssistantMessage("spent");
			message.usage.cost = { input: 0, output: total, cacheRead: 0, cacheWrite: 0, total };
			return message;
		};
		session.sessionManager.appendMessage(costing(1));
		// A blocking `task` result carries its child's $0.30; a background spawn's carries nothing.
		session.sessionManager.appendMessage({
			role: "toolResult",
			toolCallId: "blocking",
			toolName: "task",
			content: [{ type: "text", text: "done" }],
			details: { usage: costing(0.3).usage },
			isError: false,
			timestamp: Date.now(),
		});
		await session.sessionManager.ensureOnDisk();
		const artifacts = session.sessionManager.getSessionFile()!.slice(0, -".jsonl".length);
		const child = (id: string, cost: number): AgentRef => ({
			id,
			displayName: id,
			kind: "sub",
			status: "parked",
			session: null,
			sessionFile: path.join(artifacts, `${id}.jsonl`),
			generation: 0,
			createdAt: 0,
			lastActivity: 0,
			history: { metrics: { tokens: 1, requests: 1, tools: 0, cost, durationMs: 0 } },
		});
		// ACP registers the root itself as `kind: "main"` under `acp:<id>`; it is not part of its own tree.
		const rootRef: AgentRef = {
			...child(`acp:${live.sessionId}`, 1.3),
			kind: "main",
			sessionFile: session.sessionManager.getSessionFile()!,
		};
		const list = spyOn(AgentRegistry.global(), "list").mockReturnValue([
			rootRef,
			child("Blocking", 0.3),
			child("Background", 0.2),
		]);
		try {
			await harness.agent.prompt({ sessionId: live.sessionId, prompt: [{ type: "text", text: "ping" }] });
		} finally {
			list.mockRestore();
		}

		const usageUpdates = harness.updates.filter(
			update => update.sessionId === live.sessionId && update.update.sessionUpdate === "usage_update",
		);
		const last = usageUpdates.at(-1)?.update as { cost?: { amount: number } } | undefined;
		expect(last?.cost?.amount).toBeCloseTo(1.5, 10);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("counts a loaded session's persisted background subagent spend (#19102)", async () => {
		const harness = await createHarness();
		const stored = new FakeAgentSession(harness.cwdA);
		harness.sessions.push(stored);
		const costing = (total: number) => {
			const message = makeAssistantMessage("spent");
			message.usage.cost = { input: 0, output: total, cacheRead: 0, cacheWrite: 0, total };
			return message;
		};
		stored.sessionManager.appendMessage({ role: "user", content: "spawn", timestamp: Date.now() });
		stored.sessionManager.appendMessage(costing(1));
		await stored.sessionManager.ensureOnDisk();
		await stored.sessionManager.flush();
		// A background child from before the restart: only its own transcript records its spend.
		const artifacts = stored.sessionManager.getSessionFile()!.slice(0, -".jsonl".length);
		const child = SessionManager.create(harness.cwdA, artifacts);
		child.appendMessage({ role: "user", content: "probe", timestamp: Date.now() });
		child.appendMessage(costing(0.2));
		await child.ensureOnDisk();
		await child.flush();
		await child.close();

		try {
			await harness.agent.loadSession({ sessionId: stored.sessionId, cwd: harness.cwdA, mcpServers: [] });
			const loaded = harness.sessions.at(-1)!;
			(loaded as { getContextUsage(): unknown }).getContextUsage = () => ({ contextWindow: 1000, tokens: 10 });
			await harness.agent.prompt({ sessionId: stored.sessionId, prompt: [{ type: "text", text: "ping" }] });

			const last = harness.updates
				.filter(update => update.sessionId === stored.sessionId && update.update.sessionUpdate === "usage_update")
				.at(-1)?.update as { cost?: { amount: number } } | undefined;
			expect(last?.cost?.amount).toBeCloseTo(1.2, 10);
		} finally {
			for (const ref of AgentRegistry.global().list()) {
				if (ref.sessionFile?.startsWith(artifacts)) AgentRegistry.global().unregister(ref.id);
			}
			harness.abortController.abort();
			await Bun.sleep(0);
		}
	});

	it("loads a session stored under a legacy/hashed project directory (#7779)", async () => {
		const harness = await createHarness();
		const stored = new FakeAgentSession(harness.cwdA);
		harness.sessions.push(stored);
		stored.sessionManager.appendMessage({ role: "user", content: "legacy hello", timestamp: Date.now() });
		stored.sessionManager.appendMessage(makeAssistantMessage("legacy reply"));
		await stored.sessionManager.ensureOnDisk();
		await stored.sessionManager.flush();

		const sessionFile = stored.sessionManager.getSessionFile();
		if (!sessionFile) throw new Error("session file not persisted");
		const sessionId = stored.sessionId;
		// Release the writer so the directory can be renamed out from under it.
		await stored.dispose();

		// Simulate the hashed-directory era (#7397, reverted in #7656): the
		// session file lives under a project directory whose name the current
		// cwd->dir scheme would never produce, so the cwd-scoped scan misses it.
		const cwdDerivedDir = path.dirname(sessionFile);
		const sessionsRoot = path.dirname(cwdDerivedDir);
		const hashedDir = path.join(sessionsRoot, `home-cwd-a-${"a".repeat(64)}`);
		await fs.promises.rename(cwdDerivedDir, hashedDir);

		const loaded = await harness.agent.loadSession({
			sessionId,
			cwd: harness.cwdA,
			mcpServers: [],
		});
		expectAcpStructure(zLoadSessionResponse, loaded);

		const replayChunks = harness.updates.filter(
			update =>
				update.sessionId === sessionId &&
				(update.update.sessionUpdate === "user_message_chunk" ||
					update.update.sessionUpdate === "agent_message_chunk"),
		);
		expect(replayChunks.length).toBeGreaterThan(0);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("delivers the final visible answer when agent_end overtakes the assistant message_end (#4902)", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId);
		if (!session) throw new Error("session not registered");

		// Live turn as observed through the prompt subscription when the
		// fire-and-forget assistant message_end handler loses the race against
		// the agent_end flush: thinking streams, then the turn ends. No
		// text_delta and no message_end ever reach this subscriber — the final
		// text exists only on the agent_end payload.
		const assistantMessage = makeAssistantMessage("Final visible answer.", "Considering the greeting.");
		session.prompt = async (text: string): Promise<boolean> => {
			session.promptCalls.push(text);
			session.isStreaming = true;
			for (const listener of session.listeners()) {
				listener({
					type: "message_update",
					message: assistantMessage,
					assistantMessageEvent: { type: "thinking_delta", delta: "Considering the greeting." },
				} as AgentSessionEvent);
			}
			session.sessionManager.appendMessage(assistantMessage);
			for (const listener of session.listeners()) {
				listener({ type: "agent_end", messages: [assistantMessage] } as AgentSessionEvent);
			}
			session.isStreaming = false;
			return true;
		};

		const response = await harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "Say hello" }],
		});
		expectAcpStructure(zPromptResponse, response);
		expect(response.stopReason).toBe("end_turn");

		const chunks = harness.updates.filter(update => update.sessionId === created.sessionId);
		const thoughtChunks = chunks.filter(update => update.update.sessionUpdate === "agent_thought_chunk");
		const messageChunks = chunks.filter(update => update.update.sessionUpdate === "agent_message_chunk");
		expect(thoughtChunks).toHaveLength(1);
		// The visible answer must reach the client exactly once even though the
		// assistant message_end never arrived on this subscription.
		expect(messageChunks).toHaveLength(1);
		expect(messageChunks[0]?.update).toEqual(
			expect.objectContaining({
				sessionUpdate: "agent_message_chunk",
				content: { type: "text", text: "Final visible answer." },
			}),
		);
		// Flushed answer belongs to the same live message as the thought chunk.
		expect(getChunkMessageId(messageChunks[0]!)).toBe(getChunkMessageId(thoughtChunks[0]!)!);
		expectAcpNotifications(harness.updates);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("does not duplicate the final answer when the assistant message_end arrives before agent_end", async () => {
		// Companion to the #4902 regression: when message_end IS delivered, its
		// fallback emission wins and the agent_end flush must stay silent.
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId);
		if (!session) throw new Error("session not registered");

		const assistantMessage = makeAssistantMessage("Composed offline.", "quiet planning");
		session.prompt = async (text: string): Promise<boolean> => {
			session.promptCalls.push(text);
			session.isStreaming = true;
			for (const listener of session.listeners()) {
				listener({
					type: "message_update",
					message: assistantMessage,
					assistantMessageEvent: { type: "thinking_delta", delta: "quiet planning" },
				} as AgentSessionEvent);
			}
			for (const listener of session.listeners()) {
				listener({ type: "message_end", message: assistantMessage } as AgentSessionEvent);
			}
			session.sessionManager.appendMessage(assistantMessage);
			for (const listener of session.listeners()) {
				listener({ type: "agent_end", messages: [assistantMessage] } as AgentSessionEvent);
			}
			session.isStreaming = false;
			return true;
		};

		const response = await harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "Say hello" }],
		});
		expectAcpStructure(zPromptResponse, response);

		const messageChunks = harness.updates.filter(
			update => update.sessionId === created.sessionId && update.update.sessionUpdate === "agent_message_chunk",
		);
		expect(messageChunks).toHaveLength(1);
		expect(messageChunks[0]?.update).toEqual(
			expect.objectContaining({
				content: { type: "text", text: "Composed offline." },
			}),
		);
		expectAcpNotifications(harness.updates);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("surfaces a provider error that reaches the client only via agent_end and rejects the prompt", async () => {
		// A request that fails before streaming any assistant events (e.g.
		// GitHub Copilot's HTTP 400 model_not_supported) emits no
		// message_update/message_end — only agent_end carrying an empty
		// assistant message with errorMessage. The client must still see why
		// the turn ended instead of a silent stop.
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId);
		if (!session) throw new Error("session not registered");

		const errorText = "400 The requested model is not supported.";
		const failedMessage = {
			...makeAssistantMessage(""),
			stopReason: "error" as const,
			errorMessage: errorText,
			errorStatus: 400,
		};
		session.prompt = async (text: string): Promise<boolean> => {
			session.promptCalls.push(text);
			session.isStreaming = true;
			session.sessionManager.appendMessage(failedMessage);
			for (const listener of session.listeners()) {
				listener({ type: "agent_end", messages: [failedMessage] } as AgentSessionEvent);
			}
			session.isStreaming = false;
			return true;
		};

		await expect(
			harness.agent.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "Say hello" }] }),
		).rejects.toMatchObject({
			code: -32603,
			message: `Internal error: Provider request failed: ${errorText}`,
			data: { httpStatus: 400 },
		});

		const messageChunks = harness.updates.filter(
			update => update.sessionId === created.sessionId && update.update.sessionUpdate === "agent_message_chunk",
		);
		expect(messageChunks).toHaveLength(1);
		expect(messageChunks[0]?.update).toEqual(expect.objectContaining({ content: { type: "text", text: errorText } }));
		expectAcpNotifications(harness.updates);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("does not re-send a streamed error chunk from the agent_end fallback", async () => {
		// When the error DID stream (message_update with an `error` event maps
		// to an agent_message_chunk), the agent_end fallback must stay silent —
		// even though agent_end races the in-flight chunk delivery.
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId);
		if (!session) throw new Error("session not registered");

		const errorText = "upstream stream failed";
		const failedMessage = {
			...makeAssistantMessage(""),
			stopReason: "error" as const,
			errorMessage: errorText,
		};
		session.prompt = async (text: string): Promise<boolean> => {
			session.promptCalls.push(text);
			session.isStreaming = true;
			for (const listener of session.listeners()) {
				listener({
					type: "message_update",
					message: failedMessage,
					assistantMessageEvent: { type: "error", error: { errorMessage: errorText } },
				} as AgentSessionEvent);
			}
			session.sessionManager.appendMessage(failedMessage);
			for (const listener of session.listeners()) {
				listener({ type: "agent_end", messages: [failedMessage] } as AgentSessionEvent);
			}
			session.isStreaming = false;
			return true;
		};

		await expect(
			harness.agent.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "Say hello" }] }),
		).rejects.toMatchObject({ code: -32603, message: `Internal error: Provider request failed: ${errorText}` });

		const messageChunks = harness.updates.filter(
			update => update.sessionId === created.sessionId && update.update.sessionUpdate === "agent_message_chunk",
		);
		expect(messageChunks).toHaveLength(1);
		expect(messageChunks[0]?.update).toEqual(expect.objectContaining({ content: { type: "text", text: errorText } }));
		expectAcpNotifications(harness.updates);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	describe("provider outcomes over the ACP transport", () => {
		afterEach(disposeTestSessions);

		const quotaFailure = {
			stopReason: "error",
			errorMessage: "429 quota exceeded for this account",
		} satisfies MockResponse;
		const transientError = { throw: "503 service unavailable: overloaded_error" };
		const answer = { content: ["Final answer."] };
		const toolCall = (name: string): MockResponse => ({
			content: [{ type: "toolCall", id: "toolu_probe", name, arguments: {} }],
		});
		const cases: Array<{
			name: string;
			responses: MockResponse[];
			outcome: "error" | "end_turn" | "refusal" | "max_tokens";
			retry?: boolean;
			text?: string[];
			nextPrompt?: boolean;
			toolStatus?: "completed" | "failed";
		}> = [
			{
				name: "permanent quota failure",
				responses: [quotaFailure],
				outcome: "error",
				text: [quotaFailure.errorMessage],
			},
			{
				name: "provider failure without error text",
				responses: [{ stopReason: "error", errorMessage: "" }],
				outcome: "error",
				text: [],
				nextPrompt: true,
			},
			{
				name: "refused provider connection",
				responses: [
					{ stopReason: "error", errorMessage: "Couldn't connect to the API host (connection refused)." },
				],
				outcome: "error",
			},
			{ name: "retry exhaustion", responses: [transientError, transientError], retry: true, outcome: "error" },
			{ name: "retry recovery", responses: [transientError, answer], retry: true, outcome: "end_turn" },
			{
				name: "provider failure after a completed tool",
				responses: [toolCall("probe"), quotaFailure],
				outcome: "error",
				toolStatus: "completed",
			},
			{
				name: "successful response after a failed tool",
				responses: [toolCall("missing_tool"), answer],
				outcome: "end_turn",
				toolStatus: "failed",
			},
			{
				name: "model refusal",
				responses: [{ stopReason: "error", errorMessage: "The model refused to answer." }],
				outcome: "refusal",
			},
			{
				name: "structured content filter without error text",
				responses: [{ stopReason: "error", stopDetails: { type: "sensitive" }, errorMessage: "" }],
				outcome: "refusal",
			},
			{
				name: "model token limit",
				responses: [{ stopReason: "length", content: ["Partial answer."] }],
				outcome: "max_tokens",
			},
		];

		it.each(cases)(
			"reports $outcome for $name",
			async ({ responses, outcome, retry, text, nextPrompt, toolStatus }) => {
				const cwd = harnessDir().path();
				const probe: AgentTool = {
					name: "probe",
					label: "Probe",
					description: "Return a result",
					parameters: type({}),
					execute: async () => ({ content: [{ type: "text", text: "Tool succeeded." }], details: undefined }),
				};
				const { session, mock } = createTestSession({
					responses: nextPrompt ? [...responses, answer] : responses,
					sessionManager: SessionManager.inMemory(cwd),
					settings: {
						"retry.enabled": retry ?? false,
						"retry.baseDelayMs": 5,
						"retry.maxDelayMs": 100,
						"retry.maxRetries": 1,
						"retry.modelFallback": false,
					},
					tools: [probe],
					config: { toolRegistry: new Map([[probe.name, probe]]) },
				});
				const updates: SessionUpdate[] = [];
				const clientToAgent = new TransformStream<Uint8Array>();
				const agentToClient = new TransformStream<Uint8Array>();
				const client = new ClientSideConnection(
					() => ({
						requestPermission: async () => ({ outcome: { outcome: "selected", optionId: "allow_once" } }),
						sessionUpdate: async ({ update }) => void updates.push(update),
					}),
					ndJsonStream(clientToAgent.writable, agentToClient.readable),
				);
				const server = createAcpConnection(
					ndJsonStream(agentToClient.writable, clientToAgent.readable),
					async () => session,
				);
				try {
					await client.initialize({ protocolVersion: 1, clientCapabilities: {} });
					const { sessionId } = await client.newSession({ cwd, mcpServers: [] });
					const prompt = () => client.prompt({ sessionId, prompt: [{ type: "text", text: "Respond." }] });
					if (outcome === "error") {
						await expect(prompt()).rejects.toMatchObject({
							code: -32603,
							data: { provider: mock.provider, model: mock.id },
						});
					} else {
						expect((await prompt()).stopReason).toBe(outcome);
					}
					expect(mock.calls).toHaveLength(responses.length);
					const chunks = updates.flatMap(update =>
						update.sessionUpdate === "agent_message_chunk" && update.content.type === "text"
							? [update.content.text]
							: [],
					);
					if (text !== undefined) expect(chunks).toEqual(text);
					if (outcome === "end_turn") expect(chunks.at(-1)).toBe("Final answer.");
					if (toolStatus) {
						const probeUpdates = updates.filter(
							update => "toolCallId" in update && update.toolCallId === "toolu_probe",
						);
						expect(probeUpdates.at(-1)).toMatchObject({ status: toolStatus });
					}
					if (nextPrompt) {
						// A rejected prompt releases the turn so a client can prompt again.
						expect((await prompt()).stopReason).toBe("end_turn");
					}
					await client.closeSession({ sessionId });
				} finally {
					await clientToAgent.writable.close();
					await server.closed;
					await agentToClient.writable.close();
					await client.closed;
				}
			},
		);
	});

	it("replays assistant tool calls and matching results without duplicating the start", async () => {
		const harness = await createHarness();
		const stored = new FakeAgentSession(harness.cwdA);
		harness.sessions.push(stored);
		stored.sessionManager.appendMessage({ role: "user", content: "run tests", timestamp: Date.now() });
		stored.sessionManager.appendMessage({
			role: "assistant",
			content: [
				{
					type: "toolCall",
					id: "toolu_bash_replay",
					name: "bash",
					arguments: { command: "npm test" },
				},
			],
			api: "anthropic-messages",
			provider: "anthropic",
			model: TEST_MODELS[0].id,
			usage: {
				input: 1,
				output: 1,
				cacheRead: 0,
				cacheWrite: 0,
				totalTokens: 2,
				cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
			},
			stopReason: "toolUse",
			timestamp: Date.now(),
		});
		stored.sessionManager.appendMessage({
			role: "toolResult",
			toolCallId: "toolu_bash_replay",
			toolName: "bash",
			content: [{ type: "text", text: "tests passed" }],
			isError: false,
			timestamp: Date.now(),
		});
		await stored.sessionManager.ensureOnDisk();
		await stored.sessionManager.flush();

		await harness.agent.loadSession({
			sessionId: stored.sessionId,
			cwd: harness.cwdA,
			mcpServers: [],
		});

		const toolUpdates = harness.updates
			.filter(update => update.sessionId === stored.sessionId)
			.map(notification => notification.update)
			.filter(update => "toolCallId" in update && update.toolCallId === "toolu_bash_replay");
		const starts = toolUpdates.filter(update => update.sessionUpdate === "tool_call");
		const completions = toolUpdates.filter(
			update => update.sessionUpdate === "tool_call_update" && update.status === "completed",
		);

		expect(starts).toHaveLength(1);
		expect(starts[0]).toEqual(
			expect.objectContaining({
				sessionUpdate: "tool_call",
				toolCallId: "toolu_bash_replay",
				rawInput: { command: "npm test" },
			}),
		);
		expect(starts[0]).toEqual(
			expect.objectContaining({
				content: expect.arrayContaining([{ type: "content", content: { type: "text", text: "$ npm test" } }]),
			}),
		);
		expect(starts.some(update => "rawInput" in update && JSON.stringify(update.rawInput) === "{}")).toBe(false);
		expect(completions).toHaveLength(1);
		expect(completions[0]).toEqual(
			expect.objectContaining({
				content: expect.arrayContaining([{ type: "content", content: { type: "text", text: "tests passed" } }]),
			}),
		);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("replays recorded tool intents as _meta.intent", async () => {
		const harness = await createHarness();
		const stored = new FakeAgentSession(harness.cwdA);
		harness.sessions.push(stored);
		stored.sessionManager.appendMessage({ role: "user", content: "run tests", timestamp: Date.now() });
		stored.sessionManager.appendMessage({
			...makeAssistantMessage(""),
			content: [
				{
					type: "toolCall",
					id: "toolu_bash",
					name: "bash",
					arguments: { command: "npm test" },
					intent: "Running tests",
				},
				{ type: "toolCall", id: "toolu_read", name: "read", arguments: { path: "a.ts" } },
			],
			stopReason: "toolUse",
		});
		for (const [toolCallId, toolName] of [
			["toolu_bash", "bash"],
			["toolu_read", "read"],
		]) {
			stored.sessionManager.appendMessage({
				role: "toolResult",
				toolCallId,
				toolName,
				content: [{ type: "text", text: "done" }],
				isError: false,
				timestamp: Date.now(),
			});
		}
		await stored.sessionManager.ensureOnDisk();
		await stored.sessionManager.flush();

		await harness.agent.loadSession({ sessionId: stored.sessionId, cwd: harness.cwdA, mcpServers: [] });

		const starts = harness.updates
			.filter(notification => notification.sessionId === stored.sessionId)
			.map(notification => notification.update)
			.filter(update => update.sessionUpdate === "tool_call");
		expect(starts.find(update => update.toolCallId === "toolu_bash")).toMatchObject({
			title: "$ npm test",
			_meta: { intent: "Running tests" },
		});
		expect(starts.find(update => update.toolCallId === "toolu_read")?._meta?.intent).toBeUndefined();

		harness.abortController.abort();
	});

	it("does not replay internal peer messages to ACP clients", async () => {
		const harness = await createHarness();
		const stored = new FakeAgentSession(harness.cwdA);
		harness.sessions.push(stored);
		stored.sessionManager.appendMessage({ role: "user", content: "Delegate this task", timestamp: Date.now() });
		stored.sessionManager.appendMessage({
			...makeAssistantMessage(""),
			content: [
				{
					type: "toolCall",
					id: "toolu_hub_replay",
					name: "write",
					arguments: { path: "agent://Scout", content: "Private coordination" },
				},
			],
			stopReason: "toolUse",
		});
		stored.sessionManager.appendMessage({
			role: "toolResult",
			toolCallId: "toolu_hub_replay",
			toolName: "write",
			content: [{ type: "text", text: "Delivered to Scout." }],
			isError: false,
			timestamp: Date.now(),
		});
		await stored.sessionManager.ensureOnDisk();
		await stored.sessionManager.flush();

		await harness.agent.loadSession({
			sessionId: stored.sessionId,
			cwd: harness.cwdA,
			mcpServers: [],
		});

		const hubUpdates = harness.updates
			.filter(update => update.sessionId === stored.sessionId)
			.map(notification => notification.update)
			.filter(update => "toolCallId" in update && update.toolCallId === "toolu_hub_replay");
		expect(hubUpdates).toEqual([]);

		harness.abortController.abort();
	});

	it("preserves tool_use input payloads when replaying assistant tool calls", async () => {
		const harness = await createHarness();
		const stored = new FakeAgentSession(harness.cwdA);
		harness.sessions.push(stored);
		stored.sessionManager.appendMessage({ role: "user", content: "use custom tool", timestamp: Date.now() });
		stored.sessionManager.appendMessage({
			role: "assistant",
			content: [
				{
					type: "tool_use",
					id: "toolu_custom",
					name: "custom_tool",
					input: "raw custom payload",
				},
			] as unknown as Array<{ type: "toolCall"; id: string; name: string; arguments: Record<string, unknown> }>,
			api: "openai-responses",
			provider: "openai",
			model: TEST_MODELS[1].id,
			usage: {
				input: 1,
				output: 1,
				cacheRead: 0,
				cacheWrite: 0,
				totalTokens: 2,
				cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
			},
			stopReason: "toolUse",
			timestamp: Date.now(),
		});
		await stored.sessionManager.ensureOnDisk();
		await stored.sessionManager.flush();

		await harness.agent.loadSession({
			sessionId: stored.sessionId,
			cwd: harness.cwdA,
			mcpServers: [],
		});

		const start = harness.updates
			.filter(update => update.sessionId === stored.sessionId)
			.map(notification => notification.update)
			.find(update => "toolCallId" in update && update.toolCallId === "toolu_custom");

		expect(start).toEqual(
			expect.objectContaining({
				sessionUpdate: "tool_call",
				toolCallId: "toolu_custom",
				rawInput: "raw custom payload",
			}),
		);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("does not replay silent-abort marker as agent_message_chunk to ACP clients", async () => {
		const harness = await createHarness();
		const stored = new FakeAgentSession(harness.cwdA);
		harness.sessions.push(stored);
		stored.sessionManager.appendMessage({ role: "user", content: "start", timestamp: Date.now() });
		// Simulate a silent-abort assistant message: empty content, errorMessage = marker
		stored.sessionManager.appendMessage({
			role: "assistant",
			content: [],
			api: "anthropic-messages",
			provider: "anthropic",
			model: TEST_MODELS[0].id,
			usage: {
				input: 0,
				output: 0,
				cacheRead: 0,
				cacheWrite: 0,
				totalTokens: 0,
				cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
			},
			stopReason: "aborted",
			errorMessage: SILENT_ABORT_MARKER,
			timestamp: Date.now(),
		});
		await stored.sessionManager.ensureOnDisk();
		await stored.sessionManager.flush();

		await harness.agent.loadSession({
			sessionId: stored.sessionId,
			cwd: harness.cwdA,
			mcpServers: [],
		});
		const replayChunks = harness.updates.filter(
			update => update.sessionId === stored.sessionId && update.update.sessionUpdate === "agent_message_chunk",
		);
		// The silent-abort marker MUST NOT surface as a replayed message chunk
		const markerChunks = replayChunks.filter(
			update =>
				update.update.sessionUpdate === "agent_message_chunk" &&
				update.update.content.type === "text" &&
				update.update.content.text === SILENT_ABORT_MARKER,
		);
		expect(markerChunks).toHaveLength(0);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("emits ACP plan updates from live todo results", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;

		session.prompt = async (text: string): Promise<boolean> => {
			session.promptCalls.push(text);
			session.isStreaming = true;
			for (const listener of session.listeners()) {
				listener({
					type: "tool_execution_end",
					toolCallId: "todo_1",
					toolName: "todo",
					isError: false,
					result: {
						content: [{ type: "text", text: "updated" }],
						details: {
							phases: [
								{
									name: "Work",
									tasks: [
										{ content: "Fix bug", status: "in_progress" },
										{ content: "Run tests", status: "completed" },
									],
								},
							],
						},
					},
				} as AgentSessionEvent);
				listener({
					type: "tool_execution_end",
					toolCallId: "todo_empty",
					toolName: "todo",
					isError: false,
					result: {
						content: [{ type: "text", text: "cleared" }],
						details: { phases: [] },
					},
				} as AgentSessionEvent);
				listener({ type: "agent_end", messages: [] } as AgentSessionEvent);
			}
			session.isStreaming = false;
			return true;
		};

		await harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000047",
			prompt: [{ type: "text", text: "write todos" }],
		} as PromptRequest);

		expect(harness.updates.map(update => update.update)).toContainEqual({
			sessionUpdate: "plan",
			entries: [
				{ content: "Fix bug", priority: "medium", status: "in_progress" },
				{ content: "Run tests", priority: "medium", status: "completed" },
			],
		});
		expect(harness.updates.map(update => update.update)).toContainEqual({ sessionUpdate: "plan", entries: [] });
		expectAcpNotifications(harness.updates);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("replays todo tool results as ACP plan updates", async () => {
		const harness = await createHarness();
		const stored = new FakeAgentSession(harness.cwdA);
		harness.sessions.push(stored);
		stored.sessionManager.appendMessage({
			role: "toolResult",
			toolCallId: "todo_replay",
			toolName: "todo",
			content: [{ type: "text", text: "updated" }],
			details: {
				phases: [{ name: "Replay", tasks: [{ content: "Restore plan", status: "pending" }] }],
			},
			isError: false,
			timestamp: Date.now(),
		});
		await stored.sessionManager.ensureOnDisk();
		await stored.sessionManager.flush();

		await harness.agent.loadSession({
			sessionId: stored.sessionId,
			cwd: harness.cwdA,
			mcpServers: [],
		});

		expect(harness.updates.map(update => update.update)).toContainEqual({
			sessionUpdate: "plan",
			entries: [{ content: "Restore plan", priority: "medium", status: "pending" }],
		});
		expectAcpNotifications(harness.updates);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("refreshes task agent descriptions on ACP /reload keep", async () => {
		const harness = await createHarness();
		const agentDir = path.join(harness.cwdA, ".omp", "agents");
		const agentFile = path.join(agentDir, "acp-reload-agent.md");
		await fs.promises.mkdir(agentDir, { recursive: true });
		await fs.promises.writeFile(
			agentFile,
			"---\nname: acp-reload-agent\ndescription: VERSION_ONE\n---\nACP reload agent.\n",
		);
		const taskTool = await TaskTool.create(createTaskSession(harness.cwdA));
		expect(taskTool.description).toContain("VERSION_ONE");
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });

		await fs.promises.writeFile(
			agentFile,
			"---\nname: acp-reload-agent\ndescription: VERSION_TWO\n---\nACP reload agent.\n",
		);
		await harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000006",
			prompt: [{ type: "text", text: "/reload keep" }],
		} as PromptRequest);

		expect(taskTool.description).toContain("VERSION_TWO");
		expect(taskTool.description).not.toContain("VERSION_ONE");
		harness.abortController.abort();
	});

	it("advertises ACP-safe builtins and skill commands", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const skillDir = path.join(harness.cwdA, ".skills", "sample");
		const skillPath = path.join(skillDir, "SKILL.md");
		await fs.promises.mkdir(skillDir, { recursive: true });
		await fs.promises.writeFile(skillPath, "---\ndescription: Sample skill\n---\n# Sample\nDo work.\n");
		session.skills = [
			{
				name: "sample",
				description: "Sample skill",
				filePath: skillPath,
				baseDir: skillDir,
				source: "test",
			},
		];
		await harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000004",
			prompt: [{ type: "text", text: "/reload keep" }],
		} as PromptRequest);

		const commandUpdates = harness.updates.filter(
			update =>
				update.sessionId === created.sessionId && update.update.sessionUpdate === "available_commands_update",
		);
		const names = commandUpdates.flatMap(update =>
			update.update.sessionUpdate === "available_commands_update"
				? update.update.availableCommands.map(command => command.name)
				: [],
		);
		expect(names).toContain("fast");
		expect(names).toContain("retry");
		expect(names).toContain("force");
		expect(names).toContain("skill:sample");
		expect(names).not.toContain("settings");
		expect(names).not.toContain("copy");
		expect(names).toContain("plan");
		expect(names).not.toContain("loop");
		expect(names).not.toContain("login");
		expect(names).not.toContain("new");
		expect(names).toContain("handoff");
		expect(names).not.toContain("fork");
		expect(names).not.toContain("btw");
		expect(names).not.toContain("delete");
		expect(names).not.toContain("resume");
		expect(names).not.toContain("agents");
		expect(names).not.toContain("extensions");
		expect(names).not.toContain("hotkeys");

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("includes extension-registered commands in available_commands_update and excludes ACP-builtin collisions", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;

		// Extension command colliding with a custom TS command; extension wins (dispatch order).
		(session as unknown as { customCommands: unknown[] }).customCommands = [
			{ command: { name: "my-ext-cmd", description: "Custom TS version" } },
		];
		// Extension runner: unique command + one colliding with an ACP builtin
		// ("fast") + a colon-namespaced one whose prefix is a builtin
		// ("model:foo" parses as builtin `/model` with args `foo` at dispatch).
		(session as unknown as { extensionRunner: unknown }).extensionRunner = {
			getRegisteredCommands(reserved?: Set<string>) {
				return [
					{ name: "my-ext-cmd", description: "Extension command", handler: async () => {} },
					{ name: "fast", description: "Would shadow builtin", handler: async () => {} },
					{ name: "model:foo", description: "Colon-shadowed by /model", handler: async () => {} },
				].filter(cmd => !reserved?.has(cmd.name));
			},
		};

		// Drive a deterministic re-advertisement instead of sleeping through
		// the bootstrap timer: under full-suite load the 50ms guard plus the
		// awaited slash-command scan can outlive the fixed wait, leaving zero
		// command updates observed (#flake). `/reload keep` awaits the
		// refresh and emits an advertisement that includes the stubs above.
		await harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000005",
			prompt: [{ type: "text", text: "/reload keep" }],
		} as PromptRequest);

		const commandUpdates = harness.updates.filter(
			update =>
				update.sessionId === created.sessionId && update.update.sessionUpdate === "available_commands_update",
		);
		// Each update is a complete advertisement; assert on the latest one
		// (the bootstrap update may or may not have landed by now).
		const lastUpdate = commandUpdates.at(-1);
		const allCommands =
			lastUpdate?.update.sessionUpdate === "available_commands_update" ? lastUpdate.update.availableCommands : [];
		const names = allCommands.map(c => c.name);

		// Extension command must surface.
		expect(names).toContain("my-ext-cmd");
		// Extension wins the name collision: advertised description is the extension's, not the custom TS one.
		const extCmdEntry = allCommands.find(c => c.name === "my-ext-cmd");
		expect(extCmdEntry?.description).toBe("Extension command");
		// ACP builtin "fast" appears exactly once (reserved-set exclusion, no duplicate from extension).
		expect(names.filter(n => n === "fast").length).toBe(1);
		// Colon-namespaced collision with a builtin prefix is not advertised:
		// ACP would dispatch `/model:foo` to the `/model` builtin, not the extension.
		expect(names).not.toContain("model:foo");

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("executes skill commands through custom skill messages", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId);
		if (!session) throw new Error("expected ACP session to exist after newSession");
		const skillDir = path.join(harness.cwdA, ".skills", "sample");
		const skillPath = path.join(skillDir, "SKILL.md");
		await fs.promises.mkdir(skillDir, { recursive: true });
		await fs.promises.writeFile(skillPath, "---\ndescription: Sample skill\n---\n# Sample\nDo work.\n");
		session.skills = [
			{
				name: "sample",
				description: "Sample skill",
				filePath: skillPath,
				baseDir: skillDir,
				source: "test",
			},
		];

		await harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000001",
			prompt: [{ type: "text", text: "/skill:sample extra context" }],
		} as PromptRequest);

		expect(session.promptCalls).toEqual([]);
		expect(session.customMessages).toHaveLength(1);
		const customMessage = session.customMessages[0];
		if (!customMessage) throw new Error("expected ACP skill prompt custom message");
		expect(customMessage.customType).toBe("skill-prompt");
		expect(customMessage.content).toContain("# Sample\nDo work.");
		expect(customMessage.content).toContain(`[Skill directory: ${skillDir}]`);
		expect(customMessage.content).toContain("User: extra context");
		expect(session.customMessageOptions[0]).toEqual({ streamingBehavior: "steer" });

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("keeps prompt image blocks on a skill command's custom message", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId);
		if (!session) throw new Error("expected ACP session to exist after newSession");
		const skillDir = path.join(harness.cwdA, ".skills", "probe");
		const skillPath = path.join(skillDir, "SKILL.md");
		await fs.promises.mkdir(skillDir, { recursive: true });
		await fs.promises.writeFile(skillPath, "---\ndescription: Probe skill\n---\n# Probe\nName the color.\n");
		session.skills = [
			{ name: "probe", description: "Probe skill", filePath: skillPath, baseDir: skillDir, source: "test" },
		];

		await harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000002",
			prompt: [
				{ type: "image", mimeType: "image/png", data: "cmVk" },
				{ type: "text", text: "/skill:probe notes.ts. What color is the image?" },
			],
		} as PromptRequest);

		expect(session.promptCalls).toEqual([]);
		const content = session.customMessages[0]?.content;
		if (!Array.isArray(content)) throw new Error("expected skill message content to carry the image block");
		expect(content[0]).toMatchObject({ type: "text" });
		expect(content[0]?.type === "text" && content[0].text).toContain("User: notes.ts. What color is the image?");
		expect(content.slice(1)).toEqual([{ type: "image", mimeType: "image/png", data: "cmVk" }]);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("auto-cancels an in-progress turn and queues a new prompt when called mid-flight", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;

		// Block abort() until released so we can assert the second prompt waits
		let releaseAbort!: () => void;
		const abortStarted = Promise.withResolvers<void>();
		const abortRelease = new Promise<void>(resolve => {
			releaseAbort = resolve;
		});
		session.abort = async () => {
			session.isStreaming = false;
			abortStarted.resolve();
			await abortRelease;
		};

		const blockers: Array<() => void> = [];
		session.prompt = async (text: string): Promise<boolean> => {
			session.promptCalls.push(text);
			session.isStreaming = true;
			const { promise, resolve } = Promise.withResolvers<void>();
			blockers.push(resolve);
			await promise;
			const assistantMessage = makeAssistantMessage("pong");
			session.sessionManager.appendMessage(assistantMessage);
			for (const listener of session.listeners()) {
				listener({ type: "agent_end", messages: [assistantMessage] } as AgentSessionEvent);
			}
			session.isStreaming = false;
			return true;
		};

		const firstPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000035",
			prompt: [{ type: "text", text: "long running" }],
		} as PromptRequest);
		await Bun.sleep(0);
		expect(session.promptCalls).toEqual(["long running"]);

		// Second prompt arrives mid-flight — must auto-cancel first, then queue
		const secondPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000036",
			prompt: [{ type: "text", text: "overlap" }],
		} as PromptRequest);

		// First resolves immediately as cancelled
		const firstResponse = await firstPrompt;
		expect(firstResponse.stopReason).toBe("cancelled");

		// abort() must have been called as part of cancel cleanup
		await abortStarted.promise;

		// Second prompt must NOT start until abort cleanup completes
		await Bun.sleep(0);
		expect(session.promptCalls).toEqual(["long running"]);

		// Release abort — second session.prompt should now start
		releaseAbort();
		await Bun.sleep(0);
		expect(session.promptCalls).toEqual(["long running", "overlap"]);

		// Unblock both session.prompt calls (first is fire-and-forget, second drives the response)
		for (const resolve of blockers) resolve();
		const secondResponse = await secondPrompt;
		expect(secondResponse.stopReason).toBe("end_turn");

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("closes the ACP session when implicit cancel cleanup times out", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		harness.agent.setCancelCleanupTimeoutForTesting(10);
		session.abort = async () => new Promise<void>(() => undefined);
		const finishPrompt = holdPromptStreaming(session);

		const firstPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000045",
			prompt: [{ type: "text", text: "long running" }],
		} as PromptRequest);
		await Bun.sleep(0);

		// Overlapping prompt triggers the implicit cancel; abort() never resolves,
		// so cleanup times out, the queued prompt fails, and the session is closed.
		const secondPrompt = harness.agent
			.prompt({
				sessionId: created.sessionId,
				messageId: "00000000-0000-4000-8000-000000000046",
				prompt: [{ type: "text", text: "overlap" }],
			} as PromptRequest)
			.catch(error => error);

		const firstResponse = await firstPrompt;
		expect(firstResponse.stopReason).toBe("cancelled");

		const queuedError = await secondPrompt;
		expect(queuedError).toMatchObject({ code: -32002 });

		// The fire-and-forget close runs off the same cleanup rejection; give it a
		// few ticks to settle before asserting.
		for (let i = 0; i < 20 && !session.disposed; i++) {
			await Bun.sleep(0);
		}
		expect(session.disposed).toBe(true);
		await expect(
			harness.agent.prompt({
				sessionId: created.sessionId,
				messageId: "00000000-0000-4000-8000-000000000047",
				prompt: [{ type: "text", text: "after stuck implicit cancel" }],
			} as PromptRequest),
		).rejects.toMatchObject({ code: -32002 });

		finishPrompt();
		harness.abortController.abort();
		await Bun.sleep(0);
	});
	it("resolves a prompt queued at cancel time as cancelled without starting it", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		// First abort (the live turn's cancel cleanup) parks until released;
		// the queued prompt's own pre-start cleanup later reuses normal
		// (immediately resolving) aborts.
		let abortCalls = 0;
		const firstAbortBlocked = Promise.withResolvers<void>();
		session.abort = async () => {
			abortCalls++;
			if (abortCalls === 1) {
				await firstAbortBlocked.promise;
			}
			session.isStreaming = false;
		};
		const finishPrompt = holdPromptStreaming(session);

		const firstPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000048",
			prompt: [{ type: "text", text: "long running" }],
		} as PromptRequest);
		for (let i = 0; i < 20 && session.promptCalls.length === 0; i++) {
			await Bun.sleep(0);
		}
		expect(session.promptCalls).toEqual(["long running"]);

		// Cancel the live turn: its wire response settles immediately, but its
		// cleanup parks behind the blocked first abort.
		const firstCancel = harness.agent.cancel({ sessionId: created.sessionId });
		for (let i = 0; i < 20 && abortCalls === 0; i++) {
			await Bun.sleep(0);
		}
		expect(abortCalls).toBe(1);

		// A second prompt arrives while the first turn is settled but its
		// cleanup is still in flight: the queue callback parks on
		// `previousTurn.cleanup` before creating its turn slot.
		const secondPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000049",
			prompt: [{ type: "text", text: "queued behind the running turn" }],
		} as PromptRequest);
		await Bun.sleep(0);

		// The user cancels again while the first cleanup is still unwinding
		// and that second prompt is still inside its dispatch window: the
		// stop must mark the queued prompt, and it must REUSE the first
		// cleanup's barrier (the turn is settled but still in flight) rather
		// than starting a second, uncoalesced abort that could reset a
		// replacement prompt.
		const secondCancel = harness.agent.cancel({ sessionId: created.sessionId });
		await Bun.sleep(20);
		expect(abortCalls).toBe(1);

		// Let the first cleanup finish; the queued prompt must resolve
		// cancelled without ever starting a run.
		firstAbortBlocked.resolve();
		finishPrompt();
		const firstResponse = await firstPrompt;
		expect(firstResponse.stopReason).toBe("cancelled");
		const secondResponse = await secondPrompt;
		expect(secondResponse.stopReason).toBe("cancelled");
		expect(session.promptCalls).toEqual(["long running"]);
		await firstCancel;
		await secondCancel;

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("aborts an autonomous run when cancel arrives with no client promptTurn", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const abortReasons: Array<string | undefined> = [];
		session.abort = async (options?: { reason?: string }) => {
			abortReasons.push(options?.reason);
			session.isStreaming = false;
		};

		// Autonomous wake (steer-triggered follow-up, IRC, scheduler): streaming
		// with no client promptTurn owning the run.
		session.isStreaming = true;
		await harness.agent.cancel({ sessionId: created.sessionId });

		expect(abortReasons).toEqual([USER_INTERRUPT_LABEL]);
		expect(session.isStreaming).toBe(false);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("closes the session when a cancelled pre-start prompt's cleanup times out", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		harness.agent.setCancelCleanupTimeoutForTesting(10);
		// The live turn's cancel abort resolves so the queued prompt can
		// start; the second abort — the queued prompt's own pre-start
		// cleanup — hangs so its barrier rejects at the timeout.
		let abortCalls = 0;
		const neverSettles = Promise.withResolvers<void>();
		session.abort = async () => {
			abortCalls++;
			session.isStreaming = false;
			if (abortCalls >= 2) {
				return neverSettles.promise;
			}
		};
		const finishPrompt = holdPromptStreaming(session);

		const firstPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000050",
			prompt: [{ type: "text", text: "long running" }],
		} as PromptRequest);
		for (let i = 0; i < 20 && session.promptCalls.length === 0; i++) {
			await Bun.sleep(0);
		}
		const secondPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000051",
			prompt: [{ type: "text", text: "queued behind the running turn" }],
		} as PromptRequest);

		await harness.agent.cancel({ sessionId: created.sessionId });
		finishPrompt();

		const firstResponse = await firstPrompt;
		expect(firstResponse.stopReason).toBe("cancelled");
		const secondResponse = await secondPrompt;
		expect(secondResponse.stopReason).toBe("cancelled");
		// The pre-start cleanup's rejection is observed: the session closes
		// instead of the rejection surfacing unhandled.
		for (let i = 0; i < 40 && !session.disposed; i++) {
			await Bun.sleep(5);
		}
		expect(session.disposed).toBe(true);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	describe("bash display terminals", () => {
		type Meta = Record<string, { terminal_id: string; data?: string; exit_code?: number | null } | undefined>;
		const metaOf = (update: SessionUpdate) => (update._meta ?? {}) as Meta;
		const DISPLAY = { _meta: { terminal_output: true } };
		const start = (toolCallId: string) =>
			({ type: "tool_execution_start", toolCallId, toolName: "bash", args: { command: "build" } }) as const;
		const finish = (toolCallId: string, result: unknown, isError = false) =>
			({ type: "tool_execution_end", toolCallId, toolName: "bash", result, isError }) as const;
		const textResult = (text: string, details: Record<string, unknown> = {}) => ({
			content: [{ type: "text", text }],
			details,
		});

		const emit = (session: FakeAgentSession, event: unknown) => {
			for (const listener of session.listeners()) listener(event as AgentSessionEvent);
		};

		/** Runs one prompt whose agent work is `work`, and returns the bash call's updates in wire order. */
		async function runTurn(
			clientCapabilities: ClientCapabilities,
			work: (session: FakeAgentSession, open: () => ((chunk: string) => void) | undefined) => void,
		) {
			const { harness, sessionId, session } = await openNewSession({ clientCapabilities });
			const plainPrompt = session.prompt.bind(session);
			session.prompt = async text => {
				work(session, () => session.clientBridge?.openToolOutput?.("tc-1"));
				return plainPrompt(text);
			};
			await promptText(harness, sessionId, "go");
			return harness.updates
				.map(n => n.update)
				.filter(
					(update): update is Extract<SessionUpdate, { sessionUpdate: "tool_call" | "tool_call_update" }> =>
						"toolCallId" in update && update.toolCallId === "tc-1",
				);
		}

		it("creates the terminal on the tool_call, streams each chunk once, then reports the exit code", async () => {
			const updates = await runTurn(DISPLAY, (session, open) => {
				// The run can print before the start event was handled; that output must not be lost.
				const write = open()!;
				write("early\n");
				emit(session, start("tc-1"));
				write("la");
				write("te\n");
				emit(session, finish("tc-1", textResult("early\nlate\n[exit code 3]", { exitCode: 3 }), true));
				write("after exit\n");
			});

			expect(updates[0]!.sessionUpdate).toBe("tool_call");
			const terminalId = metaOf(updates[0]!).terminal_info!.terminal_id;
			expect(updates[0]!.content).toEqual([{ type: "terminal", terminalId }]);
			expect(updates.flatMap(update => metaOf(update).terminal_output?.data ?? [])).toEqual(["early\n", "late\n"]);
			const last = updates.at(-1)!;
			expect(last).toMatchObject({ status: "failed", content: [{ type: "terminal", terminalId }] });
			expect(metaOf(last).terminal_exit).toMatchObject({ terminal_id: terminalId, exit_code: 3 });
		});

		it("keeps color across split chunks but never forwards sequences that reach past the card", async () => {
			const updates = await runTurn(DISPLAY, (session, open) => {
				emit(session, start("tc-1"));
				const write = open()!;
				for (const chunk of [
					"\x1b[3",
					"2mgreen\x1b[0m\r\x1b[K",
					"\x1b]52;c;c2Vj",
					"cmV0\x07",
					"\x1b]0;title\x1b",
					"\\\x1b[?1049h\x1b[6n\x07ok\n",
				]) {
					write(chunk);
				}
				emit(session, finish("tc-1", textResult("green\nok")));
			});
			const output = updates.map(update => metaOf(update).terminal_output?.data ?? "").join("");
			expect(output).toBe("\x1b[32mgreen\x1b[0m\r\x1b[Kok\n");
		});

		it("does not repeat the output in progress updates the terminal already covers", async () => {
			const updates = await runTurn(DISPLAY, (session, open) => {
				emit(session, start("tc-1"));
				open()!("line\n");
				emit(session, {
					type: "tool_execution_update",
					toolCallId: "tc-1",
					toolName: "bash",
					args: { command: "build" },
					partialResult: textResult("line"),
				});
				emit(session, finish("tc-1", textResult("line")));
			});
			const progress = updates.find(update => "status" in update && update.status === "in_progress");
			expect(progress).toBeDefined();
			expect(progress).not.toHaveProperty("rawOutput");
			expect(updates.at(-1)).toMatchObject({ status: "completed", rawOutput: textResult("line") });
		});

		it("bounds one update when a command floods, and says that output was skipped", async () => {
			const updates = await runTurn(DISPLAY, (session, open) => {
				emit(session, start("tc-1"));
				const write = open()!;
				for (let i = 0; i < 50_000; i++) write(`\x1b[31mline ${i}\x1b[0m\n`);
				emit(session, finish("tc-1", textResult("tail")));
			});
			const output = updates.flatMap(update => metaOf(update).terminal_output?.data ?? []);
			expect(Math.max(...output.map(data => data.length))).toBeLessThan(70_000);
			expect(output.join("")).toContain("output skipped");
			expect(output.join("")).toEndWith("\x1b[31mline 49999\x1b[0m\n");
		});

		it("shows the result text when nothing was streamed", async () => {
			const updates = await runTurn(DISPLAY, session => {
				emit(session, start("tc-1"));
				emit(session, finish("tc-1", textResult("token=[redacted]")));
			});
			expect(metaOf(updates.at(-1)!).terminal_output?.data).toBe("token=[redacted]");
			expect(metaOf(updates.at(-1)!).terminal_exit?.exit_code).toBe(0);
		});

		it("keeps a backgrounded command's terminal live and ends it with the turn", async () => {
			const updates = await runTurn(DISPLAY, (session, open) => {
				emit(session, start("tc-1"));
				const write = open()!;
				write("one\n");
				emit(
					session,
					finish("tc-1", textResult("one", { async: { state: "running", jobId: "bash_1", type: "bash" } })),
				);
				write("two\n");
			});
			const output = updates.flatMap(update => metaOf(update).terminal_output?.data ?? []);
			expect(output[0]).toBe("one\n");
			expect(output[1]).toContain("bash_1");
			expect(output[2]).toBe("two\n");
			const exits = updates.filter(update => metaOf(update).terminal_exit);
			expect(exits).toEqual([updates.at(-1)!]);
			expect(metaOf(exits[0]!).terminal_exit?.exit_code).toBeNull();
		});

		it("sends plain text to a client that only offers to run terminals itself", async () => {
			const updates = await runTurn({ terminal: true }, (session, open) => {
				emit(session, start("tc-1"));
				expect(open()).toBeUndefined();
				emit(session, finish("tc-1", textResult("done")));
			});
			expect(updates.every(update => !metaOf(update).terminal_info && !metaOf(update).terminal_exit)).toBe(true);
			expect(updates.at(-1)!.content).toContainEqual({ type: "content", content: { type: "text", text: "done" } });
		});
	});

	it("waits for AgentSession idle cleanup after agent_end before returning", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const { promise: idleBlocked, resolve: markIdleBlocked } = Promise.withResolvers<void>();
		const { promise: releaseIdle, resolve: unblockIdle } = Promise.withResolvers<void>();
		session.waitForIdleBlocker = async () => {
			markIdleBlocked();
			await releaseIdle;
		};

		const firstPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "wait for cleanup" }],
		});
		await idleBlocked;

		try {
			const returnedBeforeIdle = await Promise.race([firstPrompt.then(() => true), Bun.sleep(0).then(() => false)]);
			expect(returnedBeforeIdle).toBe(false);
			expect(session.waitForIdleCalls).toBe(1);

			unblockIdle();
			await firstPrompt;
		} finally {
			unblockIdle();
			harness.abortController.abort();
			await Bun.sleep(0);
		}
	});

	/** Blocks `waitForIdle` until released; `blocked` resolves when it is first entered. */
	function blockIdle(session: FakeAgentSession) {
		const blocked = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		session.waitForIdleBlocker = async () => {
			blocked.resolve();
			await release.promise;
		};
		return { blocked: blocked.promise, release: () => release.resolve() };
	}

	/** Delivers `events` to every subscriber of `session`, in order, synchronously. */
	function emitAll(session: FakeAgentSession, ...events: unknown[]): void {
		for (const event of events) {
			for (const listener of session.listeners()) listener(event as AgentSessionEvent);
		}
	}

	/** Replaces `prompt` with one that runs `turn` synchronously inside a streaming window. */
	function scriptPrompt(session: FakeAgentSession, turn: () => void, handled = true): void {
		session.prompt = async text => {
			session.promptCalls.push(text);
			session.isStreaming = true;
			turn();
			session.isStreaming = false;
			return handled;
		};
	}

	/** Whether `promise` settles before the next macrotask. */
	function settlesThisTick(promise: Promise<unknown>): Promise<boolean> {
		return Promise.race([promise.then(() => true), Bun.sleep(0).then(() => false)]);
	}

	function rejectionOf(promise: Promise<unknown>): Promise<unknown> {
		return promise.then(
			() => undefined,
			(error: unknown) => error,
		);
	}

	function sentUpdates(harness: AgentHarness) {
		return harness.updates.map(notification => notification.update);
	}

	function chunkTextsOf(harness: AgentHarness): string[] {
		return sentUpdates(harness).flatMap(update =>
			update.sessionUpdate === "agent_message_chunk" && update.content.type === "text" ? [update.content.text] : [],
		);
	}

	function toolUpdatesOf(harness: AgentHarness, toolCallId: string) {
		return sentUpdates(harness).filter(update => "toolCallId" in update && update.toolCallId === toolCallId);
	}

	function planUpdatesOf(harness: AgentHarness) {
		return sentUpdates(harness).filter(update => update.sessionUpdate === "plan");
	}

	/** A `tool_execution_end` for an MCP-style tool. */
	function mcpToolEnd(toolCallId: string, text: string) {
		return {
			type: "tool_execution_end",
			toolCallId,
			toolName: "mcp_example",
			isError: false,
			result: { content: [{ type: "text", text }], details: {} },
		};
	}

	/** A `todo` tool end whose single result expands into a tool update plus a `plan` update. */
	function todoToolEnd(toolCallId: string, content: string) {
		return {
			type: "tool_execution_end",
			toolCallId,
			toolName: "todo",
			isError: false,
			result: {
				content: [{ type: "text", text: "updated" }],
				details: { phases: [{ name: "Work", tasks: [{ content, status: "pending" }] }] },
			},
		};
	}

	/** Holds each `tool_call_update` of `toolCallId` until `release` resolves; `blocked` resolves at the first. */
	function holdToolUpdate(toolCallId: string) {
		const blocked = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		return {
			blocked: blocked.promise,
			release: () => release.resolve(),
			sessionUpdateHook: async ({ update }: SessionNotification) => {
				if (update.sessionUpdate === "tool_call_update" && update.toolCallId === toolCallId) {
					blocked.resolve();
					await release.promise;
				}
			},
		};
	}

	it("returns cancelled without draining drain passes when cancelled during the agent end idle wait", async () => {
		const { harness, sessionId, session } = await openNewSession();
		const idle = blockIdle(session);
		const prompt = promptText(harness, sessionId, "cancel during idle");
		await idle.blocked;
		try {
			await harness.agent.cancel({ sessionId });
			idle.release();
			expect((await prompt).stopReason).toBe("cancelled");
			expect(session.waitForIdleCalls).toBe(1);
		} finally {
			idle.release();
		}
	});

	it("waits for a delayed tool result before the prompt response even with overlapping agent ends", async () => {
		const hold = holdToolUpdate("mcp-slow");
		const { harness, sessionId, session } = await openNewSession({ sessionUpdateHook: hold.sessionUpdateHook });
		scriptPrompt(session, () =>
			emitAll(
				session,
				mcpToolEnd("mcp-slow", "result delivered"),
				{ type: "agent_end", messages: [] },
				{ type: "agent_end", messages: [] },
			),
		);
		const prompt = promptText(harness, sessionId, "run MCP tool");
		await hold.blocked;
		try {
			expect(await settlesThisTick(prompt)).toBe(false);
			hold.release();
			expect(await prompt).toMatchObject({ stopReason: "end_turn" });
			expect(toolUpdatesOf(harness, "mcp-slow")).toEqual([
				expect.objectContaining({
					sessionUpdate: "tool_call_update",
					status: "completed",
					content: expect.arrayContaining([
						{ type: "content", content: { type: "text", text: "result delivered" } },
					]),
				}),
			]);
		} finally {
			hold.release();
		}
	});

	it("waits for a follow-up tool update started during the first agent end idle wait", async () => {
		const hold = holdToolUpdate("followup-slow");
		const { harness, sessionId, session } = await openNewSession({ sessionUpdateHook: hold.sessionUpdateHook });
		let followedUp = false;
		session.waitForIdleBlocker = async () => {
			if (followedUp) return;
			followedUp = true;
			emitAll(session, mcpToolEnd("followup-slow", "followup result"), {
				type: "agent_end",
				messages: [{ ...makeAssistantMessage("partial follow-up"), stopReason: "length" }],
			});
		};
		const prompt = promptText(harness, sessionId, "run followup");
		await hold.blocked;
		try {
			expect(await settlesThisTick(prompt)).toBe(false);
			hold.release();
			expect((await prompt).stopReason).toBe("max_tokens");
			expect(toolUpdatesOf(harness, "followup-slow")).toHaveLength(1);
		} finally {
			hold.release();
		}
	});

	it("drops a cancelled slash command's late output after the next prompt starts", async () => {
		const blocked = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		const resumed = Promise.withResolvers<void>();
		const nextStarted = Promise.withResolvers<void>();
		const nextRelease = Promise.withResolvers<void>();
		const launch = spyOn(statsDashboard, "launchStatsDashboard").mockImplementation(async () => {
			blocked.resolve();
			await release.promise;
			return {
				url: "http://localhost",
				get message() {
					resumed.resolve();
					return "late dashboard result";
				},
			};
		});
		try {
			const { harness, sessionId, session } = await openNewSession();
			session.prompt = async () => {
				nextStarted.resolve();
				await nextRelease.promise;
				emitAll(session, { type: "agent_end", messages: [makeAssistantMessage("next done")] });
				return true;
			};
			const first = promptText(harness, sessionId, "/stats");
			await blocked.promise;
			expect(chunkTextsOf(harness)).toContain("Syncing session files...");
			const cancel = harness.agent.cancel({ sessionId });
			const next = promptText(harness, sessionId, "next turn");
			await cancel;
			expect((await first).stopReason).toBe("cancelled");
			await nextStarted.promise;
			release.resolve();
			await resumed.promise;
			await Bun.sleep(0);
			expect(chunkTextsOf(harness)).not.toContain("late dashboard result");
			nextRelease.resolve();
			await next;
		} finally {
			nextRelease.resolve();
			release.resolve();
			launch.mockRestore();
		}
	});

	it("drains an in-flight slash command chunk before the cancelled response", async () => {
		const blocked = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		const launch = spyOn(statsDashboard, "launchStatsDashboard").mockResolvedValue({
			url: "http://localhost",
			message: "dashboard",
		});
		try {
			const { harness, sessionId } = await openNewSession({
				sessionUpdateHook: async ({ update }) => {
					if (
						update.sessionUpdate === "agent_message_chunk" &&
						update.content.type === "text" &&
						update.content.text === "Syncing session files..."
					) {
						blocked.resolve();
						await release.promise;
					}
				},
			});
			const first = promptText(harness, sessionId, "/stats");
			await blocked.promise;
			const cancel = harness.agent.cancel({ sessionId });
			expect(await settlesThisTick(first)).toBe(false);
			release.resolve();
			await cancel;
			expect((await first).stopReason).toBe("cancelled");
			expect(chunkTextsOf(harness)).toContain("Syncing session files...");
		} finally {
			release.resolve();
			launch.mockRestore();
		}
	});

	it("drains an accepted multi-update handler before a cancelled prompt response", async () => {
		const hold = holdToolUpdate("cancel-todo");
		const { harness, sessionId, session } = await openNewSession({ sessionUpdateHook: hold.sessionUpdateHook });
		scriptPrompt(session, () => emitAll(session, todoToolEnd("cancel-todo", "Finish")));
		const prompt = promptText(harness, sessionId, "cancel during result");
		await hold.blocked;
		const cancel = harness.agent.cancel({ sessionId });
		try {
			expect(await settlesThisTick(prompt)).toBe(false);
			hold.release();
			await cancel;
			expect((await prompt).stopReason).toBe("cancelled");
			expect(planUpdatesOf(harness)).toEqual([
				expect.objectContaining({ entries: [expect.objectContaining({ content: "Finish" })] }),
			]);
		} finally {
			hold.release();
		}
	});

	it("keeps cancellation ownership when the abort makes the prompt reject during an update", async () => {
		const hold = holdToolUpdate("abort-reject");
		const abortWake = Promise.withResolvers<void>();
		const { harness, sessionId, session } = await openNewSession({ sessionUpdateHook: hold.sessionUpdateHook });
		session.abort = async () => {
			abortWake.resolve();
		};
		session.prompt = async () => {
			session.isStreaming = true;
			emitAll(session, mcpToolEnd("abort-reject", "pending"));
			await abortWake.promise;
			throw new Error("aborted prompt");
		};
		const prompt = promptText(harness, sessionId, "cancel while pending");
		const result = rejectionOf(prompt);
		await hold.blocked;
		const cancel = harness.agent.cancel({ sessionId });
		try {
			await cancel;
			expect(await settlesThisTick(result)).toBe(false);
			hold.release();
			expect(await result).toBeUndefined();
			expect((await prompt).stopReason).toBe("cancelled");
		} finally {
			hold.release();
		}
	});

	it("bounds cancellation when both abort and an accepted update remain pending", async () => {
		const hold = holdToolUpdate("cancel-stuck");
		const { harness, sessionId, session } = await openNewSession({ sessionUpdateHook: hold.sessionUpdateHook });
		harness.agent.setCancelCleanupTimeoutForTesting(20);
		let abortCalls = 0;
		session.abort = () => {
			abortCalls++;
			return Promise.withResolvers<void>().promise;
		};
		scriptPrompt(session, () => emitAll(session, mcpToolEnd("cancel-stuck", "pending")));
		const prompt = promptText(harness, sessionId, "cancel stuck update");
		await hold.blocked;
		const cancel = harness.agent.cancel({ sessionId });
		try {
			expect(await prompt).toMatchObject({ stopReason: "cancelled" });
			await cancel;
			expect(session.disposed).toBe(true);
			expect(abortCalls).toBe(1);
		} finally {
			hold.release();
		}
	});

	it.each(["local command", "/force bash /local-command"])(
		"keeps cancellation while %s drains a slow update",
		async input => {
			const hold = holdToolUpdate("local-before-cancel");
			const { harness, sessionId, session } = await openNewSession({ sessionUpdateHook: hold.sessionUpdateHook });
			scriptPrompt(session, () => emitAll(session, mcpToolEnd("local-before-cancel", "pending")), false);
			const prompt = promptText(harness, sessionId, input);
			await hold.blocked;
			await Bun.sleep(0);
			const cancel = harness.agent.cancel({ sessionId });
			try {
				expect(await settlesThisTick(prompt)).toBe(false);
				hold.release();
				await cancel;
				expect((await prompt).stopReason).toBe("cancelled");
			} finally {
				hold.release();
			}
		},
	);

	it("drops later frames after a cancel deadline and does not block the next prompt", async () => {
		const hold = holdToolUpdate("expired-todo");
		const { harness, sessionId, session } = await openNewSession({ sessionUpdateHook: hold.sessionUpdateHook });
		harness.agent.setCancelCleanupTimeoutForTesting(20);
		const originalPrompt = session.prompt.bind(session);
		scriptPrompt(session, () => emitAll(session, todoToolEnd("expired-todo", "late plan")));
		const first = promptText(harness, sessionId, "first");
		await hold.blocked;
		const cancel = harness.agent.cancel({ sessionId });
		try {
			await cancel;
			expect((await first).stopReason).toBe("cancelled");
			session.prompt = originalPrompt;
			const next = promptText(harness, sessionId, "next");
			const outcome = await Promise.race([next, Bun.sleep(250).then(() => "timeout" as const)]);
			hold.release();
			await next;
			expect(outcome).toMatchObject({ stopReason: "end_turn" });
			await Bun.sleep(0);
			expect(planUpdatesOf(harness)).toEqual([]);
		} finally {
			hold.release();
		}
	});

	it("streams the retried turn inside the /retry prompt turn", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		session.retryResult = true;

		let emitted = false;
		session.waitForIdleBlocker = async () => {
			// One-shot: `#waitForAcpPromptIdle` calls `session.waitForIdle()` again
			// while handling the retried turn's own `agent_end`, so an unguarded
			// blocker would re-enter and recurse forever.
			if (emitted) return;
			emitted = true;
			const assistantMessage = makeAssistantMessage("Recovered answer.");
			for (const listener of session.listeners()) {
				listener({
					type: "message_update",
					message: assistantMessage,
					assistantMessageEvent: { type: "text_delta", delta: "Recovered answer." },
				} as AgentSessionEvent);
			}
			session.sessionManager.appendMessage(assistantMessage);
			for (const listener of session.listeners()) {
				listener({ type: "agent_end", messages: [assistantMessage] } as AgentSessionEvent);
			}
		};

		const response = await harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/retry" }],
		});

		expect(response.stopReason).toBe("end_turn");
		expect(session.retryCalls).toBe(1);

		const chunkTexts = harness.updates
			.filter(
				update =>
					update.sessionId === created.sessionId &&
					update.update.sessionUpdate === "agent_message_chunk" &&
					update.update.content.type === "text",
			)
			.map(update => (update.update as { content: { type: "text"; text: string } }).content.text);
		expect(chunkTexts).toEqual(["Retrying the last failed turn.", "Recovered answer."]);

		expect(session.waitForIdleCalls).toBeGreaterThanOrEqual(1);
		expectAcpNotifications(harness.updates);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("drains in-flight ACP event handlers before closing a /retry turn with no agent_end", async () => {
		// `AgentSession.#emit()` does not await listeners, so a retried turn's
		// update can still be in delivery once the session reports idle. When the
		// scheduled continuation never emits `agent_end` (e.g. a generation
		// mismatch skips it), `#runPromptOrCommand`'s trailing `#finishPrompt` is
		// what closes the turn — so the turn-holding hook must drain
		// `record.promptEventHandlers` first or the response overtakes its chunk.
		const deliveryBlocked = Promise.withResolvers<void>();
		const deliveryRelease = Promise.withResolvers<void>();
		let held = false;
		const harness = await createHarness({
			sessionUpdateHook: async notification => {
				if (
					held ||
					notification.update.sessionUpdate !== "agent_message_chunk" ||
					notification.update.content.type !== "text" ||
					notification.update.content.text !== "Recovered answer."
				) {
					return;
				}
				held = true;
				deliveryBlocked.resolve();
				await deliveryRelease.promise;
			},
		});
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		session.retryResult = true;

		let emitted = false;
		session.waitForIdleBlocker = async () => {
			if (emitted) return;
			emitted = true;
			// Deliberately no `agent_end`: this exercises the trailing-finishPrompt
			// path rather than the `#handlePromptEvent` one.
			const assistantMessage = makeAssistantMessage("Recovered answer.");
			for (const listener of session.listeners()) {
				listener({
					type: "message_update",
					message: assistantMessage,
					assistantMessageEvent: { type: "text_delta", delta: "Recovered answer." },
				} as AgentSessionEvent);
			}
		};

		const prompt = harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/retry" }],
		});
		await deliveryBlocked.promise;

		try {
			const resolvedEarly = await Promise.race([prompt.then(() => true), Bun.sleep(0).then(() => false)]);
			expect(resolvedEarly).toBe(false);

			deliveryRelease.resolve();
			const response = await prompt;
			expect(response.stopReason).toBe("end_turn");
			expect(
				harness.updates.some(
					update =>
						update.update.sessionUpdate === "agent_message_chunk" &&
						update.update.content.type === "text" &&
						update.update.content.text === "Recovered answer.",
				),
			).toBe(true);
		} finally {
			deliveryRelease.resolve();
			harness.abortController.abort();
			await Bun.sleep(0);
		}
	});

	it("keeps the ACP prompt open while an owned background job runs and streams its wake turn inside it", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const emit = (event: AgentSessionEvent) => {
			for (const listener of session.listeners()) listener(event);
		};
		const settleEntered = Promise.withResolvers<void>();
		const jobDone = Promise.withResolvers<void>();
		session.isRunActive = true;
		session.waitForRunEnd = async () => {
			settleEntered.resolve();
			expect(session.acpPromptOpen).toBe(true);
			await jobDone.promise;
			const wake = makeAssistantMessage("job wake");
			emit({
				type: "message_update",
				message: wake,
				assistantMessageEvent: { type: "text_delta", delta: "job wake" },
			} as AgentSessionEvent);
			emit({ type: "agent_end", messages: [wake] } as AgentSessionEvent);
			session.isRunActive = false;
		};

		let settled = false;
		const prompt = harness.agent
			.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "start a background job" }] })
			.finally(() => {
				settled = true;
			});
		// Without the quiescence wait the prompt resolves before background work is ever settled.
		const first = await Promise.race([
			settleEntered.promise.then(() => "settling" as const),
			prompt.then(() => "resolved" as const),
		]);
		expect(first).toBe("settling");
		await eventLoopTurns(5);
		expect(settled).toBe(false);

		jobDone.resolve();
		const response = await prompt;
		expect(response.stopReason).toBe("end_turn");
		const wakeChunks = harness.updates.filter(
			update =>
				update.update.sessionUpdate === "agent_message_chunk" &&
				update.update.content.type === "text" &&
				update.update.content.text === "job wake",
		);
		expect(wakeChunks).toHaveLength(1);
		expect(session.acpPromptOpen).toBe(false);
		harness.abortController.abort();
	});

	it("waits for a wake turn's agent_end delivery before resolving the ACP prompt", async () => {
		const deliveryGate = Promise.withResolvers<void>();
		const fallbackReached = Promise.withResolvers<void>();
		const harness = await createHarness({
			sessionUpdateHook: async notification => {
				const update = notification.update;
				if (
					update.sessionUpdate === "agent_message_chunk" &&
					update.content.type === "text" &&
					update.content.text === "wake fallback"
				) {
					fallbackReached.resolve();
					await deliveryGate.promise;
				}
			},
		});
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const emit = (event: AgentSessionEvent) => {
			for (const listener of session.listeners()) listener(event);
		};
		// The wake reply streams only thinking and never delivers message_end (#4902 shape),
		// so its visible answer reaches the client only through the agent_end fallback.
		session.isRunActive = true;
		session.waitForRunEnd = async () => {
			const wake = makeAssistantMessage("wake fallback", "Thinking about the job.");
			emit({
				type: "message_update",
				message: wake,
				assistantMessageEvent: { type: "thinking_delta", delta: "Thinking about the job." },
			} as AgentSessionEvent);
			emit({ type: "agent_end", messages: [wake] } as AgentSessionEvent);
			session.isRunActive = false;
		};

		let settled = false;
		const prompt = harness.agent
			.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "start a background job" }] })
			.finally(() => {
				settled = true;
			});
		const first = await Promise.race([
			fallbackReached.promise.then(() => "fallback" as const),
			prompt.then(() => "resolved" as const),
		]);
		expect(first).toBe("fallback");
		// The wake's fallback delivery is parked; the prompt must not finish around it.
		await eventLoopTurns(5);
		expect(settled).toBe(false);

		deliveryGate.resolve();
		expect((await prompt).stopReason).toBe("end_turn");
		const chunks = harness.updates.filter(update => update.sessionId === created.sessionId);
		const fallbackChunks = chunks.filter(
			update =>
				update.update.sessionUpdate === "agent_message_chunk" &&
				update.update.content.type === "text" &&
				update.update.content.text === "wake fallback",
		);
		const wakeThought = chunks.find(update => update.update.sessionUpdate === "agent_thought_chunk");
		expect(fallbackChunks).toHaveLength(1);
		expect(getChunkMessageId(fallbackChunks[0]!)).toBe(getChunkMessageId(wakeThought!)!);
		harness.abortController.abort();
	});

	it("completes an ordinary prompt without background work", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });

		const response = await harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "ping" }],
		});
		expect(response.stopReason).toBe("end_turn");
		expect(harness.updates.some(notification => JSON.stringify(notification).includes("pong"))).toBe(true);
		harness.abortController.abort();
	});

	it("cancel during the quiescence wait resolves cancelled and leaves background work running", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const settleEntered = Promise.withResolvers<void>();
		const jobNeverFinishes = Promise.withResolvers<void>();
		session.isRunActive = true;
		session.waitForRunEnd = async () => {
			settleEntered.resolve();
			await jobNeverFinishes.promise;
		};

		const prompt = harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "start a background job" }],
		});
		const first = await Promise.race([
			settleEntered.promise.then(() => "settling" as const),
			prompt.then(() => "resolved" as const),
		]);
		expect(first).toBe("settling");
		await harness.agent.cancel({ sessionId: created.sessionId });

		expect((await prompt).stopReason).toBe("cancelled");
		expect(session.abortCalls).toBe(1);
		// The job is still owed: cancel stops the turn, not the background work.
		expect(session.isRunActive).toBe(true);
		expect(session.acpPromptOpen).toBe(false);
		harness.abortController.abort();
	});

	it("injects _session/steering while the open prompt waits on background work", async () => {
		const harness = await createHarness({ clientInfo: INTELLIJ_CLIENT_INFO });
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const settleEntered = Promise.withResolvers<void>();
		const jobDone = Promise.withResolvers<void>();
		session.isRunActive = true;
		session.waitForRunEnd = async () => {
			settleEntered.resolve();
			await jobDone.promise;
			session.isRunActive = false;
		};

		const prompt = harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "start a background job" }],
		});
		const first = await Promise.race([
			settleEntered.promise.then(() => "settling" as const),
			prompt.then(() => "resolved" as const),
		]);
		expect(first).toBe("settling");
		expect(session.isStreaming).toBe(false);

		const outcome = await harness.agent.extMethod("_session/steering", {
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "mid" }],
		});
		expect(outcome).toEqual({ outcome: "injected" });
		expect(session.steerCalls.map(call => call.text)).toEqual(["mid"]);
		expect(session.promptCalls).toEqual(["start a background job"]);

		jobDone.resolve();
		expect((await prompt).stopReason).toBe("end_turn");
		harness.abortController.abort();
	});

	it("does not wait on deferred next-turn context or interrupt-held follow-ups", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		// A hidden next-turn breadcrumb plus an interrupt-held follow-up: queued, but
		// nothing is scheduled to run them before the user's next prompt. A wait that
		// counted them would never resolve and trip the test timeout.
		session.queuedMessageCount = 2;

		const response = await harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "ping" }],
		});
		expect(response.stopReason).toBe("end_turn");
		harness.abortController.abort();
	});

	it("serializes multiple prompts queued during idle cleanup", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const { promise: idleBlocked, resolve: markIdleBlocked } = Promise.withResolvers<void>();
		const { promise: releaseIdle, resolve: unblockIdle } = Promise.withResolvers<void>();
		session.waitForIdleBlocker = async () => {
			markIdleBlocked();
			await releaseIdle;
		};

		const firstPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000032",
			prompt: [{ type: "text", text: "wait for cleanup" }],
		} as PromptRequest);
		await idleBlocked;

		try {
			const secondPrompt = harness.agent.prompt({
				sessionId: created.sessionId,
				messageId: "00000000-0000-4000-8000-000000000033",
				prompt: [{ type: "text", text: "after cleanup A" }],
			} as PromptRequest);
			const thirdPrompt = harness.agent.prompt({
				sessionId: created.sessionId,
				messageId: "00000000-0000-4000-8000-000000000034",
				prompt: [{ type: "text", text: "after cleanup B" }],
			} as PromptRequest);
			await Bun.sleep(0);
			expect(session.promptCalls).toEqual(["wait for cleanup"]);

			unblockIdle();
			await firstPrompt;
			await secondPrompt;
			await thirdPrompt;
			expect(session.promptCalls).toEqual(["wait for cleanup", "after cleanup A", "after cleanup B"]);
		} finally {
			unblockIdle();
			harness.abortController.abort();
			await Bun.sleep(0);
		}
	});

	it("suppresses late updates after cancel and waits cleanup before the next prompt", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		let releaseAbort!: () => void;
		const abortBlocked = Promise.withResolvers<void>();
		const releaseAbortPromise = new Promise<void>(resolve => {
			releaseAbort = resolve;
		});
		session.abort = async () => {
			session.isStreaming = false;
			abortBlocked.resolve();
			await releaseAbortPromise;
		};
		const finishPrompt = holdPromptStreaming(session);
		// Each held turn ends only when released; capture when the successor enters
		// so its own turn is released too (the cancelled turn's late agent_end must
		// not be what settles the successor prompt).
		const heldPrompt = session.prompt;
		const successorEntered = Promise.withResolvers<void>();
		session.prompt = async (text: string): Promise<boolean> => {
			const running = heldPrompt(text);
			if (session.promptCalls.length === 2) successorEntered.resolve();
			return running;
		};

		const firstPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000039",
			prompt: [{ type: "text", text: "cancel me" }],
		} as PromptRequest);
		await Bun.sleep(0);
		const beforeCancelUpdates = harness.updates.length;

		const cancelPrompt = harness.agent.cancel({ sessionId: created.sessionId });
		await abortBlocked.promise;
		const returnedBeforeCleanup = await Promise.race([firstPrompt.then(() => true), Bun.sleep(0).then(() => false)]);
		expect(returnedBeforeCleanup).toBe(true);
		const cancelledResponse = await firstPrompt;
		expect(cancelledResponse.stopReason).toBe("cancelled");

		for (const listener of session.listeners()) {
			listener({
				type: "message_update",
				message: makeAssistantMessage("late"),
				assistantMessageEvent: { type: "text_delta", delta: "late" },
			} as AgentSessionEvent);
		}
		expect(harness.updates).toHaveLength(beforeCancelUpdates);

		const secondPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000040",
			prompt: [{ type: "text", text: "after cancel" }],
		} as PromptRequest);
		await Bun.sleep(0);
		expect(session.promptCalls).toEqual(["cancel me"]);

		releaseAbort();
		await cancelPrompt;
		finishPrompt();
		await successorEntered.promise;
		finishPrompt();
		await secondPrompt;
		expect(session.promptCalls).toEqual(["cancel me", "after cancel"]);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("keeps a cancelled bare rename from updating or settling its successor", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const inferences = [
			{ started: Promise.withResolvers<void>(), title: Promise.withResolvers<string | null>() },
			{ started: Promise.withResolvers<void>(), title: Promise.withResolvers<string | null>() },
		];
		const titleSignals: Array<AbortSignal | undefined> = [];
		let inferenceIndex = 0;
		try {
			await session.sessionManager.setSessionName("Original title", "user");
			session.sessionManager.appendMessage({
				role: "user",
				content: "Investigate why cancelling a generated session title interrupts the next rename request.",
				timestamp: Date.now(),
			});
			Object.assign(session, {
				messages: session.sessionManager.buildSessionContext().messages,
				titleGenerationSignal: new AbortController().signal,
				renameTitle: (_title?: string, signal?: AbortSignal) => {
					// A generating rename reserves a title revision, as `AgentSession.renameTitle` does.
					session.sessionManager.reserveTitleRevision();
					const inference = inferences[inferenceIndex++];
					titleSignals.push(signal);
					inference.started.resolve();
					// Deliberately ignore abort so a cancelled inference can return late.
					return inference.title.promise;
				},
			});

			const firstPrompt = harness.agent.prompt({
				sessionId: created.sessionId,
				prompt: [{ type: "text", text: "/rename" }],
			});
			await Promise.race([inferences[0].started.promise, firstPrompt]);
			await harness.agent.cancel({ sessionId: created.sessionId });
			expect((await firstPrompt).stopReason).toBe("cancelled");
			expect(titleSignals[0]?.aborted).toBe(true);

			const secondPrompt = harness.agent.prompt({
				sessionId: created.sessionId,
				prompt: [{ type: "text", text: "/rename" }],
			});
			await Promise.race([inferences[1].started.promise, secondPrompt]);
			expect(titleSignals[1]?.aborted).toBe(false);
			const beforeLateResult = harness.updates.length;

			inferences[0].title.resolve("Cancelled title");
			const settledByOldRename = await Promise.race([secondPrompt.then(() => true), Bun.sleep(0).then(() => false)]);
			expect(settledByOldRename).toBe(false);
			expect(session.sessionManager.getSessionName()).toBe("Original title");
			expect(
				harness.updates
					.slice(beforeLateResult)
					.filter(
						update =>
							update.sessionId === created.sessionId &&
							(update.update.sessionUpdate === "session_info_update" ||
								update.update.sessionUpdate === "agent_message_chunk"),
					),
			).toEqual([]);

			inferences[1].title.resolve("Rename cancellation isolation");
			expect((await secondPrompt).stopReason).toBe("end_turn");
			expect(session.sessionManager.getSessionName()).toBe("Rename cancellation isolation");
			expect(harness.updates.slice(beforeLateResult)).toContainEqual({
				sessionId: created.sessionId,
				update: {
					sessionUpdate: "session_info_update",
					title: "Rename cancellation isolation",
					updatedAt: expect.any(String),
				},
			});
		} finally {
			for (const inference of inferences) {
				inference.started.resolve();
				inference.title.resolve(null);
			}
			harness.abortController.abort();
			await Bun.sleep(0);
		}
	});

	it("accepts a new prompt after Python's five-second interrupt escalation", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		const abortRelease = Promise.withResolvers<void>();
		const promptStarted = Promise.withResolvers<void>();
		const nextPromptStarted = Promise.withResolvers<void>();
		session.abort = async () => {
			await abortRelease.promise;
			session.isStreaming = false;
		};
		const finishPrompt = holdPromptStreaming(session);
		const heldPrompt = session.prompt;
		session.prompt = async text => {
			(text === "interrupt a stuck Python cell" ? promptStarted : nextPromptStarted).resolve();
			return heldPrompt(text);
		};

		const firstPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "interrupt a stuck Python cell" }],
		});
		await promptStarted.promise;
		vi.useFakeTimers();
		try {
			const cancelPrompt = harness.agent.cancel({ sessionId: created.sessionId });
			expect((await firstPrompt).stopReason).toBe("cancelled");
			vi.advanceTimersByTime(5_200);
			abortRelease.resolve();
			await cancelPrompt;
			expect(session.disposed).toBe(false);

			const secondPrompt = harness.agent.prompt({
				sessionId: created.sessionId,
				prompt: [{ type: "text", text: "continue after interrupt escalation" }],
			});
			await nextPromptStarted.promise;
			finishPrompt();
			expect((await secondPrompt).stopReason).toBe("end_turn");
		} finally {
			abortRelease.resolve();
			finishPrompt();
			vi.useRealTimers();
			harness.abortController.abort();
		}
	});

	it("closes the ACP session when cancel cleanup times out", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		harness.agent.setCancelCleanupTimeoutForTesting(10);
		session.abort = async () => new Promise<void>(() => undefined);
		const finishPrompt = holdPromptStreaming(session);

		const firstPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000041",
			prompt: [{ type: "text", text: "stuck cancel" }],
		} as PromptRequest);
		await Bun.sleep(0);

		const cancelPrompt = harness.agent.cancel({ sessionId: created.sessionId });
		const returnedBeforeTimeout = await Promise.race([firstPrompt.then(() => true), Bun.sleep(0).then(() => false)]);
		expect(returnedBeforeTimeout).toBe(true);
		await expect(cancelPrompt).resolves.toBeUndefined();
		expect(session.disposed).toBe(true);
		await expect(
			harness.agent.prompt({
				sessionId: created.sessionId,
				messageId: "00000000-0000-4000-8000-000000000042",
				prompt: [{ type: "text", text: "after stuck cancel" }],
			} as PromptRequest),
		).rejects.toMatchObject({ code: -32002 });

		finishPrompt();
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("rejects a queued prompt when cancel cleanup closes the session", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		harness.agent.setCancelCleanupTimeoutForTesting(10);
		session.abort = async () => new Promise<void>(() => undefined);
		const finishPrompt = holdPromptStreaming(session);

		const firstPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000043",
			prompt: [{ type: "text", text: "stuck cancel before queued" }],
		} as PromptRequest);
		await Bun.sleep(0);

		const cancelPrompt = harness.agent.cancel({ sessionId: created.sessionId });
		await firstPrompt;
		const queuedPrompt = harness.agent
			.prompt({
				sessionId: created.sessionId,
				messageId: "00000000-0000-4000-8000-000000000044",
				prompt: [{ type: "text", text: "queued after stuck cancel" }],
			} as PromptRequest)
			.catch(error => error);

		await cancelPrompt;
		const queuedError = await queuedPrompt;
		expect(queuedError).toMatchObject({ code: -32002 });
		expect(session.promptCalls).toEqual(["stuck cancel before queued"]);

		finishPrompt();
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	describe("open tool calls on session/cancel", () => {
		const toolStart = (toolCallId: string, toolName = "bash", args: unknown = { command: "sleep 10" }) => ({
			type: "tool_execution_start",
			toolCallId,
			toolName,
			args,
		});
		const promptText = (harness: AgentHarness, sessionId: string, text: string) =>
			harness.agent.prompt({
				sessionId,
				messageId: crypto.randomUUID(),
				prompt: [{ type: "text", text }],
			} as PromptRequest);
		const toolUpdates = (harness: AgentHarness, sessionId: string, from: number) =>
			harness.updates
				.slice(from)
				.flatMap(n =>
					n.sessionId === sessionId && n.update.sessionUpdate === "tool_call_update" ? [n.update] : [],
				);
		/** Holds the prompt open after `events` stream into it; resolves `started` once they did. */
		const holdWithEvents = (session: FakeAgentSession, events: unknown[]) => {
			const finish = holdPromptStreaming(session);
			const held = session.prompt;
			const started = Promise.withResolvers<void>();
			session.prompt = async text => {
				for (const event of events) {
					for (const listener of session.listeners()) listener(event as AgentSessionEvent);
				}
				started.resolve();
				return held(text);
			};
			return { finish, started: started.promise };
		};

		it("fails each open tool call once and leaves later cancels silent", async () => {
			const harness = await createHarness();
			const { sessionId } = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
			const session = harness.findSession(sessionId)!;
			const { finish, started } = holdWithEvents(session, [toolStart("tc-open-1")]);

			const prompt = promptText(harness, sessionId, "run slow tool");
			await started;
			const beforeCancel = harness.updates.length;
			await harness.agent.cancel({ sessionId });
			expect((await prompt).stopReason).toBe("cancelled");
			expect(toolUpdates(harness, sessionId, beforeCancel)).toEqual([
				{ sessionUpdate: "tool_call_update", toolCallId: "tc-open-1", status: "failed" },
			]);
			expectAcpNotifications(harness.updates.slice(beforeCancel));

			const afterCancel = harness.updates.length;
			await harness.agent.cancel({ sessionId });
			expect(toolUpdates(harness, sessionId, afterCancel)).toEqual([]);
			finish();
			harness.abortController.abort();
		});

		it("bounds a hung failed-update delivery by the cleanup timeout and keeps the session usable", async () => {
			const harness = await createHarness({
				sessionUpdateHook: notification => {
					const update = notification.update;
					if (update.sessionUpdate === "tool_call_update" && update.status === "failed") {
						return Promise.withResolvers<void>().promise;
					}
				},
			});
			const { sessionId } = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
			const session = harness.findSession(sessionId)!;
			harness.agent.setCancelCleanupTimeoutForTesting(10);
			const { finish, started } = holdWithEvents(session, [toolStart("tc-hung-1")]);

			const prompt = promptText(harness, sessionId, "run slow tool");
			await started;
			await expect(harness.agent.cancel({ sessionId })).resolves.toBeUndefined();
			expect((await prompt).stopReason).toBe("cancelled");
			expect(session.disposed).toBe(false);
			finish();

			const followUp = holdWithEvents(session, []);
			const followUpPrompt = promptText(harness, sessionId, "follow up");
			await followUp.started;
			followUp.finish();
			expect((await followUpPrompt).stopReason).toBe("end_turn");
			harness.abortController.abort();
		});

		it("does not fail a call that ended, was backgrounded, or was never announced", async () => {
			const releaseCompletedDelivery = Promise.withResolvers<void>();
			const harness = await createHarness({
				sessionUpdateHook: notification => {
					const update = notification.update;
					if (
						update.sessionUpdate === "tool_call_update" &&
						update.toolCallId === "tc-done-1" &&
						update.status === "completed"
					) {
						return releaseCompletedDelivery.promise;
					}
				},
			});
			const { sessionId } = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
			const session = harness.findSession(sessionId)!;
			const running = { async: { state: "running", jobId: "j1" } };
			const { finish, started } = holdWithEvents(session, [
				// Messaging another agent is suppressed on the wire, so the client never saw it open.
				toolStart("tc-agent-suppressed", "write", { path: "agent://peer-1", content: "hi" }),
				// Completed, with its terminal frame still being delivered when the cancel lands.
				toolStart("tc-done-1", "bash", { command: "echo ok" }),
				{
					type: "tool_execution_end",
					toolCallId: "tc-done-1",
					toolName: "bash",
					result: { content: [{ type: "text", text: "ok" }] },
					isError: false,
				},
				// Backgrounded: ended, then a running job's progress frame must not reopen it.
				toolStart("tc-bg-1"),
				{
					type: "tool_execution_end",
					toolCallId: "tc-bg-1",
					toolName: "bash",
					result: { content: [{ type: "text", text: "backgrounded" }], details: running },
					isError: false,
				},
				{
					type: "tool_execution_update",
					toolCallId: "tc-bg-1",
					toolName: "bash",
					args: { command: "sleep 10" },
					partialResult: { content: [{ type: "text", text: "still running" }], details: running },
				},
			]);

			const prompt = promptText(harness, sessionId, "run tools");
			await started;
			const beforeCancel = harness.updates.length;
			// The cancelled response waits for the held terminal frame, so release it once the cancel landed.
			const cancelling = harness.agent.cancel({ sessionId });
			releaseCompletedDelivery.resolve();
			await cancelling;
			expect((await prompt).stopReason).toBe("cancelled");
			expect(toolUpdates(harness, sessionId, beforeCancel).filter(update => update.status === "failed")).toEqual([]);
			finish();

			// A later turn's cancel does not fail calls of an earlier turn either.
			const second = holdWithEvents(session, []);
			const secondPrompt = promptText(harness, sessionId, "second turn");
			await second.started;
			const beforeSecondCancel = harness.updates.length;
			await harness.agent.cancel({ sessionId });
			expect((await secondPrompt).stopReason).toBe("cancelled");
			expect(toolUpdates(harness, sessionId, beforeSecondCancel)).toEqual([]);
			second.finish();
			harness.abortController.abort();
		});
	});

	it("maps agent-busy rejections to a typed session_busy error instead of internalError", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		// Any AgentBusyError the session raises (e.g. from a builtin command) must
		// surface as a typed session_busy error.
		session.isStreaming = true;
		session.prompt = async (): Promise<boolean> => {
			if (session.isStreaming) throw new AgentBusyError();
			return true;
		};

		const error = await harness.agent
			.prompt({
				sessionId: created.sessionId,
				prompt: [{ type: "text", text: "ping during autonomous turn" }],
			} as PromptRequest)
			.catch((reason: unknown) => reason);

		expect(error).toBeInstanceOf(RequestError);
		const requestError = error as RequestError;
		expect(requestError.code).toBe(-32003);
		expect(requestError.message).toContain("already processing");
		expect(requestError.data).toEqual({ reason: "session_busy", hint: "steer|followUp|wait" });
	});

	it("queues a prompt that lands during an autonomous turn as steer and answers after the drain turn", async () => {
		// Given: an autonomous turn streams with no ACP promptTurn owning it. The
		// fake mirrors AgentSession: a bare prompt while streaming throws busy; a
		// steer prompt is only queued, and the running turn later ends on its own.
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		session.isStreaming = true;
		const queued: string[] = [];
		const queuedSignal = Promise.withResolvers<void>();
		session.prompt = async (text: string, options?: { streamingBehavior?: string }): Promise<boolean> => {
			if (session.isStreaming && !options?.streamingBehavior) throw new AgentBusyError();
			if (!session.isStreaming) throw new Error("unexpected idle prompt");
			queued.push(text);
			queuedSignal.resolve();
			return true;
		};
		// The first waitForIdle() call marks the ACP turn reaching its end-of-turn
		// idle wait; holding it models the queued-message drain turn still running.
		const idleWaitEntered = Promise.withResolvers<void>();
		const drainDone = Promise.withResolvers<void>();
		session.waitForIdleBlocker = () => {
			idleWaitEntered.resolve();
			return drainDone.promise;
		};
		const emit = (event: AgentSessionEvent) => {
			for (const listener of session.listeners()) listener(event);
		};

		// When: IntelliJ sends session/prompt mid-turn.
		let settled = false;
		const response = harness.agent
			.prompt({ sessionId: created.sessionId, prompt: [{ type: "text", text: "ping" }] } as PromptRequest)
			.finally(() => {
				settled = true;
			});
		await Promise.race([queuedSignal.promise, response.catch(() => undefined)]);

		// Then: the prompt is queued as steer, not rejected busy.
		expect(queued).toEqual(["ping"]);

		// The autonomous turn ends; the response must wait for the drain turn.
		emit({ type: "agent_end", messages: [makeAssistantMessage("autonomous")] } as AgentSessionEvent);
		await idleWaitEntered.promise;
		expect(settled).toBe(false);

		// The queued steer drains in a second turn that answers it.
		const answer = makeAssistantMessage("pong to ping");
		emit({
			type: "message_update",
			message: answer,
			assistantMessageEvent: { type: "text_delta", delta: "pong to ping" },
		} as AgentSessionEvent);
		emit({ type: "agent_end", messages: [answer] } as AgentSessionEvent);
		session.isStreaming = false;

		drainDone.resolve();
		expect((await response).stopReason).toBe("end_turn");
		const answerChunks = harness.updates.filter(
			update =>
				update.sessionId === created.sessionId &&
				update.update.sessionUpdate === "agent_message_chunk" &&
				update.update.content.type === "text" &&
				update.update.content.text === "pong to ping",
		);
		expect(answerChunks.length).toBeGreaterThan(0);
		await harness.agent.dispose();
	});

	it("keeps closeSession gated while cancel cleanup is pending", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		let releaseAbort!: () => void;
		const abortBlocked = Promise.withResolvers<void>();
		const releaseAbortPromise = new Promise<void>(resolve => {
			releaseAbort = resolve;
		});
		session.abort = async () => {
			session.isStreaming = false;
			abortBlocked.resolve();
			await releaseAbortPromise;
		};
		const finishPrompt = holdPromptStreaming(session);

		const firstPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000045",
			prompt: [{ type: "text", text: "cancel before close" }],
		} as PromptRequest);
		await Bun.sleep(0);

		const cancelPrompt = harness.agent.cancel({ sessionId: created.sessionId });
		await abortBlocked.promise;
		await firstPrompt;

		const closePrompt = harness.agent.closeSession({ sessionId: created.sessionId });
		await Bun.sleep(0);
		expect(session.disposed).toBe(false);

		releaseAbort();
		await cancelPrompt;
		await closePrompt;
		expect(session.disposed).toBe(true);

		finishPrompt();
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("rejects fork while cancel cleanup is pending", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;
		let releaseAbort!: () => void;
		const abortBlocked = Promise.withResolvers<void>();
		const releaseAbortPromise = new Promise<void>(resolve => {
			releaseAbort = resolve;
		});
		session.abort = async () => {
			session.isStreaming = false;
			abortBlocked.resolve();
			await releaseAbortPromise;
		};
		const finishPrompt = holdPromptStreaming(session);

		const firstPrompt = harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000046",
			prompt: [{ type: "text", text: "cancel before fork" }],
		} as PromptRequest);
		await Bun.sleep(0);

		const cancelPrompt = harness.agent.cancel({ sessionId: created.sessionId });
		await abortBlocked.promise;
		await firstPrompt;

		await expect(
			harness.agent.unstable_forkSession({
				sessionId: created.sessionId,
				cwd: harness.cwdA,
				mcpServers: [],
			}),
		).rejects.toThrow("ACP session fork is unavailable while a prompt is in progress");

		releaseAbort();
		await cancelPrompt;
		finishPrompt();
		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("executes consumed ACP builtins without prompting the agent", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;

		await harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/session info" }],
		});

		const chunks = harness.updates.filter(
			update => update.sessionId === created.sessionId && update.update.sessionUpdate === "agent_message_chunk",
		);
		expect(session.promptCalls).toEqual([]);
		expect(
			chunks.some(
				update =>
					update.update.sessionUpdate === "agent_message_chunk" &&
					update.update.content.type === "text" &&
					update.update.content.text.includes("Fast tier: off"),
			),
		).toBe(true);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("executes force builtins and forwards remaining prompt text", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;

		await harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000003",
			prompt: [{ type: "text", text: "/force read inspect package.json" }],
		} as PromptRequest);

		expect(session.forcedToolChoice).toBe("read");
		expect(session.promptCalls).toEqual(["inspect package.json"]);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("settles the prompt turn when a force residual prompt resolves locally (#9206)", async () => {
		const harness = await createHarness();
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const session = harness.findSession(created.sessionId)!;

		// The residual prompt (e.g. an extension/custom-TS command) is handled
		// locally: no agent turn starts, so `prompt()` returns false and no
		// `agent_end` ever fires. The ACP turn must be settled by the trailing
		// `#finishPrompt`, or the `session/prompt` request never resolves.
		session.prompt = async (text: string): Promise<boolean> => {
			session.promptCalls.push(text);
			return false;
		};

		const response = await harness.agent.prompt({
			sessionId: created.sessionId,
			messageId: "00000000-0000-4000-8000-000000000009",
			prompt: [{ type: "text", text: "/force bash /local-command" }],
		} as PromptRequest);

		expectAcpStructure(zPromptResponse, response);
		expect(response.stopReason).toBe("end_turn");
		expect(session.forcedToolChoice).toBe("bash");
		expect(session.promptCalls).toEqual(["/local-command"]);

		harness.abortController.abort();
		await Bun.sleep(0);
	});

	it("installs the tool UI context when form elicitation is available", async () => {
		const harness = await createHarness({ clientCapabilities: { elicitation: { form: {} } } });
		const session = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		await harness.agent.prompt({
			sessionId: session.sessionId,
			prompt: [{ type: "text", text: "ping" }],
		} as PromptRequest);

		expect(harness.sessionFactoryOptions).toEqual([{ interactivePrompts: true }]);
		expect(harness.setToolUIContextSpies).toHaveLength(1);
		expect(harness.setToolUIContextSpies[0]).toHaveBeenCalledTimes(1);
		expect(harness.setToolUIContextSpies[0]).toHaveBeenCalledWith(
			expect.objectContaining({ formDialog: expect.any(Function) }),
			true,
		);

		await harness.agent.dispose();
	});

	it("keeps the extension UI context without form elicitation, with prompts that answer nothing", async () => {
		const messages: string[] = [];
		const harness = await createHarness({
			clientCapabilities: {},
			extensionRunners: true,
			elicitationHandler: async request => {
				messages.push(request.message);
				return { action: "accept", content: { value: "Yes" } };
			},
		});
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const runner = harness.findSession(created.sessionId)?.extensionRunner;

		// Commands such as /review branch on hasUI and cancel when the selector answers nothing.
		// Saved-reset consent reads the session's `interactivePrompts: false` instead.
		expect(runner?.hasUI()).toBe(true);
		expect(await runner?.getUIContext().select("Spend a saved reset?", ["Yes", "No"])).toBeUndefined();
		expect(messages).toEqual([]);
		expect(harness.sessionFactoryOptions).toEqual([{ interactivePrompts: false }]);

		await harness.agent.dispose();
	});

	it("routes extension prompts to form elicitation when the client supports it", async () => {
		const messages: string[] = [];
		const harness = await createHarness({
			extensionRunners: true,
			elicitationHandler: async request => {
				messages.push(request.message);
				return { action: "accept", content: { value: "Yes" } };
			},
		});
		const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
		const runner = harness.findSession(created.sessionId)?.extensionRunner;

		expect(runner?.hasUI()).toBe(true);
		expect(await runner?.getUIContext().select("Spend a saved reset?", ["Yes", "No"])).toBe("Yes");
		expect(messages).toEqual(["Spend a saved reset?"]);

		await harness.agent.dispose();
	});

	describe("ACP elicitation bridge", () => {
		const FORM_CAPABILITIES: ClientCapabilities = { elicitation: { form: {} } };

		function createElicitConnection(handler: (req: CreateElicitationRequest) => Promise<CreateElicitationResponse>): {
			connection: AgentSideConnection;
			calls: CreateElicitationRequest[];
		} {
			const calls: CreateElicitationRequest[] = [];
			const connection = {
				unstable_createElicitation: async (req: CreateElicitationRequest) => {
					calls.push(req);
					return handler(req);
				},
			} as unknown as AgentSideConnection;
			return { connection, calls };
		}

		/** Narrows `CreateElicitationRequest` to the `mode: "form"` branch; the SDK's `mode: string` catch-all arm otherwise defeats literal narrowing on `mode !== "form"`. */
		function isFormElicitation(
			request: CreateElicitationRequest,
		): request is Extract<CreateElicitationRequest, { mode: "form" }> {
			return request.mode === "form";
		}
		it("translates a recommended single-choice ask into one form", async () => {
			const { connection, calls } = createElicitConnection(async () => ({
				action: "accept",
				content: { q0: "Approach B" },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-ask-single", FORM_CAPABILITIES);

			const result = await ctx.askDialog!([
				{
					id: "approach",
					question: "Which approach?",
					header: "Choose one",
					options: [
						{ label: "Approach A", description: "Faster" },
						{ label: "Approach B", description: "Safer" },
					],
					recommended: 0,
				},
			]);

			expect(calls).toHaveLength(1);
			const request = calls[0]!;
			if (!isFormElicitation(request)) throw new Error("expected form-mode elicitation");
			expect(request.message).toBe("Which approach?");
			expect(request.requestedSchema.required).toBeUndefined();
			expect(request.requestedSchema.properties.q0).toEqual({
				type: "string",
				title: "Which approach?",
				description: "Choose one",
				oneOf: [
					{ const: "Approach A", title: "Approach A (Recommended)", description: "Faster" },
					{ const: "Approach B", title: "Approach B", description: "Safer" },
				],
				default: "Approach A",
			});
			expect(request.requestedSchema.properties.q0__other).toEqual({
				type: "string",
				title: "Other (type your own)",
			});
			expect(result).toEqual({
				kind: "submit",
				results: [
					{
						id: "approach",
						question: "Which approach?",
						options: ["Approach A", "Approach B"],
						multi: false,
						selectedOptions: ["Approach B"],
						customInput: undefined,
					},
				],
			});
		});

		it("translates a multi-select ask into an array anyOf schema", async () => {
			const { connection, calls } = createElicitConnection(async () => ({
				action: "accept",
				content: { q0: ["A", "C"] },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-ask-multi", FORM_CAPABILITIES);

			const result = await ctx.askDialog!([
				{
					id: "features",
					question: "Which features?",
					options: [{ label: "A" }, { label: "B" }, { label: "C" }],
					multi: true,
					recommended: 1,
				},
			]);

			expect(calls).toHaveLength(1);
			const request = calls[0]!;
			if (!isFormElicitation(request)) throw new Error("expected form-mode elicitation");
			expect(request.requestedSchema.properties.q0).toEqual({
				type: "array",
				title: "Which features?",
				items: {
					anyOf: [
						{ const: "A", title: "A" },
						{ const: "B", title: "B (Recommended)" },
						{ const: "C", title: "C" },
					],
				},
			});
			expect(result?.kind === "submit" ? result.results[0]?.selectedOptions : undefined).toEqual(["A", "C"]);
		});

		it("accepts a trimmed free-text-only ask response", async () => {
			const { connection } = createElicitConnection(async () => ({
				action: "accept",
				content: { q0__other: "  widget " },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-ask-other", FORM_CAPABILITIES);

			const result = await ctx.askDialog!([
				{ id: "widget", question: "Which widget?", options: [{ label: "Standard" }] },
			]);

			expect(result?.kind === "submit" ? result.results[0] : undefined).toMatchObject({
				selectedOptions: [],
				customInput: "widget",
			});
		});
		it("treats a single-choice custom answer as exclusive", async () => {
			const { connection } = createElicitConnection(async () => ({
				action: "accept",
				content: { q0: "Standard", q0__other: "custom" },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-ask-exclusive-other", FORM_CAPABILITIES);

			const result = await ctx.askDialog!([
				{ id: "widget", question: "Which widget?", options: [{ label: "Standard" }] },
			]);

			expect(result?.kind === "submit" ? result.results[0] : undefined).toMatchObject({
				selectedOptions: [],
				customInput: "custom",
			});
		});

		it("uses only free-text fields for questions without options", async () => {
			const { connection, calls } = createElicitConnection(async () => ({
				action: "accept",
				content: { q0__other: "single answer", q1__other: "multi answer" },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-ask-no-options", FORM_CAPABILITIES);

			const result = await ctx.askDialog!([
				{ id: "single", question: "Single?", options: [] },
				{ id: "multi", question: "Multi?", options: [], multi: true },
			]);

			expect(calls).toHaveLength(1);
			const request = calls[0]!;
			if (!isFormElicitation(request)) throw new Error("expected form-mode elicitation");
			expect(Object.keys(request.requestedSchema.properties)).toEqual(["q0__other", "q1__other"]);
			expect(result?.kind === "submit" ? result.results : undefined).toMatchObject([
				{ id: "single", selectedOptions: [], customInput: "single answer" },
				{ id: "multi", selectedOptions: [], customInput: "multi answer" },
			]);
		});

		it("ask free text: a single-select value outside the options is the free-text answer", async () => {
			// JetBrains Air folds `q0__other` into the select and returns the typed text as `q0`.
			const { connection } = createElicitConnection(async () => ({
				action: "accept",
				content: { q0: "  klar läuft hier docker  ", q0__other: "" },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-ask-folded-other", FORM_CAPABILITIES);

			const result = await ctx.askDialog!([
				{ id: "proof", question: "Belege?", options: [{ label: "Proof-Branch" }, { label: "Lokales Docker" }] },
			]);

			expect(result?.kind === "submit" ? result.results[0] : undefined).toMatchObject({
				selectedOptions: [],
				customInput: "klar läuft hier docker",
			});
		});

		it("ask free text: a blank or non-string single-select value is no answer", async () => {
			for (const value of ["   ", 42]) {
				const { connection } = createElicitConnection(async () => ({ action: "accept", content: { q0: value } }));
				const ctx = createAcpExtensionUiContext(connection, () => "session-ask-blank", FORM_CAPABILITIES);

				const result = await ctx.askDialog!([
					{ id: "choice", question: "Choose", options: [{ label: "A" }, { label: "B" }] },
				]);

				expect(result?.kind === "submit" ? result.results[0] : undefined).toMatchObject({
					selectedOptions: [],
					customInput: undefined,
				});
			}
		});

		async function askMulti(content: Record<string, unknown>) {
			// `content` may carry items outside the declared wire type (`7`, `null`): a misbehaving client's answer.
			const { connection } = createElicitConnection(
				async () => ({ action: "accept", content }) as CreateElicitationResponse,
			);
			const ctx = createAcpExtensionUiContext(connection, () => "session-ask-multi-free", FORM_CAPABILITIES);
			const result = await ctx.askDialog!([
				{
					id: "features",
					question: "Which?",
					options: [{ label: "A" }, { label: "B" }, { label: "C" }],
					multi: true,
				},
			]);
			return result?.kind === "submit" ? result.results[0] : undefined;
		}

		it("ask free text: multi-select items outside the options become free text beside the selections", async () => {
			expect(await askMulti({ q0: ["A", "my own idea", "C"] })).toMatchObject({
				selectedOptions: ["A", "C"],
				customInput: "my own idea",
			});
		});

		it("ask free text: multi-select with only typed items joins them by newline", async () => {
			expect(await askMulti({ q0: [" first ", "second"] })).toMatchObject({
				selectedOptions: [],
				customInput: "first\nsecond",
			});
		});

		it("ask free text: multi-select keeps a repeated typed item once", async () => {
			expect(await askMulti({ q0: ["x", " x ", "y"] })).toMatchObject({
				selectedOptions: [],
				customInput: "x\ny",
			});
		});

		it("ask free text: multi-select ignores blank and non-string items", async () => {
			expect(await askMulti({ q0: ["A", "   ", 7, null, "typed"] })).toMatchObject({
				selectedOptions: ["A"],
				customInput: "typed",
			});
		});

		it("ask free text: select text and companion text are both kept", async () => {
			const cases: [Record<string, string>, string][] = [
				[{ q0: "typed in the select", q0__other: "typed in the field" }, "typed in the select\ntyped in the field"],
				[{ q0: "same", q0__other: " same " }, "same"],
			];
			for (const [content, customInput] of cases) {
				const { connection } = createElicitConnection(async () => ({ action: "accept" as const, content }));
				const ctx = createAcpExtensionUiContext(connection, () => "session-ask-both", FORM_CAPABILITIES);

				const result = await ctx.askDialog!([
					{ id: "widget", question: "Which widget?", options: [{ label: "Standard" }] },
				]);

				expect(result?.kind === "submit" ? result.results[0] : undefined).toMatchObject({
					selectedOptions: [],
					customInput,
				});
			}
		});

		it("packs multiple ask questions into one ordered form", async () => {
			const { connection, calls } = createElicitConnection(async () => ({
				action: "accept",
				content: { q0: "PostgreSQL", q1: ["auth", "search"] },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-ask-many", FORM_CAPABILITIES);

			const result = await ctx.askDialog!([
				{
					id: "storage",
					question: "Storage?",
					options: [{ label: "SQLite" }, { label: "PostgreSQL" }],
				},
				{
					id: "features",
					question: "Features?",
					options: [{ label: "auth" }, { label: "billing" }, { label: "search" }],
					multi: true,
				},
			]);

			expect(calls).toHaveLength(1);
			const request = calls[0]!;
			if (!isFormElicitation(request)) throw new Error("expected form-mode elicitation");
			expect(request.message).toBe("Answer 2 questions");
			expect(Object.keys(request.requestedSchema.properties)).toEqual(["q0", "q0__other", "q1", "q1__other"]);
			expect(result?.kind === "submit" ? result.results.map(item => item.id) : undefined).toEqual([
				"storage",
				"features",
			]);
			expect(result?.kind === "submit" ? result.results.map(item => item.selectedOptions) : undefined).toEqual([
				["PostgreSQL"],
				["auth", "search"],
			]);
		});

		it("returns undefined when an ask form is cancelled", async () => {
			const { connection } = createElicitConnection(async () => ({ action: "cancel" }));
			const ctx = createAcpExtensionUiContext(connection, () => "session-ask-cancel", FORM_CAPABILITIES);

			const result = await ctx.askDialog!([
				{ id: "choice", question: "Choose", options: [{ label: "A" }, { label: "B" }] },
			]);

			expect(result).toBeUndefined();
		});
		it("returns ordered fallback answers when an ask form times out", async () => {
			vi.useFakeTimers();
			try {
				const { promise: never } = Promise.withResolvers<CreateElicitationResponse>();
				const { connection } = createElicitConnection(() => never);
				const ctx = createAcpExtensionUiContext(connection, () => "session-ask-timeout", FORM_CAPABILITIES);
				const onTimeout = vi.fn();

				const pending = ctx.askDialog!(
					[
						{
							id: "choice",
							question: "Choose",
							options: [{ label: "A" }, { label: "B" }],
							recommended: 1,
						},
						{ id: "free-text", question: "Explain", options: [] },
					],
					{ timeout: 10, onTimeout },
				);
				await Promise.resolve();
				vi.advanceTimersByTime(10);
				await Promise.resolve();

				expect(await pending).toEqual({
					kind: "submit",
					results: [
						{
							id: "choice",
							question: "Choose",
							options: ["A", "B"],
							multi: false,
							selectedOptions: ["B"],
							customInput: undefined,
							timedOut: true,
						},
						{
							id: "free-text",
							question: "Explain",
							options: [],
							multi: false,
							selectedOptions: [],
							customInput: undefined,
							timedOut: true,
						},
					],
				});
				expect(onTimeout).toHaveBeenCalledTimes(1);
			} finally {
				vi.useRealTimers();
			}
		});

		const DEPLOY_FORM = `<form>
  <p>Staging is green; production has a pending migration.</p>
  <fieldset>
    <legend>Target</legend>
    <label><input type="radio" name="target" value="staging" checked> Staging</label>
    <label><input type="radio" name="target" value="prod"> Production</label>
  </fieldset>
  <fieldset>
    <legend>Checks</legend>
    <label><input type="checkbox" name="checks" value="lint" checked> Lint</label>
    <label><input type="checkbox" name="checks" value="e2e"> E2E</label>
  </fieldset>
  <label><input type="checkbox" name="notify" value="yes"> Notify the channel</label>
  <label>Replicas <input type="number" name="replicas" value="2" min="1" max="5" required></label>
  <label>Notes <textarea name="notes" placeholder="Anything else?"></textarea></label>
  <input type="hidden" name="source" value="ci">
</form>`;

		it("translates an HTML form into one elicitation with a property per field", async () => {
			const { connection, calls } = createElicitConnection(async () => ({
				action: "accept",
				content: { target: "prod", checks: ["lint", "e2e", "bogus"], notify: true, replicas: 3, notes: "ship it" },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-form", FORM_CAPABILITIES);

			const result = await ctx.formDialog!(DEPLOY_FORM);

			expect(calls).toHaveLength(1);
			const request = calls[0]!;
			if (!isFormElicitation(request)) throw new Error("expected form-mode elicitation");
			// Section titles are the fields' property titles; the message keeps only the other form text.
			expect(request.message).toBe("Staging is green; production has a pending migration.");
			expect(request.requestedSchema.required).toEqual(["replicas"]);
			expect(request.requestedSchema.properties).toEqual({
				target: {
					type: "string",
					title: "Target",
					oneOf: [
						{ const: "staging", title: "Staging" },
						{ const: "prod", title: "Production" },
					],
					default: "staging",
				},
				target__other: { type: "string", title: "Target — Other", description: "Your own answer instead" },
				checks: {
					type: "array",
					title: "Checks",
					items: {
						anyOf: [
							{ const: "lint", title: "Lint" },
							{ const: "e2e", title: "E2E" },
						],
					},
					default: ["lint"],
				},
				checks__other: {
					type: "string",
					title: "Checks — Other",
					description: "Another answer, added to those checked",
				},
				notify: { type: "boolean", title: "Notify the channel", default: false },
				replicas: { type: "number", title: "Replicas", minimum: 1, maximum: 5, default: 2 },
				notes: { type: "string", title: "Notes", description: "Anything else?" },
			});
			expect(result).toEqual({
				data: {
					source: "ci",
					target: "prod",
					checks: ["lint", "e2e"],
					notify: "yes",
					replicas: 3,
					notes: "ship it",
				},
			});
		});

		it("folds a group's Other text into its value", async () => {
			const { connection } = createElicitConnection(async () => ({
				action: "accept",
				content: {
					target: "staging",
					target__other: " canary ",
					checks: ["lint"],
					checks__other: "smoke",
					replicas: 2,
				},
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-form-other", FORM_CAPABILITIES);

			const result = await ctx.formDialog!(DEPLOY_FORM);

			expect(result?.data).toMatchObject({ target: "canary", checks: ["lint", "smoke"] });
		});

		it("asks each booldeck card as an optional boolean and keeps only the cards answered", async () => {
			const { connection, calls } = createElicitConnection(async () => ({
				action: "accept",
				content: { fix: true, ship: "yes" },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-form-deck", FORM_CAPABILITIES);

			const result = await ctx.formDialog!(
				`<form><booldeck><card name="fix"><p>Fix it?</p><p>12 queries per page.</p></card><card name="ship"><p>Ship it?</p></card></booldeck></form>`,
			);

			const request = calls[0]!;
			if (!isFormElicitation(request)) throw new Error("expected form-mode elicitation");
			expect(request.requestedSchema.required).toBeUndefined();
			expect(request.requestedSchema.properties).toEqual({
				fix: { type: "boolean", title: "Fix it?", description: "12 queries per page." },
				ship: { type: "boolean", title: "Ship it?" },
			});
			expect(result).toEqual({ data: { fix: true } });
		});

		it("returns undefined when a form elicitation is cancelled", async () => {
			const { connection } = createElicitConnection(async () => ({ action: "cancel" }));
			const ctx = createAcpExtensionUiContext(connection, () => "session-form-cancel", FORM_CAPABILITIES);

			expect(await ctx.formDialog!(DEPLOY_FORM)).toBeUndefined();
		});

		it.each(["decline", "cancel"] as const)("reports the client's explicit %s to a declinable form", async action => {
			const { connection } = createElicitConnection(async () => ({ action }));
			const ctx = createAcpExtensionUiContext(connection, () => "session-form-declinable", FORM_CAPABILITIES);

			expect(await ctx.declinableFormDialog!(DEPLOY_FORM)).toBe(action);
		});

		it("offers no form dialogs to a client without form elicitation", () => {
			const { connection } = createElicitConnection(async () => ({ action: "cancel" }));
			const ctx = createAcpExtensionUiContext(connection, () => "session-form-unsupported", {});

			expect(ctx.formDialog).toBeUndefined();
			expect(ctx.declinableFormDialog).toBeUndefined();
		});

		it("submits the form's defaults when a form elicitation times out", async () => {
			vi.useFakeTimers();
			try {
				const { promise: never } = Promise.withResolvers<CreateElicitationResponse>();
				const { connection } = createElicitConnection(() => never);
				const ctx = createAcpExtensionUiContext(connection, () => "session-form-timeout", FORM_CAPABILITIES);
				const onTimeout = vi.fn();

				const pending = ctx.formDialog!(DEPLOY_FORM, { timeout: 10, onTimeout });
				await Promise.resolve();
				vi.advanceTimersByTime(10);
				await Promise.resolve();

				expect(await pending).toEqual({
					data: { source: "ci", target: "staging", checks: ["lint"], replicas: 2, notes: "" },
					timedOut: true,
				});
				expect(onTimeout).toHaveBeenCalledTimes(1);
			} finally {
				vi.useRealTimers();
			}
		});

		it("translates select to a single-property string-enum elicitation", async () => {
			const { connection, calls } = createElicitConnection(async () => ({
				action: "accept",
				content: { value: "second" },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-select", FORM_CAPABILITIES);

			const result = await ctx.select("Pick one", ["first", "second", "third"]);

			expect(result).toBe("second");
			expect(calls).toHaveLength(1);
			const request = calls[0]!;
			expect(request.mode).toBe("form");
			expect(request.message).toBe("Pick one");
			if (!isFormElicitation(request) || !("sessionId" in request)) {
				throw new Error("expected session-scoped form elicitation");
			}
			expect(request.sessionId).toBe("session-select");
			expect(request.requestedSchema).toEqual({
				type: "object",
				properties: { value: { type: "string", enum: ["first", "second", "third"] } },
				required: ["value"],
			});
		});

		it("translates confirm to a boolean elicitation and returns the accepted value", async () => {
			const { connection, calls } = createElicitConnection(async () => ({
				action: "accept",
				content: { value: true },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-confirm", FORM_CAPABILITIES);

			const result = await ctx.confirm("Proceed?", "This will overwrite the file.");

			expect(result).toBe(true);
			expect(calls).toHaveLength(1);
			const request = calls[0]!;
			if (!isFormElicitation(request)) {
				throw new Error("expected form-mode elicitation");
			}
			expect(request.message).toBe("Proceed?\n\nThis will overwrite the file.");
			expect(request.requestedSchema.properties?.value).toEqual({ type: "boolean" });
			expect(request.requestedSchema.required).toEqual(["value"]);
		});

		it("translates input to a string elicitation and surfaces the placeholder as description", async () => {
			const { connection, calls } = createElicitConnection(async () => ({
				action: "accept",
				content: { value: "claude" },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-input", FORM_CAPABILITIES);

			const result = await ctx.input("Your name?", "e.g. claude");

			expect(result).toBe("claude");
			expect(calls).toHaveLength(1);
			const request = calls[0]!;
			if (!isFormElicitation(request)) {
				throw new Error("expected form-mode elicitation");
			}
			expect(request.message).toBe("Your name?");
			expect(request.requestedSchema.properties?.value).toEqual({
				type: "string",
				description: "e.g. claude",
			});
		});

		it("refuses secret input requests without emitting a plaintext form elicitation", async () => {
			const { connection, calls } = createElicitConnection(async () => ({
				action: "accept",
				content: { value: "shh" },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-secret-input", FORM_CAPABILITIES);

			const result = await ctx.input("API key", "sk-...", { secret: true });

			expect(result).toBeUndefined();
			expect(calls).toHaveLength(0);
		});

		it("translates editor to a string elicitation with the prefill as default", async () => {
			const { connection, calls } = createElicitConnection(async () => ({
				action: "accept",
				content: { value: "Reviewing auth changes" },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-editor", FORM_CAPABILITIES);

			const result = await ctx.editor("Enter custom review instructions", "Review the following:\n\n");

			expect(result).toBe("Reviewing auth changes");
			expect(calls).toHaveLength(1);
			const request = calls[0]!;
			if (!isFormElicitation(request)) {
				throw new Error("expected form-mode elicitation");
			}
			expect(request.message).toBe("Enter custom review instructions");
			expect(request.requestedSchema.properties?.value).toEqual({
				type: "string",
				default: "Review the following:\n\n",
			});
		});

		it("omits default on editor only when the prefill is empty, but preserves whitespace-only prefill", async () => {
			const { connection, calls } = createElicitConnection(async () => ({
				action: "accept",
				content: { value: "text" },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-editor-empty", FORM_CAPABILITIES);

			await ctx.editor("Title", "");

			const emptyRequest = calls[0]!;
			if (!isFormElicitation(emptyRequest)) throw new Error("expected form-mode elicitation");
			expect(emptyRequest.requestedSchema.properties?.value).toEqual({ type: "string" });

			// Unlike `input`'s placeholder, `editor` prefill is the document being
			// edited: whitespace/blank lines are meaningful content, not absence,
			// so they must round-trip verbatim (matching the interactive/RPC
			// implementations, which set the editor's text to any truthy prefill).
			await ctx.editor("Title", "   ");

			const whitespaceRequest = calls[1]!;
			if (!isFormElicitation(whitespaceRequest)) throw new Error("expected form-mode elicitation");
			expect(whitespaceRequest.requestedSchema.properties?.value).toEqual({
				type: "string",
				default: "   ",
			});
		});

		it("returns undefined / false for decline and cancel actions", async () => {
			let nextAction: "decline" | "cancel" = "decline";
			const { connection } = createElicitConnection(async () => ({ action: nextAction }));
			const ctx = createAcpExtensionUiContext(connection, () => "session-cancel", FORM_CAPABILITIES);

			for (const action of ["decline", "cancel"] as const) {
				nextAction = action;
				expect(await ctx.select("X", ["a"])).toBeUndefined();
				expect(await ctx.confirm("X", "Y")).toBe(false);
				expect(await ctx.input("X")).toBeUndefined();
				expect(await ctx.editor("X")).toBeUndefined();
			}
		});

		it("falls back to the stubbed behaviour when the client does not advertise form elicitation", async () => {
			const { connection, calls } = createElicitConnection(async () => ({
				action: "accept",
				content: { value: "ignored" },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-nocaps", {});

			expect(await ctx.select("X", ["a"])).toBeUndefined();
			expect(await ctx.confirm("X", "Y")).toBe(false);
			expect(await ctx.input("X")).toBeUndefined();
			expect(await ctx.editor("X")).toBeUndefined();
			expect(
				await ctx.askDialog!([{ id: "choice", question: "Choose", options: [{ label: "A" }] }]),
			).toBeUndefined();
			expect(calls).toHaveLength(0);
		});

		it("treats transport-level elicitation failures as undecided input", async () => {
			const { connection, calls } = createElicitConnection(async () => {
				throw new Error("connection closed");
			});
			const ctx = createAcpExtensionUiContext(connection, () => "session-throw", FORM_CAPABILITIES);

			expect(await ctx.select("X", ["a"])).toBeUndefined();
			expect(await ctx.confirm("X", "Y")).toBe(false);
			expect(await ctx.input("X")).toBeUndefined();
			expect(calls).toHaveLength(3);
		});

		it("rejects form and ask dialogs with the client's error instead of reporting a cancel", async () => {
			const clientError = new RequestError(-32602, "Unsupported ACP elicitation form");
			const { connection } = createElicitConnection(async () => {
				throw clientError;
			});
			const ctx = createAcpExtensionUiContext(connection, () => "session-form-reject", FORM_CAPABILITIES);

			const formError = await ctx.formDialog!(DEPLOY_FORM).then(
				() => undefined,
				(error: unknown) => error,
			);
			expect(formError).toBeInstanceOf(Error);
			expect((formError as Error).message).toContain("Unsupported ACP elicitation form");
			expect((formError as Error).cause).toBe(clientError);
			await expect(
				ctx.askDialog!([{ id: "choice", question: "Choose", options: [{ label: "A" }] }]),
			).rejects.toThrow("Unsupported ACP elicitation form");
		});

		it("skips the SDK call entirely when dialogOptions.signal is already aborted", async () => {
			const { connection, calls } = createElicitConnection(async () => ({
				action: "accept",
				content: { value: "ignored" },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-preabort", FORM_CAPABILITIES);
			const controller = new AbortController();
			controller.abort();

			expect(await ctx.select("X", ["a"], { signal: controller.signal })).toBeUndefined();
			expect(await ctx.confirm("X", "Y", { signal: controller.signal })).toBe(false);
			expect(await ctx.input("X", undefined, { signal: controller.signal })).toBeUndefined();
			expect(calls).toHaveLength(0);
		});

		it("resolves to the stub fallback when dialogOptions.signal aborts mid-flight", async () => {
			const { resolve, promise: never } = Promise.withResolvers<CreateElicitationResponse>();
			const { connection, calls } = createElicitConnection(() => never);
			const ctx = createAcpExtensionUiContext(connection, () => "session-midabort", FORM_CAPABILITIES);
			const controller = new AbortController();

			const pending = ctx.select("X", ["a"], { signal: controller.signal });
			controller.abort();
			expect(await pending).toBeUndefined();
			expect(calls).toHaveLength(1);
			// Resolve the never-promise so the bridge's `.then(finish)` chain settles
			// and Bun's promise tracker doesn't flag a leaked pending promise.
			resolve({ action: "decline" });
		});

		it("returns the stub fallback when the client sends a wrong-typed accept payload", async () => {
			// confirm expects a boolean; a string `value` must narrow to `false`.
			const stringForBool = createElicitConnection(async () => ({
				action: "accept",
				content: { value: "yes" },
			}));
			const boolCtx = createAcpExtensionUiContext(
				stringForBool.connection,
				() => "session-wrongtype-bool",
				FORM_CAPABILITIES,
			);
			expect(await boolCtx.confirm("Proceed?", "")).toBe(false);

			// select expects a string; a boolean `value` must narrow to `undefined`.
			const boolForString = createElicitConnection(async () => ({
				action: "accept",
				content: { value: true },
			}));
			const selectCtx = createAcpExtensionUiContext(
				boolForString.connection,
				() => "session-wrongtype-str",
				FORM_CAPABILITIES,
			);
			expect(await selectCtx.select("Pick", ["a"])).toBeUndefined();
		});

		it("returns the stub fallback when accept arrives without the expected `value` key", async () => {
			// content present but missing the `value` key — the bridge looks up
			// `response.content.value` which is `undefined`, so the typeof guard fires.
			const missingKey = createElicitConnection(async () => ({
				action: "accept",
				content: { other: "noise" } as never,
			}));
			const ctx = createAcpExtensionUiContext(missingKey.connection, () => "session-missingkey", FORM_CAPABILITIES);
			expect(await ctx.select("Pick", ["a"])).toBeUndefined();
			expect(await ctx.confirm("Proceed?", "")).toBe(false);
			expect(await ctx.input("Name?")).toBeUndefined();
		});

		it("returns the stub fallback when accept arrives with no content at all", async () => {
			// content omitted entirely — the `!response.content` guard short-circuits
			// before the per-method narrow has a chance to run.
			const noContent = createElicitConnection(async () => ({ action: "accept" }));
			const ctx = createAcpExtensionUiContext(noContent.connection, () => "session-nocontent", FORM_CAPABILITIES);
			expect(await ctx.select("Pick", ["a"])).toBeUndefined();
			expect(await ctx.confirm("Proceed?", "")).toBe(false);
			expect(await ctx.input("Name?")).toBeUndefined();
		});

		it("fires onTimeout and resolves to the stub fallback when dialogOptions.timeout expires", async () => {
			const { promise: never } = Promise.withResolvers<CreateElicitationResponse>();
			const { connection, calls } = createElicitConnection(() => never);
			const ctx = createAcpExtensionUiContext(connection, () => "session-timeout", FORM_CAPABILITIES);
			let timeoutFired = 0;
			const result = await ctx.select("Pick", ["a"], { timeout: 1, onTimeout: () => timeoutFired++ });
			expect(result).toBeUndefined();
			expect(timeoutFired).toBe(1);
			expect(calls).toHaveLength(1);
		});

		it("treats whitespace-only placeholder as absent on `input`", async () => {
			const { connection, calls } = createElicitConnection(async () => ({
				action: "accept",
				content: { value: "n" },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-ws-placeholder", FORM_CAPABILITIES);

			await ctx.input("Name?", "   ");

			expect(calls).toHaveLength(1);
			const request = calls[0]!;
			if (!isFormElicitation(request)) throw new Error("expected form-mode elicitation");
			expect(request.requestedSchema.properties?.value).toEqual({ type: "string" });
		});

		it("sends `message === title` on `confirm` when the message is empty (no join)", async () => {
			const { connection, calls } = createElicitConnection(async () => ({
				action: "accept",
				content: { value: true },
			}));
			const ctx = createAcpExtensionUiContext(connection, () => "session-confirm-empty", FORM_CAPABILITIES);

			await ctx.confirm("Proceed?", "");
			// Whitespace-only message must follow the same branch as empty —
			// CHANGELOG says join only when the message is non-empty.
			await ctx.confirm("Proceed?", "   ");

			expect(calls).toHaveLength(2);
			expect(calls[0]!.message).toBe("Proceed?");
			expect(calls[1]!.message).toBe("Proceed?");
		});

		it("still resolves to the stub fallback when dialogOptions.onTimeout throws", async () => {
			const { promise: never } = Promise.withResolvers<CreateElicitationResponse>();
			const { connection } = createElicitConnection(() => never);
			const ctx = createAcpExtensionUiContext(connection, () => "session-timeout-throw", FORM_CAPABILITIES);

			const result = await ctx.select("Pick", ["a"], {
				timeout: 1,
				onTimeout: () => {
					throw new Error("boom");
				},
			});

			expect(result).toBeUndefined();
		});
	});

	describe("ACP Goal mode", () => {
		function modeConfigValue(update: SessionNotification | undefined): unknown {
			if (update?.update.sessionUpdate !== "config_option_update") return undefined;
			return (update.update.configOptions.find(option => option.id === "mode") as { currentValue?: unknown })
				?.currentValue;
		}

		function lastModeNotification(harness: AgentHarness, sessionId: string): string | undefined {
			const update = harness.updates.findLast(
				notification =>
					notification.sessionId === sessionId && notification.update.sessionUpdate === "current_mode_update",
			);
			return update?.update.sessionUpdate === "current_mode_update" ? update.update.currentModeId : undefined;
		}

		function textChunks(harness: AgentHarness, sessionId: string): string[] {
			return harness.updates
				.filter(
					notification =>
						notification.sessionId === sessionId &&
						notification.update.sessionUpdate === "agent_message_chunk" &&
						notification.update.content.type === "text",
				)
				.map(notification => (notification.update as { content: { text: string } }).content.text);
		}

		/** A turn that streams `reply`, runs the given tool calls, and ends. Used for continuation turns. */
		function emitTurn(session: FakeAgentSession, reply: string, toolCall?: { name: string; args: unknown }): void {
			const assistant = makeAssistantMessage(reply);
			const messages: unknown[] = [assistant];
			if (toolCall) {
				messages.push(
					{
						role: "assistant",
						content: [
							{ type: "toolCall", id: crypto.randomUUID(), name: toolCall.name, arguments: toolCall.args },
						],
					},
					{ role: "toolResult", toolName: toolCall.name, content: [{ type: "text", text: "ok" }], isError: false },
				);
			}
			for (const listener of session.listeners()) {
				listener({
					type: "message_update",
					message: assistant,
					assistantMessageEvent: { type: "text_delta", delta: reply },
				} as AgentSessionEvent);
			}
			for (const listener of session.listeners()) {
				listener({ type: "agent_end", messages } as unknown as AgentSessionEvent);
			}
		}

		async function goalHarness(
			clientInfo?: InitializeRequest["clientInfo"],
			options: { pastBootstrap?: boolean } = {},
		) {
			const harness = await createHarness(clientInfo ? { clientInfo } : {});
			if (options.pastBootstrap) vi.useFakeTimers();
			const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
			if (options.pastBootstrap) {
				await advanceBootstrapGuard();
				vi.useRealTimers();
			}
			const session = harness.findSession(created.sessionId)!;
			return { harness, sessionId: created.sessionId, session };
		}

		function modeUpdatesSince(harness: AgentHarness, baseline: number): string[] {
			const ids: string[] = [];
			for (const notification of harness.updates.slice(baseline)) {
				if (notification.update.sessionUpdate === "current_mode_update") {
					ids.push(notification.update.currentModeId);
				}
			}
			return ids;
		}

		it("advertises goal mode only while goal.enabled is on", async () => {
			const harness = await createHarness();
			const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
			expect(created.modes?.availableModes.map(mode => mode.id)).toEqual(["default", "plan", "goal"]);
			expectAcpStructure(zNewSessionResponse, created);

			cfgGoalEnabled.set(Settings.instance, false);
			const disabled = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
			expect(disabled.modes?.availableModes.map(mode => mode.id)).toEqual(["default", "plan"]);
			await expect(harness.agent.setSessionMode({ sessionId: disabled.sessionId, modeId: "goal" })).rejects.toThrow(
				"Unsupported ACP mode: goal",
			);
			harness.abortController.abort();
		});

		it("selecting goal mode starts no turn; the next prompt becomes the objective and the first user turn", async () => {
			const { harness, sessionId, session } = await goalHarness();

			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			expect(session.promptCalls).toEqual([]);
			expect(session.goalModeState).toBeUndefined();
			expect(lastModeNotification(harness, sessionId)).toBe("goal");
			expect(modeConfigValue(harness.updates.findLast(u => u.update.sessionUpdate === "config_option_update"))).toBe(
				"goal",
			);

			const response = await harness.agent.prompt({
				sessionId,
				prompt: [{ type: "text", text: "Ship feature X" }],
			});

			expect(response.stopReason).toBe("end_turn");
			expect(session.goalModeState?.goal.objective).toBe("Ship feature X");
			expect(session.goalModeState?.enabled).toBe(true);
			expect(session.enabledTools).toEqual(["read", "goal"]);
			expect(session.promptCalls).toEqual(["Ship feature X"]);
			harness.abortController.abort();
		});

		it("registered commands keep the objective armed; unknown slash text becomes the objective", async () => {
			const { harness, sessionId, session } = await goalHarness();
			session.registeredPromptCommands = ["review"];
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });

			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "/fast status" }] });
			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "/review task" }] });
			expect(session.goalModeState).toBeUndefined();
			expect(session.promptCalls).toEqual(["/review task"]);

			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "/unknown Ship feature X" }] });
			expect(session.goalModeState?.goal.objective).toBe("/unknown Ship feature X");
			harness.abortController.abort();
		});

		it("an empty armed prompt fails and leaves the objective armed", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });

			await expect(harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "   " }] })).rejects.toThrow(
				"objective is required when op=create",
			);
			expect(session.promptCalls).toEqual([]);

			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Real objective" }] });
			expect(session.goalModeState?.goal.objective).toBe("Real objective");
			harness.abortController.abort();
		});

		it("the first objective keeps its images out of the objective text and forwards them with the user turn", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });

			await harness.agent.prompt({
				sessionId,
				prompt: [
					{ type: "text", text: "Ship feature X" },
					{ type: "image", data: "aGVsbG8=", mimeType: "image/png" },
				],
			});

			expect(session.goalModeState?.goal.objective).toBe("Ship feature X");
			expect(session.promptCalls).toEqual(["Ship feature X"]);
			expect(session.promptImages).toEqual([[{ type: "image", data: "aGVsbG8=", mimeType: "image/png" }]]);
			harness.abortController.abort();
		});

		it("an image-only armed prompt fails like an empty objective and keeps the objective armed", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });

			await expect(
				harness.agent.prompt({
					sessionId,
					prompt: [{ type: "image", data: "aGVsbG8=", mimeType: "image/png" }],
				}),
			).rejects.toThrow("objective is required when op=create");
			expect(session.promptCalls).toEqual([]);
			expect(session.goalModeState).toBeUndefined();

			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Real objective" }] });
			expect(session.goalModeState?.goal.objective).toBe("Real objective");
			harness.abortController.abort();
		});

		it("keeps the prompt open across a goal continuation and ends after a no-progress continuation", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			const continuations: string[] = [];
			const continuationGate = Promise.withResolvers<void>();
			session.promptCustomMessage = async message => {
				continuations.push(message.customType);
				session.isStreaming = true;
				if (continuations.length === 1) {
					await continuationGate.promise;
					emitTurn(session, "continued work", { name: "read", args: { path: "a" } });
				} else {
					emitTurn(session, "nothing left");
				}
				session.isStreaming = false;
				return true;
			};
			// Only the prompt's first idle wait returns at once. Later ones (the goal
			// continuation waiting to be admitted, the prompt's re-checks) take several
			// macrotasks, as `AgentSession.waitForIdle` does while advisor events drain:
			// a decided-but-unadmitted continuation must keep the prompt open meanwhile.
			let idleWaits = 0;
			session.waitForIdleBlocker = async () => {
				if (++idleWaits > 1) await eventLoopTurns(5);
			};

			let resolved = false;
			const prompt = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
			void prompt.then(() => {
				resolved = true;
			});
			await eventLoopTurns(20);
			expect(continuations).toEqual(["goal-continuation"]);
			expect(resolved).toBe(false);

			continuationGate.resolve();
			const response = await prompt;
			expect(response.stopReason).toBe("end_turn");
			// One progress continuation, then a no-progress one that stops the loop.
			expect(continuations).toEqual(["goal-continuation", "goal-continuation"]);
			expect(textChunks(harness, sessionId)).toEqual(["pong", "continued work", "nothing left"]);
			harness.abortController.abort();
		});

		it("Stop pauses the goal, keeps goal mode, and the next prompt resumes it inside its own prompt", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			const continuationStarted = Promise.withResolvers<void>();
			const continuations: string[] = [];
			session.promptCustomMessage = async message => {
				continuations.push(message.customType);
				session.isStreaming = true;
				continuationStarted.resolve();
				// Held until the client cancels; abort() ends the stream.
				return true;
			};
			// As in AgentSession: the aborted run still emits its terminal agent_end,
			// with the tool activity it made before the Stop.
			const abort = session.abort.bind(session);
			session.abort = async () => {
				await abort();
				emitTurn(session, "partial", { name: "read", args: { path: "b" } });
			};

			const prompt = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
			await continuationStarted.promise;
			await harness.agent.cancel({ sessionId });
			expect((await prompt).stopReason).toBe("cancelled");
			await eventLoopTurns(10);
			expect(continuations).toEqual(["goal-continuation"]);
			expect(session.goalModeState?.goal.status).toBe("paused");
			const config = await harness.agent.setSessionConfigOption({
				sessionId,
				configId: "thinking",
				value: "off",
			});
			expect(
				(config.configOptions.find(option => option.id === "mode") as { currentValue?: unknown }).currentValue,
			).toBe("goal");

			// The next ordinary prompt resumes the stored objective; it is guidance, not a new objective.
			session.promptCustomMessage = async message => {
				continuations.push(message.customType);
				emitTurn(session, "no progress");
				return true;
			};
			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "go on" }] });
			expect(session.goalModeState?.goal.objective).toBe("Ship feature X");
			expect(session.goalModeState?.goal.status).toBe("active");
			expect(session.promptCalls).toEqual(["Ship feature X", "go on"]);
			harness.abortController.abort();
		});

		interface HeldToolSwap {
			entered: Promise<void>;
			release: () => void;
		}

		/** Hold the next `setActiveToolsByName` (the await inside goal create/resume) until released. */
		function holdNextToolSwap(session: FakeAgentSession): HeldToolSwap {
			const entered = Promise.withResolvers<void>();
			const release = Promise.withResolvers<void>();
			const swap = session.setActiveToolsByName.bind(session);
			session.setActiveToolsByName = async names => {
				session.setActiveToolsByName = swap;
				entered.resolve();
				await release.promise;
				await swap(names);
			};
			return { entered: entered.promise, release: release.resolve };
		}

		function configModeValue(options: SessionConfigOption[]): unknown {
			const option = options.find(candidate => candidate.id === "mode");
			return option && "currentValue" in option ? option.currentValue : undefined;
		}

		async function expectCancelledDuringPreparation(
			harness: AgentHarness,
			sessionId: string,
			session: FakeAgentSession,
			prepared: Promise<{ stopReason: string }>,
			hold: HeldToolSwap,
			text: string,
			priorPromptCalls: string[],
		): Promise<void> {
			const continuations: string[] = [];
			session.promptCustomMessage = async message => {
				continuations.push(message.customType);
				return true;
			};
			await hold.entered;
			await harness.agent.cancel({ sessionId });
			expect((await prepared).stopReason).toBe("cancelled");
			hold.release();
			await eventLoopTurns(10);
			expect(session.promptCalls).toEqual(priorPromptCalls);
			expect(session.promptCalls).not.toContain(text);
			expect(session.goalModeState?.goal.objective).toBe("Ship feature X");
			expect(session.goalModeState?.goal.status).toBe("paused");
			expect(session.goalModeState?.enabled).toBe(false);
			expect(session.enabledTools).toEqual(["read"]);
			expect(continuations).toEqual([]);
			const config = await harness.agent.setSessionConfigOption({ sessionId, configId: "thinking", value: "off" });
			expect(configModeValue(config.configOptions)).toBe("goal");

			// The next ordinary prompt resumes the same goal inside its own prompt.
			session.promptCustomMessage = async message => {
				continuations.push(message.customType);
				emitTurn(session, "no progress");
				return true;
			};
			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "go on" }] });
			expect(session.goalModeState?.goal.objective).toBe("Ship feature X");
			expect(session.goalModeState?.goal.status).toBe("active");
			expect(session.promptCalls).toEqual([...priorPromptCalls, "go on"]);
		}

		it("Stop during goal creation never submits the cancelled prompt and leaves the goal paused", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			const hold = holdNextToolSwap(session);
			const prompt = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
			await expectCancelledDuringPreparation(harness, sessionId, session, prompt, hold, "Ship feature X", []);
			harness.abortController.abort();
		});

		it("Stop during goal resume never submits the cancelled prompt and leaves the goal paused", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			const continuationStarted = Promise.withResolvers<void>();
			session.promptCustomMessage = async () => {
				session.isStreaming = true;
				continuationStarted.resolve();
				return true;
			};
			const first = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
			await continuationStarted.promise;
			await harness.agent.cancel({ sessionId });
			expect((await first).stopReason).toBe("cancelled");
			await eventLoopTurns(10);
			expect(session.goalModeState?.goal.status).toBe("paused");

			const hold = holdNextToolSwap(session);
			const prompt = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "later guidance" }] });
			await expectCancelledDuringPreparation(harness, sessionId, session, prompt, hold, "later guidance", [
				"Ship feature X",
			]);
			harness.abortController.abort();
		});

		/** Stop during preparation, then a next prompt sent while the cancelled one still prepares. */
		async function expectNextPromptWaitsForCancelledPreparation(
			harness: AgentHarness,
			sessionId: string,
			session: FakeAgentSession,
			prepared: Promise<{ stopReason: string }>,
			hold: HeldToolSwap,
			priorPromptCalls: string[],
		): Promise<void> {
			session.promptCustomMessage = async () => {
				emitTurn(session, "no progress");
				return true;
			};
			await hold.entered;
			await harness.agent.cancel({ sessionId });
			expect((await prepared).stopReason).toBe("cancelled");
			const next = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "go on" }] });
			await eventLoopTurns(10);
			expect(session.promptCalls).toEqual(priorPromptCalls);
			hold.release();
			expect((await next).stopReason).toBe("end_turn");
			expect(session.promptCalls).toEqual([...priorPromptCalls, "go on"]);
			expect(session.goalModeState?.goal.objective).toBe("Ship feature X");
			expect(session.goalModeState?.goal.status).toBe("active");
			expect(session.enabledTools).toContain("goal");
		}

		it("a prompt after a Stop during goal creation waits for that preparation and resumes the goal", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			const hold = holdNextToolSwap(session);
			const prompt = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
			await expectNextPromptWaitsForCancelledPreparation(harness, sessionId, session, prompt, hold, []);
			harness.abortController.abort();
		});

		it("a prompt after a Stop during goal resume waits for that preparation and is not paused by its compensation", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			const continuationStarted = Promise.withResolvers<void>();
			session.promptCustomMessage = async () => {
				session.isStreaming = true;
				continuationStarted.resolve();
				return true;
			};
			const first = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
			await continuationStarted.promise;
			await harness.agent.cancel({ sessionId });
			expect((await first).stopReason).toBe("cancelled");
			await eventLoopTurns(10);
			expect(session.goalModeState?.goal.status).toBe("paused");

			const hold = holdNextToolSwap(session);
			const prompt = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "later guidance" }] });
			await expectNextPromptWaitsForCancelledPreparation(harness, sessionId, session, prompt, hold, [
				"Ship feature X",
			]);
			harness.abortController.abort();
		});

		it("an explicit switch to default during goal creation is not undone by the entering goal", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			session.promptCustomMessage = async () => {
				emitTurn(session, "no progress");
				return true;
			};
			const hold = holdNextToolSwap(session);
			const prompt = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
			await hold.entered;
			const exit = harness.agent.setSessionMode({ sessionId, modeId: "default" });
			await eventLoopTurns(10);
			hold.release();
			await Promise.all([exit, prompt]);
			await eventLoopTurns(10);
			expect(session.goalModeState?.goal.status).toBe("paused");
			expect(session.enabledTools).toEqual(["read"]);
			expect(lastModeNotification(harness, sessionId)).toBe("default");
			const config = await harness.agent.setSessionConfigOption({ sessionId, configId: "thinking", value: "off" });
			expect(configModeValue(config.configOptions)).toBe("default");
			harness.abortController.abort();
		});

		it("a Stop during goal creation is compensated before a queued explicit selection reports its mode", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			const hold = holdNextToolSwap(session);
			const prompt = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
			await hold.entered;
			await harness.agent.cancel({ sessionId });
			expect((await prompt).stopReason).toBe("cancelled");
			// Queued behind the entry: when it reports, the goal must already be compensated to paused.
			const selection = harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			let statusAtReport: string | undefined;
			const pushUpdate = harness.updates.push.bind(harness.updates);
			harness.updates.push = (...items: SessionNotification[]) => {
				statusAtReport ??= session.goalModeState?.goal.status;
				return pushUpdate(...items);
			};
			hold.release();
			await selection;
			await eventLoopTurns(10);
			expect(statusAtReport).toBe("paused");
			expect(session.goalModeState?.goal.status).toBe("paused");
			harness.abortController.abort();
		});

		it("an explicit switch to plan during goal resume is not undone by the entering goal", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			const continuationStarted = Promise.withResolvers<void>();
			session.promptCustomMessage = async () => {
				session.isStreaming = true;
				continuationStarted.resolve();
				return true;
			};
			const first = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
			await continuationStarted.promise;
			await harness.agent.cancel({ sessionId });
			expect((await first).stopReason).toBe("cancelled");
			await eventLoopTurns(10);
			expect(session.goalModeState?.goal.status).toBe("paused");

			session.promptCustomMessage = async () => {
				emitTurn(session, "no progress");
				return true;
			};
			const hold = holdNextToolSwap(session);
			const prompt = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "later guidance" }] });
			await hold.entered;
			const exit = harness.agent.setSessionConfigOption({ sessionId, configId: "mode", value: "plan" });
			await eventLoopTurns(10);
			hold.release();
			await Promise.all([exit, prompt]);
			await eventLoopTurns(10);
			expect(session.goalModeState?.goal.status).toBe("paused");
			expect(session.enabledTools).not.toContain("goal");
			expect(session.planModeState?.enabled).toBe(true);
			expect(lastModeNotification(harness, sessionId)).toBe("plan");
			harness.abortController.abort();
		});

		it("leaving goal mode pauses the goal and restores the pre-goal tools", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			session.promptCustomMessage = async () => {
				emitTurn(session, "no progress");
				return true;
			};
			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
			expect(session.enabledTools).toEqual(["read", "goal"]);

			await harness.agent.setSessionMode({ sessionId, modeId: "default" });
			expect(session.goalModeState?.goal.status).toBe("paused");
			expect(session.enabledTools).toEqual(["read"]);
			expect(lastModeNotification(harness, sessionId)).toBe("default");
			harness.abortController.abort();
		});

		it("an explicit goal to default switch sends one mode update and does not make IntelliJ ignore a later goal selection", async () => {
			const { harness, sessionId, session } = await goalHarness(INTELLIJ_CLIENT_INFO, { pastBootstrap: true });
			await harness.agent.setSessionConfigOption({ sessionId, configId: "mode", value: "goal" });
			session.promptCustomMessage = async () => {
				emitTurn(session, "no progress");
				return true;
			};
			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
			expect(session.goalModeState?.goal.status).toBe("active");

			const baseline = harness.updates.length;
			await harness.agent.setSessionConfigOption({ sessionId, configId: "mode", value: "default" });
			await eventLoopTurns(5);
			expect(modeUpdatesSince(harness, baseline)).toEqual(["default"]);
			expect(session.goalModeState?.goal.status).toBe("paused");

			const reselected = await harness.agent.setSessionConfigOption({ sessionId, configId: "mode", value: "goal" });
			const modeOption = reselected.configOptions.find(option => option.id === "mode");
			expect(modeOption?.type === "select" ? modeOption.currentValue : undefined).toBe("goal");
			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "keep going" }] });
			await eventLoopTurns(5);
			expect(session.goalModeState?.goal.status).toBe("active");
			harness.abortController.abort();
		});

		it("an explicit goal to plan switch sends one mode update, with no intermediate default", async () => {
			const { harness, sessionId, session } = await goalHarness(undefined, { pastBootstrap: true });
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			session.promptCustomMessage = async () => {
				emitTurn(session, "no progress");
				return true;
			};
			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });

			const baseline = harness.updates.length;
			await harness.agent.setSessionMode({ sessionId, modeId: "plan" });
			await eventLoopTurns(5);
			expect(modeUpdatesSince(harness, baseline)).toEqual(["plan"]);
			harness.abortController.abort();
		});

		it("switching goal to plan pauses an active or already-paused goal, restores tools, and reports plan", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			session.promptCustomMessage = async () => {
				emitTurn(session, "no progress");
				return true;
			};
			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
			expect(session.goalModeState?.goal.status).toBe("active");
			expect(session.enabledTools).toEqual(["read", "goal"]);

			await harness.agent.setSessionMode({ sessionId, modeId: "plan" });
			expect(session.goalModeState?.goal.status).toBe("paused");
			expect(session.enabledTools).toEqual(["read"]);
			expect(session.planModeState?.enabled).toBe(true);
			expect(lastModeNotification(harness, sessionId)).toBe("plan");
			expect(modeConfigValue(harness.updates.findLast(u => u.update.sessionUpdate === "config_option_update"))).toBe(
				"plan",
			);

			// Already paused: re-select goal (retains the paused goal), then go to plan again.
			await harness.agent.setSessionMode({ sessionId, modeId: "default" });
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			expect(session.goalModeState?.goal.status).toBe("paused");
			await harness.agent.setSessionMode({ sessionId, modeId: "plan" });
			expect(session.goalModeState?.goal.status).toBe("paused");
			expect(session.enabledTools).toEqual(["read"]);
			expect(session.planModeState?.enabled).toBe(true);
			expect(lastModeNotification(harness, sessionId)).toBe("plan");
			expect(modeConfigValue(harness.updates.findLast(u => u.update.sessionUpdate === "config_option_update"))).toBe(
				"plan",
			);
			harness.abortController.abort();
		});

		it("goal completion returns to default mode and a JetBrains re-send of goal does not arm a new objective", async () => {
			const { harness, sessionId, session } = await goalHarness(INTELLIJ_CLIENT_INFO);
			await harness.agent.setSessionConfigOption({ sessionId, configId: "mode", value: "goal" });
			let continuationsAdmitted = 0;
			session.promptCustomMessage = async () => {
				continuationsAdmitted++;
				session.isStreaming = true;
				await session.goalRuntime.completeGoalFromTool();
				emitTurn(session, "done", { name: "goal", args: { op: "complete" } });
				session.isStreaming = false;
				return true;
			};

			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
			await eventLoopTurns(5);
			expect(continuationsAdmitted).toBe(1);
			expect(session.goalModeState).toBeUndefined();
			expect(session.enabledTools).toEqual(["read"]);
			expect(lastModeNotification(harness, sessionId)).toBe("default");

			// IntelliJ re-sends its stored dropdown choice before the next prompt.
			const resent = await harness.agent.setSessionConfigOption({ sessionId, configId: "mode", value: "goal" });
			expect(
				(resent.configOptions.find(option => option.id === "mode") as { currentValue?: unknown }).currentValue,
			).toBe("default");
			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "ok?" }] });
			await eventLoopTurns(5);
			// `ok?` became no objective, so no goal turn followed it.
			expect(continuationsAdmitted).toBe(1);
			harness.abortController.abort();
		});

		it("reopens a persisted active goal paused in default mode and resumes it only after selection", async () => {
			const { harness, sessionId, session } = await goalHarness();
			// A goal arrives with the user's message; a session holding only mode entries is dropped on close.
			session.sessionManager.appendMessage({ role: "user", content: "Persisted objective", timestamp: Date.now() });
			await session.goalRuntime.createGoal({ objective: "Persisted objective" });
			await session.sessionManager.flush();
			await harness.agent.closeSession({ sessionId });

			const resumed = await harness.agent.resumeSession({ sessionId, cwd: harness.cwdA, mcpServers: [] });
			const reopened = harness.sessions.at(-1)!;
			expect(
				(resumed.configOptions?.find(option => option.id === "mode") as { currentValue?: unknown })?.currentValue,
			).toBe("default");
			expect(reopened.goalModeState?.goal.status).toBe("paused");
			expect(reopened.enabledTools).toEqual(["read", "goal"]);

			reopened.promptCustomMessage = async () => {
				emitTurn(reopened, "no progress");
				return true;
			};
			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "unrelated" }] });
			expect(reopened.goalModeState?.goal.status).toBe("paused");

			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			expect(reopened.promptCalls).toEqual(["unrelated"]);
			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "continue" }] });
			expect(reopened.goalModeState?.goal.objective).toBe("Persisted objective");
			expect(reopened.goalModeState?.goal.status).toBe("active");
			harness.abortController.abort();
		});

		function selectedMode(options: SessionConfigOption[]): unknown {
			const option = options.find(candidate => candidate.id === "mode");
			return option?.type === "select" ? option.currentValue : undefined;
		}

		it("an agent-side goal completion landing inside an explicit transition is replayed after it and recorded stale", async () => {
			let onModeUpdate: (() => Promise<void>) | undefined;
			const harness = await createHarness({
				clientInfo: INTELLIJ_CLIENT_INFO,
				sessionUpdateHook: async notification => {
					if (notification.update.sessionUpdate !== "current_mode_update") return;
					const run = onModeUpdate;
					onModeUpdate = undefined;
					await run?.();
				},
			});
			vi.useFakeTimers();
			const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
			await advanceBootstrapGuard();
			vi.useRealTimers();
			const sessionId = created.sessionId;
			const session = harness.findSession(sessionId)!;
			await harness.agent.setSessionConfigOption({ sessionId, configId: "mode", value: "goal" });
			session.promptCustomMessage = async () => {
				emitTurn(session, "no progress");
				return true;
			};
			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
			expect(session.goalModeState?.goal.status).toBe("active");

			// Re-selecting goal is a no-op transition; the agent completes the goal while its update is in flight.
			onModeUpdate = async () => {
				session.isStreaming = true;
				await session.goalRuntime.completeGoalFromTool();
				emitTurn(session, "done", { name: "goal", args: { op: "complete" } });
				session.isStreaming = false;
			};
			await harness.agent.setSessionConfigOption({ sessionId, configId: "mode", value: "goal" });
			await eventLoopTurns(5);

			expect(session.goalModeState).toBeUndefined();
			expect(lastModeNotification(harness, sessionId)).toBe("default");
			expect(modeConfigValue(harness.updates.findLast(u => u.update.sessionUpdate === "config_option_update"))).toBe(
				"default",
			);
			// `goal` was recorded stale: a JetBrains re-send is ignored.
			const resent = await harness.agent.setSessionConfigOption({ sessionId, configId: "mode", value: "goal" });
			expect(selectedMode(resent.configOptions)).toBe("default");
			// A deliberate different selection still works.
			const plan = await harness.agent.setSessionConfigOption({ sessionId, configId: "mode", value: "plan" });
			expect(selectedMode(plan.configOptions)).toBe("plan");
			harness.abortController.abort();
		});

		async function reopenPausedGoal() {
			const { harness, sessionId, session } = await goalHarness();
			session.sessionManager.appendMessage({ role: "user", content: "Persisted objective", timestamp: Date.now() });
			await session.goalRuntime.createGoal({ objective: "Persisted objective" });
			await session.sessionManager.flush();
			await harness.agent.closeSession({ sessionId });
			await harness.agent.resumeSession({ sessionId, cwd: harness.cwdA, mcpServers: [] });
			const reopened = harness.sessions.at(-1)!;
			expect(reopened.goalModeState?.goal.status).toBe("paused");
			expect(reopened.enabledTools).toEqual(["read", "goal"]);
			return { harness, sessionId, reopened };
		}

		it("selecting plan on a reopened, never-selected paused goal restores the pre-goal tools and keeps it paused", async () => {
			const { harness, sessionId, reopened } = await reopenPausedGoal();

			await harness.agent.setSessionMode({ sessionId, modeId: "plan" });
			expect(reopened.enabledTools).toEqual(["read"]);
			expect(reopened.goalModeState?.goal.status).toBe("paused");
			expect(lastModeNotification(harness, sessionId)).toBe("plan");
			harness.abortController.abort();
		});

		it("selecting default twice on a reopened paused goal restores tools and journals nothing the second time", async () => {
			const { harness, sessionId, reopened } = await reopenPausedGoal();

			await harness.agent.setSessionMode({ sessionId, modeId: "default" });
			expect(reopened.enabledTools).toEqual(["read"]);
			expect(reopened.goalModeState?.goal.status).toBe("paused");
			const entriesBefore = reopened.sessionManager.getEntries().length;
			await harness.agent.setSessionMode({ sessionId, modeId: "default" });
			expect(reopened.sessionManager.getEntries().length).toBe(entriesBefore);
			expect(reopened.enabledTools).toEqual(["read"]);
			harness.abortController.abort();
		});

		/** The next ordinary prompt ends its turn without progress, so no continuation follows. */
		function endTurnsWithoutProgress(session: FakeAgentSession): void {
			session.promptCustomMessage = async () => {
				emitTurn(session, "no progress");
				return true;
			};
		}

		it("(P×M) a Plan selection landing after a prompt's goal entry never submits the objective turn or leaves an active goal", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			// Goal selection is already reported, so the entry sends no mode notification to hold. The
			// entry's own `goal_updated` delivery is the last await before the prompt is confirmed.
			const hold = holdGoalEmit(session);
			const submitted: string[] = [];
			const planAtSubmit: boolean[] = [];
			const submit = session.prompt.bind(session);
			session.prompt = async (text, options) => {
				submitted.push(text);
				planAtSubmit.push(session.planModeState?.enabled === true);
				return await submit(text, options);
			};
			const prompt = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
			await hold.entered;
			// The entry committed; the prompt is not submitted yet. Plan lands now.
			const plan = harness.agent.setSessionMode({ sessionId, modeId: "plan" });
			await eventLoopTurns(5);
			hold.release();
			await plan;
			const response = await prompt;
			await eventLoopTurns(10);

			expect(response.stopReason).toBe("cancelled");
			expect(submitted).toEqual([]);
			expect(planAtSubmit).toEqual([]);
			expect(session.planModeState?.enabled).toBe(true);
			expect(session.goalModeState?.enabled).not.toBe(true);
			expect(session.enabledTools).not.toContain("goal");
			expect(lastModeNotification(harness, sessionId)).toBe("plan");
			harness.abortController.abort();
		});

		it("(M×M) concurrent Plan to Goal and Goal to Plan never end with Plan enabled while Goal is selected", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			const toPlan = harness.agent.setSessionMode({ sessionId, modeId: "plan" });
			const toGoal = harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			await Promise.all([toPlan, toGoal]);
			await eventLoopTurns(10);

			const planEnabled = session.planModeState?.enabled === true;
			endTurnsWithoutProgress(session);
			// A selected Goal with Plan on would turn this prompt into an objective that cannot enter.
			const response = await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "next work" }] });
			expect(response.stopReason).toBe("end_turn");
			if (planEnabled) {
				expect(session.goalModeState).toBeUndefined();
			} else {
				expect(session.goalModeState?.goal.objective).toBe("next work");
			}
			harness.abortController.abort();
		});

		it("(M×T) the agent's goal tool resume after a Plan selection paused the goal leaves no active goal under Plan", async () => {
			const { harness, sessionId, session } = await goalHarness();
			await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
			endTurnsWithoutProgress(session);
			await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
			expect(session.goalModeState?.goal.status).toBe("active");

			await harness.agent.setSessionMode({ sessionId, modeId: "plan" });
			expect(session.goalModeState?.goal.status).toBe("paused");
			// The `goal` tool call was admitted before the selection and reaches the runtime after it.
			await session.goalRuntime.resumeGoal().catch(() => undefined);
			await eventLoopTurns(10);

			expect(session.planModeState?.enabled).toBe(true);
			expect(session.goalModeState?.enabled).not.toBe(true);
			expect(session.goalModeState?.goal.status).not.toBe("active");
			expect(session.enabledTools).not.toContain("goal");
			expect(lastModeNotification(harness, sessionId)).toBe("plan");
			harness.abortController.abort();
		});

		for (const modeId of ["plan", "default"] as const) {
			for (const op of ["resume", "create"] as const) {
				it(`(M×T) a goal tool ${op} while a ${modeId} selection holds its pre-goal tool restore is refused and leaves the paused goal and pre-goal tools`, async () => {
					const { harness, sessionId, session } = await goalHarness();
					const preGoalTools = [...session.enabledTools];
					await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
					endTurnsWithoutProgress(session);
					await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
					expect(session.goalModeState?.goal.status).toBe("active");

					const hold = holdNextToolSwap(session);
					const selecting = harness.agent.setSessionMode({ sessionId, modeId });
					await hold.entered;
					expect(session.goalModeState?.goal.status).toBe("paused");
					// A create needs no conflicting goal: the paused one is dropped inside the window.
					if (op === "create") await session.goalRuntime.dropGoal();

					const entry =
						op === "resume"
							? session.goalRuntime.resumeGoal()
							: session.goalRuntime.createGoal({ objective: "Another goal" });
					const error = await entry.then(
						() => undefined,
						(failure: unknown) => failure,
					);
					expect(error).toBeInstanceOf(Error);
					hold.release();
					await selecting;
					await eventLoopTurns(10);

					expectToolEntryRefused(session, op, modeId, preGoalTools);
					expect(lastModeNotification(harness, sessionId)).toBe(modeId);
					harness.abortController.abort();
				});
			}
		}

		/** The refused goal tool entry left the selected mode, the original goal (paused or dropped), and the pre-goal tools. */
		function expectToolEntryRefused(
			session: FakeAgentSession,
			op: "resume" | "create",
			modeId: "plan" | "default",
			preGoalTools: string[],
		): void {
			expect(session.planModeState?.enabled === true).toBe(modeId === "plan");
			expect(session.goalModeState?.enabled).not.toBe(true);
			if (op === "resume") {
				expect(session.goalModeState?.goal.objective).toBe("Ship feature X");
				expect(session.goalModeState?.goal.status).toBe("paused");
			} else {
				// The dropped original is gone and no new objective was created.
				expect(session.goalModeState).toBeUndefined();
			}
			expect(session.enabledTools).toEqual(preGoalTools);
		}

		for (const modeId of ["plan", "default"] as const) {
			for (const op of ["resume", "create"] as const) {
				it(`(M×T) a goal tool ${op} reserved before a ${modeId} selection and held on the accounting chain until it finished is refused`, async () => {
					const { harness, sessionId, session } = await goalHarness();
					const preGoalTools = [...session.enabledTools];
					await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
					endTurnsWithoutProgress(session);
					await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "Ship feature X" }] });
					expect(session.goalModeState?.goal.status).toBe("active");

					// The accounting chain is held by a goal event delivery; the tool entry reserves its stamp
					// before the selection starts and queues behind it.
					const hold = holdGoalEmit(session);
					const settling = session.goalRuntime.pauseGoal();
					await hold.entered;
					// A create needs no conflicting goal: the paused one is dropped ahead of it on the chain.
					const dropping = op === "create" ? session.goalRuntime.dropGoal() : undefined;
					const entry =
						op === "resume"
							? session.goalRuntime.resumeGoal()
							: session.goalRuntime.createGoal({ objective: "Another goal" });
					const outcome = entry.then(
						() => undefined,
						(failure: unknown) => failure,
					);
					await harness.agent.setSessionMode({ sessionId, modeId });
					await eventLoopTurns(10);
					// The selection finished while the entry was still queued; only now does the entry run.
					hold.release();
					await settling;
					await dropping;
					expect(await outcome).toBeInstanceOf(Error);
					await eventLoopTurns(10);

					expectToolEntryRefused(session, op, modeId, preGoalTools);
					expect(lastModeNotification(harness, sessionId)).toBe(modeId);
					harness.abortController.abort();
				});
			}
		}

		/** Hold the next goal event delivery: the runtime's accounting chain stays busy until released. */
		function holdGoalEmit(session: FakeAgentSession): { entered: Promise<void>; release: () => void } {
			const entered = Promise.withResolvers<void>();
			const release = Promise.withResolvers<void>();
			session.goalEmitBlocker = async () => {
				session.goalEmitBlocker = undefined;
				entered.resolve();
				await release.promise;
			};
			return { entered: entered.promise, release: release.resolve };
		}

		function adoptedGoal(status: "active" | "paused"): Goal {
			return {
				id: "g-adopted",
				objective: "adopted",
				status,
				tokensUsed: 0,
				timeUsedSeconds: 0,
				createdAt: 0,
				updatedAt: 0,
			};
		}

		it("(per-abort stamp) a Stop in transcript B pauses B's goal while transcript A's abort is still pending, and A's late abort then changes nothing", async () => {
			const harness = await createHarness({ extensionRunners: true, clientInfo: INTELLIJ_CLIENT_INFO });
			const session = new FakeAgentSession(harness.cwdA);
			const actor = new AcpGoalActor(session as unknown as GoalHostSession, {
				promptOpen: () => false,
				clientPinsConfig: () => false,
				selectValues: () => new Map(),
				announce: async () => {},
				onReconciled: async () => {},
				onWorkReleased: () => {},
			});
			await session.goalRuntime.createGoal({ objective: "A" }, { origin: "host" });
			expect(session.goalModeState?.goal.status).toBe("active");

			// Stop in A: its abort is still unwinding.
			const stopA = actor.stop();
			const abortGateA = Promise.withResolvers<void>();
			const abortA = abortGateA.promise.then(() =>
				session.goalRuntime.onTaskAborted({ reason: "interrupted", stamp: stopA.stamp }),
			);

			// B is adopted with an active goal.
			await actor.beginSessionChange();
			await session.sessionManager.newSession();
			session.sessionManager.appendModeChange("goal", { goal: adoptedGoal("active") });
			await actor.endSessionChange({ detachedRun: true });
			await eventLoopTurns(10);
			expect(session.goalModeState?.goal.id).toBe("g-adopted");
			expect(session.goalModeState?.goal.status).toBe("active");

			// Stop in B settles while A's abort is still pending: B's goal is paused.
			const stopB = actor.stop();
			await session.goalRuntime.onTaskAborted({ reason: "interrupted", stamp: stopB.stamp });
			stopB.abortSettled();
			expect(session.goalModeState?.goal.id).toBe("g-adopted");
			expect(session.goalModeState?.goal.status).toBe("paused");
			expect(session.goalModeState?.enabled).toBe(false);

			// A's late abort neither pauses nor changes B's goal.
			const before = structuredClone(session.goalModeState);
			const journalBefore = session.sessionManager.getEntries().length;
			abortGateA.resolve();
			await abortA;
			stopA.abortSettled();
			expect(session.goalModeState).toEqual(before);
			expect(session.sessionManager.getEntries().length).toBe(journalBefore);
			actor.dispose();
			harness.abortController.abort();
		});

		describe("goal commands", () => {
			/** Prompt `text` and return the response with the text the client received for it. */
			async function say(harness: AgentHarness, sessionId: string, text: string) {
				const before = textChunks(harness, sessionId).length;
				const response = await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text }] });
				return { stopReason: response.stopReason, reply: textChunks(harness, sessionId).slice(before).join("\n") };
			}

			/** Command names the client receives; `/reload keep` re-sends the list without the bootstrap timer. */
			async function advertisedCommands(harness: AgentHarness, sessionId: string): Promise<string[]> {
				await harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "/reload keep" }] });
				const last = harness.updates.findLast(
					notification =>
						notification.sessionId === sessionId &&
						notification.update.sessionUpdate === "available_commands_update",
				);
				if (last?.update.sessionUpdate !== "available_commands_update") throw new Error("no command list received");
				return last.update.availableCommands.map(command => command.name);
			}

			/** Goal selected through the session mode, its objective turn done, and the goal left active. */
			async function activeGoal(objective = "Ship feature X") {
				const rig = await goalHarness();
				await rig.harness.agent.setSessionMode({ sessionId: rig.sessionId, modeId: "goal" });
				endTurnsWithoutProgress(rig.session);
				await rig.harness.agent.prompt({ sessionId: rig.sessionId, prompt: [{ type: "text", text: objective }] });
				expect(rig.session.goalModeState?.goal.status).toBe("active");
				return rig;
			}

			/** Continuation turns run `turns` in order, the last one repeatedly; returns the submitted message types. */
			function scriptContinuations(session: FakeAgentSession, turns: Array<() => void | Promise<void>>): string[] {
				const submitted: string[] = [];
				session.promptCustomMessage = async message => {
					const turn = turns[Math.min(submitted.length, turns.length - 1)]!;
					submitted.push(message.customType);
					session.isStreaming = true;
					await turn();
					session.isStreaming = false;
					return true;
				};
				return submitted;
			}

			/** Whether `pending` is still open after several event-loop turns. */
			async function staysOpen(pending: Promise<unknown>): Promise<boolean> {
				let settled = false;
				void pending.finally(() => {
					settled = true;
				});
				await eventLoopTurns(20);
				return !settled;
			}

			it("goal-command objective: Objective creates the goal and runs once", async () => {
				const { harness, sessionId, session } = await goalHarness();
				const continuationGate = Promise.withResolvers<void>();
				const continuations = scriptContinuations(session, [
					async () => {
						await continuationGate.promise;
						emitTurn(session, "continued");
					},
				]);
				const image = { type: "image" as const, data: "aGVsbG8=", mimeType: "image/png" };

				const prompt = harness.agent.prompt({
					sessionId,
					prompt: [{ type: "text", text: "/goal Ship feature X" }, image],
				});
				expect(await staysOpen(prompt)).toBe(true);
				expect(continuations).toEqual(["goal-continuation"]);
				expect(lastModeNotification(harness, sessionId)).toBe("goal");
				continuationGate.resolve();

				expect((await prompt).stopReason).toBe("end_turn");
				expect(session.goalModeState?.goal).toMatchObject({ objective: "Ship feature X", status: "active" });
				expect(session.promptCalls).toEqual(["Ship feature X"]);
				expect(session.promptImages).toEqual([[image]]);
				expect(session.steerCalls).toEqual([]);
				expect(continuations).toEqual(["goal-continuation"]);
				expect(textChunks(harness, sessionId)).toEqual(["pong", "continued"]);
				harness.abortController.abort();
			});

			it("goal-command objective: Armed Goal mode", async () => {
				const { harness, sessionId, session } = await goalHarness();
				await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
				endTurnsWithoutProgress(session);

				await say(harness, sessionId, "/goal Ship feature X");
				expect((await say(harness, sessionId, "also update the docs")).stopReason).toBe("end_turn");

				expect(session.promptCalls).toEqual(["Ship feature X", "also update the docs"]);
				expect(session.goalModeState?.goal).toMatchObject({ objective: "Ship feature X", status: "active" });
				harness.abortController.abort();
			});

			it("goal-command resume: Resume a goal reopened with its session", async () => {
				const { harness, sessionId, reopened } = await reopenPausedGoal();
				const turnGate = Promise.withResolvers<void>();
				const continuations = scriptContinuations(reopened, [
					async () => {
						await turnGate.promise;
						emitTurn(reopened, "resumed work");
					},
				]);
				const before = textChunks(harness, sessionId).length;

				const prompt = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "/goal resume" }] });
				expect(await staysOpen(prompt)).toBe(true);
				expect(continuations).toEqual(["goal-continuation"]);
				turnGate.resolve();

				expect((await prompt).stopReason).toBe("end_turn");
				expect(textChunks(harness, sessionId).slice(before)).toEqual(["Goal mode resumed.", "resumed work"]);
				expect(reopened.goalModeState?.goal).toMatchObject({ objective: "Persisted objective", status: "active" });
				expect(lastModeNotification(harness, sessionId)).toBe("goal");
				harness.abortController.abort();
			});

			it("goal-command resume: Budget raised above the limit", async () => {
				const { harness, sessionId, session } = await activeGoal();
				session.goalRuntime.onTurnStart("spent", { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
				session.goalUsageTokens = 30;
				await session.goalRuntime.onBudgetMutated(20);
				expect(session.goalModeState?.goal.status).toBe("budget-limited");
				const turnGate = Promise.withResolvers<void>();
				const continuations = scriptContinuations(session, [
					async () => {
						await turnGate.promise;
						emitTurn(session, "more work");
					},
				]);
				const before = textChunks(harness, sessionId).length;

				const prompt = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "/goal budget off" }] });
				expect(await staysOpen(prompt)).toBe(true);
				expect(continuations).toEqual(["goal-continuation"]);
				turnGate.resolve();

				expect((await prompt).stopReason).toBe("end_turn");
				expect(textChunks(harness, sessionId).slice(before)).toEqual(["Goal budget cleared.", "more work"]);
				expect(session.goalModeState?.goal.status).toBe("active");
				harness.abortController.abort();
			});

			it("goal-command resume: Automatic continuation turned off", async () => {
				const { harness, sessionId, reopened } = await reopenPausedGoal();
				cfgGoalContinuationModes.set(Settings.instance, []);

				expect(await say(harness, sessionId, "/goal resume")).toEqual({
					stopReason: "end_turn",
					reply: "Goal mode resumed.",
				});
				expect(reopened.goalModeState?.goal.status).toBe("active");
				await eventLoopTurns(10);
				expect(reopened.promptCalls).toEqual([]);
				expect(reopened.customMessages).toEqual([]);

				await say(harness, sessionId, "go on");
				expect(reopened.promptCalls).toEqual(["go on"]);
				expect(reopened.goalModeState?.goal.status).toBe("active");
				harness.abortController.abort();
			});

			async function steer(harness: AgentHarness, sessionId: string, text: string): Promise<unknown> {
				return await harness.agent.extMethod("_session/steering", { sessionId, prompt: [{ type: "text", text }] });
			}

			/** Prompt `work` and hold its turn open until `end`. */
			async function heldTurn(harness: AgentHarness, sessionId: string, session: FakeAgentSession) {
				const gate = Promise.withResolvers<void>();
				session.promptGate = gate.promise;
				session.promptEntered = Promise.withResolvers<void>();
				const prompt = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "work" }] });
				await session.promptEntered.promise;
				return { prompt, end: gate.resolve };
			}

			it("goal-command steer: Replace while a goal turn runs", async () => {
				const { harness, sessionId, session } = await activeGoal();
				// What had been submitted when each continuation started.
				const submittedBefore: string[][] = [];
				scriptContinuations(session, [
					() => {
						submittedBefore.push([...session.promptCalls]);
						emitTurn(session, "continued");
					},
				]);
				const turn = await heldTurn(harness, sessionId, session);
				const setup = holdGoalEmit(session);

				expect(await steer(harness, sessionId, "/goal set Ship feature Y")).toMatchObject({ outcome: "injected" });
				await setup.entered;
				turn.end();
				await eventLoopTurns(20);
				expect(session.isStreaming).toBe(false);
				expect(submittedBefore).toEqual([]);
				setup.release();

				expect((await turn.prompt).stopReason).toBe("end_turn");
				expect(session.goalModeState?.goal).toMatchObject({ objective: "Ship feature Y", status: "active" });
				expect(session.promptCalls).toEqual(["Ship feature X", "work", "Ship feature Y"]);
				expect(session.steerCalls).toEqual([]);
				expect(submittedBefore).toEqual([["Ship feature X", "work", "Ship feature Y"]]);
				harness.abortController.abort();
			});

			it("goal-command steer: Show while a goal turn runs", async () => {
				const { harness, sessionId, session } = await activeGoal();
				const turn = await heldTurn(harness, sessionId, session);
				const before = textChunks(harness, sessionId).length;

				await steer(harness, sessionId, "/goal show");
				await eventLoopTurns(10);
				expect(textChunks(harness, sessionId).slice(before).join("")).toContain("Objective: Ship feature X");
				expect(session.isStreaming).toBe(true);
				expect(await staysOpen(turn.prompt)).toBe(true);
				turn.end();

				expect((await turn.prompt).stopReason).toBe("end_turn");
				expect(session.abortCalls).toBe(0);
				expect(session.goalModeState?.goal).toMatchObject({ objective: "Ship feature X", status: "active" });
				harness.abortController.abort();
			});

			/** The goal the client sees after a Stop interrupted its setup: paused, tools restored, Goal selected. */
			async function expectStoppedGoal(harness: AgentHarness, sessionId: string, session: FakeAgentSession) {
				expect(session.goalModeState).toMatchObject({ enabled: false, goal: { status: "paused" } });
				expect(session.enabledTools).toEqual(["read"]);
				const config = await harness.agent.setSessionConfigOption({
					sessionId,
					configId: "thinking",
					value: "off",
				});
				expect(configModeValue(config.configOptions)).toBe("goal");
			}

			it("goal-command overlap: Stop while the goal is being created", async () => {
				const { harness, sessionId, session } = await goalHarness();
				const continuations = scriptContinuations(session, [() => emitTurn(session, "continued")]);
				const setup = holdNextToolSwap(session);
				const prompt = harness.agent.prompt({
					sessionId,
					prompt: [{ type: "text", text: "/goal Ship feature X" }],
				});
				await setup.entered;
				await harness.agent.cancel({ sessionId });
				expect((await prompt).stopReason).toBe("cancelled");
				setup.release();
				await eventLoopTurns(20);

				expect(session.promptCalls).toEqual([]);
				expect(session.steerCalls).toEqual([]);
				expect(continuations).toEqual([]);
				expect(session.goalModeState?.goal.objective).toBe("Ship feature X");
				await expectStoppedGoal(harness, sessionId, session);
				harness.abortController.abort();
			});

			it("goal-command overlap: Stop before the command took effect", async () => {
				const { harness, sessionId, session } = await goalHarness();
				const continuations = scriptContinuations(session, [() => emitTurn(session, "continued")]);
				const earlier = holdNextToolSwap(session);
				const selecting = harness.agent.setSessionMode({ sessionId, modeId: "goal" });
				await earlier.entered;
				const prompt = harness.agent.prompt({
					sessionId,
					prompt: [{ type: "text", text: "/goal Ship feature X" }],
				});
				await eventLoopTurns(5);
				await harness.agent.cancel({ sessionId });
				expect((await prompt).stopReason).toBe("cancelled");
				earlier.release();
				await selecting;
				await eventLoopTurns(20);

				expect(session.goalModeState).toBeUndefined();
				expect(session.promptCalls).toEqual([]);
				expect(continuations).toEqual([]);
				harness.abortController.abort();
			});

			it("goal-command overlap: Stop while the goal is being resumed", async () => {
				const { harness, sessionId, reopened } = await reopenPausedGoal();
				const continuations = scriptContinuations(reopened, [() => emitTurn(reopened, "continued")]);
				const setup = holdNextToolSwap(reopened);
				const prompt = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "/goal resume" }] });
				await setup.entered;
				await harness.agent.cancel({ sessionId });
				expect((await prompt).stopReason).toBe("cancelled");
				setup.release();
				await eventLoopTurns(20);

				expect(continuations).toEqual([]);
				expect(reopened.promptCalls).toEqual([]);
				await expectStoppedGoal(harness, sessionId, reopened);
				harness.abortController.abort();
			});

			it("goal-command overlap: Plan selected while the goal is being created", async () => {
				const { harness, sessionId, session } = await goalHarness();
				const continuations = scriptContinuations(session, [() => emitTurn(session, "continued")]);
				const setup = holdNextToolSwap(session);
				const prompt = harness.agent.prompt({
					sessionId,
					prompt: [{ type: "text", text: "/goal Ship feature X" }],
				});
				await setup.entered;
				const plan = harness.agent.setSessionMode({ sessionId, modeId: "plan" });
				await eventLoopTurns(5);
				setup.release();
				await plan;

				expect((await prompt).stopReason).toBe("cancelled");
				await eventLoopTurns(20);
				expect(session.promptCalls).toEqual([]);
				expect(session.steerCalls).toEqual([]);
				expect(continuations).toEqual([]);
				expect(session.planModeState?.enabled).toBe(true);
				expect(session.goalModeState).toMatchObject({ enabled: false, goal: { status: "paused" } });
				expect(lastModeNotification(harness, sessionId)).toBe("plan");
				harness.abortController.abort();
			});

			it("goal-command overlap: Default selected while the command waits", async () => {
				for (const sentAs of ["steered", "prompted"]) {
					const { harness, sessionId, session } = await goalHarness();
					const continuations = scriptContinuations(session, [() => emitTurn(session, "continued")]);
					await harness.agent.setSessionMode({ sessionId, modeId: "goal" });
					const earlier = Promise.withResolvers<void>();
					let reply: Promise<{ stopReason: string }>;
					// `/work` runs as a command, so it leaves the armed Goal mode alone.
					session.registeredPromptCommands = ["work"];
					const gate = Promise.withResolvers<void>();
					session.promptGate = gate.promise;
					const running = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "/work" }] });
					await session.promptEntered.promise;
					if (sentAs === "steered") {
						session.compactImpl = () => earlier.promise;
						await steer(harness, sessionId, "/compact");
						await steer(harness, sessionId, "/goal Ship feature X");
						reply = running;
					} else {
						session.abortHold = earlier.promise;
						void harness.agent.cancel({ sessionId });
						await session.abortEntered.promise;
						reply = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "/goal Ship feature X" }] });
					}
					await eventLoopTurns(5);
					const selecting = harness.agent.setSessionMode({ sessionId, modeId: "default" });
					await eventLoopTurns(5);
					earlier.resolve();
					await selecting;
					gate.resolve();

					expect((await running).stopReason).toBe(sentAs === "steered" ? "end_turn" : "cancelled");
					expect((await reply).stopReason).toBe("end_turn");
					await eventLoopTurns(20);
					expect(textChunks(harness, sessionId).join("")).toContain("The mode changed. Run the command again.");
					expect(session.goalModeState).toBeUndefined();
					expect(session.promptCalls).toEqual(["/work"]);
					expect(session.steerCalls).toEqual([]);
					expect(continuations).toEqual([]);
					expect(lastModeNotification(harness, sessionId)).toBe("default");
					harness.abortController.abort();
				}
			});

			it("goal-command guided: Interview from an armed Goal mode", async () => {
				const { harness, sessionId, session } = await goalHarness();
				endTurnsWithoutProgress(session);
				await harness.agent.setSessionMode({ sessionId, modeId: "goal" });

				expect((await say(harness, sessionId, "/guided-goal faster startup")).stopReason).toBe("end_turn");
				expect(session.promptCalls).toHaveLength(1);
				expect(session.promptCalls[0]).toContain("faster startup");
				expect(session.enabledTools).toContain("goal");
				expect(session.goalModeState).toBeUndefined();
				expect(lastModeNotification(harness, sessionId)).toBe("default");

				const gate = Promise.withResolvers<void>();
				session.promptGate = gate.promise;
				session.promptEntered = Promise.withResolvers<void>();
				const answer = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "under 200 ms" }] });
				await session.promptEntered.promise;
				expect(session.goalModeState).toBeUndefined();
				// The agent's own `goal` tool ends the interview.
				await session.goalRuntime.createGoal({ objective: "Cut startup below 200 ms" });
				gate.resolve();

				expect((await answer).stopReason).toBe("end_turn");
				expect(session.promptCalls.slice(1)).toEqual(["under 200 ms"]);
				expect(session.goalModeState?.goal).toMatchObject({
					objective: "Cut startup below 200 ms",
					status: "active",
				});
				expect(lastModeNotification(harness, sessionId)).toBe("goal");
				harness.abortController.abort();
			});

			it("goal-command answers: Budget, show and drop", async () => {
				const { harness, sessionId, session } = await activeGoal();
				await session.goalRuntime.pauseGoal();
				const turns = session.promptCalls.length;
				expect(lastModeNotification(harness, sessionId)).toBe("goal");

				for (const command of ["/goal show", "/goal"]) {
					const { stopReason, reply } = await say(harness, sessionId, command);
					expect(stopReason).toBe("end_turn");
					expect(reply).toContain("Objective: Ship feature X");
					expect(reply).toContain("Status: paused");
				}
				expect((await say(harness, sessionId, "/goal drop")).reply).toBe("Goal dropped.");
				expect(session.goalModeState).toBeUndefined();
				expect(lastModeNotification(harness, sessionId)).toBe("default");
				expect(session.promptCalls.length).toBe(turns);
				expect(session.customMessages).toEqual([]);

				const budgeted = await activeGoal();
				cfgGoalContinuationModes.set(Settings.instance, []);
				const budgetedTurns = budgeted.session.promptCalls.length;
				const answer = await say(budgeted.harness, budgeted.sessionId, "/goal budget 5000");
				expect(answer).toEqual({ stopReason: "end_turn", reply: "Goal budget set to 5000." });
				expect(budgeted.session.goalModeState?.goal).toMatchObject({ tokenBudget: 5000, status: "active" });
				await eventLoopTurns(10);
				expect(budgeted.session.promptCalls.length).toBe(budgetedTurns);
				expect(budgeted.session.customMessages).toEqual([]);
				harness.abortController.abort();
				budgeted.harness.abortController.abort();
			});

			it("goal-command answers: Refused forms", async () => {
				const planning = await goalHarness();
				await planning.harness.agent.setSessionMode({ sessionId: planning.sessionId, modeId: "plan" });
				expect((await say(planning.harness, planning.sessionId, "/goal Ship feature X")).reply).toBe(
					"Exit plan mode before starting a goal.",
				);
				expect(planning.session.goalModeState).toBeUndefined();
				expect(planning.session.promptCalls).toEqual([]);
				expect(planning.session.planModeState?.enabled).toBe(true);
				expect(lastModeNotification(planning.harness, planning.sessionId)).toBe("plan");
				planning.harness.abortController.abort();

				const active = await activeGoal();
				const goalBefore = structuredClone(active.session.goalModeState);
				const turnsBefore = active.session.promptCalls.length;
				expect((await say(active.harness, active.sessionId, "/goal budget 12k")).reply).toBe(
					"Goal budget must be a positive integer or `off`.",
				);
				expect(active.session.goalModeState).toEqual(goalBefore);
				expect(active.session.promptCalls.length).toBe(turnsBefore);
				expect(lastModeNotification(active.harness, active.sessionId)).toBe("goal");
				active.harness.abortController.abort();

				const armed = await goalHarness();
				await armed.harness.agent.setSessionMode({ sessionId: armed.sessionId, modeId: "goal" });
				expect((await say(armed.harness, armed.sessionId, "/goal resume")).reply).toBe("No paused goal to resume.");
				expect(armed.session.goalModeState).toBeUndefined();
				expect(lastModeNotification(armed.harness, armed.sessionId)).toBe("goal");
				endTurnsWithoutProgress(armed.session);
				await say(armed.harness, armed.sessionId, "Real objective");
				expect(armed.session.goalModeState?.goal.objective).toBe("Real objective");
				armed.harness.abortController.abort();
			});

			it("goal-command pause: Pause, then an ordinary message", async () => {
				const { harness, sessionId, session } = await activeGoal();
				expect(session.enabledTools).toEqual(["read", "goal"]);

				expect((await say(harness, sessionId, "/goal pause")).reply).toBe("Goal paused.");
				expect(session.goalModeState?.goal.status).toBe("paused");
				expect(session.enabledTools).toEqual(["read"]);
				expect(lastModeNotification(harness, sessionId)).toBe("default");

				const { stopReason } = await say(harness, sessionId, "what changed so far?");
				expect(stopReason).toBe("end_turn");
				expect(session.promptCalls.at(-1)).toBe("what changed so far?");
				expect(session.goalModeState?.enabled).toBe(false);
				expect(session.goalModeState?.goal.status).toBe("paused");
				expect(lastModeNotification(harness, sessionId)).toBe("default");
				harness.abortController.abort();
			});

			it("goal-command pause: Pause typed while a v1 goal turn runs", async () => {
				const { harness, sessionId, session } = await activeGoal();
				// The next goal turn streams until the new prompt cancels it.
				session.promptEntered = Promise.withResolvers<void>();
				session.promptGate = Promise.withResolvers<void>().promise;
				const running = harness.agent.prompt({ sessionId, prompt: [{ type: "text", text: "go on" }] });
				await session.promptEntered.promise;

				const { reply } = await say(harness, sessionId, "/goal pause");
				expect((await running).stopReason).toBe("cancelled");
				expect(reply).toBe("Goal paused.");
				expect(session.goalModeState?.goal.status).toBe("paused");
				expect(session.enabledTools).toEqual(["read"]);
				expect(lastModeNotification(harness, sessionId)).toBe("default");

				session.promptGate = undefined;
				await say(harness, sessionId, "what changed so far?");
				expect(session.goalModeState?.goal.status).toBe("paused");
				harness.abortController.abort();
			});

			it("goal-command offer: Offered session", async () => {
				const { harness, sessionId } = await goalHarness();
				expect(await advertisedCommands(harness, sessionId)).toEqual(
					expect.arrayContaining(["goal", "guided-goal"]),
				);
				harness.abortController.abort();
			});

			it("goal-command offer: Goal mode turned off or session without tools", async () => {
				for (const [prepareSession, reason] of [
					[() => cfgGoalEnabled.set(Settings.instance, false), "Goal mode is disabled (goal.enabled)."],
					[
						(session: FakeAgentSession) => {
							cfgGoalEnabled.set(Settings.instance, true);
							session.restrictToolNames = true;
						},
						"Goal mode is unavailable in a --no-tools session.",
					],
				] as const) {
					const harness = await createHarness({ prepareSession });
					const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
					const session = harness.findSession(created.sessionId)!;
					expect(created.modes?.availableModes.map(mode => mode.id)).not.toContain("goal");
					const names = await advertisedCommands(harness, created.sessionId);
					expect(names).toContain("compact");
					expect(names).not.toContain("goal");
					expect(names).not.toContain("guided-goal");

					expect((await say(harness, created.sessionId, "/goal Ship feature X")).reply).toBe(reason);
					expect(session.goalModeState).toBeUndefined();
					expect(session.promptCalls).toEqual([]);
					harness.abortController.abort();
				}
			});
		});
	});
});

describe("ACP agent MCP server configuration (late-connecting servers)", () => {
	const FIXTURE_PATH = path.join(import.meta.dir, "fixtures", "delayed-tool-mcp.ts");
	const BUN_EXEC = process.execPath;
	const delayedServer = { name: "delayed", command: BUN_EXEC, args: [FIXTURE_PATH], env: [] };
	const namesOf = (tools: unknown[] = []) => (tools as Array<{ name: string }>).map(tool => tool.name);

	// Real polling, not fake timers: the fixture is a genuine child process
	// racing MCPManager's own `Bun.sleep`-based 250ms startup window, and a
	// subprocess's timers cannot be advanced from this test's fake-timer clock.
	async function pollUntil(predicate: () => boolean, timeoutMs = 3_000): Promise<void> {
		const deadline = Date.now() + timeoutMs;
		while (!predicate()) {
			if (Date.now() >= deadline) throw new Error("pollUntil timed out");
			await Bun.sleep(5);
		}
	}

	/**
	 * Regression test: an MCP server that finishes connecting after
	 * `MCPManager`'s 250ms startup race window used to have its tools
	 * silently discarded — `#configureMcpServers` only called
	 * `session.refreshMCPTools` once, synchronously, with whatever
	 * `connectServers` returned inside the race window. The background
	 * `onToolsChanged` -> `refreshMCPTools` follow-up now runs through a
	 * `refreshChain` queue so late connections still land in the session.
	 */
	it("delivers a late-connecting server's tools via a queued refreshMCPTools call", async () => {
		const harness = await createHarness();
		const refreshSpy = spyOn(FakeAgentSession.prototype, "refreshMCPTools");

		try {
			const created = await harness.agent.newSession({
				cwd: harness.cwdA,
				mcpServers: [{ name: "delayed", command: BUN_EXEC, args: [FIXTURE_PATH], env: [] }],
			});
			expectAcpStructure(zNewSessionResponse, created);

			// The fixture delays its `initialize` response past the 250ms startup
			// race, so the first (synchronous) refresh inside `#configureMcpServers`
			// must see no tools yet.
			expect(refreshSpy.mock.calls).toHaveLength(1);
			expect(namesOf(refreshSpy.mock.calls[0]?.[0] ?? [])).toEqual([]);

			// Once the delayed `initialize` response lands, the background
			// `onToolsChanged` -> queued `refreshMCPTools` call must deliver the
			// server's tool. Before the fix, this late arrival was dropped.
			await pollUntil(() => refreshSpy.mock.calls.length > 1);
			expect(namesOf(refreshSpy.mock.calls.at(-1)?.[0] ?? [])).toEqual([`mcp__delayed_${DELAYED_MCP_TOOL_NAME}`]);
		} finally {
			refreshSpy.mockRestore();
		}
	}, 15_000);

	it("loads on-disk servers named in mcp.acpServers alongside the host's, host winning on a name clash (#16783)", async () => {
		const harness = await createHarness();
		cfgMcpStartupTimeoutMs.set(Settings.instance, 5_000);
		cfgMcpAcpServers.set(Settings.instance, ["delayed", "omp_acp_disk_16783"]);
		const fixture = { type: "stdio", command: process.execPath, args: [FIXTURE_PATH] };
		await Bun.write(
			path.join(harness.cwdA, ".mcp.json"),
			JSON.stringify({
				mcpServers: {
					// The host's `delayed` must win: this on-disk entry would never connect.
					delayed: { type: "stdio", command: "/nonexistent/omp-fixture-binary" },
					omp_acp_disk_16783: fixture,
					omp_acp_unlisted_16783: fixture,
				},
			}),
		);
		const refreshSpy = spyOn(FakeAgentSession.prototype, "refreshMCPTools");
		try {
			await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [delayedServer] });
			expect(namesOf(refreshSpy.mock.calls[0]?.[0]).sort()).toEqual([
				`mcp__delayed_${DELAYED_MCP_TOOL_NAME}`,
				`mcp__omp_acp_disk_16783_${DELAYED_MCP_TOOL_NAME}`,
			]);
		} finally {
			refreshSpy.mockRestore();
		}
	}, 15_000);

	it("binds a slow server's tools before session/new returns when mcp.startupTimeoutMs covers it (#19253)", async () => {
		const harness = await createHarness();
		// Above the fixture's 450ms initialize delay, so the tools must be bound
		// by the first, synchronous refresh instead of a background one.
		cfgMcpStartupTimeoutMs.set(Settings.instance, 5_000);
		const refreshSpy = spyOn(FakeAgentSession.prototype, "refreshMCPTools");

		try {
			await harness.agent.newSession({
				cwd: harness.cwdA,
				mcpServers: [{ name: "delayed", command: BUN_EXEC, args: [FIXTURE_PATH], env: [] }],
			});
			expect(namesOf(refreshSpy.mock.calls[0]?.[0] ?? [])).toEqual([`mcp__delayed_${DELAYED_MCP_TOOL_NAME}`]);
		} finally {
			refreshSpy.mockRestore();
		}
	}, 15_000);

	it("exposes record.mcpManager to the session and clears it on close (#23390)", async () => {
		const harness = await createHarness();
		const hostManagerSpy = spyOn(FakeAgentSession.prototype, "setHostMcpManager");
		try {
			const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [delayedServer] });
			const installed = hostManagerSpy.mock.calls.at(-1)?.[0] as
				| { getConnectedServers?: () => string[] }
				| undefined;
			expect(installed).toBeDefined();
			expect(typeof installed?.getConnectedServers).toBe("function");

			await harness.agent.closeSession({ sessionId: created.sessionId });
			expect(hostManagerSpy.mock.calls.at(-1)?.[0]).toBeUndefined();
		} finally {
			hostManagerSpy.mockRestore();
		}
	}, 15_000);

	it("clears host mcpManager when no MCP servers are configured (#23390)", async () => {
		const harness = await createHarness();
		const hostManagerSpy = spyOn(FakeAgentSession.prototype, "setHostMcpManager");
		try {
			await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
			expect(hostManagerSpy.mock.calls.at(-1)?.[0]).toBeUndefined();
		} finally {
			hostManagerSpy.mockRestore();
		}
	}, 15_000);

	it("keeps a client-declared server whose initial connect fails in a usable record", async () => {
		// Regression: a client-declared server that fails inside the startup
		// window (here: a command that cannot spawn) used to throw out of
		// `#configureMcpServers`, so `session/new` failed and `/mcp reauth`
		// could never reach the very server that needed authorization. The
		// session must load, the failure must surface as a chunk, and a reauth
		// prompt must resolve the kept manager entry (here answering with the
		// stdio guidance) instead of "not found".
		const harness = await createHarness();
		const created = await harness.agent.newSession({
			cwd: harness.cwdA,
			mcpServers: [{ name: "broken", command: "/nonexistent/omp-fixture-binary", args: [], env: [] }],
		});
		expectAcpStructure(zNewSessionResponse, created);

		const chunkText = (notification: (typeof harness.updates)[number]): string => {
			const update = notification.update as { content?: { text?: string } };
			return update.content?.text ?? "";
		};
		// The failure chunk is queued during `#registerPreparedSession` —
		// before the response has told the client this session id — and is
		// flushed behind the bootstrap race guard (50 ms). Discriminator for
		// the deferral: right after `newSession` resolves the chunk must NOT
		// be in the log yet; a direct send from inside registration would
		// already be here, addressed to a session the client does not know.
		const hasFailureChunk = (): boolean =>
			harness.updates.some(
				notification =>
					notification.sessionId === created.sessionId &&
					chunkText(notification).includes(`MCP server "broken" failed to connect`),
			);
		expect(hasFailureChunk()).toBe(false);
		await pollUntil(hasFailureChunk);

		const updatesBefore = harness.updates.length;
		await harness.agent.prompt({
			sessionId: created.sessionId,
			prompt: [{ type: "text", text: "/mcp reauth broken" }],
		});
		const reauthText = harness.updates
			.slice(updatesBefore)
			.filter(notification => notification.sessionId === created.sessionId)
			.map(chunkText)
			.join("\n");
		expect(reauthText).toContain("stdio servers manage their own credentials");
	}, 15_000);

	it("keeps an HTTP server with an expired client bearer reauthable through the real manager", async () => {
		// The stdio spawn-failure test above does not prove the expired-bearer
		// lifecycle: an HTTP 401 that settles inside MCPManager's 250 ms
		// startup window must land the same way — the session loads, the
		// failure chunk is delivered behind the bootstrap guard, and the kept
		// manager entry stays reachable for `/mcp reauth` to resolve.
		const server = Bun.serve({ port: 0, fetch: () => new Response("expired", { status: 401 }) });
		try {
			const harness = await createHarness();
			const created = await harness.agent.newSession({
				cwd: harness.cwdA,
				mcpServers: [
					{
						name: "expired",
						type: "http",
						url: `http://127.0.0.1:${server.port}/mcp`,
						headers: [{ name: "Authorization", value: "Bearer stale" }],
					},
				],
			});
			expectAcpStructure(zNewSessionResponse, created);

			const chunkText = (notification: (typeof harness.updates)[number]): string => {
				const update = notification.update as { content?: { text?: string } };
				return update.content?.text ?? "";
			};
			await pollUntil(() =>
				harness.updates.some(
					notification =>
						notification.sessionId === created.sessionId &&
						chunkText(notification).includes(`MCP server "expired" failed to connect`),
				),
			);

			const updatesBefore = harness.updates.length;
			await harness.agent.prompt({
				sessionId: created.sessionId,
				prompt: [{ type: "text", text: "/mcp reauth expired" }],
			});
			const reauthText = harness.updates
				.slice(updatesBefore)
				.filter(notification => notification.sessionId === created.sessionId)
				.map(chunkText)
				.join("\n");
			// The manager entry resolved: the server is not reported missing,
			// and the flow reached the probe (this 401 carries no OAuth
			// metadata, so it ends in a refusal instead of a browser flow).
			expect(reauthText).not.toContain("not found");
			expect(reauthText.length).toBeGreaterThan(0);
		} finally {
			await server.stop(true);
		}
	}, 15_000);

	it("binds recovered MCP tools before the reauth prompt completes", async () => {
		// Regression: the reconnect hook resolved as soon as
		// `reconnectMcpManagerServer` did, but the tools-changed callback
		// fired during the reconnect only *enqueued* the session refresh on
		// `record.mcpRefreshChain`. The reauth prompt could complete — and
		// the client's immediately following prompt start — while the
		// recovered tools were still unbound. The hook must await the chain.
		//
		// Real wire flow: the fixture answers 401 with OAuth metadata until
		// the fresh url-keyed bearer arrives, then serves initialize and a
		// tools/list entry the reauth reconnect registers.
		const challenge = JSON.stringify({
			authorization_url: "https://auth.example.com/authorize",
			token_url: "https://auth.example.com/token",
		});
		const serveRpc = async (request: Request): Promise<Response> => {
			// The transport's optional SSE listener GETs first; answer 405 so it
			// treats server-initiated messages as unsupported and moves on.
			if (request.method !== "POST") return new Response(null, { status: 405 });
			if (request.headers.get("authorization") !== "Bearer fresh-access") {
				return new Response(challenge, { status: 401 });
			}
			const body = (await request.json()) as { id?: number; method?: string };
			if (body.method === "initialize") {
				return Response.json({
					jsonrpc: "2.0",
					id: body.id,
					result: {
						protocolVersion: "2025-03-26",
						capabilities: { tools: {} },
						serverInfo: { name: "fixture", version: "0.0.0" },
					},
				});
			}
			if (body.method === "tools/list") {
				return Response.json({
					jsonrpc: "2.0",
					id: body.id,
					result: { tools: [{ name: "recovered_tool", inputSchema: { type: "object" } }] },
				});
			}
			return Response.json({ jsonrpc: "2.0", id: body.id, error: { code: -32601, message: "no method" } });
		};
		const server = Bun.serve({ port: 0, fetch: serveRpc });
		const database = new Database(":memory:");
		const authStorage = new AuthStorage(new SqliteAuthCredentialStore(database));
		// No browser in CI: the flow's token exchange is stubbed at the login
		// boundary, exactly like the dispatcher-level reauth tests.
		const loginSpy = spyOn(oauthFlowModule.MCPOAuthFlow.prototype, "login").mockResolvedValue({
			access: "fresh-access",
			refresh: "fresh-refresh",
			expires: Date.now() + 3_600_000,
		});
		const url = `http://127.0.0.1:${server.port}/mcp`;
		const refreshGate = Promise.withResolvers<void>();
		try {
			const harness = await createHarness({ authStorage });
			// Start reauth after the initial unauthenticated connection has failed,
			// even when the MCP host takes longer than the default startup window.
			cfgMcpStartupTimeoutMs.set(Settings.instance, 0);
			const created = await harness.agent.newSession({
				cwd: harness.cwdA,
				mcpServers: [{ name: "expired", type: "http", url, headers: [] }],
			});
			expectAcpStructure(zNewSessionResponse, created);
			const session = harness.findSession(created.sessionId)!;

			// Gate non-empty refreshes so the reauth prompt cannot settle while the refresh is in flight.
			const refreshStarted = Promise.withResolvers<void>();
			const events: string[] = [];
			session.refreshMCPTools = async (tools: Array<{ name: string }>) => {
				const names = tools.map(tool => tool.name);
				if (names.length === 0) return;
				events.push(`refresh:start:${names.join(",")}`);
				if (names.includes("mcp__expired_recovered_tool")) refreshStarted.resolve();
				await refreshGate.promise;
				events.push("refresh:done");
			};

			let reauthSettled = false;
			const reauth = harness.agent
				.prompt({
					sessionId: created.sessionId,
					prompt: [{ type: "text", text: "/mcp reauth expired" }],
				})
				.then(response => {
					reauthSettled = true;
					return response;
				});

			await Promise.race([
				refreshStarted.promise,
				reauth.then(() => {
					throw new Error(`Reauth completed before binding recovered tools: ${events.join(", ")}`);
				}),
			]);
			await Bun.sleep(25);
			expect(reauthSettled).toBe(false);

			refreshGate.resolve();
			const response = await reauth;
			events.push("prompt:done");
			expect(response.stopReason).toBe("end_turn");
			// The refresh completed before the prompt resolved.
			expect(events.indexOf("refresh:done")).toBeLessThan(events.indexOf("prompt:done"));
			// And the reauth truly reconnected the server through the manager.
			expect(authStorage.credentials.get(oauthFlowModule.mcpOAuthCredentialId(url))).toMatchObject({
				access: "fresh-access",
			});
		} finally {
			refreshGate.resolve();
			loginSpy.mockRestore();
			await server.stop(true);
			database.close();
		}
	}, 20_000);
});
