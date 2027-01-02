import * as os from "node:os";
import * as path from "node:path";
import type { AgentToolResult } from "@oh-my-pi/pi-agent-core";
import type { AssistantMessage, Model } from "@oh-my-pi/pi-ai";
import { stripRawHttpRequestDiagnostics } from "@oh-my-pi/pi-ai/utils/http-inspector";
import {
	errorMessage,
	getAgentDir,
	getBlobsDir,
	isEnoent,
	logger,
	type postmortem,
	prompt,
	untilAborted,
} from "@oh-my-pi/pi-utils";
import { routedModelsAreEqual } from "@oh-my-pi/pi-catalog/models";
import {
	type Agent,
	type AgentV2,
	type AgentSideConnection,
	type AuthenticateRequest,
	type AuthenticateResponse,
	type AvailableCommand,
	type ClientCapabilities,
	type CloseSessionRequest,
	type CloseSessionResponse,
	type CreateElicitationResponse,
	type ElicitationContentValue,
	type ElicitationPropertySchema,
	type ForkSessionRequest,
	type ForkSessionResponse,
	type InitializeRequest,
	type InitializeResponse,
	type ListSessionsRequest,
	type ListSessionsResponse,
	type LoadSessionRequest,
	type LoadSessionResponse,
	type McpServer,
	type NewSessionRequest,
	type NewSessionResponse,
	type PromptRequest,
	type PromptResponse,
	RequestError,
	type ResumeSessionRequest,
	type ResumeSessionResponse,
	type SessionConfigOption,
	type SessionInfo,
	type SessionModeState,
	type SessionNotification,
	type SessionUpdate,
	type SetSessionConfigOptionRequest,
	type SetSessionConfigOptionResponse,
	type SetSessionModeRequest,
	type SetSessionModeResponse,
	type v2,
	type SetSessionTitleRequest,
	type SetSessionTitleResponse,
} from "@oh-my-pi/pi-utils/acp";
import { disableProvider, enableProvider } from "../../capability";
import acpPlanNotApprovedPrompt from "../../prompts/system/acp-plan-not-approved.md" with { type: "text" };
import { formatModelStringWithRouting, resolveExactModelIdentity } from "../../config/model-resolver";
import { Settings } from "../../config/settings";
import {
	type ExtensionAskDialogQuestion,
	type ExtensionFormDialogResult,
	type ExtensionFormDismissal,
	type ExtensionUIContext,
	type ExtensionUIDialogOptions,
	getExtensionUISelectOptionLabel,
	timedOutAskDialogResult,
} from "../../extensibility/extensions";
import { runExtensionCompact } from "../../extensibility/extensions/compact-handler";
import { getSessionSlashCommands } from "../../extensibility/extensions/get-commands-handler";
import { parseSkillInvocation } from "../../extensibility/skills";
import { PYTHON_KERNEL_CANCEL_BUDGET_MS } from "../../eval/py/kernel";
import { loadAllMCPConfigs } from "../../mcp/config";
import { MCPManager } from "../../mcp/manager";
import { reconnectMcpManagerServer } from "../../mcp/oauth-reauth";
import type { MCPServerConfig } from "../../mcp/types";
import { loadAllExtensions } from "../../modes/components/extensions/state-manager";
import {
	normalizePlanTitle,
	type PlanApprovalDetails,
	planProposalSupersededResult,
	type ResolvedApprovedPlan,
} from "../../plan-mode/approved-plan";
import { prePlanJournalData, readPrePlanJournalData } from "../../plan-mode/journal";
import { resolvePlanModelTransition } from "../../plan-mode/model-transition";
import { autosaveApprovedPlan } from "../../plan-mode/plan-autosave";
import {
	type AgentSession,
	type AgentSessionEvent,
	cutsTurnOff,
	PromptDroppedError,
	type ResolvedRoleModel,
} from "../../session/agent-session";
import type { SubmissionOutcome } from "../../session/agent-session-types";
import { INTERRUPTED_TURN_ERROR } from "../../session/exit-diagnostics";
import { cfgCycleOrder } from "../../config/model-settings";
import { modelsAreEqual } from "@oh-my-pi/pi-catalog/models";
import { shortenPath } from "../../utils/render-utils";
import { computeSessionContextBreakdownWithSavings } from "../../session/context-usage-runtime";
import { requestUsageReports } from "../../slash-commands/helpers/usage-report";
import { BlobStore, resolveImageDataSync } from "../../session/blob-store";
import { relocateHeadlessSession } from "../../session/headless-relocation";
import { isSilentAbort, USER_INTERRUPT_LABEL } from "../../session/messages";
import { createSkillPromptMessage } from "../skill-command";
import { isEmptySession, type SessionInfo as StoredSessionInfo } from "../../session/session-listing";
import { SessionManager } from "../../session/session-manager";
import { resolveResumeLocation } from "../../session/session-resume-location";
import type { SessionRelocationResult } from "../../session/session-move";
import {
	type AcpBuiltinSlashCommandResult,
	type ResolvedAcpBuiltinSlashCommand,
	resolveAcpBuiltinSlashCommand,
	runAcpBuiltinSlashCommand,
} from "../../slash-commands/acp-builtins";
import { titleFitsSessionSlot } from "../../session/session-title-slot";
import { buildAvailableSlashCommands, toAcpAvailableCommands } from "../../slash-commands/available-commands";
import type { SlashCommandHostFeature, SlashCommandRuntime } from "../../slash-commands/types";
import { DEFAULT_STT_MODEL_KEY, STT_MODELS } from "../../stt/models";
import { AUTO_THINKING, canTurnThinkingOff, parseConfiguredThinkingLevel } from "../../thinking/levels";
import {
	cardContext,
	cardQuestion,
	choiceValue,
	defaultFormData,
	fieldQuestions,
	formContext,
	type HtmlFormData,
	type HtmlFormValue,
	isArrayChoice,
	OTHER_LABEL,
	textValue,
} from "../../tools/html-form/data";
import { type ChoiceField, type HtmlForm, parseHtmlForm, spansText } from "../../tools/html-form/parse";
import type { PlanProposalOwnership } from "../../tools/resolve";
import { resolvePlanFilePath } from "../../plan-mode/plan-files";
import { ToolError } from "../../tools/tool-errors";
import {
	DEFAULT_TTS_SPEED,
	DEFAULT_TTS_VOICE,
	TTS_LOCAL_MODELS,
	TTS_LOCAL_VOICE_OPTIONS,
	TTS_SPEED_MAX,
	TTS_SPEED_MIN,
	TTS_SPEED_OPTIONS,
} from "../../tts/models";
import { type AcpApprovePermissions, createAcpApprove } from "./acp-approval";
import { createAcpClientBridge } from "./acp-client-bridge";
import { AcpDisplayTerminals } from "./acp-display-terminals";
import {
	buildTurnUsage,
	cloneUsageStatistics,
	ClientInputQueue,
	createForegroundWork,
	type ForegroundWork,
	isAcpSessionQuiescent,
	isPromptTurnInFlight,
	type LoopEndEvent,
	type PromptTurnState,
	resolveStopReason,
	singleShotOutcome,
	trackInteraction,
	type InteractionTracker,
} from "./acp-foreground";
import { convertConfigOptionsToV2 } from "./acp-event-mapper-v2";
import {
	type AcpEmitSource,
	type AcpLifetimeNotification,
	type AcpSurface,
	type AcpSurfaceHost,
	type PromptOrCommandOptions,
	type AcpWireV1,
	type AcpWireV2,
	type AgentImageContent,
	type FormElicitationTransport,
	isJetBrainsClient,
	type ManagedSessionRecord,
} from "./acp-surface";
import { AcpSurfaceV1, sendV1FormElicitation } from "./acp-surface-v1";
import { AcpSurfaceV2, rejectBatchedPrompt } from "./acp-surface-v2";
import {
	ACP_DEFAULT_MODE_ID,
	ACP_GOAL_MODE_ID,
	ACP_MODE_CONFIG_ID,
	ACP_PLAN_MODE_ID,
	AcpGoalActor,
	type AcpGoalCommandAdmission,
	type AcpModeTransition,
	type AcpGoalStop,
	type AcpPromptAdmission,
} from "./acp-goal";
import { buildToolCallStartUpdate, extractAssistantMessageText } from "./acp-event-mapper";

import { cfgDisabledExtensions, cfgExtensions } from "../../extensibility/settings";
import { cfgGoalEnabled } from "../../goals/settings";
import {
	cfgMcpAcpServers,
	cfgMcpAllowedServers,
	cfgMcpEnableProjectConfig,
	cfgMcpStartupTimeoutMs,
} from "../../mcp/settings";
import { cfgPlanEnabled } from "../../plan-mode/settings";
import { currentTheme } from "@oh-my-pi/pi-tui/theme/runtime";
import { extensionTheme } from "../../ui/extensions/render-output";

/** Goal mode needs the `goal` tool, which a --no-tools session does not register. */
function goalModeOffered(session: AgentSession): boolean {
	return cfgGoalEnabled.get(session.settings) && !session.restrictToolNames;
}

/** `/plan` drives the session mode; ACP reopens no plan approval and runs no loop controller and no tans. */
function acpHostFeatures(session: AgentSession): Record<SlashCommandHostFeature, boolean> {
	const goal = goalModeOffered(session);
	return {
		setPlanMode: true,
		reviewPlan: false,
		runLoopCommand: false,
		runGoalCommand: goal,
		startGuidedGoal: goal,
		runTanCommand: false,
	};
}

/** The builtin `text` runs in an ACP session, if any. */
function resolveBuiltin(session: AgentSession, text: string): ResolvedAcpBuiltinSlashCommand | undefined {
	return resolveAcpBuiltinSlashCommand(text, session, feature => acpHostFeatures(session)[feature]);
}

/** Whether `builtin` is `/goal` or `/guided-goal`. */
function isGoalBuiltin(builtin: ResolvedAcpBuiltinSlashCommand | undefined): boolean {
	return builtin?.hostFeature === "runGoalCommand" || builtin?.hostFeature === "startGuidedGoal";
}

const DEFAULT_PLAN_FILE_URL = "local://PLAN.md";
/** Plan-approval select values: `approve:<role>` per execution tier, or bare `approve` without tiers. */
const PLAN_APPROVE_VALUE = "approve";
const PLAN_APPROVE_VALUE_PREFIX = "approve:";
const PLAN_REFINE_VALUE = "refine";
/** Title of the free-text property each `askDialog` question gets beside its options. */
const OTHER_OPTION = "Other (type your own)";
const RECOMMENDED_SUFFIX = " (Recommended)";
/**
 * Suffix of the free-text "Other" property beside a choice property, shared by
 * `askDialog` and HTML forms; clients such as Orca merge `<key>__other` into
 * the `<key>` choice instead of rendering it as a separate question.
 */
const OTHER_SUFFIX = "__other";
const MODE_CONFIG_ID = ACP_MODE_CONFIG_ID;

/** Display label for an ask option: the recommended one gets the "(Recommended)" suffix unless it already has it. */
function recommendedOptionLabel(label: string, recommended: boolean): string {
	return recommended && !label.endsWith(RECOMMENDED_SUFFIX) ? label + RECOMMENDED_SUFFIX : label;
}
const MODEL_CONFIG_ID = "model";
const THINKING_CONFIG_ID = "thinking";
const THINKING_OFF = "off";
const SESSION_PAGE_SIZE = 50;
const SPEECH_MODELS_LIST_METHOD = "speech.models.list";
/**
 * `_session/steering` — the steering extension method from claude-agent-acp /
 * codex-acp (spec proposal: ACP `session/inject`,
 * agentclientprotocol/agent-client-protocol#1261, still open). Advertised via
 * top-level `_meta.steering.supported` in the `initialize` response; params
 * carry `{ sessionId, prompt: ContentBlock[] }`. The omp extension
 * `_meta.steering.queue: "followUp"` routes to the native follow-up queue
 * instead of the steering queue. Idle sessions are never consumed or started:
 * the response is always `promptRequired`, so the host submits the prompt
 * itself and keeps owning the turn.
 */
const SESSION_STEERING_METHOD = "_session/steering";
/**
 * Delay between `session/new` (or `session/load` / `session/resume` /
 * `unstable_session/fork`) returning and the agent firing the first
 * notifications against the new session id. Mitigates Zed's
 * `Received session notification for unknown session` race — see
 * `#scheduleBootstrapUpdates`. Exported so the ACP test harness can
 * wait past this guard without hard-coding the literal.
 */
export const ACP_BOOTSTRAP_RACE_GUARD_MS = 50;
const ACP_CANCEL_CLEANUP_TIMEOUT_MS = PYTHON_KERNEL_CANCEL_BUDGET_MS + 1_000;

function uniqueSelectOptions<T extends { value: string }>(options: T[]): T[] {
	const seen = new Set<string>();
	return options.filter(option => {
		if (seen.has(option.value)) return false;
		seen.add(option.value);
		return true;
	});
}

/**
 * `<agentDir>/acp-session-handles.json`, written before session headers recorded their thread (`threadId`):
 * maps an ACP session ID to the session an extension replaced it with. Read only, for threads from then.
 */
const ACP_SESSION_HANDLES_FILE = "acp-session-handles.json";

async function readAcpSessionHandles(): Promise<Record<string, string>> {
	try {
		return await Bun.file(path.join(getAgentDir(), ACP_SESSION_HANDLES_FILE)).json();
	} catch (error) {
		if (!isEnoent(error)) logger.warn("Ignoring unreadable ACP session handle map", { error: String(error) });
		return {};
	}
}

function coerceSelectCurrent(options: Array<{ value: string }>, current: string): string {
	return options.some(option => option.value === current) ? current : (options[0]?.value ?? current);
}

/** Whether `session` was started after `other`; IDs settle equal times. They cannot decide alone: a caller may supply any UUID. */
function startedAfter(session: StoredSessionInfo, other: StoredSessionInfo): boolean {
	return (session.created.getTime() - other.created.getTime() || (session.id > other.id ? 1 : -1)) > 0;
}

async function nextMacrotask(): Promise<void> {
	const { promise, resolve } = Promise.withResolvers<void>();
	setImmediate(resolve);
	await promise;
}

/**
 * `_session/steering` prompt param: the same `ContentBlock[]` shape as
 * `session/prompt`. Blocks are validated here rather than trusted, because
 * `#convertPromptBlocks` dereferences their fields (`block.text`, image
 * `data`/`mimeType`, `block.resource`) — a null block would surface as a
 * TypeError (generic internal error) and an image without `data` would queue
 * an image with undefined fields. A bare string is accepted defensively for
 * slightly off-spec clients.
 */
function toSteeringPromptBlocks(prompt: unknown): PromptRequest["prompt"] {
	if (typeof prompt === "string") {
		return [{ type: "text", text: prompt }];
	}
	if (!Array.isArray(prompt)) {
		throw RequestError.invalidParams({ method: SESSION_STEERING_METHOD }, "prompt must be content blocks");
	}
	for (const block of prompt) {
		if (typeof block !== "object" || block === null || Array.isArray(block)) {
			throw RequestError.invalidParams({ method: SESSION_STEERING_METHOD }, "prompt blocks must be objects");
		}
		const record = block as Record<string, unknown>;
		if (typeof record.type !== "string") {
			throw RequestError.invalidParams({ method: SESSION_STEERING_METHOD }, "prompt block requires a string type");
		}
		// Own-key lookup: inherited names (`constructor`, `toString`, …) would
		// index inherited prototype values, and the `for…of` below would then
		// throw a TypeError that surfaces as a generic -32603 internal error.
		if (!Object.hasOwn(STEERING_BLOCK_STRING_FIELDS, record.type)) {
			throw RequestError.invalidParams(
				{ method: SESSION_STEERING_METHOD },
				`unsupported prompt block type: ${record.type}`,
			);
		}
		const required = STEERING_BLOCK_STRING_FIELDS[record.type];
		for (const field of required) {
			if (typeof record[field] !== "string") {
				throw RequestError.invalidParams(
					{ method: SESSION_STEERING_METHOD },
					`prompt block ${record.type} requires string ${field}`,
				);
			}
		}
		if (record.type === "resource") {
			const resource = record.resource;
			if (
				typeof resource !== "object" ||
				resource === null ||
				typeof (resource as Record<string, unknown>).uri !== "string"
			) {
				throw RequestError.invalidParams(
					{ method: SESSION_STEERING_METHOD },
					"resource block requires a resource object with a string uri",
				);
			}
			const resourceFields = resource as Record<string, unknown>;
			// `#convertPromptBlocks` selects the text arm whenever the key
			// exists and the image arm only for a string blob: require the
			// arm that would be selected to be a string, so a mixed shape
			// (e.g. a string blob plus a non-string text) cannot pass here
			// and then silently replace the image with the raw field value
			// in model input. A resource with neither arm keeps the same
			// rejection as before.
			if (Object.hasOwn(resourceFields, "text")) {
				if (typeof resourceFields.text !== "string") {
					throw RequestError.invalidParams(
						{ method: SESSION_STEERING_METHOD },
						"resource block with a text arm requires string text",
					);
				}
			} else if (Object.hasOwn(resourceFields, "blob")) {
				if (typeof resourceFields.blob !== "string") {
					throw RequestError.invalidParams(
						{ method: SESSION_STEERING_METHOD },
						"resource block with a blob arm requires string blob",
					);
				}
			} else {
				throw RequestError.invalidParams(
					{ method: SESSION_STEERING_METHOD },
					"resource block requires string text or string blob",
				);
			}
			// The embedded-resource schema types `mimeType` as an optional
			// string (never null): reject a present non-string value instead
			// of letting it slip into the converter's image arm.
			if (Object.hasOwn(resourceFields, "mimeType") && typeof resourceFields.mimeType !== "string") {
				throw RequestError.invalidParams(
					{ method: SESSION_STEERING_METHOD },
					"resource block mimeType must be a string when present",
				);
			}
		}
		if (record.type === "resource_link") {
			for (const field of ["title", "name", "mimeType", "description"] as const) {
				// `null` is a legal value (the ACP schema types these
				// `string | null`): treat it exactly like an absent field —
				// the converter's `title ?? name ?? uri` fallback already
				// does.
				if (record[field] !== undefined && record[field] !== null && typeof record[field] !== "string") {
					throw RequestError.invalidParams(
						{ method: SESSION_STEERING_METHOD },
						`resource_link ${field} must be a string or null when present`,
					);
				}
			}
			if (record.size !== undefined && record.size !== null && typeof record.size !== "number") {
				throw RequestError.invalidParams(
					{ method: SESSION_STEERING_METHOD },
					"resource_link size must be a number or null when present",
				);
			}
		}
	}
	return prompt as PromptRequest["prompt"];
}

/** Required top-level string fields per accepted prompt block type. */
const STEERING_BLOCK_STRING_FIELDS: Record<string, string[]> = {
	text: ["text"],
	image: ["data", "mimeType"],
	audio: ["data", "mimeType"],
	resource_link: ["uri"],
	resource: [],
};

/**
 * `_meta.steering.queue` of a `_session/steering` request — the omp-specific
 * opt-in routing the message to the native follow-up queue instead of the
 * steering queue. Everything else (including `idleBehavior`) is unused: idle
 * sessions always answer `promptRequired`, so the host keeps owning the turn.
 */
function steeringQueueFromMeta(meta: unknown): "steering" | "followUp" {
	if (typeof meta === "object" && meta !== null) {
		const steering = (meta as Record<string, unknown>).steering;
		if (typeof steering === "object" && steering !== null) {
			return (steering as Record<string, unknown>).queue === "followUp" ? "followUp" : "steering";
		}
	}
	return "steering";
}

/** The session event behind each lifetime notification, for delivery-failure logs. */
const LIFETIME_NOTIFICATION_EVENTS = {
	"_omp/compaction/start": "auto_compaction_start",
	"_omp/compaction/end": "auto_compaction_end",
	"_omp/retry/start": "auto_retry_start",
	"_omp/retry/end": "auto_retry_end",
} as const satisfies Record<AcpLifetimeNotification["method"], AgentSessionEvent["type"]>;

type MCPConfigMap = {
	[name: string]: MCPServerConfig;
};

type MCPSource = {
	provider: string;
	providerName: string;
	path: string;
	level: "project";
};

type MCPSourceMap = {
	[name: string]: MCPSource;
};

type AcpSessionHandle = {
	session: AgentSession;
	setToolUIContext: (uiContext: ExtensionUIContext, hasUI: boolean) => void;
};

type CreateAcpSession = (
	cwd: string,
	options?: { interactivePrompts?: boolean },
) => Promise<AgentSession | AcpSessionHandle>;

/** v2 optional `env`/`headers` become the v1 spelling's required arrays. */
function toV1McpServers(servers: v2.McpServer[] | undefined): McpServer[] {
	return (servers ?? []).map((server): McpServer => {
		if ("url" in server) {
			return { type: "http", name: server.name, url: server.url, headers: server.headers ?? [] };
		}
		return { name: server.name, command: server.command, args: server.args ?? [], env: server.env ?? [] };
	});
}

/** Error for a session that cannot reopen for a request from `requestCwd`; `subject` names the session. */
function resumeRefusal(
	subject: string,
	location: { recordedCwd: string; missing: boolean },
	requestCwd: string,
): Error {
	return new Error(
		location.missing
			? `${subject} ${location.recordedCwd}, which no longer exists`
			: `${subject} ${location.recordedCwd}, which is not in the git repository of ${path.resolve(requestCwd)}`,
	);
}

function normalizeCreatedAcpSession(created: AgentSession | AcpSessionHandle): {
	session: AgentSession;
	setToolUIContext: AcpSessionHandle["setToolUIContext"] | undefined;
} {
	return "session" in created ? created : { session: created, setToolUIContext: undefined };
}

type AcpSpeechOption = {
	value: string;
	label: string;
	description?: string;
};

type AcpSpeechVoiceOption = {
	value: string;
	label: string;
};

type AcpSpeechTtsModelOption = AcpSpeechOption & {
	voices: AcpSpeechVoiceOption[];
};

function buildAcpSpeechModelsCatalog(): Record<string, unknown> {
	const localSelector = (modelId: string) => `local/${modelId}`;
	const defaultSpeechModel = localSelector(TTS_LOCAL_MODELS[0].key);
	const defaultDictationModel = localSelector(DEFAULT_STT_MODEL_KEY);
	const voices = TTS_LOCAL_VOICE_OPTIONS.map(({ value, label }) => ({ value, label }));
	// Speed settings are numeric, so presets are advertised as numbers clients can write back as-is.
	const speeds = TTS_SPEED_OPTIONS.map(({ value, label }) => ({ value: Number(value), label }));
	return {
		settings: {
			speechToTextModel: "modelRoles.dictation",
			textToSpeechModel: "modelRoles.speech",
			textToSpeechVoice: "tts.localVoice",
			speechVoice: "speech.voice",
			textToSpeechSpeed: "tts.localSpeed",
			speechSpeed: "speech.speed",
		},
		defaults: {
			speechToTextModel: defaultDictationModel,
			textToSpeechModel: defaultSpeechModel,
			voice: DEFAULT_TTS_VOICE,
			speed: DEFAULT_TTS_SPEED,
		},
		speechToText: {
			setting: "modelRoles.dictation",
			defaultValue: defaultDictationModel,
			models: STT_MODELS.map(({ key, label, description }) => ({
				value: localSelector(key),
				label,
				description,
			})),
		},
		textToSpeech: {
			modelSetting: "modelRoles.speech",
			voiceSetting: "tts.localVoice",
			speechVoiceSetting: "speech.voice",
			speedSetting: "tts.localSpeed",
			speechSpeedSetting: "speech.speed",
			defaultModel: defaultSpeechModel,
			defaultVoice: DEFAULT_TTS_VOICE,
			defaultSpeed: DEFAULT_TTS_SPEED,
			speedRange: { min: TTS_SPEED_MIN, max: TTS_SPEED_MAX },
			models: TTS_LOCAL_MODELS.map(({ key, label, description, voices: modelVoices }): AcpSpeechTtsModelOption => ({
				value: localSelector(key),
				label,
				description,
				voices: modelVoices.map(({ id, label: voiceLabel }) => ({ value: id, label: voiceLabel })),
			})),
			voices,
			speeds,
		},
	};
}

/**
 * Bridge an ExtensionUIContext form to ACP `unstable_createElicitation`.
 *
 * `dialogOptions.signal` short-circuits the elicitation if it is already
 * aborted and races the in-flight request against the abort event. The SDK
 * exposes no `cancel_elicitation` surface for form-mode elicitations
 * (`unstable_completeElicitation` is URL-mode only), so the ACP request itself
 * keeps running on the client side until the user dismisses it — but
 * resolving the local promise unblocks the caller (matches the RPC mode
 * pattern in `requestRpcEditor`). The abort listener is removed once the
 * elicitation settles so that callers which reuse the same signal across many
 * elicitations don't accumulate listeners and trip Node's `MaxListeners`
 * warning.
 *
 * `dialogOptions.timeout` mirrors `RpcExtensionUIContext.#createDialogPromise`:
 * when the timer fires before the client responds, `onTimeout` is invoked and
 * the caller's promise resolves to the stub fallback. Late SDK responses that
 * arrive after abort/timeout — both rejections and successful `accept`s —
 * are dropped silently (no `logger.warn`) to keep operator logs clean.
 *
 * A client that rejects the request (JSON-RPC error, unrenderable schema,
 * closed transport) rejects the returned promise with that error as `cause`:
 * `undefined` means the user dismissed the form, and a failed request is not
 * a user decision.
 */
async function elicitFormFromAcpClient(
	sendFormElicitation: FormElicitationTransport,
	sessionId: string,
	method: string,
	message: string,
	properties: Record<string, ElicitationPropertySchema>,
	required: string[] | undefined,
	dialogOptions: ExtensionUIDialogOptions | undefined,
): Promise<Record<string, ElicitationContentValue> | ExtensionFormDismissal | undefined> {
	const signal = dialogOptions?.signal;
	if (signal?.aborted) {
		return undefined;
	}
	const { promise, resolve, reject } = Promise.withResolvers<CreateElicitationResponse | undefined>();
	let settled = false;
	let timeoutId: NodeJS.Timeout | undefined;
	const settle = (done: () => void) => {
		if (settled) return;
		settled = true;
		clearTimeout(timeoutId);
		signal?.removeEventListener("abort", onAbort);
		done();
	};
	const finish = (value: CreateElicitationResponse | undefined) => settle(() => resolve(value));
	const onAbort = () => finish(undefined);
	signal?.addEventListener("abort", onAbort, { once: true });
	if (dialogOptions?.timeout !== undefined) {
		timeoutId = setTimeout(() => {
			if (settled) return;
			try {
				dialogOptions.onTimeout?.();
			} catch (error) {
				// A throwing `onTimeout` must not leave the elicitation promise
				// pending — settle it via `finish` below regardless.
				logger.warn("ACP elicitation onTimeout threw", { acpSessionId: sessionId, method, error });
			}
			finish(undefined);
		}, dialogOptions.timeout);
		// A long pending timeout alone shouldn't keep the event loop alive when
		// the rest of the agent has shut down — matches `job-manager.ts` /
		// `executor.ts` timer hygiene. Connection + session lifetimes keep the
		// loop alive on the happy path.
		timeoutId.unref();
	}
	sendFormElicitation({ sessionId, message, properties, required }).then(finish, error => {
		// Caller may already have moved on via abort/timeout; suppress noise.
		if (settled) return;
		logger.warn("ACP elicitation failed", { acpSessionId: sessionId, method, error });
		const reason = error instanceof Error ? error.message : String(error);
		settle(() => reject(new Error(`ACP client failed the ${method} elicitation: ${reason}`, { cause: error })));
	});
	const response = await promise;
	if (!response) return undefined;
	if (isAcceptedElicitation(response) && response.content) return response.content;
	return response.action === "decline" ? "decline" : "cancel";
}

/**
 * Single-value elicitation for `select`/`confirm`/`input`/`editor` and plan
 * approval. A failed client request reads as no answer: these callers already
 * fail closed on `undefined` (deny, keep plan mode, skip input).
 */
async function elicitFromAcpClient(
	sendFormElicitation: FormElicitationTransport,
	sessionId: string,
	method: "select" | "confirm" | "input" | "editor",
	message: string,
	property: ElicitationPropertySchema,
	dialogOptions: ExtensionUIDialogOptions | undefined,
): Promise<ElicitationContentValue | undefined> {
	try {
		const content = await elicitFormFromAcpClient(
			sendFormElicitation,
			sessionId,
			method,
			message,
			{ value: property },
			["value"],
			dialogOptions,
		);
		return typeof content === "object" ? content.value : undefined;
	} catch {
		return undefined;
	}
}

/**
 * Property holding each "Other" choice field's free-text answer:
 * `<name>__other` ({@link OTHER_SUFFIX}), with more underscores while another
 * control already uses it.
 */
function otherProperties(form: HtmlForm): Map<ChoiceField, string> {
	const taken = new Set([...form.fields.map(field => field.name), ...form.hidden.map(([name]) => name)]);
	const properties = new Map<ChoiceField, string>();
	for (const field of form.fields) {
		if (field.kind !== "choice" || !field.other || !field.name) continue;
		let property = `${field.name}${OTHER_SUFFIX}`;
		while (taken.has(property)) property += "_";
		taken.add(property);
		properties.set(field, property);
	}
	return properties;
}

/**
 * An elicitation schema with one property per named field: radios and single
 * selects as a string enum, a lone checkbox as a boolean, checkbox groups and
 * multi-selects as an array, number inputs as numbers, other text as strings.
 * Radio and checkbox groups get an extra optional string for their free-text
 * "Other" answer ({@link otherProperties}). Preselected options and prefilled
 * text are the properties' defaults. Each `<booldeck>` card is an optional
 * boolean without a default (left unanswered, a card is skipped).
 */
function formElicitationSchema(form: HtmlForm): {
	properties: Record<string, ElicitationPropertySchema>;
	required: string[];
} {
	const questions = fieldQuestions(form);
	const others = otherProperties(form);
	const properties: Record<string, ElicitationPropertySchema> = {};
	const required: string[] = [];
	for (const field of form.fields) {
		if (!field.name) continue;
		const title = questions.get(field) ?? field.name;
		if (field.required) required.push(field.name);
		if (field.kind === "choice") {
			const options = field.options.filter(option => !option.disabled);
			const entries = options.map(option => ({
				const: option.value,
				title: spansText(option.label) || option.value,
			}));
			const checked = options.filter(option => option.checked).map(option => option.value);
			if (isArrayChoice(field)) {
				properties[field.name] = { type: "array", title, items: { anyOf: entries }, default: checked };
			} else if (field.multi) {
				// A lone checkbox renders as one box: its own label says what checking it means.
				const boxLabel = entries[0]?.title;
				properties[field.name] = {
					type: "boolean",
					title: boxLabel ?? title,
					...(boxLabel !== undefined && title !== field.name && title !== boxLabel ? { description: title } : {}),
					default: checked.length > 0,
				};
			} else {
				properties[field.name] = {
					type: "string",
					title,
					oneOf: entries,
					...(checked[0] !== undefined ? { default: checked[0] } : {}),
				};
			}
			const other = others.get(field);
			if (other !== undefined) {
				properties[other] = {
					type: "string",
					title: `${title} — ${OTHER_LABEL}`,
					description: field.multi ? "Another answer, added to those checked" : "Your own answer instead",
				};
			}
			continue;
		}
		const description = field.placeholder.trim() ? { description: field.placeholder } : {};
		if (field.type === "number" || field.type === "range") {
			const value = textValue(field, field.value);
			properties[field.name] = {
				type: "number",
				title,
				...description,
				...(field.min !== undefined ? { minimum: field.min } : {}),
				...(field.max !== undefined ? { maximum: field.max } : {}),
				...(typeof value === "number" ? { default: value } : {}),
			};
			continue;
		}
		properties[field.name] = {
			type: "string",
			title,
			...description,
			...(field.minLength !== undefined ? { minLength: field.minLength } : {}),
			...(field.maxLength !== undefined ? { maxLength: field.maxLength } : {}),
			...(field.value ? { default: field.value } : {}),
		};
	}
	for (const card of form.cards) {
		if (!card.name) continue;
		const context = cardContext(card);
		properties[card.name] = {
			type: "boolean",
			title: cardQuestion(card),
			...(context ? { description: context } : {}),
		};
	}
	return { properties, required };
}

/** Form data from an accepted elicitation of {@link formElicitationSchema}, keeping only values the form offers. */
function formDataFromElicitation(form: HtmlForm, content: Record<string, ElicitationContentValue>): HtmlFormData {
	const others = otherProperties(form);
	const data: HtmlFormData = {};
	for (const [name, value] of form.hidden) data[name] = value;
	for (const field of form.fields) {
		if (!field.name) continue;
		const value = content[field.name];
		let formValue: HtmlFormValue | undefined;
		if (field.kind === "choice") {
			const picked = new Set(
				field.options.flatMap((option, index) => {
					const chosen = Array.isArray(value)
						? value.includes(option.value)
						: typeof value === "boolean"
							? value
							: value === option.value;
					return chosen ? [index] : [];
				}),
			);
			const other = others.get(field);
			const typed = other === undefined ? undefined : content[other];
			formValue = choiceValue(field, picked, typeof typed === "string" ? typed : undefined);
		} else {
			formValue = textValue(field, value === undefined || Array.isArray(value) ? "" : String(value));
		}
		if (formValue !== undefined) data[field.name] = formValue;
	}
	for (const card of form.cards) {
		const value = card.name ? content[card.name] : undefined;
		if (typeof value === "boolean") data[card.name] = value;
	}
	return data;
}

/** Narrows a `CreateElicitationResponse` to the accepted-with-content branch; the SDK's `action: string` catch-all arm otherwise defeats literal narrowing on `action !== "accept"`. */
function isAcceptedElicitation(
	response: CreateElicitationResponse | undefined,
): response is Extract<CreateElicitationResponse, { action: "accept" }> {
	return response?.action === "accept";
}

/** The capability slice the UI context reads; a v2 client's negotiated `elicitation.form` maps onto it. */
const FORM_ELICITATION_CAPABILITIES: ClientCapabilities = { elicitation: { form: {} } };

/**
 * Decode one `askDialog` question from an accepted form. A string the client returns in the select field that is
 * not an offered label is the user's free text: clients such as JetBrains Air fold the `q<i>__other` companion into
 * the select and submit the typed answer under `q<i>`. Select texts come first, then the companion text; each
 * trimmed text is kept once. A single-select free answer is exclusive, as a companion answer always was.
 */
function decodeAskAnswer(
	question: ExtensionAskDialogQuestion,
	key: string,
	content: Record<string, ElicitationContentValue>,
): { selectedOptions: string[]; customInput: string | undefined } {
	const labels = question.options.map(option => option.label);
	const value = content[key];
	const texts: string[] = [];
	// Items are `unknown`: a client may send entries outside the declared value type.
	const addText = (candidate: unknown): void => {
		if (typeof candidate !== "string") return;
		const text = candidate.trim();
		if (text && !texts.includes(text)) texts.push(text);
	};
	const selected: string[] = [];
	if (question.multi === true) {
		if (Array.isArray(value)) {
			for (const item of value as unknown[]) {
				if (typeof item === "string" && labels.includes(item)) selected.push(item);
				else addText(item);
			}
		}
	} else if (typeof value === "string") {
		if (labels.includes(value)) selected.push(value);
		else addText(value);
	}
	addText(content[`${key}${OTHER_SUFFIX}`]);
	const customInput = texts.length > 0 ? texts.join("\n") : undefined;
	return { selectedOptions: question.multi !== true && customInput !== undefined ? [] : selected, customInput };
}

/**
 * Build an {@link ExtensionUIContext} that translates skill/extension UI
 * requests into ACP elicitations against `connection` for the session
 * returned by `getSessionId()`. Hosts supply the stable protocol handle,
 * even when an extension changes the underlying durable session.
 *
 * The non-elicitation surface (custom components, theming, terminal
 * input) remains stubbed — ACP clients render those themselves or not
 * at all. Capability gating respects the client's `initialize`
 * advertisement. With `permissions`, tool approvals go through
 * `session/request_permission` (see {@link createAcpApprove}) for every
 * client, with or without form elicitation.
 */
export function createAcpExtensionUiContext(
	connection: AgentSideConnection,
	getSessionId: () => string,
	clientCapabilities: ClientCapabilities | undefined,
	track: InteractionTracker = run => run(),
	sendFormElicitation: FormElicitationTransport = request => sendV1FormElicitation(connection, request),
	permissions?: AcpApprovePermissions,
): ExtensionUIContext {
	const elicit = (...args: Parameters<typeof elicitFromAcpClient>) => track(() => elicitFromAcpClient(...args));
	const supportsForm = clientCapabilities?.elicitation?.form != null;
	/** An HTML form as one ACP form elicitation: its data, the client's explicit decline or cancel, or `undefined` once aborted. */
	const formFromAcpClient = async (
		html: string,
		dialogOptions: ExtensionUIDialogOptions | undefined,
	): Promise<ExtensionFormDialogResult | ExtensionFormDismissal | undefined> => {
		const form = parseHtmlForm(html);
		const { properties, required } = formElicitationSchema(form);
		let timedOut = false;
		const content = await track(() =>
			elicitFormFromAcpClient(
				sendFormElicitation,
				getSessionId(),
				"formDialog",
				// Section titles and captions already title the field properties ({@link formContext}).
				formContext(form).join("\n\n") || "Fill in the form",
				properties,
				required.length > 0 ? required : undefined,
				{
					...dialogOptions,
					onTimeout: () => {
						timedOut = true;
						dialogOptions?.onTimeout?.();
					},
				},
			),
		);
		if (timedOut) return { data: defaultFormData(form), timedOut: true };
		if (typeof content !== "object") return content;
		return { data: formDataFromElicitation(form, content) };
	};
	return {
		supportsEditor: false,
		...(permissions
			? {
					approve: createAcpApprove(permissions, track),
				}
			: {}),
		select: async (title, options, dialogOptions) => {
			if (!supportsForm) return undefined;
			const value = await elicit(
				sendFormElicitation,
				getSessionId(),
				"select",
				title,
				{ type: "string", enum: options.map(getExtensionUISelectOptionLabel) },
				dialogOptions,
			);
			return typeof value === "string" ? value : undefined;
		},
		confirm: async (title, message, dialogOptions) => {
			if (!supportsForm) return false;
			const value = await elicit(
				sendFormElicitation,
				getSessionId(),
				"confirm",
				message.trim().length > 0 ? `${title}\n\n${message}` : title,
				{ type: "boolean" },
				dialogOptions,
			);
			return typeof value === "boolean" ? value : false;
		},
		input: async (title, placeholder, dialogOptions) => {
			// ACP form-mode elicitation has no masked/password field and the ACP spec
			// forbids falling back to form mode for secrets or credentials.
			if (!supportsForm || dialogOptions?.secret) return undefined;
			const value = await elicit(
				sendFormElicitation,
				getSessionId(),
				"input",
				title,
				// ACP's `StringPropertySchema` has no `placeholder` field, so we
				// surface the placeholder text as `description` — the closest
				// semantic field a client can render alongside the input.
				// Empty / whitespace-only placeholders are treated as absent.
				{ type: "string", ...(placeholder?.trim() ? { description: placeholder } : {}) },
				dialogOptions,
			);
			return typeof value === "string" ? value : undefined;
		},
		askDialog: async (questions, dialogOptions) => {
			if (!supportsForm) return undefined;
			const properties: Record<string, ElicitationPropertySchema> = {};
			for (const [index, question] of questions.entries()) {
				const key = `q${index}`;
				// `const` stays the raw label (answers and `default` match on it); only
				// `title` carries the "(Recommended)" badge so every client shows it.
				const entries = question.options.map((option, optionIndex) => ({
					const: option.label,
					title: recommendedOptionLabel(option.label, optionIndex === question.recommended),
					...(option.description?.trim() ? { description: option.description.trim() } : {}),
				}));
				const description = question.header?.trim();
				if (entries.length > 0) {
					if (question.multi === true) {
						properties[key] = {
							type: "array",
							title: question.question,
							...(description ? { description } : {}),
							items: { anyOf: entries },
						};
					} else {
						const recommended = question.recommended;
						properties[key] = {
							type: "string",
							title: question.question,
							...(description ? { description } : {}),
							oneOf: entries,
							...(recommended !== undefined && recommended >= 0 && recommended < question.options.length
								? { default: question.options[recommended].label }
								: {}),
						};
					}
				}
				properties[`${key}${OTHER_SUFFIX}`] = { type: "string", title: OTHER_OPTION };
			}

			let timedOut = false;
			const content = await track(() =>
				elicitFormFromAcpClient(
					sendFormElicitation,
					getSessionId(),
					"askDialog",
					questions.length === 1 ? questions[0].question : `Answer ${questions.length} questions`,
					properties,
					undefined,
					{
						...dialogOptions,
						onTimeout: () => {
							timedOut = true;
							dialogOptions?.onTimeout?.();
						},
					},
				),
			);
			if (timedOut) return timedOutAskDialogResult(questions);
			if (typeof content !== "object") return undefined;

			return {
				kind: "submit",
				results: questions.map((question, index) => ({
					id: question.id,
					question: question.question,
					options: question.options.map(option => option.label),
					multi: question.multi ?? false,
					...decodeAskAnswer(question, `q${index}`, content),
				})),
			};
		},
		formDialog: supportsForm
			? async (html, dialogOptions) => {
					const answer = await formFromAcpClient(html, dialogOptions);
					return typeof answer === "string" ? undefined : answer;
				}
			: undefined,
		declinableFormDialog: supportsForm
			? async (html, dialogOptions) => (await formFromAcpClient(html, dialogOptions)) ?? "cancel"
			: undefined,
		notify: (message, type) => {
			logger.debug("ACP extension notification", { message, type });
		},
		onTerminalInput: () => () => {},
		rerenderMessage: () => {},
		refreshTranscript: () => {},
		getLinkClicksAvailable: () => false,
		setStatus: () => {},
		setWorkingMessage: () => {},
		setWidget: () => {},
		setFooter: () => {},
		setHeader: () => {},
		setTitle: () => {},
		custom: async () => undefined as never,
		pasteToEditor: () => {},
		setEditorText: () => {},
		getEditorText: () => "",
		editor: async (title, prefill, dialogOptions) => {
			if (!supportsForm) return undefined;
			const value = await elicit(
				sendFormElicitation,
				getSessionId(),
				"editor",
				title,
				{ type: "string", ...(prefill ? { default: prefill } : {}) },
				dialogOptions,
			);
			return typeof value === "string" ? value : undefined;
		},
		addAutocompleteProvider: () => {},
		get theme() {
			return extensionTheme(currentTheme());
		},
		getAllThemes: async () => [],
		getTheme: async () => undefined,
		setTheme: async () => ({ success: false, error: "Theme changes are unavailable in ACP mode" }),
		getToolsExpanded: () => false,
		setToolsExpanded: () => {},
	};
}

interface ClosingSession {
	record: ManagedSessionRecord;
	/**
	 * Runs the close once; later calls (and calls while it runs) await the same close. `disposal` marks the agent's
	 * own dispose, which like `dispose()` of a registered session does not wait for the client to take queued frames.
	 */
	start(disposal?: { reason?: postmortem.Reason }): Promise<void>;
}

export class AcpAgent implements Agent {
	#connection: AgentSideConnection;
	#initialSession: AgentSession | undefined;
	#createSession: CreateAcpSession;
	#sessions = new Map<string, ManagedSessionRecord>();
	/**
	 * Sessions on their way out: the record is no longer registered, but its updates keep the surface's ordered path.
	 * A close that has not started yet (a deleted session whose turn is still finishing) waits here for `start`.
	 */
	#closing = new Map<string, ClosingSession>();
	/** Tail of the queued operations per lock key ({@link AcpAgent.#serialize}). */
	#operations = new Map<string, Promise<void>>();
	#disposePromise: Promise<void> | undefined;
	#cleanupRegistered = false;
	#clientCapabilities: ClientCapabilities | undefined;
	/** The client negotiated `elicitation.form` (either protocol version); gates every interactive consumer. */
	#supportsFormElicitation = false;
	/** Client re-asserts its stored config choices on every prompt (JetBrains); see `AcpGoalActor.isStaleClientReassert`. */
	#clientPinsConfigOptions = false;
	/** v1 client is IntelliJ: `_session/steering` keeps its `injected` | `startedNewTurn` contract instead of `promptRequired`. */
	#clientIsIntelliJ = false;
	#cancelCleanupTimeoutMs = ACP_CANCEL_CLEANUP_TIMEOUT_MS;
	#blobs = new BlobStore(getBlobsDir());
	#host: AcpSurfaceHost;
	/** Per-connection protocol surface for the core's version-agnostic paths; v1 until `initialize` selects one. */
	#surface: AcpSurface;
	#surfaceV1: AcpSurface<AcpWireV1>;
	#foregroundTurns = new WeakMap<ForegroundWork, PromptTurnState>();
	#surfaceV2: AcpSurface<AcpWireV2>;
	#v2ClientCapabilities: v2.ClientCapabilities | undefined;

	/** The one send funnel for core-built v1 notifications; the surface sends or converts them. */
	#emit(notification: SessionNotification, source?: AcpEmitSource): Promise<void> {
		return this.#surface.emit(notification.sessionId, notification, source);
	}

	constructor(connection: AgentSideConnection, createSession: CreateAcpSession, initialSession?: AgentSession) {
		this.#connection = connection;
		this.#initialSession = initialSession;
		this.#createSession = createSession;
		this.#host = {
			connection,
			blobs: this.#blobs,
			throwIfRecordClosed: record => this.#throwIfRecordClosed(record),
			convertPromptBlocks: blocks => this.#convertPromptBlocks(blocks),
			trackForegroundEvent: (record, event) => this.#trackPromptEvent(record, event),
			runPromptOrCommand: (record, text, images, options) => this.#runPromptOrCommand(record, text, images, options),
			awaitSteeredBuiltins: (record, work, deferToWaiter) => this.#awaitSteeredBuiltins(record, work, deferToWaiter),
			recordFor: sessionId => this.#sessions.get(sessionId) ?? this.#closing.get(sessionId)?.record,
			buildAvailableCommands: record => this.#buildAvailableCommands(record.session),
			waitForUpdateDeliveries: record => this.#waitForUpdateDeliveries(record),
			isGoalCommand: (record, blocks) =>
				isGoalBuiltin(resolveBuiltin(record.session, this.#convertPromptBlocks(blocks).text)),
			runGoalCommandInside: async (record, turn, blocks, modeGeneration) => {
				const { text, images } = this.#convertPromptBlocks(blocks);
				const builtin = resolveBuiltin(record.session, text);
				if (builtin) {
					await this.#runSteeredBuiltin(record, turn, builtin, images, record.goal.reserveCommand(modeGeneration));
				}
			},
			dropWaitingInput: record => this.#dropWaitingInput(record),
			beginCancelCleanup: (record, work) => this.#beginCancelCleanup(record, work),
			closeSession: (sessionId, record) => this.#closeManagedSession(sessionId, record),
			buildConfigOptions: record => this.#buildConfigOptions(record),
			buildModeState: record => this.#buildModeState(record),
		};
		this.#surfaceV1 = new AcpSurfaceV1(this.#host);
		this.#surfaceV2 = new AcpSurfaceV2(this.#host);
		this.#surface = this.#surfaceV1;
	}

	setCancelCleanupTimeoutForTesting(timeoutMs: number): void {
		this.#cancelCleanupTimeoutMs = Math.max(1, timeoutMs);
	}

	async initialize(params: InitializeRequest): Promise<InitializeResponse> {
		this.#registerConnectionCleanup();
		this.#clientCapabilities = params.clientCapabilities;
		this.#supportsFormElicitation = params.clientCapabilities?.elicitation?.form != null;
		const isIntelliJClient = isJetBrainsClient(params.clientInfo);
		this.#clientPinsConfigOptions = isIntelliJClient;
		this.#clientIsIntelliJ = isIntelliJClient;
		// The v1 `initialize` handler: it always selects the v1 surface.
		this.#surface = this.#surfaceV1;
		return this.#surfaceV1.initializeResponse(params);
	}

	async authenticate(params: AuthenticateRequest): Promise<AuthenticateResponse> {
		// ACP spec: `methodId` must be one of the methods advertised by `initialize`.
		// Reject anything else so malformed clients fail fast rather than appearing
		// authenticated and surfacing a downstream model failure later.
		const validMethods = this.#surfaceV1.validAuthMethodIds(this.#clientCapabilities);
		if (!validMethods.includes(params.methodId)) {
			throw new Error(`Unknown ACP auth method: ${params.methodId}`);
		}
		return {};
	}

	async newSession(params: NewSessionRequest): Promise<NewSessionResponse> {
		this.#assertAbsoluteCwd(params.cwd);
		const record = await this.#createNewSessionRecord(params.cwd, params.mcpServers);
		await record.session.modelRegistry.awaitBackgroundRefresh();
		const response: NewSessionResponse = {
			sessionId: record.protocolSessionId,
			...(await this.#surfaceV1.sessionSetupResponse(record, "new")),
		};
		this.#scheduleBootstrapUpdates(record.protocolSessionId);
		return response;
	}

	async loadSession(params: LoadSessionRequest): Promise<LoadSessionResponse> {
		this.#assertAbsoluteCwd(params.cwd);
		const record = await this.#loadManagedSession(params.sessionId, params.cwd, params.mcpServers);
		await this.#surface.replay(record);
		await record.session.modelRegistry.awaitBackgroundRefresh();
		const response: LoadSessionResponse = await this.#surfaceV1.sessionSetupResponse(record, "load");
		this.#scheduleBootstrapUpdates(record.protocolSessionId);
		return response;
	}

	async listSessions(params: ListSessionsRequest): Promise<ListSessionsResponse> {
		if (params.cwd) {
			this.#assertAbsoluteCwd(params.cwd);
		}
		for (const record of this.#sessions.values()) {
			await record.session.sessionManager.flush();
		}
		// An unprompted session/new stub is not history; load by id still finds it.
		const sessions = (await this.#asThreads(await this.#listStoredSessions(params.cwd ?? undefined))).filter(
			session => !isEmptySession(session),
		);
		const offset = this.#parseCursor(params.cursor ?? undefined);
		const paged = sessions.slice(offset, offset + SESSION_PAGE_SIZE);
		const nextOffset = offset + paged.length;
		return {
			sessions: paged.map(session => this.#toSessionInfo(session)),
			nextCursor: nextOffset < sessions.length ? String(nextOffset) : undefined,
		};
	}

	async resumeSession(params: ResumeSessionRequest): Promise<ResumeSessionResponse> {
		this.#assertAbsoluteCwd(params.cwd);
		const record = await this.#loadManagedSession(params.sessionId, params.cwd, params.mcpServers ?? []);
		await record.session.modelRegistry.awaitBackgroundRefresh();
		const response: ResumeSessionResponse = await this.#surfaceV1.sessionSetupResponse(record, "resume");
		this.#scheduleBootstrapUpdates(record.protocolSessionId);
		return response;
	}

	async unstable_forkSession(params: ForkSessionRequest): Promise<ForkSessionResponse> {
		this.#assertAbsoluteCwd(params.cwd);
		const record = await this.#forkManagedSession(params);
		await record.session.modelRegistry.awaitBackgroundRefresh();
		const response: ForkSessionResponse = {
			sessionId: record.protocolSessionId,
			...(await this.#surfaceV1.sessionSetupResponse(record, "fork")),
		};
		this.#scheduleBootstrapUpdates(record.protocolSessionId);
		return response;
	}

	async closeSession(params: CloseSessionRequest): Promise<CloseSessionResponse> {
		const record = this.#sessions.get(params.sessionId);
		if (record) {
			// The client discarded this thread: a never-prompted stub goes with it. Connection
			// teardown keeps it, since clients restore their last open thread id on restart.
			record.session.sessionManager.dropOnCloseIfEmpty();
			await this.#closeManagedSession(params.sessionId, record);
		} else {
			// A repeated close answers once the running one is done, so its response cannot overtake the session's
			// last updates; a close still pending (deleted session) starts now.
			await this.#closing.get(params.sessionId)?.start();
		}
		return {};
	}

	/**
	 * Protocol v2 handler over the same core. `initialize` selects the v2 surface. v2 installs no fs/terminal
	 * client capability (permission only), so `#clientCapabilities` stays unset; `_session/steering` is not routed.
	 */
	get v2Handler(): AgentV2 {
		return {
			initialize: params => {
				this.#registerConnectionCleanup();
				this.#clientCapabilities = undefined;
				this.#v2ClientCapabilities = params.capabilities;
				this.#supportsFormElicitation = params.capabilities?.elicitation?.form != null;
				this.#clientPinsConfigOptions = false;
				this.#clientIsIntelliJ = false;
				this.#surface = this.#surfaceV2;
				return this.#surfaceV2.initializeResponse(params);
			},
			login: params => {
				if (!this.#surfaceV2.validAuthMethodIds(this.#v2ClientCapabilities).includes(params.methodId)) {
					throw RequestError.invalidParams(undefined, `Unknown ACP auth method: ${params.methodId}`);
				}
				return {};
			},
			// Credentials are shared with every omp surface; logout must not touch them.
			logout: () => ({ _meta: { omp: { credentialsRetained: true } } }),
			newSession: async params => {
				this.#assertAbsoluteCwd(params.cwd);
				const record = await this.#createNewSessionRecord(params.cwd, toV1McpServers(params.mcpServers));
				await record.session.modelRegistry.awaitBackgroundRefresh();
				const setup = await this.#surfaceV2.sessionSetupResponse(record, "new");
				this.#scheduleBootstrapUpdates(record.protocolSessionId);
				return { sessionId: record.protocolSessionId, ...setup };
			},
			listSessions: params => this.listSessions({ cwd: params.cwd, cursor: params.cursor }),
			resumeSession: async params => {
				this.#assertAbsoluteCwd(params.cwd);
				const record = await this.#loadManagedSession(
					params.sessionId,
					params.cwd,
					toV1McpServers(params.mcpServers),
				);
				await this.#surfaceV2.replay(record, params.replayFrom);
				await record.session.modelRegistry.awaitBackgroundRefresh();
				const setup = await this.#surfaceV2.sessionSetupResponse(record, "resume");
				this.#scheduleBootstrapUpdates(record.protocolSessionId);
				return setup;
			},
			closeSession: params => this.closeSession(params),
			setSessionConfigOption: async params => {
				const response = await this.setSessionConfigOption({
					sessionId: params.sessionId,
					configId: params.configId,
					value: params.value,
				});
				return { configOptions: convertConfigOptionsToV2(response.configOptions) };
			},
			prompt: params => {
				rejectBatchedPrompt();
				const record = this.#getSessionRecord(params.sessionId);
				this.#activateLifetimeUpdates(record);
				return this.#surfaceV2.admitPrompt(record, params);
			},
			cancel: params => this.cancel(params),
			extMethod: (method, params) => {
				if (method === SESSION_STEERING_METHOD) throw RequestError.methodNotFound(method);
				return this.extMethod(method, params);
			},
		};
	}

	async setSessionTitle(params: SetSessionTitleRequest): Promise<SetSessionTitleResponse> {
		if (typeof params?.sessionId !== "string") {
			throw RequestError.invalidParams(undefined, "Session ID must be a string.");
		}
		if (typeof params.title !== "string") {
			throw RequestError.invalidParams(undefined, "Title must be a string.");
		}
		const title = SessionManager.normalizeSessionTitle(params.title);
		if (!title) throw RequestError.invalidParams(undefined, "Title must not be empty.");
		if (!titleFitsSessionSlot(title, "user", new Date().toISOString())) {
			throw RequestError.invalidParams(undefined, "Title is too long to store in session metadata.");
		}

		const { sessionId } = params;
		const open = this.#sessions.get(sessionId);
		if (open && !open.closedError) return await this.#setOpenSessionTitle(open, title);
		return await this.#withStoredSession(sessionId, undefined, async stored => {
			// Any record still registered owns the session's writer, even one waiting to close. A deleted session's record
			// already moved on to an empty successor, so a closing record counts only for the session it has open.
			const writer =
				this.#sessions.get(sessionId) ??
				Array.from(this.#sessions.values()).find(record => record.session.sessionId === stored.id) ??
				Array.from(this.#closing.values()).find(entry => entry.record.session.sessionId === stored.id)?.record;
			if (writer) return await this.#setOpenSessionTitle(writer, title);
			const renamed = await SessionManager.renameSessionTitle(stored.path, title, { cwd: stored.cwd });
			if (renamed === null) throw RequestError.internalError(undefined, "Session title could not be safely saved.");
			return { title: renamed };
		});
	}

	async #setOpenSessionTitle(record: ManagedSessionRecord, title: string): Promise<SetSessionTitleResponse> {
		const manager = record.session.sessionManager;
		if (manager.isOwnedElsewhere()) {
			throw RequestError.internalError(undefined, "Another omp process has this session open.");
		}
		// A conversation an extension just started may have no file yet.
		await manager.ensureOnDisk();
		this.#activateLifetimeUpdates(record);
		if (!manager.isSessionConfirmedOnDisk() || !(await manager.setSessionName(title, "user"))) {
			throw RequestError.internalError(undefined, "Session title could not be safely saved.");
		}
		return { title };
	}

	async setSessionMode(params: SetSessionModeRequest): Promise<SetSessionModeResponse> {
		const record = this.#getSessionRecord(params.sessionId);
		await record.goal.explicitModeChange(this.#modeTransition(record, params.modeId));
		return {};
	}

	async setSessionConfigOption(params: SetSessionConfigOptionRequest): Promise<SetSessionConfigOptionResponse> {
		const record = this.#getSessionRecord(params.sessionId);
		if (typeof params.value === "boolean") {
			throw new Error(`Unsupported boolean ACP config option: ${params.configId}`);
		}

		if (params.configId === MODE_CONFIG_ID) {
			await record.goal.explicitModeChange(this.#modeTransition(record, params.value));
			return { configOptions: this.#buildConfigOptions(record) };
		}
		if (!record.goal.isStaleClientReassert(params.configId, params.value)) {
			switch (params.configId) {
				case MODEL_CONFIG_ID:
					await this.#setModelById(record.session, params.value);
					break;
				case THINKING_CONFIG_ID:
					this.#setThinkingLevelById(record.session, params.value);
					break;
				default:
					throw new Error(`Unknown ACP config option: ${params.configId}`);
			}
		}
		if (!record.lifetimeUpdatesReady) {
			// Before lifetime delivery is ready, explicit client requests still
			// receive their config update here. Once ready, the model/thinking
			// event supplies that update without a duplicate push.
			await this.#pushConfigOptionUpdate(record);
		}
		return { configOptions: this.#buildConfigOptions(record) };
	}

	async prompt(params: PromptRequest): Promise<PromptResponse> {
		const record = this.#getSessionRecord(params.sessionId);
		this.#activateLifetimeUpdates(record);
		return await this.#surfaceV1.admitPrompt(record, params);
	}

	#throwIfRecordClosed(record: ManagedSessionRecord): void {
		if (record.closedError) {
			throw record.closedError;
		}
	}

	#trackPromptEvent(record: ManagedSessionRecord, event: AgentSessionEvent): void {
		const token = Symbol("acp-prompt-event");
		const handling = this.#handlePromptEvent(record, event, token).catch((error: unknown) => {
			logger.warn("ACP prompt event handler failed", { error });
		});
		record.promptEventHandlers.set(token, handling);
		void handling.finally(() => {
			record.promptEventHandlers.delete(token);
		});
	}

	async #waitForPromptEventHandlers(record: ManagedSessionRecord): Promise<void> {
		while (record.promptEventHandlers.size > 0) {
			await Promise.allSettled(Array.from(record.promptEventHandlers.values()));
		}
	}

	/** {@link #waitForPromptEventHandlers} minus the caller's own handler, so the finishing handler never waits on itself. */
	async #waitForOtherPromptEventHandlers(record: ManagedSessionRecord, token: symbol): Promise<void> {
		for (;;) {
			const others: Promise<void>[] = [];
			for (const [key, handler] of record.promptEventHandlers) {
				if (key !== token) others.push(handler);
			}
			if (others.length === 0) return;
			await Promise.allSettled(others);
		}
	}

	/**
	 * Whether `work` may still send a frame: it is the foreground and a cancel has not given up on
	 * its accepted deliveries. Check right before each send; nothing may be awaited in between.
	 */
	#canDeliver(record: ManagedSessionRecord, work: ForegroundWork): boolean {
		return !work.deliveryExpired && this.#surface.acceptsUpdates(record, work);
	}

	/**
	 * Run one slash-command delivery as an in-flight turn delivery: a cancel arriving while it is
	 * pending waits for it before the prompt response, as for a streamed event's frames.
	 */
	async #trackCommandDelivery(record: ManagedSessionRecord, send: () => Promise<void>): Promise<void> {
		const token = Symbol("acp-command-delivery");
		const delivery = send();
		record.promptEventHandlers.set(
			token,
			delivery.catch(() => undefined),
		);
		try {
			await delivery;
		} finally {
			record.promptEventHandlers.delete(token);
		}
	}

	#trackExtensionUserMessage(record: ManagedSessionRecord, task: Promise<void>): void {
		const tracked = task.catch((error: unknown) => {
			logger.warn("ACP extension sendUserMessage failed", { error });
		});
		record.extensionUserMessageTasks.add(tracked);
		void tracked.finally(() => {
			record.extensionUserMessageTasks.delete(tracked);
		});
	}

	async #waitForExtensionUserMessages(
		record: ManagedSessionRecord,
		baseline: ReadonlySet<Promise<void>>,
	): Promise<void> {
		while (true) {
			const pending = Array.from(record.extensionUserMessageTasks).filter(task => !baseline.has(task));
			if (pending.length === 0) {
				return;
			}
			await Promise.allSettled(pending);
		}
	}

	/**
	 * The open prompt turn: v1's `promptTurn`, or for v2 a view of `record.foreground` that is
	 * settled as soon as the foreground ended. One stable object per work, so identity checks hold.
	 */
	#turnOf(record: ManagedSessionRecord): PromptTurnState | undefined {
		if (record.promptTurn) return record.promptTurn;
		const work = record.foreground;
		if (!work) return undefined;
		let turn = this.#foregroundTurns.get(work);
		if (!turn) {
			turn = {
				work,
				get settled() {
					return record.foreground !== work;
				},
				resolve: () => {},
				reject: () => {},
				promise: Promise.resolve({ stopReason: "end_turn" }),
			};
			this.#foregroundTurns.set(work, turn);
		}
		return turn;
	}

	/**
	 * Text-mode slash-command runtime for a command running inside `turn` (the
	 * prompt's own command or a steered one). Output after `turn` was cancelled
	 * or finished is dropped: it would land as a stray chunk outside any reply.
	 * `goalCommand` is the admission of a `/goal` or `/guided-goal`; other commands have none.
	 */
	#buildSlashCommandRuntime(
		record: ManagedSessionRecord,
		turn: PromptTurnState | undefined,
		goalCommand?: AcpGoalCommandAdmission,
	): SlashCommandRuntime {
		return {
			...(goalCommand && {
				runGoalCommand: async args => {
					const result = await record.goal.runCommand(goalCommand, args);
					await record.goal.syncAgentModeChange();
					return result;
				},
				startGuidedGoal: async initial => {
					const kickoff = await record.goal.startGuided(goalCommand, initial);
					await record.goal.syncAgentModeChange();
					return kickoff;
				},
			}),
			session: record.session,
			sessionManager: record.session.sessionManager,
			settings: record.session.settings,
			cwd: record.session.sessionManager.getCwd(),
			signal: turn?.work.abortController.signal,
			output: async output => {
				if (turn?.settled || turn?.work.cancelRequested || (turn && !this.#canDeliver(record, turn.work))) return;
				await this.#emitCommandOutput(record, output);
			},
			refreshCommands: () => this.#trackCommandDelivery(record, () => this.#emitAvailableCommandsUpdate(record)),
			reloadPlugins: restartExtensions =>
				record.session.reloadSources(restartExtensions && record.extensionsConfigured, {
					refreshCommands: () =>
						this.#trackCommandDelivery(record, () => this.#emitAvailableCommandsUpdate(record)),
				}),
			// `/mcp reauth` writes config-file credentials: reconnect the live
			// manager's entry (with its client-supplied auth surface cleared, a
			// pending automatic attempt superseded, and a name-collision with a
			// config file entry left alone) via the shared engine helper.
			reconnectMcpServer: async (name, selected) => {
				const state = await reconnectMcpManagerServer(record.mcpManager, name, selected);
				// The tools-changed callback that fired during the reconnect only
				// *enqueued* the session refresh onto `record.mcpRefreshChain` —
				// resolving here without awaiting it would let the reauth prompt
				// report success (and the client's next prompt start) while the
				// recovered tools are still unbound, and a refresh failure would
				// surface only in the log behind the success message. The chain's
				// own catch logs such a failure; here it just orders completion.
				if (state) await record.mcpRefreshChain;
				return state;
			},
			// ACP-declared servers (`session/new` `mcpServers`) live in this
			// manager, in no writable config file; `/mcp` lookups must consult it.
			mcpManager: record.mcpManager,
			endSessionAfterTurn: () => this.#endSessionAfterTurn(record, turn),
			// `/plan` switches the same session mode the client's mode selector does.
			setPlanMode: async enabled => {
				await this.setSessionMode({
					sessionId: record.protocolSessionId,
					modeId: enabled ? ACP_PLAN_MODE_ID : ACP_DEFAULT_MODE_ID,
				});
			},
			keepTurnOpenUntilIdle: async () => {
				await record.session.waitForIdle();
				// `AgentSession.#emit()` does not await listeners, so the retried
				// turn's `agent_end` handler — which emits the trailing chunks and
				// end-of-turn updates — can still be in flight once the session is
				// idle. Drain the tracked handlers too, or the prompt response can
				// overtake its own updates. Same pairing as the `!agentInvoked`
				// path in #runPromptOrCommand.
				await this.#waitForPromptEventHandlers(record);
			},
			notifyConfigChanged: async options => {
				// Once lifetime delivery is ready, model/thinking events already
				// push the config update. Keep the pre-bootstrap explicit path.
				if (options?.handledBySessionEvent && record.lifetimeUpdatesReady) {
					await this.#waitForPromptEventHandlers(record);
					return;
				}
				await this.#trackCommandDelivery(record, () => this.#pushConfigOptionUpdate(record));
			},
		};
	}

	/** Snapshot of the update handlers in flight now; later handlers are not waited on. */
	async #waitForUpdateDeliveries(record: ManagedSessionRecord): Promise<void> {
		await Promise.allSettled(Array.from(record.promptEventHandlers.values()));
	}

	async #runPromptOrCommand(
		record: ManagedSessionRecord,
		text: string,
		images: AgentImageContent[],
		options: PromptOrCommandOptions,
	): Promise<void> {
		const builtin = resolveBuiltin(record.session, text);
		if (builtin && isGoalBuiltin(builtin)) return await this.#runGoalCommandPrompt(record, builtin, images, options);
		const promptTurn = this.#turnOf(record);
		// A locally handled command must not end foreground work that is not its own.
		const ownsForeground = options.ownsForeground !== false;
		const onSubmissionOutcome = singleShotOutcome(options.onSubmissionOutcome);
		const skillResult = await this.#tryRunSkillCommand(record, text, images, onSubmissionOutcome);
		if (skillResult || promptTurn?.work.cancelRequested) {
			// A Stop before `session.prompt` registered an outcome: settle the admission as dropped.
			if (!skillResult) onSubmissionOutcome?.({ kind: "dropped" });
			return;
		}

		// A builtin answers as a command up front; a Stop while it runs ends the turn but never re-reports the submission.
		if (builtin) onSubmissionOutcome?.({ kind: "command" });
		const builtinResult = builtin ? await this.#runBuiltin(record, promptTurn, builtin, false) : false;
		if (builtinResult === undefined) return;
		if (promptTurn?.work.cancelRequested) return;
		if (builtinResult !== false) {
			if ("prompt" in builtinResult) {
				const residualBaseline = new Set(record.extensionUserMessageTasks);
				const residualAgentInvoked = await record.session.prompt(builtinResult.prompt, {
					images,
					streamingBehavior: "steer",
				});
				// A residual prompt can itself resolve locally (extension command,
				// custom-TS command, file prompt template). No agent turn means no
				// `agent_end`, so the prompt turn must be settled here — same pairing
				// as the plain-prompt `!agentInvoked` path below — or the ACP
				// `session/prompt` request never resolves (#9206).
				if (!residualAgentInvoked) {
					await this.#waitForExtensionUserMessages(record, residualBaseline);
					await this.#waitForPromptEventHandlers(record);
					if (!ownsForeground) return;
					if (!(await this.#awaitSteeredBuiltins(record, promptTurn?.work, true))) return;
					this.#finishPrompt(record, { stopReason: "end_turn" });
				}
				return;
			}
			// Built-in commands (`/compact`, `/model`, …) never emit `agent_end`,
			// so report the context they changed here.
			await this.#emitUsageUpdate(record);
			if (!ownsForeground) return;
			if (!(await this.#awaitSteeredBuiltins(record, promptTurn?.work, true))) return;
			this.#finishPrompt(record, {
				stopReason: "end_turn",
				usage: buildTurnUsage(
					promptTurn?.work ??
						createForegroundWork(
							"prompt",
							cloneUsageStatistics(record.session.sessionManager.getUsageStatistics()),
						),
					record.session.sessionManager.getUsageStatistics(),
				),
			});
			return;
		}

		// Goal mode: the first ordinary prompt is the objective; a paused goal still
		// selected resumes with this prompt as guidance. Registered commands run as
		// commands and leave goal mode armed.
		let admission: AcpPromptAdmission | undefined;
		if (!record.session.isRegisteredPromptCommand(text)) {
			admission = await this.#admitGoalPrompt(record, text);
		}
		// Last synchronous gate: no Stop, mode change, session change or transcript switch since
		// admission. Nothing may be awaited between this check and `session.prompt`. A refused
		// prompt finishes as a Stop's cancelled prompt does (a Stop already answered the client),
		// and only while this turn still owns the slot: the next queued prompt may hold it.
		const confirmed = admission ? admission.confirm() : true;
		if (!confirmed || promptTurn?.work.cancelRequested || this.#isClosed(record)) {
			if (promptTurn && this.#turnOf(record) === promptTurn && !promptTurn.settled) {
				this.#finishPrompt(record, { stopReason: "cancelled" });
			}
			onSubmissionOutcome?.({ kind: "dropped" });
			return;
		}
		const extensionPromptBaseline = new Set(record.extensionUserMessageTasks);
		// An autonomous turn (todo reminder, async-job wake) streams without an
		// owning promptTurn. Steer into it instead of failing busy: the ACP turn then
		// stays open until that turn and the queued-message drain settle.
		const agentInvoked = await record.session.prompt(text, {
			images,
			streamingBehavior: "steer",
			...(onSubmissionOutcome ? { onSubmissionOutcome } : {}),
		});
		// Extension and custom-TS commands are handled locally inside session.prompt().
		// An ACP extension command can still call pi.sendUserMessage(), which starts
		// an async nested prompt through the extension runtime. Keep the ACP turn
		// subscribed until those scheduled prompts and their event handlers drain;
		// only then is `false` proof that the slash command was purely local.
		if (!agentInvoked) {
			await this.#waitForExtensionUserMessages(record, extensionPromptBaseline);
			await this.#waitForPromptEventHandlers(record);
			if (!ownsForeground) return;
			if (!(await this.#awaitSteeredBuiltins(record, promptTurn?.work, true))) return;
			this.#finishPrompt(record, { stopReason: "end_turn" });
		}
	}

	/**
	 * Run a `/goal` or `/guided-goal` sent as a prompt. Its admission is reserved here, before the command waits for
	 * anything, so a Stop or mode change that overtakes it wins.
	 */
	async #runGoalCommandPrompt(
		record: ManagedSessionRecord,
		builtin: ResolvedAcpBuiltinSlashCommand,
		images: AgentImageContent[],
		options: PromptOrCommandOptions,
	): Promise<void> {
		const promptTurn = this.#turnOf(record);
		const ownsForeground = options.ownsForeground !== false;
		const goalCommand = record.goal.reserveCommand(options.modeGeneration, options.cancellation?.cancelled);
		// Nothing sent later may start, and an open run must not go idle, before the command's first turn has its place.
		const releaseFirstTurn = record.inputs.holdFirstTurn();
		let heldUntilEnd = false;
		try {
			options.onSubmissionOutcome?.({ kind: "command" });
			const result = await this.#runBuiltin(record, promptTurn, builtin, false, goalCommand);
			if (!result || !promptTurn || promptTurn.work.cancelRequested) return;
			if ("prompt" in result) {
				const baseline = new Set(record.extensionUserMessageTasks);
				const { admitted, run } = await this.#submitGoalPrompt(
					record,
					goalCommand,
					result.prompt,
					images,
					releaseFirstTurn,
				);
				const answered = admitted ? await run : "withdrawn";
				if (answered === "withdrawn" && !goalCommand.superseded) {
					if (ownsForeground && record.inputs.hasWorkInput) {
						// What waited behind it goes on inside this prompt.
						releaseFirstTurn();
						await this.#finishPromptWhenQuiescent(record, promptTurn.work, Symbol("acp-goal-command"));
					} else if (ownsForeground && this.#turnOf(record) === promptTurn && !promptTurn.settled) {
						this.#finishPrompt(record, { stopReason: "cancelled" });
					} else {
						logger.debug("ACP goal prompt dropped: a Stop or mode change overtook it", {
							sessionId: record.protocolSessionId,
						});
					}
					return;
				}
				// An agent turn ends the prompt with its own `agent_end`; an objective naming a local command has none, nor
				// has one a later goal command withdrew. That command may run its turn inside this prompt.
				if (answered === true) return;
				// Before the waits: the event handler of a later command's turn may itself be waiting for this release.
				releaseFirstTurn();
				await this.#waitForExtensionUserMessages(record, baseline);
				await this.#waitForPromptEventHandlers(record);
			} else {
				// No turn of its own reports the context the command may have changed.
				await this.#emitUsageUpdate(record);
				releaseFirstTurn();
			}
			if (!ownsForeground) return;
			// A resumed or reactivated goal continues inside this prompt, which ends once the goal's turns did.
			await this.#finishPromptWhenQuiescent(record, promptTurn.work, Symbol("acp-goal-command"));
		} catch (error) {
			if (!ownsForeground || !promptTurn || this.#turnOf(record) !== promptTurn || promptTurn.settled) throw error;
			if (promptTurn.work.cancelRequested) throw error;
			// The surface ends the prompt with this error. What was sent into it goes on first; anything else starts after it.
			if (record.inputs.hasWorkInput || promptTurn.work.quiescenceWait) {
				releaseFirstTurn();
				void this.#finishPromptWhenQuiescent(record, promptTurn.work, Symbol("acp-goal-command"));
			} else {
				heldUntilEnd = true;
				void promptTurn.work.ended.then(releaseFirstTurn);
			}
			throw error;
		} finally {
			goalCommand.release();
			if (!heldUntilEnd) releaseFirstTurn();
		}
	}

	/**
	 * Submit the first turn of a goal command. The session asks the command's admission again right before the turn starts
	 * or is queued, so a Stop, mode change or later goal command that lands while the prompt is prepared drops it.
	 * Resolves once the prompt was admitted or dropped, not when its turn ends: that turn can take long, and the
	 * open prompt is only held until then. A failure before admission rejects here, a later one rejects `run`: so does
	 * a session that refuses the admitted prompt (cost cap), because no turn would end the prompt then. The open prompt
	 * ends with that error, also when an earlier message owns it.
	 * @returns `run`: the submission itself, resolving to whether an agent turn answers the prompt, or to `withdrawn`
	 *   when the prompt was dropped after its admission because the command no longer owns it
	 */
	async #submitGoalPrompt(
		record: ManagedSessionRecord,
		goalCommand: AcpGoalCommandAdmission,
		prompt: string,
		images: AgentImageContent[],
		releaseFirstTurn: () => void,
	): Promise<{ admitted: boolean; run: Promise<boolean | "withdrawn"> }> {
		const admission = Promise.withResolvers<boolean>();
		const work = this.#turnOf(record)?.work;
		let admitted = false;
		const placed = () => {
			goalCommand.release();
			releaseFirstTurn();
		};
		const submission = record.session.prompt(prompt, {
			images,
			streamingBehavior: "steer",
			throwOnDrop: true,
			canSubmit: () => !this.#isClosed(record) && goalCommand.owned(),
			// Its place is certain once it is queued behind a live run or, with a turn of its own, in the transcript.
			onPromptQueued: placed,
			onSubmissionOutcome: outcome => {
				if (outcome.kind === "inserted") placed();
			},
			onPromptAdmitted: () => {
				admitted = true;
				admission.resolve(true);
				record.cancelLatched = false;
				goalCommand.submitted();
			},
		});
		const run = submission.catch((error: unknown): "withdrawn" => {
			// The session refuses an admitted prompt at its cost cap too; that failure is the user's to see.
			if (admitted && error instanceof PromptDroppedError && !error.refusal && !goalCommand.owned())
				return "withdrawn";
			throw error;
		});
		run.then(
			() => {
				placed();
				admission.resolve(false);
			},
			(error: unknown) => {
				if (admitted && work) work.deferredError ??= error;
				if (error instanceof PromptDroppedError) admission.resolve(false);
				else admission.reject(error);
			},
		);
		return { admitted: await admission.promise, run };
	}

	/**
	 * Wait for the actor's goal admission of an ordinary prompt, then report the mode it changed.
	 * The admission is confirmed right before `session.prompt`; see {@link AcpPromptAdmission.confirm}.
	 */
	async #admitGoalPrompt(record: ManagedSessionRecord, text: string): Promise<AcpPromptAdmission> {
		const admission = await record.goal.admitPrompt(text);
		try {
			await record.goal.syncAgentModeChange();
		} catch (error) {
			admission.release();
			throw error;
		}
		return admission;
	}

	/**
	 * Wait until every builtin steered into `work` ran: the prompt owns
	 * those commands and their output, so a locally handled prompt must not
	 * finish under them. Returns whether the caller still finishes the prompt:
	 * false once it settled or another prompt replaced it, and, with
	 * `deferToWaiter`, when a steered command already armed the quiescence
	 * waiter, which then finishes it after any run the command started.
	 */
	async #awaitSteeredBuiltins(
		record: ManagedSessionRecord,
		work: ForegroundWork | undefined,
		deferToWaiter: boolean,
	): Promise<boolean> {
		if (!work) return false;
		await record.inputs.workInputsDone();
		if (this.#surface.activeWork(record) !== work || work.cancelRequested) return false;
		return !(deferToWaiter && work.quiescenceWait);
	}

	async #tryRunSkillCommand(
		record: ManagedSessionRecord,
		text: string,
		images: AgentImageContent[],
		onSubmissionOutcome: ((outcome: SubmissionOutcome) => void) | undefined,
	): Promise<boolean> {
		if (!record.session.skillsSettings?.enableSkillCommands) {
			return false;
		}
		const parsed = parseSkillInvocation(text, [text]);
		if (!parsed) {
			return false;
		}
		const skill = record.session.skills.find(candidate => candidate.name === parsed.name);
		if (!skill) {
			return false;
		}
		onSubmissionOutcome?.({ kind: "command" });
		const turn = this.#turnOf(record);
		const built = await record.session.buildUserSkillPrompt(skill, parsed);
		// Stop (or a replacing prompt) during the skill read: the skill must not run afterwards.
		if (this.#isClosed(record)) return true;
		if (turn && (turn.work.cancelRequested || turn.settled || this.#turnOf(record) !== turn)) return true;
		await record.session.promptCustomMessage(createSkillPromptMessage(built, images), { streamingBehavior: "steer" });
		return true;
	}

	#dropWaitingInput(record: ManagedSessionRecord): void {
		record.inputs.close();
		record.inputs = new ClientInputQueue();
	}

	async cancel(params: { sessionId: string }): Promise<void> {
		// A deleted session's turn may still be finishing: Stop must reach it.
		const record = this.#closing.get(params.sessionId)?.record ?? this.#getSessionRecord(params.sessionId);
		// Stop means stop everything accepted on this session: prompts still
		// inside the dispatch window or queued behind the running turn must not
		// stream after the client believes it stopped the session.
		for (const cancellation of record.pendingPromptDispatches) {
			cancellation.cancelled = true;
		}
		this.#dropWaitingInput(record);
		const promptTurn = this.#turnOf(record);
		// A turn whose cancel cleanup is still unwinding counts as in
		// flight: a repeated cancel notification must reuse that barrier
		// (#beginCancelCleanup is idempotent) instead of falling through to
		// the autonomous-run branch below — a second, uncoalesced
		// AgentSession.abort() there can reset or interrupt a replacement
		// prompt that started after the first cleanup.
		if (isPromptTurnInFlight(promptTurn)) {
			// Before the abort and before the foreground settles: v2 latches agent-initiated work off and withdraws queued steers.
			this.#surface.beforeCancel(record);
			const cleanup = this.#beginCancelCleanup(record, promptTurn.work);
			try {
				await cleanup;
			} catch (error: unknown) {
				logger.warn("ACP cancel cleanup timed out; closing session", {
					sessionId: record.protocolSessionId,
					error,
				});
				await this.#closeManagedSession(record.protocolSessionId, record);
			}
			return;
		}
		if (!record.session.isStreaming) {
			return;
		}
		// Autonomous run (steer-triggered follow-up, IRC wake, scheduler turn):
		// no client promptTurn owns it, so #beginCancelCleanup has nothing to
		// settle — but the client's stop is still an explicit interrupt. Abort
		// the run with the same bound as cancel cleanup instead of silently
		// dropping it.
		const timeoutGate = Promise.withResolvers<never>();
		const timer = setTimeout(
			() => timeoutGate.reject(RequestError.sessionNotFound(record.protocolSessionId)),
			this.#cancelCleanupTimeoutMs,
		);
		try {
			await Promise.race([record.session.abort({ reason: USER_INTERRUPT_LABEL }), timeoutGate.promise]);
		} catch (error: unknown) {
			logger.warn("ACP cancel cleanup timed out; closing session", {
				acpSessionId: record.protocolSessionId,
				error,
			});
			await this.#closeManagedSession(record.protocolSessionId, record);
		} finally {
			clearTimeout(timer);
		}
	}

	/**
	 * Mark the turn canceled, stop event delivery and begin bounded abort cleanup.
	 * The reason labels the aborted turn. Client cancels keep the user-interrupt label.
	 */
	#beginCancelCleanup(
		record: ManagedSessionRecord,
		work: ForegroundWork,
		reason: string = USER_INTERRUPT_LABEL,
	): Promise<void> {
		if (work.cleanup) {
			return work.cleanup;
		}
		// The abort may have finished while an accepted update is still draining: a second cancel
		// or a close must not abort again in that window.
		if (work.cancelBegun) return Promise.resolve();
		work.cancelBegun = true;
		work.cancelRequested = true;
		// Before the abort: the aborted run's own agent_end must not schedule a goal turn, and its
		// late interrupted pause is bound to the transcript running now. The actor compensates any
		// goal entry Stop overtook on its own lane; Stop answers the client without waiting for it.
		const goalStop = record.goal.stop();
		work.abortController.abort();
		work.unsubscribe?.();
		// Events after the cancel are dropped, so a tool call still open would never get its terminal update.
		// Fail it now, before `#finishPrompt` ends the turn.
		const openToolCallIds = [...record.openToolCallIds];
		record.openToolCallIds.clear();
		record.toolArgsById.clear();
		const notifyOpenTools = Promise.allSettled(
			openToolCallIds.map(toolCallId =>
				this.#emit({
					sessionId: record.protocolSessionId,
					update: { sessionUpdate: "tool_call_update", toolCallId, status: "failed" },
				}),
			),
		).then(results => {
			for (const result of results) {
				if (result.status === "rejected") {
					logger.warn("ACP cancel tool_call_update failed", { error: result.reason });
				}
			}
		});
		record.displayTerminals?.closeAll();
		const cleanup = this.#runCancelCleanup(record, work, goalStop, reason, notifyOpenTools);
		work.cleanup = cleanup;
		// Frames the client accepted before the cancel still reach it ahead of the response.
		const accepted = [...record.promptEventHandlers];
		if (accepted.length === 0) {
			this.#finishCancelled(record, work);
		} else {
			void this.#finishCancelledAfterDeliveries(record, work, accepted);
		}
		return cleanup;
	}

	#finishCancelled(record: ManagedSessionRecord, work: ForegroundWork): void {
		if (this.#surface.activeWork(record) !== work) return;
		this.#finishPrompt(record, {
			stopReason: "cancelled",
			usage: buildTurnUsage(work, record.session.sessionManager.getUsageStatistics()),
		});
	}

	/**
	 * Answer a cancelled work once the updates accepted before the cancel were sent, bounded by the
	 * cancel cleanup timeout. At the bound the work stops sending: a stuck client cannot hold the
	 * next prompt behind late frames.
	 */
	async #finishCancelledAfterDeliveries(
		record: ManagedSessionRecord,
		work: ForegroundWork,
		accepted: Array<[symbol, Promise<void>]>,
	): Promise<void> {
		const deadline = Promise.withResolvers<void>();
		const timer = setTimeout(deadline.resolve, this.#cancelCleanupTimeoutMs);
		try {
			const expired = await Promise.race([
				Promise.allSettled(accepted.map(([, handler]) => handler)).then(() => false),
				deadline.promise.then(() => true),
			]);
			if (expired) {
				work.deliveryExpired = true;
				// Abandoned: the next prompt's end-of-turn waits must not queue behind a stuck client.
				for (const [token] of accepted) record.promptEventHandlers.delete(token);
			}
		} finally {
			clearTimeout(timer);
		}
		this.#finishCancelled(record, work);
	}

	async #runCancelCleanup(
		record: ManagedSessionRecord,
		work: ForegroundWork,
		goalStop: AcpGoalStop,
		reason: string,
		notifyOpenTools: Promise<unknown>,
	): Promise<void> {
		// The interrupted pause stays bound to this abort until the abort itself settles, even when the
		// cleanup timeout wins the race below and the session is being closed.
		const abort = (async () => {
			try {
				await record.session.abort({ reason, goalStamp: goalStop.stamp });
			} finally {
				goalStop.abortSettled();
			}
		})();
		const { promise: timeout, reject } = Promise.withResolvers<never>();
		const timer = setTimeout(
			() => reject(RequestError.sessionNotFound(record.protocolSessionId)),
			this.#cancelCleanupTimeoutMs,
		);
		try {
			await Promise.all([Promise.race([abort, timeout]), Promise.race([notifyOpenTools, timeout]).catch(() => {})]);
		} finally {
			clearTimeout(timer);
			// Order matters: clear `cleanup` before evicting the slot so the slot-eviction
			// branch matches what `#finishPrompt` saw if it ran first.
			work.cleanup = undefined;
			const promptTurn = record.promptTurn;
			if (promptTurn?.work === work && promptTurn.settled) {
				record.promptTurn = undefined;
			}
		}
	}

	async extMethod(method: string, params: { [key: string]: unknown }): Promise<{ [key: string]: unknown }> {
		switch (method) {
			case SPEECH_MODELS_LIST_METHOD:
				return buildAcpSpeechModelsCatalog();
			case SESSION_STEERING_METHOD:
				return await this.#handleSessionSteering(params);
			case "_omp/sessions/listAll": {
				const limit = typeof params.limit === "number" ? Math.max(1, Math.min(5000, params.limit as number)) : 1000;
				const sessions = await this.#asThreads(await SessionManager.listAll());
				const sorted = sessions.sort((l, r) => r.modified.getTime() - l.modified.getTime()).slice(0, limit);
				return {
					sessions: sorted.map(s => this.#toSessionInfo(s)),
					total: sessions.length,
				};
			}
			case "_omp/projects/list": {
				const sessions = await this.#asThreads(await SessionManager.listAll());
				const buckets = new Map<
					string,
					{ cwd: string; sessionCount: number; lastActivityAt: number; lastTitle: string }
				>();
				for (const s of sessions) {
					if (!s.cwd) continue;
					const ts = s.modified.getTime();
					const existing = buckets.get(s.cwd);
					if (existing) {
						existing.sessionCount += 1;
						if (ts > existing.lastActivityAt) {
							existing.lastActivityAt = ts;
							existing.lastTitle = s.title ?? "";
						}
					} else {
						buckets.set(s.cwd, {
							cwd: s.cwd,
							sessionCount: 1,
							lastActivityAt: ts,
							lastTitle: s.title ?? "",
						});
					}
				}
				const projects = Array.from(buckets.values()).sort((a, b) => b.lastActivityAt - a.lastActivityAt);
				return { projects, totalSessions: sessions.length };
			}
			case "_omp/chats/byCwd": {
				const cwd = typeof params.cwd === "string" ? (params.cwd as string) : undefined;
				if (!cwd) throw new Error("cwd required");
				const limit = typeof params.limit === "number" ? Math.max(1, Math.min(500, params.limit as number)) : 100;
				const sessions = await this.#asThreads(await SessionManager.list(cwd));
				const sorted = sessions.sort((l, r) => r.modified.getTime() - l.modified.getTime()).slice(0, limit);
				return { sessions: sorted.map(s => this.#toSessionInfo(s)) };
			}
			case "_omp/usage": {
				const [firstRecord] = this.#sessions.values();
				const target = firstRecord?.session ?? this.#initialSession;
				if (!target) {
					return { reports: [] };
				}
				const reports = await requestUsageReports(target);
				return { reports: reports ?? [] };
			}
			case "_omp/extensions": {
				const cwd = typeof params.cwd === "string" ? (params.cwd as string) : undefined;
				const sm = cwd ? await Settings.loadReadOnly({ cwd }) : await Settings.init();
				const disabledIds = cfgDisabledExtensions.get(sm);
				const extensions = await loadAllExtensions(cwd, disabledIds, {
					explicit: [],
					mode: "merge",
					configured: cfgExtensions.get(sm),
					configuredLevel: sm.extensionsSourceLevel(),
				});
				return { extensions: extensions as unknown as Array<{ [key: string]: unknown }> };
			}
			case "_omp/extensions/toggle": {
				const providerId = params.providerId;
				if (typeof providerId !== "string") throw new Error("providerId required");
				if (params.enabled === false) {
					disableProvider(providerId);
					return { enabled: false };
				}
				enableProvider(providerId);
				return { enabled: true };
			}
			default:
				throw new Error(`Unknown ACP ext method: ${method}`);
		}
	}

	/**
	 * `_session/steering` — the steering extension method of IntelliJ and of
	 * claude-agent-acp / codex-acp (spec proposal: ACP `session/inject`,
	 * agentclientprotocol/agent-client-protocol#1261). Admission goes through
	 * `AgentSession.joinActiveTurn()`, which atomically classifies the target
	 * run and enqueues onto its native steering/follow-up queue:
	 *
	 * - a live run (streaming, or a `session/prompt` turn reserved but still
	 *   dispatching) owns delivery — its agent loop polls the queue at
	 *   tool-batch and model-call boundaries — and the outcome is
	 *   `injected`;
	 * - a run that settles while the steer is being admitted (image
	 *   preprocessing awaits real time) classifies as not-admitted, the
	 *   message never reaches the queue, and no autonomous continuation can
	 *   claim it — the outcome is `promptRequired`;
	 * - an idle session is never started or consumed here: the response is
	 *   `promptRequired`, so the host submits the content through
	 *   `session/prompt` and keeps owning the turn. A detached turn has no
	 *   `session/prompt` response to carry a failed start, so a rejection would
	 *   be invisible to the client (claude-agent-acp#903).
	 *
	 * IntelliJ keeps its own wire contract (`SteeringRequest`/`SteeringResponse`,
	 * `injected` | `startedNewTurn`, no `queue`, errors as JSON-RPC errors): it
	 * has no `promptRequired`, so an idle steer starts a new turn and adopts it.
	 *
	 * An open client prompt owns every turn until it resolves, including the idle
	 * gaps while it waits on background work: the steer is injected so the client
	 * keeps its turn (answering `startedNewTurn`/`promptRequired` there would
	 * race the open prompt), and a builtin command (`/compact`, `/model`, …) runs
	 * as a command inside that prompt. `queue` is `followUp` when the request opts
	 * into the omp-specific `_meta.steering.queue: "followUp"` routing.
	 */
	async #handleSessionSteering(params: { [key: string]: unknown }): Promise<{ [key: string]: unknown }> {
		// A malformed request can carry null/non-object params (the transport hands
		// extension requests through unvalidated): reading `sessionId` below would
		// throw a TypeError surfaced as -32603. Map to the method's invalid-params
		// contract instead.
		if (typeof params !== "object" || params === null) {
			throw RequestError.invalidParams({ method: SESSION_STEERING_METHOD }, "params must be an object");
		}
		const sessionId = params.sessionId;
		if (typeof sessionId !== "string" || sessionId.length === 0) {
			throw RequestError.invalidParams({ method: SESSION_STEERING_METHOD }, "sessionId required");
		}
		let record: ManagedSessionRecord;
		try {
			record = this.#getSessionRecord(sessionId);
		} catch {
			throw RequestError.invalidParams({ method: SESSION_STEERING_METHOD }, `unknown session: ${sessionId}`);
		}
		this.#throwIfRecordClosed(record);

		const promptBlocks = toSteeringPromptBlocks(params.prompt);
		const converted = this.#convertPromptBlocks(promptBlocks);
		if (converted.text.length === 0 && converted.images.length === 0) {
			throw RequestError.invalidParams({ method: SESSION_STEERING_METHOD }, "prompt is empty");
		}
		const { text, images } = converted;
		const queue = steeringQueueFromMeta(params._meta);
		const intelliJ = this.#clientIsIntelliJ;
		const respond = (outcome: "injected" | "promptRequired" | "startedNewTurn"): { [key: string]: unknown } =>
			intelliJ ? { outcome } : { outcome, queue };

		const openTurn = (): PromptTurnState | undefined => {
			const turn = record.promptTurn;
			return turn !== undefined && !turn.settled && !turn.work.cancelRequested ? turn : undefined;
		};
		const builtin = resolveBuiltin(record.session, text);
		if (builtin && (openTurn() || record.inputs.goalPending)) {
			// A builtin (`/compact`, `/model`, …) runs as a command, not as model
			// text. Queued now: the prompt cannot finish (quiescence and locally
			// handled prompts both wait on the queue) between this request and the
			// command running, and commands never overlap (a second `/compact`
			// would fail "already in progress").
			const goalCommand = isGoalBuiltin(builtin) ? record.goal.reserveCommand() : undefined;
			void record.inputs
				.add({ goal: goalCommand !== undefined, holdsWork: true }, async () => {
					const turn = openTurn();
					if (turn) await this.#runSteeredBuiltin(record, turn, builtin, images, goalCommand);
					else goalCommand?.release();
				})
				.catch(() => {
					goalCommand?.release();
				});
			return respond("injected");
		}
		const steer = async (): Promise<{ [key: string]: unknown }> => {
			const open = openTurn() !== undefined;
			if (!open && intelliJ) {
				void this.prompt({ sessionId, prompt: promptBlocks }).catch((error: unknown) => {
					logger.warn("ACP steering turn failed", { sessionId, error });
				});
				return respond("startedNewTurn");
			}

			// While the steer is being admitted the prompt is not quiescent yet.
			if (open) record.pendingSteers++;
			try {
				let admitted = await record.session.joinActiveTurn(text, images, { queue });
				if (!admitted && open) {
					// `joinActiveTurn` only admits into a run a client prompt owns. An open
					// prompt idling on background work has no live run, yet still owns the
					// turn: inject through the session so the client keeps it.
					if (queue === "followUp") await record.session.followUp(text, images);
					else await record.session.steer(text, images);
					admitted = true;
				}
				if (!admitted) {
					// Not admitted only when no client prompt owns the turn:
					// idle (nothing to inject into — the host resubmits
					// through `session/prompt` as a fresh turn), an autonomous
					// IRC wake streaming with no client forwarder (a steered
					// answer would be invisible — the host keeps its content),
					// or the abort window (a resubmitted prompt there matches
					// the user's stop intent). A steer that lands mid-dispatch
					// parks inside `joinActiveTurn` until the owning prompt
					// goes live and admits it, so it is never refused back.
					return respond("promptRequired");
				}
			} catch (error: unknown) {
				if (intelliJ) throw error;
				return {
					outcome: "failed",
					reason: error instanceof Error ? error.message : String(error),
				};
			} finally {
				if (open) record.pendingSteers--;
			}
			return respond("injected");
		};
		if (!record.inputs.messageMustWait) return await steer();
		try {
			return await record.inputs.add({ goal: false, holdsWork: true, message: true }, steer);
		} catch (error: unknown) {
			if (intelliJ) throw error;
			return { outcome: "failed", reason: errorMessage(error) };
		}
	}

	/**
	 * Run a steered builtin inside the prompt it was admitted to; a command
	 * whose prompt ended before it could start is dropped, never moved to
	 * another prompt. However the command ends, the prompt then finishes once
	 * the session is quiescent:
	 * `/compact` aborts the live run with the agent disconnected, so that run's
	 * `agent_end` never reaches this prompt, and without a resume nothing else
	 * would finish it. A resumed run's `agent_end` finds the same waiter and
	 * leaves it in charge.
	 */
	async #runSteeredBuiltin(
		record: ManagedSessionRecord,
		turn: PromptTurnState,
		builtin: ResolvedAcpBuiltinSlashCommand,
		images: AgentImageContent[],
		goalCommand: AcpGoalCommandAdmission | undefined,
	): Promise<void> {
		const sessionId = record.protocolSessionId;
		let submitted = false;
		try {
			const result = await this.#runBuiltin(record, turn, builtin, true, goalCommand);
			if (!result) {
				logger.debug("ACP steered command dropped: its prompt ended", { sessionId, command: builtin.parsed.name });
				return;
			}
			// Residual text (e.g. `/force <tool> <prompt>`) is ordinary steer input,
			// but only for the prompt that admitted the command: one that finished
			// after its prompt was cancelled or ended must not feed its text and
			// attachments into a later prompt.
			if ("prompt" in result) {
				if (record.promptTurn === turn && !turn.settled && !turn.work.cancelRequested) {
					if (goalCommand) {
						// Not awaited: the next goal command may have to withdraw this one while it is prepared.
						submitted = true;
						void this.#steerGoalPrompt(record, turn, builtin, goalCommand, result.prompt, images);
					} else await record.session.steer(result.prompt, images);
				} else {
					logger.debug("ACP steered command residual dropped: its prompt ended", {
						sessionId,
						command: builtin.parsed.name,
					});
				}
			}
			await this.#emitUsageUpdate(record);
		} catch (error) {
			await this.#reportSteeredFailure(record, turn, builtin, error);
		} finally {
			if (!submitted) goalCommand?.release();
			// Armed from `finally` so a failing command or output delivery can never
			// leave the prompt open.
			if (record.promptTurn === turn && !turn.settled && !turn.work.cancelRequested) {
				void this.#finishPromptWhenQuiescent(record, turn.work, Symbol("acp-steered-command")).catch(
					(error: unknown) => {
						logger.warn("ACP steered command settle failed", { sessionId, error });
					},
				);
			}
		}
	}

	async #reportSteeredFailure(
		record: ManagedSessionRecord,
		turn: PromptTurnState,
		builtin: ResolvedAcpBuiltinSlashCommand,
		error: unknown,
	): Promise<void> {
		const command = builtin.parsed.name;
		logger.warn("ACP steered command failed", { sessionId: record.protocolSessionId, command, error });
		if (turn.settled || turn.work.cancelRequested) return;
		await this.#emitCommandOutput(record, `Command /${command} failed: ${errorMessage(error)}`).catch(
			() => undefined,
		);
	}

	/**
	 * Submit a steered goal command's first turn; other goal commands may run before it is done. The run it was steered into may
	 * have ended while the goal was set up, so this can start a turn of its own; the prompt the command was steered into
	 * stays open until the first turn was admitted or dropped. Never rejects.
	 */
	async #steerGoalPrompt(
		record: ManagedSessionRecord,
		turn: PromptTurnState,
		builtin: ResolvedAcpBuiltinSlashCommand,
		goalCommand: AcpGoalCommandAdmission,
		prompt: string,
		images: AgentImageContent[],
	): Promise<void> {
		const sessionId = record.protocolSessionId;
		const releaseFirstTurn = record.inputs.holdFirstTurn();
		let placed = Promise.resolve();
		try {
			const { admitted, run } = await this.#submitGoalPrompt(record, goalCommand, prompt, images, releaseFirstTurn);
			if (!admitted) {
				logger.debug("ACP steered goal prompt dropped: a Stop, mode change or later command overtook it", {
					sessionId,
				});
				return;
			}
			// The turn reports its own failure to the client; this is only what the submission itself threw.
			placed = run.then(
				() => {},
				(error: unknown) => {
					logger.warn("ACP steered goal prompt failed", { sessionId, error });
				},
			);
		} catch (error) {
			await this.#reportSteeredFailure(record, turn, builtin, error);
		} finally {
			// Admitted but not placed yet: a refusal by the session comes with the end of the submission.
			void placed.then(() => {
				goalCommand.release();
				releaseFirstTurn();
			});
		}
	}

	/**
	 * Run a builtin handler for `turn`, registered in `record.runningBuiltins`
	 * while it runs. A handler still running for another prompt may never finish
	 * (a cancelled prompt's handler can ignore its abort), so it is never waited
	 * on: a steered command never starts beside any other prompt's handler, and a
	 * command sent as a prompt never starts beside another prompt's steered
	 * handler. Such a command is reported as not run and treated as consumed, so
	 * its prompt settles normally and stays usable. Two commands sent as prompts
	 * keep their existing behaviour (a cancelled `/rename` must not block the
	 * next one).
	 */
	async #runBuiltin(
		record: ManagedSessionRecord,
		turn: PromptTurnState | undefined,
		builtin: ResolvedAcpBuiltinSlashCommand,
		steered: boolean,
		goalCommand?: AcpGoalCommandAdmission,
	): Promise<Exclude<AcpBuiltinSlashCommandResult, false> | undefined> {
		// Same-prompt handlers finish first.
		for (const running of record.runningBuiltins) {
			if (running.work === turn?.work) await running.done;
		}
		// The wait can outlast the prompt (cancelled, or otherwise ended): its
		// command must not start then. `undefined` means it never ran.
		if (!turn || this.#isClosed(record) || turn.work.cancelRequested || turn.settled || this.#turnOf(record) !== turn)
			return undefined;
		// Built only now: the command waited out may have changed what the runtime
		// snapshots (e.g. `/move` changes the session's cwd).
		const runtime = this.#buildSlashCommandRuntime(record, turn, goalCommand);
		for (const running of record.runningBuiltins) {
			if (running.work !== turn?.work && (steered || running.steered)) {
				await runtime.output(
					`Command /${builtin.parsed.name} not run: /${running.name} from an earlier reply is still running.`,
				);
				return { consumed: true };
			}
		}
		const done = Promise.withResolvers<void>();
		const lease = { name: builtin.parsed.name, work: turn?.work, steered, done: done.promise };
		record.runningBuiltins.add(lease);
		try {
			return await runAcpBuiltinSlashCommand(builtin, runtime);
		} finally {
			record.runningBuiltins.delete(lease);
			done.resolve();
		}
	}

	async extNotification(_method: string, _params: { [key: string]: unknown }): Promise<void> {}

	get signal(): AbortSignal {
		return this.#connection.signal;
	}

	get closed(): Promise<void> {
		return this.#connection.closed;
	}

	#registerConnectionCleanup(): void {
		if (this.#cleanupRegistered) {
			return;
		}
		this.#cleanupRegistered = true;
		this.#connection.signal.addEventListener(
			"abort",
			() => {
				void this.dispose();
			},
			{ once: true },
		);
	}

	async #createNewSessionRecord(cwd: string, mcpServers: McpServer[]): Promise<ManagedSessionRecord> {
		const { session, setToolUIContext } = normalizeCreatedAcpSession(
			await this.#createSession(path.resolve(cwd), {
				interactivePrompts: this.#supportsFormElicitation,
			}),
		);
		try {
			await session.sessionManager.ensureOnDisk();
		} catch (error) {
			await this.#disposeStandaloneSession(session);
			throw error;
		}
		return await this.#registerPreparedSession(session, mcpServers, setToolUIContext);
	}

	async #loadManagedSession(sessionId: string, cwd: string, mcpServers: McpServer[]): Promise<ManagedSessionRecord> {
		const existing = this.#sessions.get(sessionId);
		if (existing && !existing.closedError) {
			await this.#liveReopenCwd(existing.session, cwd);
			await this.#configureMcpServers(existing, mcpServers);
			return existing;
		}

		return await this.#withStoredSession(sessionId, cwd, async stored => {
			const loaded = this.#sessions.get(sessionId);
			if (loaded && !loaded.closedError) {
				await this.#liveReopenCwd(loaded.session, cwd);
				await this.#configureMcpServers(loaded, mcpServers);
				return loaded;
			}
			// Its close is queued behind this load: opening the file again would give the session a second writer.
			const closing = this.#closingWriter(sessionId, stored.id);
			if (closing) throw closing.closedError ?? RequestError.sessionNotFound(sessionId);
			return await this.#openStoredSession(stored, cwd, mcpServers, sessionId);
		});
	}

	/** The record that `sessionId` or the stored session `storedId` still belongs to while its close is pending. */
	#closingWriter(sessionId: string, storedId: string): ManagedSessionRecord | undefined {
		return (
			this.#closing.get(sessionId)?.record ??
			Array.from(this.#closing.values()).find(entry => entry.record.session.sessionId === storedId)?.record
		);
	}

	/**
	 * Run an open or offline rename of the session `sessionId` opens. The thread's lock settles which session that
	 * is; the session's own lock keeps it to one writer, since another ID can open the same session.
	 */
	async #withStoredSession<T>(
		sessionId: string,
		cwd: string | undefined,
		operation: (stored: StoredSessionInfo) => Promise<T>,
	): Promise<T> {
		return await this.#serialize(`thread:${sessionId}`, async () => {
			const stored = await this.#findStoredSession(sessionId, cwd);
			return await this.#serialize(`session:${stored.id}`, () => operation(stored));
		});
	}

	/** Run `operation` after every earlier one with the same `key`. Take a thread's lock before a session's. */
	async #serialize<T>(key: string, operation: () => Promise<T>): Promise<T> {
		const previous = this.#operations.get(key);
		const done = Promise.withResolvers<void>();
		this.#operations.set(key, done.promise);
		try {
			if (previous) await previous;
			return await operation();
		} finally {
			done.resolve();
			if (this.#operations.get(key) === done.promise) this.#operations.delete(key);
		}
	}

	/**
	 * The current session of each thread among `sessions`, keyed by the ID clients know the thread by: the one
	 * started last, passing over a new session nothing was said in yet. File times do not count: renaming an
	 * earlier session of the thread must not bring it back.
	 */
	async #currentSessions(sessions: StoredSessionInfo[]): Promise<Map<string, StoredSessionInfo>> {
		const byId = new Map(sessions.map(session => [session.id, session]));
		const recorded = new Map<string, string>();
		for (const [thread, id] of Object.entries(await readAcpSessionHandles())) {
			const first = byId.get(thread);
			const target = byId.get(id);
			// A target older than its thread was not started in it.
			if (!first || !target || startedAfter(target, first)) recorded.set(id, thread);
		}
		const current = new Map<string, StoredSessionInfo>();
		for (const session of sessions) {
			const thread = session.threadId ?? recorded.get(session.id) ?? session.id;
			const best = current.get(thread);
			const newer =
				!best ||
				(isEmptySession(best) === isEmptySession(session) ? startedAfter(session, best) : isEmptySession(best));
			if (newer) current.set(thread, session);
		}
		return current;
	}

	/** `sessions` as clients see them: one per thread, under the thread's ID, in the given order. */
	async #asThreads(sessions: StoredSessionInfo[]): Promise<StoredSessionInfo[]> {
		const threads = new Map<StoredSessionInfo, string>();
		for (const [id, session] of await this.#currentSessions(sessions)) threads.set(session, id);
		return sessions.flatMap(session => {
			const id = threads.get(session);
			return id === undefined ? [] : [{ ...session, id }];
		});
	}

	/** The stored session a client's ID opens. An ID that names no thread names one session within a thread. */
	async #findStoredSession(sessionId: string, cwd?: string): Promise<StoredSessionInfo> {
		if (cwd !== undefined) {
			const scoped = (await this.#currentSessions(await this.#listStoredSessions(cwd))).get(sessionId);
			if (scoped) return scoped;
		}
		// The cwd-derived directory only covers sessions stored under the current
		// naming scheme. Sessions written under a legacy/hashed project directory
		// (the 17.2.5+ scheme reverted in #7656) live elsewhere, so fall back to a
		// global by-id scan: the session id is globally unique, and
		// #openStoredSession reopens the file with the request cwd. See #7779.
		const sessions = await this.#listStoredSessions();
		const stored =
			(await this.#currentSessions(sessions)).get(sessionId) ?? sessions.find(session => session.id === sessionId);
		if (!stored) throw RequestError.sessionNotFound(sessionId);
		return stored;
	}

	async #forkManagedSession(params: ForkSessionRequest): Promise<ManagedSessionRecord> {
		const source = await this.#resolveForkSource(params.sessionId, params.cwd);
		const { session, setToolUIContext } = normalizeCreatedAcpSession(
			await this.#createSession(source.cwd, {
				interactivePrompts: this.#supportsFormElicitation,
			}),
		);
		try {
			const success = await session.switchSession(source.sessionPath);
			if (!success) {
				throw new Error(`ACP session fork was cancelled: ${params.sessionId}`);
			}
			const forked = await session.fork();
			if (!forked) {
				throw new Error(`ACP session fork failed: ${params.sessionId}`);
			}
			await this.#leaveJournaledPlanMode(session);
		} catch (error) {
			await this.#disposeStandaloneSession(session);
			throw error;
		}
		return await this.#registerPreparedSession(session, params.mcpServers ?? [], setToolUIContext);
	}

	async #openStoredSession(
		storedSession: StoredSessionInfo,
		requestCwd: string,
		mcpServers: McpServer[],
		protocolSessionId: string,
	): Promise<ManagedSessionRecord> {
		const { cwd, sessionPath } = await this.#placeStoredSession(storedSession, requestCwd, protocolSessionId);
		// Assembled for the directory the session runs in (settings, rules, extensions), as `session/new` there would be.
		const { session, setToolUIContext } = normalizeCreatedAcpSession(
			await this.#createSession(cwd, {
				interactivePrompts: this.#supportsFormElicitation,
			}),
		);
		try {
			// Opening can already move the conversation to a new file, when another process writes this one.
			session.sessionManager.joinThread(protocolSessionId);
			const success = await session.switchSession(sessionPath);
			if (!success) {
				throw new Error(`ACP session load was cancelled: ${protocolSessionId}`);
			}
			await this.#leaveJournaledPlanMode(session);
		} catch (error) {
			await this.#disposeStandaloneSession(session);
			throw error;
		}
		// Before the first usage update: persisted background subagents count toward the loaded session's cost.
		await session.hydratePersistedSubagents();
		return await this.#registerPreparedSession(session, mcpServers, setToolUIContext, protocolSessionId);
	}

	/**
	 * Where a stored session opens for a request from `requestCwd`: in its recorded directory when that is in
	 * the request's repository, or in the request directory after moving it out of a removed worktree.
	 */
	async #placeStoredSession(
		storedSession: Pick<StoredSessionInfo, "path" | "cwd">,
		requestCwd: string,
		sessionId: string,
	): Promise<{ cwd: string; sessionPath: string }> {
		const location = await resolveResumeLocation(storedSession, path.resolve(requestCwd));
		switch (location.kind) {
			case "open":
				return { cwd: location.cwd, sessionPath: storedSession.path };
			case "relocate": {
				const moved = await SessionManager.openRelocated(storedSession.path, location.from, location.to);
				const sessionPath = moved.getSessionFile() ?? storedSession.path;
				await moved.close();
				return { cwd: location.to, sessionPath };
			}
			case "refuse":
				throw resumeRefusal(`ACP session ${sessionId} belongs to`, location, requestCwd);
		}
	}

	async #registerPreparedSession(
		session: AgentSession,
		mcpServers: McpServer[],
		setToolUIContext: ((uiContext: ExtensionUIContext, hasUI: boolean) => void) | undefined,
		protocolSessionId = session.sessionId,
	): Promise<ManagedSessionRecord> {
		const record = this.#createManagedSessionRecord(session, setToolUIContext, protocolSessionId);
		// Registered before extensions start: a `session_start` handler can already replace the durable session.
		session.sessionManager.joinThread(protocolSessionId);
		const unsubscribeSessionChange = session.registerSessionChangeCallback(() => this.#publishTitle(record));
		const unsubscribeTitle = session.sessionManager.onSessionNameChanged(() => this.#publishTitle(record));
		record.displayTerminals = AcpDisplayTerminals.create(this.#clientCapabilities, update => {
			this.#connection.sessionUpdate({ sessionId: record.protocolSessionId, update }).catch((error: unknown) => {
				logger.warn("ACP terminal output update failed", { toolCallId: update.toolCallId, error });
			});
		});
		session.setClientBridge({
			...createAcpClientBridge(
				this.#connection,
				record.protocolSessionId,
				this.#clientCapabilities,
				() => record.session.sessionManager.getCwd(),
				() => this.#surface.allowsAgentInitiatedWork(record),
				(toolCall, options, signal, steeringSignal) =>
					trackInteraction(
						this.#surface.activeWork(record),
						work => this.#surface.onInteractionChanged(record, work),
						() =>
							this.#surface.permissionRequest(
								record,
								record.protocolSessionId,
								toolCall,
								options,
								signal,
								steeringSignal,
							),
					),
			),
			openToolOutput: toolCallId => record.displayTerminals?.openOutput(toolCallId),
		});
		// Client-declared servers live in `record.mcpManager`, not the session's
		// own (ACP sessions run with `enableMCP: false`); read it live so every
		// reconfiguration's `refreshMCPTools` rebuild renders its instructions.
		session.setMcpServerInstructionsSource(() => record.mcpManager?.getServerInstructions());
		// Before any prompt subscriber: a continuation decided at agent_end is already
		// pending when the open prompt checks whether the session is quiet.
		record.goalUnsubscribe = session.subscribe(event => record.goal.observe(event));
		try {
			// Capture lifetime events at registration, independently of prompt turns. Delivery opens
			// after the bootstrap guard or a client prompt proves the session is known.
			const unsubscribeEvents = session.subscribe(event => {
				this.#handleLifetimeEvent(record, event);
			});
			record.lifetimeUnsubscribe = () => {
				unsubscribeTitle();
				unsubscribeSessionChange();
				unsubscribeEvents();
			};
			// Adopt a goal journaled in this transcript; an active one reopens paused, as in RPC.
			await record.goal.reconcile();
			record.goal.adoptReportedMode();
			await this.#configureExtensions(record);
			await this.#configureMcpServers(record, mcpServers);
			record.surfaceUnsubscribe = this.#surface.subscribe(record);
			session.setSessionRelocator(targetPath => this.#relocateSession(record, targetPath));
			this.#sessions.set(record.protocolSessionId, record);
			return record;
		} catch (error) {
			await this.#disposeSessionRecord(record);
			throw error;
		}
	}

	#createManagedSessionRecord(
		session: AgentSession,
		setToolUIContext: ((uiContext: ExtensionUIContext, hasUI: boolean) => void) | undefined = undefined,
		protocolSessionId = session.sessionId,
	): ManagedSessionRecord {
		const record: ManagedSessionRecord = {
			protocolSessionId,
			session,
			setToolUIContext,
			mcpManager: undefined,
			mcpRefreshChain: undefined,
			pendingMcpStartupChunks: [],
			prePlanModel: undefined,
			planModelSync: undefined,
			promptTurn: undefined,
			foreground: undefined,
			cancelLatched: false,
			lastEmittedState: undefined,
			promptQueue: { promise: Promise.resolve(), release: undefined },
			inputs: new ClientInputQueue(),
			liveMessageId: undefined,
			liveMessageProgress: undefined,
			toolArgsById: new Map(),
			lastToolUpdateHashById: new Map(),
			openToolCallIds: new Set(),
			displayTerminals: undefined,
			extensionsConfigured: false,
			closedError: undefined,
			promptEventHandlers: new Map(),
			pendingPromptDispatches: [],
			extensionUserMessageTasks: new Set(),
			lifetimeUnsubscribe: undefined,
			surfaceUnsubscribe: undefined,
			pendingSteers: 0,
			goal: new AcpGoalActor(session, {
				promptOpen: () => {
					const turn = this.#turnOf(record);
					return turn !== undefined && !turn.settled && !turn.work.cancelRequested;
				},
				clientPinsConfig: () => this.#clientPinsConfigOptions,
				selectValues: () => this.#selectConfigValues(record),
				announce: async () => {
					await this.#emit({
						sessionId: record.protocolSessionId,
						update: this.#buildCurrentModeUpdate(record),
					});
					await this.#pushConfigOptionUpdate(record);
				},
				// A reattach deferred behind a running one lands after `#goalSessionChange` synced.
				onReconciled: () =>
					this.#trackLifetimeDelivery(record, "goal_updated", "mode_update", () =>
						record.goal.syncAgentModeChange(),
					),
				onWorkReleased: () => {
					record.cancelLatched = false;
				},
			}),
			goalUnsubscribe: undefined,
			runningBuiltins: new Set(),
			publishedTitle: undefined,
			commandMetadataUnsubscribe: undefined,
			lifetimeUpdatesReady: false,
			pendingLifetimeNotifications: undefined,
		};
		return record;
	}

	#handleLifetimeEvent(record: ManagedSessionRecord, event: AgentSessionEvent): void {
		const notification = this.#lifetimeNotification(record, event);
		if (notification) {
			// Compaction and retry transitions cannot be rebuilt from a snapshot, so buffer them until delivery opens.
			if (record.lifetimeUpdatesReady) this.#deliverLifetimeNotification(record, notification);
			else (record.pendingLifetimeNotifications ??= []).push(notification);
		}
		// Config, usage and mode changes before delivery opens are represented in the response's snapshot.
		if (!record.lifetimeUpdatesReady) return;
		switch (event.type) {
			case "thinking_level_changed":
				void this.#trackLifetimeDelivery(record, event.type, "config_option_update", () =>
					this.#pushConfigOptionUpdate(record),
				);
				return;
			case "model_changed":
				void this.#trackLifetimeDelivery(record, event.type, "config_option_update", () =>
					this.#pushConfigOptionUpdate(record),
				);
				// The context window size follows the model.
				void this.#trackLifetimeDelivery(record, event.type, "usage_update", () => this.#emitUsageUpdate(record));
				return;
			case "auto_compaction_end":
				// Compaction can run after `agent_end` already reported usage.
				void this.#trackLifetimeDelivery(record, event.type, "usage_update", () => this.#emitUsageUpdate(record));
				return;
			case "goal_updated":
			case "agent_end":
				// Goal created by the agent's tool, completed, or dropped: tell the client its mode moved.
				void this.#trackLifetimeDelivery(record, event.type, "mode_update", () =>
					record.goal.syncAgentModeChange(),
				);
				return;
		}
	}

	#lifetimeNotification(record: ManagedSessionRecord, event: AgentSessionEvent): AcpLifetimeNotification | undefined {
		const sessionId = record.protocolSessionId;
		switch (event.type) {
			case "auto_compaction_start":
				return {
					method: "_omp/compaction/start",
					params: { sessionId, reason: event.reason, action: event.action },
				};
			case "auto_compaction_end":
				// Undefined members drop out of the JSON-RPC payload.
				return {
					method: "_omp/compaction/end",
					params: {
						sessionId,
						action: event.action,
						aborted: event.aborted,
						willRetry: event.willRetry,
						skipped: event.skipped,
						errorMessage: event.errorMessage,
						tokensBefore: event.result?.tokensBefore,
					},
				};
			case "auto_retry_start":
				return {
					method: "_omp/retry/start",
					params: {
						sessionId,
						attempt: event.attempt,
						maxAttempts: event.maxAttempts,
						delayMs: event.delayMs,
						errorMessage: stripRawHttpRequestDiagnostics(event.errorMessage),
					},
				};
			case "auto_retry_end":
				return {
					method: "_omp/retry/end",
					params: {
						sessionId,
						attempt: event.attempt,
						success: event.success,
						finalError:
							event.finalError === undefined ? undefined : stripRawHttpRequestDiagnostics(event.finalError),
					},
				};
			default:
				return undefined;
		}
	}

	#deliverLifetimeNotification(record: ManagedSessionRecord, notification: AcpLifetimeNotification): void {
		void this.#trackLifetimeDelivery(
			record,
			LIFETIME_NOTIFICATION_EVENTS[notification.method],
			"lifetime_notification",
			() => this.#connection.extNotification(notification.method, notification.params),
		);
	}

	/** Opens lifetime delivery once the client is known to hold the session id, flushing buffered lifetime notifications. */
	#activateLifetimeUpdates(record: ManagedSessionRecord): void {
		if (record.lifetimeUpdatesReady) return;
		record.lifetimeUpdatesReady = true;
		const pending = record.pendingLifetimeNotifications;
		record.pendingLifetimeNotifications = undefined;
		for (const notification of pending ?? []) this.#deliverLifetimeNotification(record, notification);
	}

	/**
	 * Delivery from the session-lifetime subscription is still part of command
	 * completion, so it joins `promptEventHandlers` while in flight.
	 */
	async #trackLifetimeDelivery(
		record: ManagedSessionRecord,
		eventType: AgentSessionEvent["type"] | undefined,
		updateKind:
			| "config_option_update"
			| "usage_update"
			| "mode_update"
			| "session_info_update"
			| "lifetime_notification",
		deliver: () => Promise<void>,
	): Promise<void> {
		const delivery = deliver();
		const token = Symbol("acp-lifetime-delivery");
		record.promptEventHandlers.set(token, delivery);
		try {
			await delivery;
		} catch (error) {
			logger.warn(`Failed to deliver ${updateKind} after a lifetime event`, {
				acpSessionId: record.protocolSessionId,
				eventType,
				error,
			});
		} finally {
			record.promptEventHandlers.delete(token);
		}
	}

	#getSessionRecord(sessionId: string): ManagedSessionRecord {
		const record = this.#sessions.get(sessionId);
		if (!record) {
			throw RequestError.sessionNotFound(sessionId);
		}
		if (record.closedError) throw record.closedError;
		return record;
	}

	/**
	 * The directory an open session serves a request from `cwd` in: its live directory, when that is the request
	 * directory or in its repository (after `/move` or `session_move` in this process). An open session is never
	 * relocated, so any other directory is refused.
	 */
	async #liveReopenCwd(session: AgentSession, cwd: string): Promise<string> {
		const live = session.sessionManager.getCwd();
		const subject = `ACP session ${session.sessionId} is already loaded for`;
		const location = await resolveResumeLocation(
			{ path: session.sessionManager.getSessionFile() ?? "", cwd: live },
			path.resolve(cwd),
		);
		switch (location.kind) {
			case "open":
				return location.cwd;
			case "relocate":
				throw resumeRefusal(subject, { recordedCwd: live, missing: true }, cwd);
			case "refuse":
				throw resumeRefusal(subject, location, cwd);
		}
	}

	/** The fork source's session file and the directory its fork runs in, for a request from `cwd`. */
	async #resolveForkSource(sessionId: string, cwd: string): Promise<{ cwd: string; sessionPath: string }> {
		const loaded = this.#sessions.get(sessionId);
		if (loaded) {
			if (isPromptTurnInFlight(loaded.promptTurn)) {
				throw new Error(`ACP session fork is unavailable while a prompt is in progress: ${sessionId}`);
			}
			await loaded.session.sessionManager.flush();
			const sessionPath = loaded.session.sessionManager.getSessionFile();
			if (!sessionPath) {
				throw new Error(`ACP session cannot be forked before it is persisted: ${sessionId}`);
			}
			return { cwd: await this.#liveReopenCwd(loaded.session, cwd), sessionPath };
		}

		return await this.#placeStoredSession(await this.#findStoredSession(sessionId), cwd, sessionId);
	}

	async #handlePromptEvent(record: ManagedSessionRecord, event: AgentSessionEvent, token: symbol): Promise<void> {
		if (event.type === "tool_execution_end") {
			// Reset in event order, before any early return or `await`: progress the call's background job reports
			// after the call returned is compared afresh, however long the end frame's delivery takes.
			record.lastToolUpdateHashById.delete(event.toolCallId);
		}
		let work = this.#surface.activeWork(record);
		if (!work && event.type === "agent_start") {
			work = this.#surface.beginForeground(record, "agent");
		}
		if (!work || work.cancelRequested) {
			return;
		}

		if (event.type === "tool_execution_start" || event.type === "tool_execution_update") {
			record.toolArgsById.set(event.toolCallId, event.args);
		}

		this.#prepareLiveAssistantMessage(record, event);
		const imageDataCache = new Map<string, string>();
		const resolveImageDataForAcp = (data: string, mimeType: string | undefined): string => {
			const key = `${mimeType ?? ""}\u0000${data}`;
			const cached = imageDataCache.get(key);
			if (cached !== undefined) return cached;
			const resolved = resolveImageDataSync(this.#blobs, data);
			imageDataCache.set(key, resolved);
			return resolved;
		};
		const streamedAssistantError =
			event.type === "message_update" &&
			event.message.role === "assistant" &&
			event.assistantMessageEvent.type === "error";
		for (const notification of this.#surface.mapUpdate(event, record.protocolSessionId, {
			getMessageId: message => this.#getLiveMessageId(record, message),
			getMessageProgress: message => this.#getLiveMessageProgress(record, message),
			getToolArgs: toolCallId => record.toolArgsById.get(toolCallId),
			cwd: record.session.sessionManager.getCwd(),
			resolveImageData: resolveImageDataForAcp,
		})) {
			// A cancel or close between two notifications of one event ends `work`; v2 then drops the rest.
			if (!this.#canDeliver(record, work)) break;
			if (event.type === "tool_execution_update") {
				// Skip a frame identical to the last one sent for this call. Check and store happen before the
				// first `await`, so concurrent handlers compare in event order.
				const hash = Bun.hash(JSON.stringify(notification));
				if (record.lastToolUpdateHashById.get(event.toolCallId) === hash) continue;
				record.lastToolUpdateHashById.set(event.toolCallId, hash);
			}
			// A call the client saw announced stays open until its end; a later progress frame of a backgrounded
			// call never reopens it. Keyed on the event: the wire shape differs per surface (v2 sends every tool
			// frame as `tool_call_update`), and a suppressed call maps to no notification, so it never opens.
			if (event.type === "tool_execution_start") {
				record.openToolCallIds.add(event.toolCallId);
			} else if (event.type === "tool_execution_end") {
				record.openToolCallIds.delete(event.toolCallId);
			}
			// Set only for v1 clients, whose mapped notifications are plain v1 `SessionNotification`s.
			record.displayTerminals?.apply(
				event,
				(notification as SessionNotification).update,
				record.session.sessionManager.getCwd(),
			);
			const delivery = this.#surface.sendMapped(notification);
			if (event.type === "tool_execution_start") record.displayTerminals?.announced(event.toolCallId);
			if (streamedAssistantError) {
				// Resolves true only once the error chunk actually reached the
				// client — a failed delivery keeps the agent_end fallback armed.
				const outcome = delivery.then(
					() => true,
					() => false,
				);
				const prior = work.errorTextDelivery;
				work.errorTextDelivery = prior ? Promise.all([prior, outcome]).then(([a, b]) => a || b) : outcome;
			}
			await delivery;
		}
		if (event.type === "tool_execution_end") {
			record.toolArgsById.delete(event.toolCallId);
		}
		if (event.type === "turn_end") {
			// One model turn finished: refresh the client's context meter mid-prompt.
			if (this.#canDeliver(record, work)) await this.#emitUsageUpdate(record);
		}
		this.#clearLiveAssistantMessageAfterEvent(record, event);

		if (event.type === "agent_end" || event.type === "agent_pause") {
			// Every stopped loop ends this reply. The run's `agent_end` after a pause with no
			// later loop repeats that pause's messages, which were already flushed.
			const repeat = work.lastAgentEnd?.messages === event.messages;
			work.lastAgentEnd = event;
			if (!repeat) {
				await this.#flushMissedFinalAssistantText(record, work, event);
				await this.#flushUnreportedTurnError(record, work, event);
				await this.#emitEndOfTurnUpdates(record, work);
			}
			// Live-message tracking is per assistant reply: reset after this reply's
			// own fallback so a background-job wake reply gets a fresh message id.
			record.liveMessageId = undefined;
			record.liveMessageProgress = undefined;
			// A wake turn's loop end: the first handler is already waiting and will
			// finish the prompt once the session is quiet. v1 holds it to the run's end.
			await this.#finishPromptWhenQuiescent(record, work, token);
		}
	}

	/**
	 * Finish `work` once the session is quiescent. One waiter per prompt:
	 * the first caller (an `agent_end` handler or a steered command) owns it,
	 * later callers return immediately and leave finishing to that waiter.
	 */
	async #finishPromptWhenQuiescent(record: ManagedSessionRecord, work: ForegroundWork, token: symbol): Promise<void> {
		if (work.quiescenceWait) return;
		work.quiescenceWait = this.#waitForAcpPromptIdle(record, work, token);
		await work.quiescenceWait;
		// A cancel ends the work with its own deferred response; this waiter must not settle it first.
		if (this.#surface.activeWork(record) !== work || work.cancelRequested) return;
		// A goal completed or dropped during this prompt: report default mode inside the turn.
		await record.goal.syncAgentModeChange();
		if (this.#surface.activeWork(record) !== work || work.cancelRequested) return;
		if (work.deferredError !== undefined) {
			this.#finishPrompt(record, undefined, work.deferredError);
			return;
		}
		this.#finishPrompt(record, {
			stopReason: resolveStopReason(work),
			usage: buildTurnUsage(work, record.session.sessionManager.getUsageStatistics()),
		});
	}

	/**
	 * Deliver the final visible answer when the assistant `message_end` never
	 * reached this prompt turn's subscription. Session event handlers are
	 * fire-and-forget (`Agent#emit` does not await async listeners), and
	 * `agent_end` is flushed through the session's `#endInFlight` path while the
	 * assistant `message_end` fan-out can still be parked on extension delivery —
	 * so `agent_end` can overtake `message_end`. Once the turn finishes,
	 * `#finishPrompt` unsubscribes and the fallback text emission in
	 * `mapAssistantMessageEnd` is lost for good: a client that only received
	 * `agent_thought_chunk`s stays stuck on the thinking block (#4902). The live
	 * message progress records whether visible text ever reached the client; if
	 * it has not, emit the last assistant message's text before the prompt
	 * resolves. A `message_end` that lands during the end-of-turn waits still
	 * takes the normal mapper path and sees `textEmitted` already set, so the
	 * answer is delivered exactly once.
	 */
	async #flushMissedFinalAssistantText(
		record: ManagedSessionRecord,
		work: ForegroundWork,
		event: LoopEndEvent,
	): Promise<void> {
		const progress = record.liveMessageProgress;
		if (!progress || progress.textEmitted) {
			return;
		}
		const lastAssistant = [...event.messages]
			.reverse()
			.find((message): message is AssistantMessage => message.role === "assistant");
		if (!lastAssistant) {
			return;
		}
		const text = extractAssistantMessageText(lastAssistant);
		if (text.length === 0) {
			return;
		}
		if (!this.#canDeliver(record, work)) return;
		progress.textEmitted = true;
		await this.#emit({
			sessionId: record.protocolSessionId,
			update: {
				sessionUpdate: "agent_message_chunk",
				content: { type: "text", text },
				messageId: record.liveMessageId,
			},
		});
	}

	/**
	 * Surface a turn-fatal provider error that never reached the client. A
	 * request that fails before streaming any assistant events — e.g. GitHub
	 * Copilot's `HTTP 400 model_not_supported` — emits only
	 * `agent_end` with an empty assistant message carrying `errorMessage`
	 * (`Agent#runLoop`'s catch), so no `message_update`/`message_end` ever maps
	 * to a session update and the client sees the turn end silently. Errors
	 * that did stream are tracked via {@link PromptTurnState.errorTextDelivery};
	 * the fallback awaits that delivery and re-sends only when it failed.
	 */
	async #flushUnreportedTurnError(
		record: ManagedSessionRecord,
		work: ForegroundWork,
		event: LoopEndEvent,
	): Promise<void> {
		const streamedDelivery = work.errorTextDelivery;
		if (streamedDelivery && (await streamedDelivery)) {
			return;
		}
		const lastAssistant = [...event.messages]
			.reverse()
			.find((message): message is AssistantMessage => message.role === "assistant");
		if (lastAssistant?.stopReason !== "error") {
			return;
		}
		const errorMessage = lastAssistant.errorMessage;
		if (!errorMessage || isSilentAbort(lastAssistant)) {
			return;
		}
		if (!this.#canDeliver(record, work)) return;
		await this.#emit({
			sessionId: record.protocolSessionId,
			update: {
				sessionUpdate: "agent_message_chunk",
				content: { type: "text", text: errorMessage },
				messageId: record.liveMessageId ?? crypto.randomUUID(),
			},
		});
	}

	/**
	 * Hold the open prompt until no runnable wake is left (see
	 * {@link isAcpSessionQuiescent}): owner-scoped background jobs are settled —
	 * their result turns stream into this prompt — without a time limit, since a
	 * client Stop aborts the signal. Before declaring quiet, every other
	 * prompt-event handler must finish delivering, or a wake turn's `agent_end`
	 * fallback could land after the caller unsubscribes.
	 */
	async #waitForAcpPromptIdle(record: ManagedSessionRecord, work: ForegroundWork, token: symbol): Promise<void> {
		const session = record.session;
		const signal = work.abortController.signal;
		while (!signal.aborted) {
			await session.waitForIdle();
			if (signal.aborted) return;
			if (
				this.#surface.holdsForegroundForBackgroundWork &&
				!session.isStreaming &&
				!session.hasAdmittedSubmission &&
				session.isRunActive
			) {
				try {
					await untilAborted(signal, () => session.waitForRunEnd());
				} catch (error) {
					if (signal.aborted) return;
					throw error;
				}
				continue;
			}
			if (!isAcpSessionQuiescent(record, work, this.#surface.holdsForegroundForBackgroundWork)) {
				await nextMacrotask();
				continue;
			}
			// Let a wake scheduled by the idle transition register, then drain the
			// other handlers' deliveries before re-checking.
			await nextMacrotask();
			await this.#waitForOtherPromptEventHandlers(record, token);
			if (signal.aborted) return;
			if (isAcpSessionQuiescent(record, work, this.#surface.holdsForegroundForBackgroundWork)) return;
		}
	}

	#prepareLiveAssistantMessage(record: ManagedSessionRecord, event: AgentSessionEvent): void {
		if (
			(event.type === "message_start" || event.type === "message_update" || event.type === "message_end") &&
			event.message.role === "assistant" &&
			(event.type === "message_start" || !record.liveMessageId || !record.liveMessageProgress)
		) {
			record.liveMessageId = crypto.randomUUID();
			record.liveMessageProgress = { textEmitted: false, thoughtEmitted: false };
		}
	}

	/**
	 * Reset live-message tracking once the assistant `message_end` is handled.
	 * The `agent_end` reset happens inside the `agent_end` branch of
	 * `#handlePromptEvent` — after `#flushMissedFinalAssistantText` — so a
	 * `message_end` that arrives during the end-of-turn waits maps against the
	 * real progress instead of resurrecting a fresh one (which would double-emit
	 * the final answer).
	 */
	#clearLiveAssistantMessageAfterEvent(record: ManagedSessionRecord, event: AgentSessionEvent): void {
		if (event.type === "message_end" && event.message.role === "assistant") {
			record.liveMessageId = undefined;
			record.liveMessageProgress = undefined;
		}
	}

	#getLiveMessageId(record: ManagedSessionRecord, message: unknown): string | undefined {
		if (typeof message !== "object" || message === null) {
			return undefined;
		}
		record.liveMessageId ??= crypto.randomUUID();
		return record.liveMessageId;
	}

	#getLiveMessageProgress(
		record: ManagedSessionRecord,
		message: unknown,
	): { textEmitted: boolean; thoughtEmitted: boolean } | undefined {
		if (typeof message !== "object" || message === null) {
			return undefined;
		}
		record.liveMessageProgress ??= { textEmitted: false, thoughtEmitted: false };
		return record.liveMessageProgress;
	}

	#finishPrompt(record: ManagedSessionRecord, response?: PromptResponse, error?: unknown): void {
		const work = this.#surface.activeWork(record);
		if (!work) {
			return;
		}
		record.openToolCallIds.clear();
		record.toolArgsById.clear();
		this.#surface.onForegroundEnd(
			record,
			work,
			error !== undefined ? { error } : { response: response ?? { stopReason: "end_turn" } },
		);
	}

	async #emitCommandOutput(record: ManagedSessionRecord, text: string): Promise<void> {
		if (!text) {
			return;
		}
		await this.#trackCommandDelivery(record, () =>
			this.#emit({
				sessionId: record.protocolSessionId,
				update: {
					sessionUpdate: "agent_message_chunk",
					content: { type: "text", text },
					messageId: crypto.randomUUID(),
				},
			}),
		);
	}

	#assertAbsoluteCwd(cwd: string): void {
		if (!path.isAbsolute(cwd)) {
			// The other platform's absolute path: the editor runs on another machine than omp.
			const foreign = path.win32.isAbsolute(cwd) || path.posix.isAbsolute(cwd);
			throw new Error(
				foreign
					? `${cwd} is a folder on your editor's machine, but omp runs on another one (${os.hostname()}). Open the folder there as a remote project in your editor and start omp from that project.`
					: `ACP cwd must be absolute: ${cwd}`,
			);
		}
	}

	#convertPromptBlocks(blocks: PromptRequest["prompt"]): { text: string; images: AgentImageContent[] } {
		const textParts: string[] = [];
		const images: AgentImageContent[] = [];
		for (const block of blocks) {
			switch (block.type) {
				case "text":
					textParts.push(block.text);
					break;
				case "image":
					images.push({ type: "image", data: block.data, mimeType: block.mimeType });
					break;
				case "resource":
					// Select arms by *type*, not key presence: `session/prompt`
					// blocks reach here without the `_session/steering`
					// validation, and a mixed shape (a string blob plus a
					// non-string text key) would otherwise inject the raw
					// field value as text instead of the image. The `in`
					// checks narrow the union; the typeof checks keep a
					// malformed arm from winning it.
					if ("text" in block.resource && typeof block.resource.text === "string") {
						textParts.push(block.resource.text);
					} else if (
						"blob" in block.resource &&
						typeof block.resource.blob === "string" &&
						typeof block.resource.mimeType === "string" &&
						block.resource.mimeType.startsWith("image/")
					) {
						// `embeddedContext: true` covers both text and blob resources, but
						// blobs aren't directly consumable by the LLM. Route image blobs
						// to the images array so the user's intent survives; everything
						// else falls back to the URI placeholder below.
						images.push({ type: "image", data: block.resource.blob, mimeType: block.resource.mimeType });
					} else {
						textParts.push(`[embedded resource: ${block.resource.uri}]`);
					}
					break;
				case "resource_link":
					textParts.push(`[${block.title ?? block.name}](${block.uri})`);
					break;
				case "audio":
					textParts.push("[audio omitted]");
					break;
			}
		}
		return {
			text: textParts.join("\n\n").trim(),
			images,
		};
	}

	async #pushConfigOptionUpdate(record: ManagedSessionRecord): Promise<void> {
		await this.#emit({
			sessionId: record.protocolSessionId,
			update: {
				sessionUpdate: "config_option_update",
				configOptions: this.#buildConfigOptions(record),
			},
		});
	}

	#buildConfigOptions(record: ManagedSessionRecord): SessionConfigOption[] {
		const session = record.session;
		const currentModeId = record.goal.modeId;
		const modeOptions = uniqueSelectOptions(
			this.#getAvailableModes(session).map(mode => ({
				value: mode.id,
				name: mode.name,
				description: mode.description,
			})),
		);
		const configOptions: SessionConfigOption[] = [
			{
				id: MODE_CONFIG_ID,
				name: "Mode",
				category: "mode",
				type: "select",
				currentValue: coerceSelectCurrent(modeOptions, currentModeId),
				options: modeOptions,
			},
		];

		const models = session.getAvailableModels();
		const currentModel = session.model;
		if (models.length > 0 || currentModel) {
			const listed = models.some(model => currentModel && this.#toModelId(model) === this.#toModelId(currentModel))
				? models
				: currentModel
					? [currentModel, ...models]
					: models;
			const modelOptions = uniqueSelectOptions(
				listed.map(model => ({
					value: this.#toModelId(model),
					name: model.name,
					description: `${model.provider}/${model.id}`,
				})),
			);
			configOptions.push({
				id: MODEL_CONFIG_ID,
				name: "Model",
				category: "model",
				type: "select",
				currentValue: coerceSelectCurrent(
					modelOptions,
					currentModel ? this.#toModelId(currentModel) : modelOptions[0]!.value,
				),
				options: modelOptions,
			});
		}

		const thinkingOptions = uniqueSelectOptions(this.#buildThinkingOptions(session));
		configOptions.push({
			id: THINKING_CONFIG_ID,
			name: "Thinking",
			category: "thought_level",
			type: "select",
			currentValue: coerceSelectCurrent(
				thinkingOptions,
				this.#toThinkingConfigValue(
					session.model?.reasoning ? this.#getConfiguredThinkingLevel(session) : undefined,
				),
			),
			options: thinkingOptions,
		});
		return configOptions;
	}

	/** Current value of every select config option, keyed by config id. */
	#selectConfigValues(record: ManagedSessionRecord): Map<string, string> {
		const values = new Map<string, string>();
		for (const option of this.#buildConfigOptions(record)) {
			if (option.type === "select") values.set(option.id, option.currentValue);
		}
		return values;
	}

	/**
	 * `thought_level` offers only explicit efforts, never OMP's `auto`. The
	 * category is a closed effort vocabulary for clients, which map each value
	 * onto their own enum; JetBrains rejects the whole session setup on an
	 * unknown one ("Couldn't load session settings"). `auto` stays the session's
	 * internal default and is reported as {@link THINKING_OFF} on the wire.
	 */
	#buildThinkingOptions(session: AgentSession): Array<{ value: string; name: string; description?: string }> {
		return [
			...(canTurnThinkingOff(session.model) ? [{ value: THINKING_OFF, name: "Off" }] : []),
			...session.getAvailableThinkingLevels().map(level => ({
				value: level,
				name: level,
			})),
		];
	}
	#getConfiguredThinkingLevel(session: AgentSession): string | undefined {
		const configuredThinkingLevel = (session as { configuredThinkingLevel?: () => string | undefined })
			.configuredThinkingLevel;
		return typeof configuredThinkingLevel === "function"
			? configuredThinkingLevel.call(session)
			: session.thinkingLevel;
	}

	#toThinkingConfigValue(value: string | undefined): string {
		if (!value || value === "inherit" || value === AUTO_THINKING) return THINKING_OFF;
		return value;
	}

	async #setModelById(session: AgentSession, modelId: string): Promise<void> {
		await session.modelRegistry.awaitBackgroundRefresh();
		const model = session.getAvailableModels().find(candidate => this.#toModelId(candidate) === modelId);
		if (!model) {
			throw new Error(`Unknown ACP model: ${modelId}`);
		}
		await session.setModel(model);
	}

	#setThinkingLevelById(session: AgentSession, value: string): void {
		const thinkingLevel = parseConfiguredThinkingLevel(value);
		if (!thinkingLevel) {
			throw new Error(`Unknown ACP thinking level: ${value}`);
		}
		session.setThinkingLevel(thinkingLevel);
	}

	#toModelId(model: Model): string {
		return `${model.provider}/${model.id}`;
	}

	#getAvailableModes(session: AgentSession): Array<{ id: string; name: string; description: string }> {
		const modes = [{ id: ACP_DEFAULT_MODE_ID, name: "Default", description: "Standard ACP headless mode" }];
		// Plan mode ends by `propose`, which a --no-tools session does not register.
		if (cfgPlanEnabled.get(session.settings) && !session.restrictToolNames) {
			modes.push({
				id: ACP_PLAN_MODE_ID,
				name: "Plan",
				description: "Read-only planning mode that drafts a plan to a markdown file before any code changes",
			});
		}
		if (goalModeOffered(session)) {
			modes.push({
				id: ACP_GOAL_MODE_ID,
				name: "Goal",
				description: "Your next message becomes a persistent objective the agent keeps working on until it is done",
			});
		}
		return modes;
	}

	/** The plan-state effects of a client mode request; the actor orders them against goal effects. */
	#modeTransition(record: ManagedSessionRecord, modeId: string): AcpModeTransition {
		const session = record.session;
		return {
			modeId,
			assertAvailable: () => {
				if (!this.#getAvailableModes(session).some(mode => mode.id === modeId)) {
					throw new Error(`Unsupported ACP mode: ${modeId}`);
				}
			},
			installPlan: async () => {
				const previous = session.getPlanModeState();
				const planFilePath = previous?.planFilePath ?? DEFAULT_PLAN_FILE_URL;
				session.setPlanModeState({
					enabled: true,
					planFilePath,
					workflow: previous?.workflow ?? "parallel",
					reentry: previous !== undefined,
				});
				// Mirror `InteractiveMode.#enterPlanMode`: register the plan-proposal
				// handler that consumes `propose` submissions from plan mode. Without
				// this, proposal dispatch falls through and plan mode has no approval
				// path (issue #1869).
				session.setPlanProposalHandler?.(
					(plan, owns) => this.#handleAcpPlanProposal(record, plan, owns),
					() => record.goal.reservePlanProposal(),
				);
				if (previous?.enabled) return;
				session.sessionManager.appendModeChange("plan", this.#planJournalData(record, planFilePath));
				await this.#syncPlanModel(record);
			},
			clearPlan: async () => {
				const wasPlanning = session.getPlanModeState()?.enabled === true;
				session.setPlanProposalHandler?.(null);
				session.setPlanModeState(undefined);
				// Keep the pre-plan selection journaled until #applyPlanModel restores it: a deferred restore
				// is dropped when the session closes first, and the next load restores it from this entry.
				if (wasPlanning) session.sessionManager.appendModeChange("none", this.#prePlanJournalData(record));
				await this.#syncPlanModel(record);
			},
		};
	}

	/** The plan journal entry: the plan path plus the pre-plan selection once the plan switch has captured it. */
	#planJournalData(record: ManagedSessionRecord, planFilePath: string): Record<string, unknown> {
		return { planFilePath, ...this.#prePlanJournalData(record) };
	}

	#prePlanJournalData(record: ManagedSessionRecord): Record<string, unknown> {
		const prePlan = record.prePlanModel;
		return prePlanJournalData(
			prePlan && { identity: formatModelStringWithRouting(prePlan.model), thinkingLevel: prePlan.thinkingLevel },
		);
	}

	/**
	 * ACP reopens every session in Default mode. A session journaled in plan mode, or one that left plan mode
	 * before its deferred restore landed, would otherwise come back on the plan model with nothing left to
	 * return from, so restore the journaled pre-plan selection and record the exit.
	 */
	async #leaveJournaledPlanMode(session: AgentSession): Promise<void> {
		const entry = session.sessionManager.getBranchView().findLast(candidate => candidate.type === "mode_change");
		if (entry?.type !== "mode_change") return;
		const prePlan = readPrePlanJournalData(entry.data);
		if (entry.mode !== "plan" && !(entry.mode === "none" && prePlan)) return;
		if (prePlan) {
			const { identity, thinkingLevel } = prePlan;
			// Background discovery may not have listed the pre-plan model yet.
			await session.modelRegistry.awaitBackgroundRefresh();
			const model = resolveExactModelIdentity(identity, session.modelRegistry);
			try {
				if (!model) logger.warn("ACP could not find the pre-plan model of a reopened session", { identity });
				else if (routedModelsAreEqual(session.model, model)) session.setThinkingLevel(thinkingLevel);
				else await session.setModelTemporary(model, thinkingLevel);
			} catch (error) {
				// Keep the session loadable when the pre-plan model lost its credentials.
				logger.warn("ACP could not restore the pre-plan model of a reopened session", { identity, error });
			}
		}
		session.sessionManager.appendModeChange("none");
	}

	#syncPlanModel(record: ManagedSessionRecord): Promise<void> | undefined {
		const { session } = record;
		if (!record.planModelSync && !record.prePlanModel && !session.settings.getModelRole("plan")) return;

		// Approval can run inside the current turn. Wait for idle without blocking
		// the tool result, and reconcile the latest mode rather than a stale switch.
		const deferred = session.isStreaming;
		const sync = Promise.resolve(record.planModelSync)
			.then(async () => {
				if (record.closedError) return;
				if (session.isStreaming) await session.waitForIdle();
				if (record.closedError) return;
				await this.#applyPlanModel(record);
				if (deferred && !record.lifetimeUpdatesReady && !record.closedError) {
					await this.#pushConfigOptionUpdate(record);
				}
			})
			.catch(error => {
				logger.warn("Failed to reconcile ACP plan model", { acpSessionId: record.protocolSessionId, error });
			})
			.finally(() => {
				if (record.planModelSync === sync) record.planModelSync = undefined;
			});
		record.planModelSync = sync;
		return deferred ? undefined : sync;
	}

	async #applyPlanModel(record: ManagedSessionRecord): Promise<void> {
		const { session } = record;
		const state = session.getPlanModeState();
		if (state?.enabled) {
			const current = session.model;
			const resolved = session.resolveRoleModelWithThinking("plan");
			if (!resolved.model) return;
			if (current && !record.prePlanModel) {
				record.prePlanModel = { model: current, thinkingLevel: session.configuredThinkingLevel() };
				// Journal the selection only once captured: a switch that never ran has nothing to restore.
				session.sessionManager.appendModeChange("plan", this.#planJournalData(record, state.planFilePath));
			}
			const transition = resolvePlanModelTransition(current, resolved, false);
			if (transition.kind === "thinking") {
				session.setThinkingLevel(transition.thinkingLevel);
			} else if (transition.kind === "apply") {
				await session.setModelTemporary(transition.model, transition.thinkingLevel);
			}
		} else if (record.prePlanModel) {
			const { model, thinkingLevel } = record.prePlanModel;
			if (routedModelsAreEqual(session.model, model)) {
				session.setThinkingLevel(thinkingLevel);
			} else {
				await session.setModelTemporary(model, thinkingLevel);
			}
			record.prePlanModel = undefined;
			// Restored: a later load must not restore this selection over the user's next choice.
			session.sessionManager.appendModeChange("none");
		}
	}

	/**
	 * Plan-proposal handler installed while ACP plan mode is active. The agent
	 * submits the finalized plan by passing its `<slug>`/title to `propose`;
	 * the session resolves the plan file once
	 * (`AgentSession.submitPlanProposal`), and this handler asks the ACP client to confirm (via `unstable_createElicitation`
	 * when supported), and on approval keeps the chosen plan path, exits plan
	 * mode, switches to the execution model the operator picked, and notifies
	 * the client so the agent regains full tools.
	 *
	 * Mirrors `InteractiveMode.#handlePlanProposal` for the parts the agent sees
	 * (same `PlanApprovalDetails` shape). Clients without form-mode elicitation
	 * cannot approve, so the plan is refused and plan mode stays on (#11686).
	 * The model switch lands mid-turn on purpose: the agent loop reads the
	 * model per LLM call, so the implementation steps after this tool result
	 * already run on the chosen model.
	 */
	async #handleAcpPlanProposal(
		record: ManagedSessionRecord,
		plan: ResolvedApprovedPlan,
		owns: PlanProposalOwnership,
	): Promise<AgentToolResult<unknown>> {
		const session = record.session;
		// `owns` was reserved when the proposal was dispatched. Resolution and review awaited since, and the
		// client may answer after a later mode selection or a transcript switch. It is checked first, before
		// the current Plan state is read, so a superseded proposal never fails on state that moved on; it is
		// checked again before asking and before every write below, synchronously.
		if (!owns()) return planProposalSupersededResult(plan.title);
		const state = session.getPlanModeState();
		if (!state?.enabled) {
			throw new ToolError("Plan mode is not active.");
		}
		const { planFilePath, planContent, title: resolvedTitle } = plan;
		const planAbsolutePath = this.#resolveAcpPlanFilePath(session, planFilePath);
		const choice = await this.#requestAcpPlanApprovalChoice(record, session, resolvedTitle, planAbsolutePath);
		const details: PlanApprovalDetails = {
			planFilePath,
			title: resolvedTitle,
			planExists: true,
		};
		if (!owns()) return planProposalSupersededResult(plan.title);
		if (!choice.approved) {
			// Rejection keeps plan mode active for another planning turn. Promote the
			// reviewed path into plan-mode state so the next `#buildPlanModeMessage()`
			// targets the plan just reviewed, not the stale state path.
			// Re-read the state: a Default switch during the awaited plan read clears it, and
			// writing back the stale snapshot would re-enable plan mode.
			const current = session.getPlanModeState();
			if (current?.enabled && current.planFilePath !== planFilePath) {
				session.setPlanModeState({ ...current, planFilePath });
				// Like the TUI, journal the promoted path so a resumed session plans against it.
				session.sessionManager.appendModeChange("plan", this.#planJournalData(record, planFilePath));
			}
			// Without elicitation.form a retried propose hits the same refusal; a Default mode switch
			// (#applyModeChange) is the way out, and it may already have cleared plan mode.
			const text = prompt.render(acpPlanNotApprovedPrompt, {
				noForm: !this.#supportsFormElicitation,
				stillPlanning: current?.enabled === true,
				title: normalizePlanTitle(resolvedTitle).title,
			});
			return { content: [{ type: "text" as const, text }], details };
		}
		// Approved. The next turn injects the plan as context from the plan reference.
		// A plan whose bytes a review bound executes from an immutable snapshot of those
		// bytes, so later edits to the agent-chosen file cannot change what gets executed.
		const configBeforeApproval = this.#selectConfigValues(record);
		// Snapshot creation awaits a file write; the reference is installed only once the proposal still owns the session.
		const executionPlanPath = plan.reviewedSha256 ? await session.createApprovedPlanSnapshot(plan) : planFilePath;
		if (!owns()) return planProposalSupersededResult(plan.title);
		session.setPlanReferencePath(executionPlanPath);
		// A chosen implementation tier replaces the pre-plan model, so the exit entry journals no selection
		// to restore; otherwise leaving plan mode restores it, deferred until the approving turn ends.
		if (choice.executionModel) record.prePlanModel = undefined;
		record.goal.exitPlan(() => {
			session.setPlanProposalHandler?.(null);
			session.setPlanModeState(undefined);
			// Recorded approval: a restored session may inject only an approved plan reference. The pre-plan
			// selection stays journaled until #applyPlanModel restores it (see clearPlan).
			session.sessionManager.appendModeChange("none", {
				approvedPlanFilePath: executionPlanPath,
				...this.#prePlanJournalData(record),
			});
		});
		let autosaveFailed = false;
		try {
			await autosaveApprovedPlan({
				settings: session.settings,
				cwd: session.sessionManager.getCwd(),
				title: resolvedTitle,
				planContent,
			});
		} catch (error) {
			logger.warn("Failed to autosave approved plan", {
				acpSessionId: record.protocolSessionId,
				error,
			});
			autosaveFailed = true;
		}
		if (!choice.executionModel) await this.#syncPlanModel(record);
		let modelNote = "";
		const executionModel = choice.executionModel;
		if (executionModel && !this.#isActiveRoleModel(session, executionModel)) {
			const modelLabel = `${executionModel.role} (${executionModel.model.name || executionModel.model.id})`;
			try {
				await session.applyRoleModel(executionModel);
				modelNote = ` Implementation model: ${modelLabel}.`;
			} catch (error) {
				logger.warn("Failed to apply plan execution model", {
					acpSessionId: record.protocolSessionId,
					role: executionModel.role,
					error,
				});
				modelNote = ` (Could not switch to the ${executionModel.role} model; continuing with the current model.)`;
			}
		}
		record.goal.recordAgentConfigOverrides(configBeforeApproval);
		try {
			await record.goal.announceMode();
		} catch (error) {
			logger.warn("Failed to emit mode updates after plan approval", {
				acpSessionId: record.protocolSessionId,
				error,
			});
		}
		const autosaveNote = autosaveFailed ? " (Plan autosave failed; continuing.)" : "";
		return {
			content: [
				{
					type: "text" as const,
					text: `Plan approved at ${executionPlanPath}. Plan mode exited; proceed with the implementation.${modelNote}${autosaveNote}`,
				},
			],
			details,
		};
	}

	/** Whether applying `entry` would leave the session on the same model and effective thinking level. */
	#isActiveRoleModel(session: AgentSession, entry: ResolvedRoleModel): boolean {
		const current = session.model;
		if (!current || !modelsAreEqual(entry.model, current)) return false;
		return !entry.explicitThinkingLevel || entry.thinkingLevel === session.thinkingLevel;
	}

	#resolveAcpPlanFilePath(session: AgentSession, planFilePath: string): string {
		return resolvePlanFilePath(planFilePath, {
			localProtocolOptions: {
				getArtifactsDir: () => session.sessionManager.getArtifactsDir(),
				getSessionId: () => session.sessionManager.getSessionId(),
			},
			cwd: session.sessionManager.getCwd(),
		});
	}

	/**
	 * Ask the ACP client to confirm plan approval and pick the execution model.
	 * With two or more `cycleOrder` role models the select offers one
	 * `approve:<role>` option per role plus `refine`, preselecting the
	 * `default` role (else the active tier) like the TUI approval slider.
	 * Without tiers it offers a bare `approve`/`refine` pair.
	 *
	 * Approves ONLY on an explicit approve value naming a known tier (or the
	 * bare approve without tiers). Refine, dismissal, timeout, or any other
	 * value falls through to refine semantics, so closing the dialog can never
	 * grant write access. Clients without `elicitation.form` support get a
	 * refusal without a prompt, since no confirmation surface exists and
	 * silence must never read as approval (#11686); the caller tells the agent
	 * how to proceed.
	 *
	 * Before the dialog it publishes the plan file as a completed `read` tool
	 * call so clients render it as a clickable file chip; elicitation text
	 * cannot carry a `file://` link (IntelliJ only follows http/https/mailto).
	 */
	async #requestAcpPlanApprovalChoice(
		record: ManagedSessionRecord,
		session: AgentSession,
		title: string,
		planPath: string,
	): Promise<{ approved: false } | { approved: true; executionModel?: ResolvedRoleModel }> {
		if (!this.#supportsFormElicitation) return { approved: false };
		try {
			await this.#emit({
				sessionId: record.protocolSessionId,
				update: buildToolCallStartUpdate({
					toolCallId: crypto.randomUUID(),
					toolName: "read",
					args: { path: planPath },
					// No colon-space: an intent's label ends at the first one (`toolIntentLabel`).
					intent: `Plan — ${title}`,
					cwd: session.sessionManager.getCwd(),
					status: "completed",
				}),
			});
		} catch (error) {
			logger.warn("Failed to publish plan file location", { acpSessionId: record.protocolSessionId, error });
		}
		const cycle = session.getRoleModelCycle(cfgCycleOrder.get(session.settings));
		const tiers = cycle && cycle.models.length > 1 ? cycle.models : [];
		let options: Array<{ const: string; title: string }>;
		let defaultValue: string;
		if (cycle && tiers.length > 0) {
			const defaultIndex = tiers.findIndex(entry => entry.role === "default");
			const preselected = tiers[defaultIndex >= 0 ? defaultIndex : cycle.currentIndex].role;
			options = tiers.map(entry => ({
				const: `${PLAN_APPROVE_VALUE_PREFIX}${entry.role}`,
				title: `Approve → ${entry.role} · ${entry.model.name || entry.model.id}`,
			}));
			defaultValue = `${PLAN_APPROVE_VALUE_PREFIX}${preselected}`;
		} else {
			options = [{ const: PLAN_APPROVE_VALUE, title: "Approve and execute" }];
			defaultValue = PLAN_APPROVE_VALUE;
		}
		options.push({ const: PLAN_REFINE_VALUE, title: "Refine plan" });
		// Single plain-text line: IntelliJ flattens the message into a one-line
		// header and renders no markdown or HTML, so the path rides in the
		// field description (shown as a short subtitle) instead.
		const value = await trackInteraction(
			this.#surface.activeWork(record),
			work => this.#surface.onInteractionChanged(record, work),
			() =>
				elicitFromAcpClient(
					request => this.#surface.elicitForm(request),
					record.protocolSessionId,
					"select",
					`Approve plan "${title}" and start implementation?`,
					{
						type: "string",
						title: "Implementation",
						description: `Plan file: ${shortenPath(planPath)}`,
						oneOf: options,
						default: defaultValue,
					},
					undefined,
				),
		);
		if (tiers.length === 0) {
			return value === PLAN_APPROVE_VALUE ? { approved: true } : { approved: false };
		}
		if (typeof value !== "string" || !value.startsWith(PLAN_APPROVE_VALUE_PREFIX)) return { approved: false };
		const role = value.slice(PLAN_APPROVE_VALUE_PREFIX.length);
		const executionModel = tiers.find(entry => entry.role === role);
		return executionModel ? { approved: true, executionModel } : { approved: false };
	}

	#buildModeState(record: ManagedSessionRecord): SessionModeState {
		return {
			availableModes: this.#getAvailableModes(record.session),
			currentModeId: record.goal.modeId,
		};
	}

	#buildCurrentModeUpdate(record: ManagedSessionRecord): SessionUpdate {
		return {
			sessionUpdate: "current_mode_update",
			currentModeId: record.goal.modeId,
		};
	}

	async #buildAvailableCommands(session: AgentSession): Promise<AvailableCommand[]> {
		return toAcpAvailableCommands(await buildAvailableSlashCommands(session, acpHostFeatures(session)));
	}

	#toSessionInfo(session: StoredSessionInfo): SessionInfo {
		return {
			sessionId: session.id,
			cwd: session.cwd,
			title: session.title,
			updatedAt: session.modified.toISOString(),
			_meta: {
				messageCount: session.messageCount,
				size: session.size,
			},
		};
	}

	#scheduleBootstrapUpdates(sessionId: string): void {
		// Defer first notifications until the response has reached the client.
		// Zed's agent-client-protocol reader dispatches responses and
		// notifications to different async tasks; sending the first
		// `available_commands_update` from `setTimeout(0)` reliably loses the
		// race against the response handler and Zed logs `Received session
		// notification for unknown session` then drops the update — leaving
		// the slash-command palette empty (#1015 follow-up; see
		// zed-industries/zed#55965 for the same race biting other ACP agents).
		// `ACP_BOOTSTRAP_RACE_GUARD_MS` is invisible to the operator and large
		// enough that the response future has scheduled before our timer fires
		// on stdio-only transports.
		//
		// Lifetime events are captured at registration. Config changes before
		// this guard are represented in the response's snapshot. Buffer compaction
		// and retry transitions so the client can observe them once it knows the session.
		// A prompt can open delivery sooner: it proves the client knows the id.
		//
		// A client loading an open session rebuilds its view, so the title is sent again.
		const opened = this.#sessions.get(sessionId);
		if (opened?.publishedTitle !== undefined) opened.publishedTitle = null;
		setTimeout(() => {
			if (this.#connection.signal.aborted) {
				return;
			}
			const record = this.#sessions.get(sessionId);
			if (!record) {
				return;
			}
			this.#activateLifetimeUpdates(record);
			if (!record.commandMetadataUnsubscribe) {
				record.commandMetadataUnsubscribe = record.session.subscribeCommandMetadataChanged(() => {
					void this.#emitAvailableCommandsUpdate(record).catch(error => {
						logger.warn("Failed to emit ACP available commands update", { error: String(error) });
					});
				});
			}
			// A client that disconnects mid-bootstrap rejects the sends; nothing is left to tell.
			void this.#emitBootstrapUpdates(sessionId, record).catch(error => {
				logger.warn("Failed to emit ACP bootstrap updates", { error: String(error) });
			});
		}, ACP_BOOTSTRAP_RACE_GUARD_MS);
	}

	async #emitBootstrapUpdates(sessionId: string, record: ManagedSessionRecord): Promise<void> {
		if (this.#sessions.get(sessionId) !== record) {
			return;
		}
		// MCP startup failures queued by `#configureMcpServers` flush here,
		// behind the bootstrap race guard, so the client can finally attribute
		// them to a session it knows.
		for (const { name, message, oauthCapable } of record.pendingMcpStartupChunks.splice(0)) {
			const recovery = oauthCapable
				? `until it is reauthorized (/mcp reauth ${name}) or the client restarts the session`
				: "until the client restarts the session";
			await this.#emit({
				sessionId,
				update: {
					sessionUpdate: "agent_message_chunk",
					content: {
						type: "text",
						text: `MCP server "${name}" failed to connect: ${message}. Its tools are unavailable ${recovery}.`,
					},
				},
			});
		}
		await this.#emit({
			sessionId,
			update: {
				sessionUpdate: "available_commands_update",
				availableCommands: await this.#buildAvailableCommands(record.session),
			},
		});
		this.#publishTitle(record);
		// Lets clients show the context meter before the first prompt.
		await this.#emitUsageUpdate(record);
	}

	/** Send the session's title if this client has not seen it. `null` clears a title it was sent earlier. */
	#publishTitle(record: ManagedSessionRecord): void {
		if (!record.lifetimeUpdatesReady || record.closedError) return;
		const title = record.session.sessionName;
		if (title === record.publishedTitle) return;
		record.publishedTitle = title;
		void this.#trackLifetimeDelivery(record, undefined, "session_info_update", () =>
			this.#emit({
				sessionId: record.protocolSessionId,
				update: { sessionUpdate: "session_info_update", title: title ?? null },
			}),
		);
	}

	async #emitAvailableCommandsUpdate(record: ManagedSessionRecord): Promise<void> {
		// Built before the send starts: the frame goes out in the same step the delivery is tracked.
		const availableCommands = await this.#buildAvailableCommands(record.session);
		await this.#emit({
			sessionId: record.protocolSessionId,
			update: { sessionUpdate: "available_commands_update", availableCommands },
		});
	}

	async #emitUsageUpdate(record: ManagedSessionRecord): Promise<void> {
		const contextUsage = record.session.getContextUsage();
		if (!contextUsage) {
			return;
		}
		const cost = this.#sessionTreeCost(record);
		await this.#emit({
			sessionId: record.protocolSessionId,
			update: {
				sessionUpdate: "usage_update",
				size: contextUsage.contextWindow,
				// Clients decode token counts as integers (IntelliJ: Kotlin `Long`).
				used: Math.round(contextUsage.tokens ?? 0),
				cost: cost > 0 ? { amount: cost, currency: "USD" } : undefined,
			},
		});
	}

	async #emitEndOfTurnUpdates(record: ManagedSessionRecord, work: ForegroundWork): Promise<void> {
		const sessionId = record.protocolSessionId;
		if (!this.#canDeliver(record, work)) return;
		await this.#emitUsageUpdate(record);
		if (!this.#canDeliver(record, work)) return;

		await this.#emit({
			sessionId,
			update: {
				sessionUpdate: "session_info_update",
				updatedAt: new Date().toISOString(),
			},
		});
	}

	/**
	 * The session's own spend plus its subagent tree, totalled as the TUI status
	 * line does. `task` results carry only blocking children's spend, so the tree
	 * cost adds background children; the task-result sum stays its floor.
	 * Synchronous on purpose: an await here would let a cancelled turn's
	 * `usage_update` land after the client already saw the turn go idle.
	 */
	#sessionTreeCost(record: ManagedSessionRecord): number {
		// Loads hydrate before registering; this only starts it for a session switched in place.
		void record.session.hydratePersistedSubagents();
		const usage = record.session.sessionManager.getUsageStatistics();
		const treeCost = record.session.getSubagentTreeSpend().cost;
		return Math.max(0, usage.cost - usage.subagentCost) + Math.max(treeCost, usage.subagentCost);
	}

	async #listStoredSessions(cwd?: string): Promise<StoredSessionInfo[]> {
		const sessions = cwd ? await SessionManager.list(cwd) : await SessionManager.listAll();
		return sessions.sort((left, right) => right.modified.getTime() - left.modified.getTime());
	}

	#parseCursor(cursor: string | undefined): number {
		if (!cursor) {
			return 0;
		}
		const parsed = Number.parseInt(cursor, 10);
		if (!Number.isFinite(parsed) || parsed < 0) {
			throw new Error(`Invalid ACP session cursor: ${cursor}`);
		}
		return parsed;
	}

	async #configureExtensions(record: ManagedSessionRecord): Promise<void> {
		if (record.extensionsConfigured) {
			return;
		}

		const uiContext = createAcpExtensionUiContext(
			this.#connection,
			() => record.protocolSessionId,
			this.#supportsFormElicitation ? FORM_ELICITATION_CAPABILITIES : undefined,
			run =>
				trackInteraction(
					this.#surface.activeWork(record),
					work => this.#surface.onInteractionChanged(record, work),
					run,
				),
			request => this.#surface.elicitForm(request),
			{
				request: (toolCall, options, signal, steeringSignal) =>
					this.#surface.permissionRequest(
						record,
						record.protocolSessionId,
						toolCall,
						options,
						signal,
						steeringSignal,
					),
				getCwd: () => record.session.sessionManager.getCwd(),
				watchSupersede: loopSteeringSignal => record.session.watchApprovalSupersede(loopSteeringSignal),
				isAnnounced: toolCallId => record.openToolCallIds.has(toolCallId),
				finishCard: (toolCallId, status) =>
					this.#emit({
						sessionId: record.protocolSessionId,
						update: { sessionUpdate: "tool_call_update", toolCallId, status },
					}),
			},
		);
		// Every client gets the tool UI context, so approvals reach `approve` (a permission request)
		// without form elicitation; `hasUI` stays tied to form support for `ask`, PTY selection and
		// the computer supervisor.
		record.setToolUIContext?.(uiContext, this.#supportsFormElicitation);
		if (this.#supportsFormElicitation) {
			record.session.setUsageFallbackConfirmer((confirmation, signal) => {
				const reserve =
					confirmation.remainingPercent === undefined
						? "inside the configured reserve margin"
						: `${confirmation.remainingPercent.toFixed(1)}% remaining`;
				return uiContext.confirm(
					"Coding-plan reserve reached",
					`${confirmation.from} has ${reserve}. Switch to ${confirmation.to}? Choose No to keep using the current plan.`,
					{ signal },
				);
			});
		}

		const extensionRunner = record.session.extensionRunner;
		if (!extensionRunner) {
			record.extensionsConfigured = true;
			return;
		}

		extensionRunner.initialize(
			{
				sendMessage: (message, options) => {
					record.session.sendCustomMessage(message, options).catch((error: unknown) => {
						logger.warn("ACP extension sendMessage failed", { error });
					});
				},
				sendUserMessage: (content, options) => {
					const task = record.session.sendUserMessage(content, options);
					this.#trackExtensionUserMessage(record, task);
					return task;
				},
				appendEntry: (customType, data) => {
					record.session.sessionManager.appendCustomEntry(customType, data);
				},
				setLabel: (targetId, label) => {
					record.session.sessionManager.appendLabelChange(targetId, label);
				},
				getActiveTools: () => record.session.getEnabledToolNames(),
				getAllTools: () => record.session.getAllToolInfos(),
				setActiveTools: toolNames => record.session.setActiveToolsByName(toolNames),
				getCommands: () => getSessionSlashCommands(record.session),
				setModel: async model => {
					const apiKey = await record.session.modelRegistry.getApiKey(model);
					if (!apiKey) {
						return false;
					}
					await record.session.setModel(model);
					return true;
				},
				getThinkingLevel: () => record.session.thinkingLevel,
				setThinkingLevel: level => record.session.setThinkingLevel(level),
				getServiceTiers: () => record.session.serviceTierByFamily,
				setServiceTier: (family, tier) => record.session.setServiceTierFamily(family, tier),
				getSessionName: () => record.session.sessionManager.getSessionName(),
				setSessionName: async name => {
					await record.session.sessionManager.setSessionName(name, "user");
				},
			},
			{
				getModel: () => record.session.model,
				isIdle: () => !record.session.isStreaming,
				canStartTurn: options =>
					!record.goal.continuationPending && !record.inputs.holdsWork && record.session.canStartTurn(options),
				abort: () => {
					void record.session.abort({ reason: USER_INTERRUPT_LABEL });
				},
				hasPendingMessages: () => record.session.queuedMessageCount > 0,
				shutdown: () => {},
				getContextUsage: () => record.session.getContextUsage(),
				getSystemPrompt: () => record.session.systemPrompt,
				getSkills: () => record.session.skills,
				setSkillHidden: (name, hidden) => record.session.setSkillHidden(name, hidden),
				getContextBreakdown: () => computeSessionContextBreakdownWithSavings(record.session),
				runEphemeralTurn: args => record.session.runEphemeralTurn(args),
				compact: instructionsOrOptions => runExtensionCompact(record.session, instructionsOrOptions),
			},
			{
				getContextUsage: () => record.session.getContextUsage(),
				waitForIdle: () => record.session.agent.waitForIdle(),
				// ACP has no message that tells a client its session was replaced, so the id the
				// client holds must keep addressing this transcript: actions that would mint or load
				// another session id in place are refused (navigateTree/reload keep the id).
				newSession: async () => this.#refuseTranscriptReplacement(record, "newSession"),
				branch: async () => this.#refuseTranscriptReplacement(record, "branch"),
				navigateTree: (targetId, options) =>
					this.#goalSessionChange(
						record,
						async () => {
							const result = await record.session.navigateTree(targetId, { summarize: options?.summarize });
							return { cancelled: result.cancelled };
						},
						{ detachesRun: false },
					),
				switchSession: async () => this.#refuseTranscriptReplacement(record, "switchSession"),
				reload: async () => {
					await this.#goalSessionChange(
						record,
						async () => {
							await record.session.reload();
							return { cancelled: false };
						},
						{ detachesRun: true },
					);
				},
				compact: instructionsOrOptions => runExtensionCompact(record.session, instructionsOrOptions),
			},
			uiContext,
			"rpc",
		);
		await extensionRunner.emit({ type: "session_start" });
		record.extensionsConfigured = true;
	}

	#refuseTranscriptReplacement(
		record: ManagedSessionRecord,
		action: "newSession" | "branch" | "switchSession",
	): { cancelled: true } {
		logger.warn("Extension session action refused in ACP: it would replace the client's session", {
			action,
			acpSessionId: record.protocolSessionId,
		});
		return { cancelled: true };
	}

	/**
	 * Run an extension-initiated session change with goal mode quiesced around it:
	 * a waiting continuation is voided, and a real transcript switch adopts the
	 * target's goal (same `detachesRun` split as `modes/runtime-init.ts`).
	 */
	async #goalSessionChange<T extends { cancelled: boolean }>(
		record: ManagedSessionRecord,
		change: () => Promise<T>,
		{ detachesRun }: { detachesRun: boolean },
	): Promise<T> {
		await record.goal.beginSessionChange();
		let result: T | undefined;
		try {
			result = await change();
			return result;
		} finally {
			await record.goal.endSessionChange({ detachedRun: detachesRun && result?.cancelled !== true });
			await record.goal.syncAgentModeChange();
		}
	}

	/**
	 * The record's `session_move` relocator: the shared headless relocation inside the goal's session-change
	 * bracket (a same-session change, so the run is not detached). A failed rollback leaves the session unusable:
	 * the record closes like a deleted session's (requests answer as for an unknown id) and the session is
	 * disposed at once, exactly as `/move` does.
	 */
	async #relocateSession(record: ManagedSessionRecord, targetPath: string): Promise<SessionRelocationResult> {
		const runtime = this.#buildSlashCommandRuntime(record, undefined);
		const { result } = await this.#goalSessionChange(
			record,
			async () => ({ cancelled: false, result: await relocateHeadlessSession(runtime, targetPath) }),
			{ detachesRun: false },
		);
		if (result.memoryWarning) await runtime.output(result.memoryWarning);
		if (result.ok) return { ok: true };
		if (result.fatal) {
			this.#endSessionAfterTurn(record, undefined);
			await record.session.dispose();
		}
		return { ok: false, reason: result.reason };
	}

	async #configureMcpServers(record: ManagedSessionRecord, servers: McpServer[]): Promise<void> {
		if (record.mcpManager) {
			const previous = record.mcpManager;
			record.mcpManager = undefined;
			record.session.setHostMcpManager(undefined);
			await previous.disconnectAll();
		}
		// Drain any in-flight refresh queued by a previous configuration: a refresh
		// that already passed its manager guard could otherwise finish applying a
		// stale tool set after this reconfiguration installs the new one.
		await record.mcpRefreshChain;
		record.mcpRefreshChain = undefined;
		const configs: MCPConfigMap = {};
		const sources: MCPSourceMap = {};
		// `mcp.acpServers` opts named on-disk servers into ACP sessions for hosts that cannot pass
		// them (#16783). Normal discovery resolves them, so `enabled: false`, `disabledServers` and
		// `mcp.enableProjectConfig` still apply; a client-declared server of the same name wins below.
		// The session's own allow-list (`mcp.allowedServers`, `--only-mcp`) still bounds them.
		const allowed = cfgMcpAllowedServers.get(record.session.settings);
		const acpServerNames = cfgMcpAcpServers
			.get(record.session.settings)
			.filter(name => allowed.length === 0 || allowed.includes(name));
		if (acpServerNames.length > 0) {
			const discovered = await loadAllMCPConfigs(record.session.sessionManager.getCwd(), {
				enableProjectConfig: cfgMcpEnableProjectConfig.get(record.session.settings),
				allowedServers: acpServerNames,
				// A server named here is wanted as MCP: never swap it for the native Exa integration.
				filterExa: false,
			});
			Object.assign(configs, discovered.configs);
			Object.assign(sources, discovered.sources);
		}
		for (const server of servers) {
			configs[server.name] = this.#toMcpConfig(server);
			sources[server.name] = {
				provider: "acp",
				providerName: "ACP Client",
				path: `acp://${server.name}`,
				level: "project",
			};
		}
		if (Object.keys(configs).length === 0) {
			record.mcpManager = undefined;
			record.session.setHostMcpManager(undefined);
			await record.session.refreshMCPTools([]);
			return;
		}

		const manager = new MCPManager(record.session.sessionManager.getCwd());
		// `/mcp reauth` writes url-keyed credential rows; without the session's
		// auth storage the manager cannot resolve them on reconnect and a
		// successful reauthorization would leave the live server disconnected.
		manager.setAuthStorage(record.session.modelRegistry.authStorage);
		// MCP servers connect and reconnect independently, so `onToolsChanged` can fire
		// several times back to back. Each firing is chained onto `record.mcpRefreshChain`
		// so refreshes apply in order, and each one re-reads `manager.getTools()` at the
		// time it actually runs rather than the snapshot from when it was queued — so a
		// refresh can never apply a stale, smaller tool set after a newer one already landed.
		// The returned promise propagates failures (a session-level
		// `refreshMCPTools` rejection still fails setup); the stored chain
		// swallows them after logging so background firings only warn and the
		// chain never rejects. Connection failures do NOT fail setup — see
		// below: the record keeps the manager so `/mcp reauth` can recover.
		const enqueueMcpToolsRefresh = (): Promise<void> => {
			const run = (record.mcpRefreshChain ?? Promise.resolve()).then(async () => {
				if (record.mcpManager !== manager) return;
				await record.session.refreshMCPTools(manager.getTools());
			});
			record.mcpRefreshChain = run.catch(error => {
				logger.warn("ACP MCP tool refresh failed", {
					error: error instanceof Error ? error.message : String(error),
				});
			});
			return run;
		};
		manager.setOnToolsChanged(() => {
			// Failures are logged once via the stored chain's catch above.
			enqueueMcpToolsRefresh().catch(() => {});
		});
		// Honor the user's startup window like the interactive path does
		// (`sdk.ts`); `OMP_MCP_STARTUP_TIMEOUT_MS` still takes precedence.
		const result = await manager.connectServers(
			configs,
			sources,
			undefined,
			cfgMcpStartupTimeoutMs.get(record.session.settings),
		);
		// A client-declared server whose initial connect fails (e.g. an expired
		// client-owned bearer answering 401 inside the startup window) must not
		// abort session creation: the record keeps the manager with the failed
		// definition, `/mcp reauth <name>` resolves it from the manager and the
		// reconnect hook retries with the fresh credential. The client is told
		// through a chunk instead of the session refusing to load.
		record.mcpManager = manager;
		record.session.setHostMcpManager(manager);
		await enqueueMcpToolsRefresh();
		// The failure chunk is queued, not sent: `#configureMcpServers` runs
		// inside `#registerPreparedSession`, before the newSession/loadSession
		// response has given the client this session id — a notification now
		// would be dropped as "unknown session" by clients like Zed (the same
		// race `#scheduleBootstrapUpdates` guards). `#emitBootstrapUpdates`
		// drains the queue behind that guard.
		for (const [name, message] of result.errors) {
			const type = configs[name]?.type;
			record.pendingMcpStartupChunks.push({ name, message, oauthCapable: type === "http" || type === "sse" });
		}
	}

	#toMcpConfig(server: McpServer): MCPServerConfig {
		if ("command" in server) {
			return {
				type: "stdio",
				command: server.command,
				args: server.args,
				env: this.#toNameValueMap(server.env),
			};
		}
		if (server.type === "http") {
			return {
				type: "http",
				url: server.url,
				headers: this.#toNameValueMap(server.headers),
			};
		}
		if (server.type === "sse") {
			return {
				type: "sse",
				url: server.url,
				headers: this.#toNameValueMap(server.headers),
			};
		}
		// The experimental ACP-channel transport (`type: "acp"`) is not advertised in
		// `mcpCapabilities`, so a spec-compliant client never sends it; reject defensively.
		throw new Error(`Unsupported MCP server transport: ${server.type}`);
	}

	#toNameValueMap(values: Array<{ name: string; value: string }>): { [name: string]: string } {
		const mapped: { [name: string]: string } = {};
		for (const value of values) {
			mapped[value.name] = value.value;
		}
		return mapped;
	}

	async #closeManagedSession(sessionId: string, record: ManagedSessionRecord): Promise<void> {
		const running = this.#closing.get(sessionId);
		await (running?.record === record ? running : this.#parkForClose(sessionId, record)).start();
	}

	/**
	 * Unregister `record` and park it in `#closing` with its close not started. Every lookup through `#sessions` now
	 * misses it, while the surfaces still reach it through `recordFor` until the close completes.
	 */
	#parkForClose(sessionId: string, record: ManagedSessionRecord): ClosingSession {
		this.#sessions.delete(sessionId);
		let closed: Promise<void> | undefined;
		const entry: ClosingSession = {
			record,
			start: disposal => {
				closed ??= this.#runClose(sessionId, record, entry, disposal);
				return closed;
			},
		};
		this.#closing.set(sessionId, entry);
		return entry;
	}

	/** The one close path: refuse queued prompts, stop the running turn, flush the surface, dispose the record. */
	async #runClose(
		sessionId: string,
		record: ManagedSessionRecord,
		entry: ClosingSession,
		disposal: { reason?: postmortem.Reason } | undefined,
	): Promise<void> {
		record.closedError ??= RequestError.sessionNotFound(sessionId);
		const close = async () => {
			await this.#cancelPromptForClose(record, cancelReasonFor(disposal?.reason));
			// The close response is the session's last frame (v2: queued and in-flight updates are written first).
			if (!disposal) await this.#surface.drain(record);
			await this.#disposeSessionRecord(record, disposal?.reason);
		};
		try {
			// A load or offline rename of the session waits until its writer is gone; agent dispose waits for neither.
			if (disposal) await close();
			else {
				await this.#serialize(`thread:${sessionId}`, () =>
					this.#serialize(`session:${record.session.sessionId}`, close),
				);
			}
		} finally {
			if (this.#closing.get(sessionId) === entry) this.#closing.delete(sessionId);
		}
	}

	/**
	 * `/session delete` succeeded: the session accepts nothing more, but the turn that ran the command still reports
	 * its confirmation and its normal end. The close starts once that turn has ended, unless `session/close` or agent
	 * dispose started it first.
	 */
	#endSessionAfterTurn(record: ManagedSessionRecord, turn: PromptTurnState | undefined): void {
		const sessionId = record.protocolSessionId;
		const entry =
			this.#closing.get(sessionId)?.record === record
				? this.#closing.get(sessionId)!
				: this.#parkForClose(sessionId, record);
		const close = () => {
			entry.start().catch((error: unknown) => {
				logger.warn("Failed to close deleted ACP session", { sessionId, error });
			});
		};
		if (turn) void turn.work.ended.then(close);
		else close();
	}

	/** True once the session was closed or its agent disposed: late continuations must send and persist nothing. */
	#isClosed(record: ManagedSessionRecord): boolean {
		return record.closedError !== undefined;
	}

	async #cancelPromptForClose(record: ManagedSessionRecord, reason: string = USER_INTERRUPT_LABEL): Promise<void> {
		// The same view `cancel` uses: v2 work lives in `record.foreground`, not `record.promptTurn`.
		this.#dropWaitingInput(record);
		const promptTurn = this.#turnOf(record);
		if (!isPromptTurnInFlight(promptTurn)) {
			return;
		}
		this.#surface.beforeCancel(record);
		const cleanup = promptTurn.work.cleanup ?? this.#beginCancelCleanup(record, promptTurn.work, reason);
		try {
			await cleanup;
		} catch (error) {
			logger.warn("Failed to abort ACP prompt during session close", { error });
		}
	}

	async #disposeSessionRecord(record: ManagedSessionRecord, reason?: postmortem.Reason): Promise<void> {
		record.session.setSessionRelocator(null);
		record.lifetimeUnsubscribe?.();
		record.surfaceUnsubscribe?.();
		record.surfaceUnsubscribe = undefined;
		record.goalUnsubscribe?.();
		record.goal.dispose();
		record.commandMetadataUnsubscribe?.();
		record.pendingLifetimeNotifications = undefined;
		if (record.mcpManager) {
			const previous = record.mcpManager;
			record.mcpManager = undefined;
			record.session.setHostMcpManager(undefined);
			try {
				await previous.disconnectAll();
			} catch (error) {
				logger.warn("Failed to disconnect ACP MCP servers", { error });
			}
		}
		try {
			await record.session.dispose({ reason });
		} catch (error) {
			logger.warn("Failed to dispose ACP session", { error });
		}
	}

	async #disposeStandaloneSession(session: AgentSession, reason?: postmortem.Reason): Promise<void> {
		try {
			await session.dispose({ reason });
		} catch (error) {
			logger.warn("Failed to dispose ACP session", { error });
		}
	}

	/** Dispose every session owned by this ACP connection and await persisted teardown. */
	async dispose(reason?: postmortem.Reason): Promise<void> {
		if (this.#disposePromise) {
			await this.#disposePromise;
			return;
		}

		this.#disposePromise = (async () => {
			const records = Array.from(this.#sessions.entries());
			this.#sessions.clear();
			// Closes that were queued or are running finish here too, so dispose returns with every record disposed.
			const closing = Array.from(this.#closing.entries());
			const abortReason = cancelReasonFor(reason);
			await Promise.all(
				records.map(async ([sessionId, record]) => {
					try {
						record.closedError ??= RequestError.sessionNotFound(sessionId);
						await this.#cancelPromptForClose(record, abortReason);
						await this.#disposeSessionRecord(record, reason);
					} catch (error) {
						logger.warn("Failed to clean up ACP session", { acpSessionId: sessionId, error });
					}
				}),
			);

			await Promise.all(
				closing.map(async ([sessionId, entry]) => {
					try {
						await entry.start({ reason });
					} catch (error) {
						logger.warn("Failed to clean up closing ACP session", { sessionId, error });
					}
				}),
			);

			const initialSession = this.#initialSession;
			this.#initialSession = undefined;
			if (initialSession) {
				await this.#disposeStandaloneSession(initialSession, reason);
			}
		})();

		await this.#disposePromise;
	}
}

/** Abort label for a turn stopped by close or dispose: shutdown signals mark it interrupted so `--restore` resumes it. */
function cancelReasonFor(reason: postmortem.Reason | undefined): string {
	return cutsTurnOff(reason) ? INTERRUPTED_TURN_ERROR : USER_INTERRUPT_LABEL;
}
