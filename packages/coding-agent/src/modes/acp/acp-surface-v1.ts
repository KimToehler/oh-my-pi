/**
 * ACP protocol v1 surface: today's adapter behaviour. Prompt-scoped event
 * subscription, `session/prompt` serialised behind the previous turn and
 * answered at foreground end, the open-prompt gate for agent-initiated work,
 * and the v1 wire mapping via `acp-event-mapper.ts`.
 */
import { AgentBusyError } from "@oh-my-pi/pi-agent-core";
import { logger, VERSION } from "@oh-my-pi/pi-utils";
import {
	type AgentSideConnection,
	type AuthMethod,
	type CreateElicitationResponse,
	type ClientCapabilities,
	type InitializeRequest,
	type InitializeResponse,
	PROTOCOL_VERSION,
	type PromptRequest,
	type PromptResponse,
	RequestError,
	type SessionNotification,
} from "@oh-my-pi/pi-utils/acp";
import type { AgentSessionEvent } from "../../session/agent-session";
import type {
	ClientBridgePermissionOption,
	ClientBridgePermissionOutcome,
	ClientBridgePermissionToolCall,
} from "../../session/client-bridge";
import { requestAcpPermission } from "./acp-client-bridge";
import { type AcpEventMapperOptions, mapAgentSessionEventToAcpSessionUpdates } from "./acp-event-mapper";
import {
	type ClientInput,
	cloneUsageStatistics,
	createForegroundWork,
	type ForegroundWork,
	type PromptTurnState,
	resolveProviderFailure,
} from "./acp-foreground";
import { iterateSessionReplay } from "./acp-replay";
import {
	type AcpSurface,
	type AcpSurfaceHost,
	type AcpWireV1,
	type ForegroundEnd,
	type FormElicitation,
	type FormElicitationTransport,
	isJetBrainsClient,
	type ManagedSessionRecord,
	type PromptDispatchCancellation,
} from "./acp-surface";
import { ACP_TERMINAL_AUTH_FLAG } from "./terminal-auth";

/** The v1 spelling of a form elicitation: `elicitation/create` with a `requestedSchema`. */
export function sendV1FormElicitation(
	connection: AgentSideConnection,
	{ sessionId, message, properties, required }: FormElicitation,
): Promise<CreateElicitationResponse> {
	return connection.unstable_createElicitation({
		mode: "form",
		sessionId,
		message,
		requestedSchema: { type: "object", properties, required },
	});
}

export class AcpSurfaceV1 implements AcpSurface<AcpWireV1> {
	readonly version = 1;
	#host: AcpSurfaceHost;

	constructor(host: AcpSurfaceHost) {
		this.#host = host;
	}

	authMethods(capabilities: ClientCapabilities | undefined): AuthMethod[] {
		const authMethods: AuthMethod[] = [
			{
				id: "agent",
				name: "Use existing local credentials",
				description: "Authenticate via the provider keys/OAuth state already configured under ~/.omp.",
			},
		];
		if (capabilities?.auth?.terminal === true) {
			authMethods.push({
				type: "terminal",
				id: "terminal",
				name: "Set up omp in terminal",
				description: "Launch the omp TUI to add provider keys and select models.",
				args: [ACP_TERMINAL_AUTH_FLAG],
			});
		}
		return authMethods;
	}

	initializeResponse(params: InitializeRequest): InitializeResponse {
		const isIntelliJClient = isJetBrainsClient(params.clientInfo);
		return {
			protocolVersion: PROTOCOL_VERSION,
			agentInfo: {
				name: "omp",
				title: "omp",
				version: VERSION,
			},
			authMethods: this.authMethods(params.clientCapabilities),
			agentCapabilities: {
				loadSession: !isIntelliJClient,
				mcpCapabilities: {
					http: true,
					sse: true,
				},
				promptCapabilities: {
					embeddedContext: true,
					image: true,
				},
				sessionCapabilities: {
					list: {},
					fork: {},
					resume: {},
					close: {},
					title: {},
				},
			},
			_meta: {
				steering: { supported: true },
			},
		};
	}

	sessionSetupResponse(record: ManagedSessionRecord): AcpWireV1["sessionSetup"] {
		return {
			configOptions: this.#host.buildConfigOptions(record),
			modes: this.#host.buildModeState(record),
		};
	}

	async admitPrompt(record: ManagedSessionRecord, params: PromptRequest): Promise<PromptResponse> {
		const modeGeneration = record.goal.modeGeneration;
		const activeTurn = record.promptTurn;
		const goalCommand = this.#host.isGoalCommand(record, params.prompt);
		// A goal command joins a prompt whose goal command has no first turn yet (below); the session may stream by then,
		// since a turn's setup counts as streaming.
		const joins = goalCommand && record.inputs.firstTurnOutstanding;
		if (activeTurn && !activeTurn.settled && record.session.isStreaming && !joins) {
			// New prompt arrived while the previous turn is still in-flight (e.g. the
			// client sent a message immediately after pressing stop, before or without
			// a preceding session/cancel notification). Implicitly cancel the running
			// turn so the new prompt can queue behind the abort cleanup — identical to
			// what cancel() does when called explicitly. beginCancelCleanup is
			// idempotent, so a concurrent session/cancel notification is harmless.
			// Mirror cancel()'s timeout handling: if abort() hangs past the cleanup
			// timeout, close the managed session instead of leaving it registered
			// with a still-streaming AgentSession. The queued prompt below observes
			// the same cleanup rejection and fails accordingly.
			this.#host.dropWaitingInput(record);
			this.#host.beginCancelCleanup(record, activeTurn.work).catch(async (error: unknown) => {
				logger.warn("ACP cancel cleanup timed out; closing session", {
					acpSessionId: record.protocolSessionId,
					error,
				});
				await this.#host.closeSession(params.sessionId, record);
			});
		}
		// A cancel that lands between this prompt's wire acceptance and its
		// turn slot creation must still stop it (the client believes it stopped
		// the session). The carrier is marked by cancel() and consumed below.
		const cancellation: PromptDispatchCancellation = { cancelled: false };
		record.pendingPromptDispatches.push(cancellation);
		// A goal command can wait for the open prompt's end: what is sent meanwhile stays behind it.
		const started = Promise.withResolvers<void>();
		let dispatched = false;
		let joined: Promise<PromptResponse> | undefined;
		if (goalCommand) {
			const start = async (input: ClientInput): Promise<void> => {
				const open = record.promptTurn;
				if (dispatched || !open || open.settled || !record.inputs.firstTurnOutstanding) {
					await started.promise;
					return;
				}
				// The open prompt's goal command still prepares its first turn. Waiting for that prompt would let the turn
				// this command may withdraw reach the model, so it runs inside the prompt and ends with it.
				joined = open.promise;
				input.ownPrompt = false;
				input.holdsWork = true;
				await this.#host.runGoalCommandInside(record, open, params.prompt, modeGeneration);
			};
			record.inputs.add({ goal: true, holdsWork: false, ownPrompt: true }, start).catch(() => {});
		}
		try {
			return await this.#queuePrompt(record, async () => {
				const previousTurn = record.promptTurn;
				if (previousTurn) {
					// Wait for any prompt that's still settling or whose cancel cleanup is
					// still in flight. We deliberately swallow the prompt rejection (the
					// owning caller already received it) but let cleanup rejections
					// propagate — a timed-out cancel must fail this queued prompt instead
					// of letting it run on a session that is about to be closed.
					await previousTurn.promise.catch(() => undefined);
					await previousTurn.work.cleanup;
				}
				if (joined) return await joined;
				// A plan-mode model switch still in flight: the prompt runs on the model it settles on.
				if (record.planModelSync) await record.planModelSync;
				// A cancelled prompt resolves (and is evicted) before its goal admission finishes; this
				// prompt's own admission queues behind it on the actor's lane, so nothing waits here.
				this.#host.throwIfRecordClosed(record);

				const converted = this.#host.convertPromptBlocks(params.prompt);
				const pendingPrompt = Promise.withResolvers<PromptResponse>();
				const work = createForegroundWork(
					"prompt",
					cloneUsageStatistics(record.session.sessionManager.getUsageStatistics()),
				);
				const promptTurn: PromptTurnState = {
					work,
					settled: false,
					resolve: pendingPrompt.resolve,
					reject: pendingPrompt.reject,
					promise: pendingPrompt.promise,
				};
				record.promptTurn = promptTurn;
				this.onForegroundStart(record, work);

				// Cancelled before the turn ever started (dispatch window or
				// queued behind a cancelled predecessor): settle the wire
				// response cancelled instead of starting a run the client
				// has already stopped.
				if (cancellation.cancelled) {
					const cleanup = this.#host.beginCancelCleanup(record, work);
					// The wire response already says cancelled, but the cleanup
					// barrier must still be observed: an abort that hangs past
					// the timeout closes the managed session here instead of
					// surfacing an unhandled rejection (mirrors cancel() and
					// the implicit-cancel guard above).
					cleanup.catch(async (error: unknown) => {
						logger.warn("ACP cancel cleanup timed out; closing session", {
							acpSessionId: record.protocolSessionId,
							error,
						});
						await this.#host.closeSession(record.protocolSessionId, record);
					});
					return await pendingPrompt.promise;
				}

				// A prompt landing on a busy session is queued as steer below; AgentBusyError
				// can still escape builtin commands. Type it for the wire instead of letting
				// transport.ts wrap it as a generic -32603 internal error.
				dispatched = true;
				const run = this.#host.runPromptOrCommand(record, converted.text, converted.images, { modeGeneration });
				started.resolve();
				run.catch(async (error: unknown) => {
					// A Stop already answered this prompt; the abort making its run reject must not
					// settle it again, nor a prompt that has since taken the slot.
					if (work.cancelRequested || this.activeWork(record) !== work) {
						logger.debug("ACP prompt run rejected after cancel/supersede", { error });
						return;
					}
					const failure =
						error instanceof AgentBusyError
							? RequestError.sessionBusy(error.message, {
									reason: "session_busy",
									hint: "steer|followUp|wait",
								})
							: error;
					// Recorded first: a steered command may already have armed the
					// quiescence waiter, which then finishes the prompt with this failure.
					work.deferredError ??= failure;
					if (!(await this.#host.awaitSteeredBuiltins(record, promptTurn.work, true))) return;
					this.onForegroundEnd(record, work, { error: failure });
				});

				return await pendingPrompt.promise;
			});
		} finally {
			started.resolve();
			const index = record.pendingPromptDispatches.indexOf(cancellation);
			if (index >= 0) {
				record.pendingPromptDispatches.splice(index, 1);
			}
		}
	}

	async #queuePrompt(record: ManagedSessionRecord, run: () => Promise<PromptResponse>): Promise<PromptResponse> {
		const nextQueue = Promise.withResolvers<void>();
		const releaseQueue = nextQueue.resolve;
		const previousQueue = record.promptQueue;
		record.promptQueue = {
			promise: nextQueue.promise,
			release: releaseQueue,
		};
		await previousQueue.promise;
		try {
			this.#host.throwIfRecordClosed(record);
			return await run();
		} finally {
			releaseQueue();
			if (record.promptQueue.release === releaseQueue) {
				record.promptQueue.release = undefined;
			}
		}
	}

	/** The open prompt owns every turn: its subscription streams them to the client. */
	onForegroundStart(record: ManagedSessionRecord, work: ForegroundWork): void {
		work.unsubscribe = record.session.subscribe(event => {
			this.#host.trackForegroundEvent(record, event);
		});
	}

	readonly holdsForegroundForBackgroundWork = true;

	onInteractionChanged(): void {}

	onForegroundEnd(record: ManagedSessionRecord, work: ForegroundWork, end: ForegroundEnd): void {
		const promptTurn = record.promptTurn;
		if (!promptTurn || promptTurn.work !== work || promptTurn.settled) {
			return;
		}
		promptTurn.settled = true;
		work.unsubscribe?.();
		// Updates stop with the prompt, so nothing later could end these.
		record.displayTerminals?.closeAll();
		// Keep the slot occupied until cancel cleanup finishes — the cancel cleanup
		// evicts the slot in its finally block once both flags say it's safe.
		if (!work.cleanup && record.promptTurn === promptTurn) {
			record.promptTurn = undefined;
		}
		if ("error" in end) {
			promptTurn.reject(end.error);
		} else {
			// A provider failure ends the run with an assistant `error` reply rather than a thrown error.
			const failure = resolveProviderFailure(work);
			if (failure) promptTurn.reject(failure);
			else promptTurn.resolve(end.response);
		}
		work.markEnded();
	}

	/**
	 * Background-job wakes may start turns only while a prompt is open and not
	 * being cancelled: they stream into that prompt instead of running unseen by
	 * the client.
	 */
	allowsAgentInitiatedWork(record: ManagedSessionRecord): boolean {
		const turn = record.promptTurn;
		return turn !== undefined && !turn.settled && !turn.work.cancelRequested;
	}

	acceptsUpdates(record: ManagedSessionRecord, work: ForegroundWork): boolean {
		return this.activeWork(record) === work;
	}

	mapUpdate(event: AgentSessionEvent, sessionId: string, options: AcpEventMapperOptions): SessionNotification[] {
		return mapAgentSessionEventToAcpSessionUpdates(event, sessionId, options);
	}

	permissionRequest(
		_record: ManagedSessionRecord,
		sessionId: string,
		toolCall: ClientBridgePermissionToolCall,
		options: ClientBridgePermissionOption[],
		signal: AbortSignal | undefined,
		steeringSignal?: AbortSignal,
	): Promise<ClientBridgePermissionOutcome> {
		return requestAcpPermission(this.#host.connection, sessionId, toolCall, options, signal, steeringSignal);
	}

	emit(_sessionId: string, notification: SessionNotification): Promise<void> {
		return this.#host.connection.sessionUpdate(notification);
	}

	sendMapped(notification: SessionNotification): Promise<void> {
		return this.#host.connection.sessionUpdate(notification);
	}

	drain(): Promise<void> {
		return Promise.resolve();
	}

	validAuthMethodIds(capabilities: ClientCapabilities | undefined): string[] {
		return this.authMethods(capabilities).map(method => method.id);
	}

	beforeCancel(): void {}

	elicitForm: FormElicitationTransport = request => sendV1FormElicitation(this.#host.connection, request);

	inFlightWork(record: ManagedSessionRecord): ForegroundWork | undefined {
		return this.activeWork(record);
	}

	subscribe(): undefined {
		return undefined;
	}

	activeWork(record: ManagedSessionRecord): ForegroundWork | undefined {
		const turn = record.promptTurn;
		return turn && !turn.settled ? turn.work : undefined;
	}

	beginForeground(): ForegroundWork | undefined {
		return undefined;
	}

	async replay(record: ManagedSessionRecord): Promise<void> {
		for (const { notifications } of iterateSessionReplay(
			record.session,
			this.#host.blobs,
			record.protocolSessionId,
		)) {
			for (const notification of notifications) {
				await this.emit(record.protocolSessionId, notification);
			}
		}
	}
}
