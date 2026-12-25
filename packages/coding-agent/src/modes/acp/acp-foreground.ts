/**
 * Foreground work: the unit of agent activity an ACP surface reports to its
 * client, independent of the wire protocol version. A v1 prompt owns exactly
 * one {@link ForegroundWork} (its `promptTurn` keeps only the pending-request
 * half); the v2 surface also creates agent-originated work for turns nobody
 * prompted.
 */
import { AsyncLocalStorage } from "node:async_hooks";
import type { AssistantMessage } from "@oh-my-pi/pi-ai";
import * as AIError from "@oh-my-pi/pi-ai/error";
import { stripRawHttpRequestDiagnostics } from "@oh-my-pi/pi-ai/utils/http-inspector";
import { type PromptResponse, RequestError, type Usage } from "@oh-my-pi/pi-utils/acp";
import type { AgentSession, AgentSessionEvent } from "../../session/agent-session";
import type { SubmissionOutcome } from "../../session/agent-session-types";
import type { UsageStatistics } from "../../session/session-entries";

/**
 * A stopped model loop: `agent_pause` while the run goes on, `agent_end` when it ends. The run's
 * `agent_end` repeats the last loop's messages (the same array) when no loop ran after its pause.
 */
export type LoopEndEvent = Extract<AgentSessionEvent, { type: "agent_end" | "agent_pause" }>;

/** One thing the client sent, waiting for its turn in {@link ClientInputQueue}. */
export interface ClientInput {
	/** `/goal` or `/guided-goal`. */
	goal: boolean;
	/** The open work must not end before it is done. */
	holdsWork: boolean;
	/** A steered message: later ones queue behind it. */
	message?: boolean;
	/**
	 * A v1 goal command waiting to become a prompt of its own. It needs the open work to end, so nothing behind it
	 * holds that work.
	 */
	ownPrompt?: boolean;
	start(): Promise<void>;
	drop(): void;
}

/**
 * Orders what a client sends into a session around its goal commands. Inputs start one at a time, in arrival order.
 * While the first turn of a goal command is outstanding only goal commands start: the first turn is the goal's own,
 * and a later input could reach the model before it or lose it (`/compact` starts with an abort). A Stop closes the
 * queue and the session gets a new one, so nothing sent before it starts afterwards and nothing stuck blocks later input.
 */
export class ClientInputQueue {
	readonly #waiting: ClientInput[] = [];
	#running: ClientInput | undefined;
	/** Goal commands from their start until their first turn has its place or they are done. */
	readonly #firstTurns = new Set<symbol>();
	#closed = false;
	#changed = Promise.withResolvers<void>();

	/** Whether an input sent now has to wait for a goal command sent before it. */
	get goalPending(): boolean {
		return this.#firstTurns.size > 0 || this.#running?.goal === true || this.#waiting.some(input => input.goal);
	}

	/** Whether a steered message sent now has to wait. */
	get messageMustWait(): boolean {
		return this.goalPending || this.#running?.message === true || this.#waiting.some(input => input.message);
	}

	/** Whether the open work must stay open for something in here. */
	get holdsWork(): boolean {
		return this.#firstTurns.size > 0 || this.hasWorkInput;
	}

	/** Whether an input that holds the work waits or runs. Nothing behind a goal command that needs the work's end does. */
	get hasWorkInput(): boolean {
		if (this.#running?.ownPrompt) return false;
		if (this.#running?.holdsWork) return true;
		const end = this.#waiting.findIndex(input => input.ownPrompt);
		return (end < 0 ? this.#waiting : this.#waiting.slice(0, end)).some(input => input.holdsWork);
	}

	/** Runs `run` in turn; rejects as cancelled when a Stop came first. */
	add<T>(kind: Omit<ClientInput, "start" | "drop">, run: (input: ClientInput) => Promise<T>): Promise<T> {
		const result = Promise.withResolvers<T>();
		const drop = () => result.reject(RequestError.requestCancelled());
		if (this.#closed) {
			drop();
			return result.promise;
		}
		const input: ClientInput = {
			...kind,
			drop,
			// Another request's end may start this input: it still belongs to its own, whose response it may wait for.
			start: AsyncLocalStorage.bind(async () => {
				try {
					result.resolve(await run(input));
				} catch (error) {
					result.reject(error);
				}
			}),
		};
		this.#waiting.push(input);
		void this.#advance();
		return result.promise;
	}

	/** Announce a goal command's first turn; call the result once it has its place or will not come. Idempotent. */
	holdFirstTurn(): () => void {
		const hold = Symbol("acp-goal-first-turn");
		this.#firstTurns.add(hold);
		return () => {
			if (!this.#firstTurns.delete(hold)) return;
			this.#notify();
			void this.#advance();
		};
	}

	/** Whether a goal command's first turn has no place yet. */
	get firstTurnOutstanding(): boolean {
		return this.#firstTurns.size > 0;
	}

	/** Drop everything that has not started. */
	close(): void {
		this.#closed = true;
		for (const input of this.#waiting.splice(0)) input.drop();
		this.#notify();
	}

	/** Resolves once no input that holds the work waits or runs. */
	async workInputsDone(): Promise<void> {
		while (this.hasWorkInput) await this.#changed.promise;
	}

	async #advance(): Promise<void> {
		if (this.#running) return;
		const next = this.#firstTurns.size > 0 ? this.#waiting.findIndex(input => input.goal) : 0;
		const [input] = next < 0 ? [] : this.#waiting.splice(next, 1);
		if (!input) return;
		this.#running = input;
		await input.start();
		this.#running = undefined;
		this.#notify();
		void this.#advance();
	}

	#notify(): void {
		this.#changed.resolve();
		this.#changed = Promise.withResolvers();
	}
}

export type ForegroundOrigin = "prompt" | "agent";

export type ForegroundWork = {
	/** `prompt`: started by a client prompt; `agent`: an autonomous turn (wake, goal continuation). */
	origin: ForegroundOrigin;
	abortController: AbortController;
	cancelRequested: boolean;
	/** The abort and deferred response of a cancel were started; later cancels reuse them. */
	cancelBegun: boolean;
	/**
	 * A cancel waited its full bound for already accepted updates and gave up on them: the work sends
	 * nothing further, so a stuck client cannot hold the next prompt behind late frames.
	 */
	deliveryExpired: boolean;
	/**
	 * Delivery of streamed assistant `error` chunks this work (the mapper
	 * surfaces them as `agent_message_chunk`s). Resolves `true` once at least
	 * one error chunk reached the client — the `agent_end` error fallback
	 * awaits it and stays silent on success, so a fallback racing an in-flight
	 * delivery can neither duplicate the error nor drop it when delivery fails.
	 */
	errorTextDelivery: Promise<boolean> | undefined;
	/**
	 * `abort()` is in-flight (or its bounded-timeout race). `undefined` while the work is
	 * running normally and after cleanup completes. The work occupies its slot for as long
	 * as it is unsettled or `cleanup` is set — that combined window is the "in flight"
	 * predicate every consumer gates on.
	 */
	cleanup: Promise<void> | undefined;
	usageBaseline: UsageStatistics;
	/** Latest loop end of this work; a wake turn's end supersedes the first one for the stop reason. */
	lastAgentEnd: LoopEndEvent | undefined;
	/**
	 * The single wait for session quiescence, owned by the first loop-end
	 * handler. Later loop ends (background-job wake turns, the run's end) see
	 * it set and leave finishing the work to that handler.
	 */
	quiescenceWait: Promise<void> | undefined;
	/**
	 * Failure of the work's own command, kept when a steered builtin already
	 * armed the quiescence waiter: that waiter fails the work with it once
	 * the work the steered command started has finished.
	 */
	deferredError: unknown;
	/** Open client interactions (permission requests, elicitations) this work is blocked on. */
	pendingInteractions: number;
	/** Tool calls of this work between `tool_execution_start` and `tool_execution_end`; filled by surfaces that report aggregate state. */
	runningTools: Set<string>;
	/** Per-work event subscription (v1: prompt-scoped); the v2 session-lifetime subscription leaves it unset. */
	unsubscribe: (() => void) | undefined;
	/** Resolves once the surface ended this work (v1: the prompt response is resolved; v2: the foreground is cleared). */
	ended: Promise<void>;
	/** Called by the surface's `onForegroundEnd`; later calls are no-ops. */
	markEnded: () => void;
};

export function createForegroundWork(origin: ForegroundOrigin, usageBaseline: UsageStatistics): ForegroundWork {
	const ended = Promise.withResolvers<void>();
	return {
		origin,
		abortController: new AbortController(),
		cancelRequested: false,
		cancelBegun: false,
		deliveryExpired: false,
		errorTextDelivery: undefined,
		cleanup: undefined,
		usageBaseline,
		lastAgentEnd: undefined,
		quiescenceWait: undefined,
		deferredError: undefined,
		pendingInteractions: 0,
		runningTools: new Set(),
		unsubscribe: undefined,
		ended: ended.promise,
		markEnded: ended.resolve,
	};
}

/**
 * The v1 half of a prompt: the pending `session/prompt` request. The work
 * itself lives in {@link ForegroundWork}.
 */
export type PromptTurnState = {
	readonly work: ForegroundWork;
	settled: boolean;
	resolve: (value: PromptResponse) => void;
	reject: (reason?: unknown) => void;
	promise: Promise<PromptResponse>;
};

/**
 * A turn is "in flight" from the moment `prompt()` reserves the slot until `settled` is
 * true AND any cancel cleanup has completed. Fork/queue/event gating all depend on this
 * combined window — a settled-but-still-aborting turn is not safe to fork from, queue
 * onto, or forward late events for.
 */
export function isPromptTurnInFlight(turn: PromptTurnState | undefined): turn is PromptTurnState {
	return turn !== undefined && (!turn.settled || turn.work.cleanup !== undefined);
}

/** What {@link isAcpSessionQuiescent} reads from the session record. */
export type AcpQuiescenceHost = {
	readonly session: AgentSession;
	readonly pendingSteers: number;
	readonly goal: { readonly continuationPending: boolean };
	readonly inputs: { readonly holdsWork: boolean };
};

/**
 * True when nothing can still produce output for the open foreground work: no run is
 * live or admitted, no tracked post-prompt work (queued-message drain, idle
 * yield flush, retry, compaction continuation) is scheduled, no owner-scoped
 * background work can wake the session, and no steer, steered builtin
 * command or goal command's first turn is still being admitted or run.
 *
 * `queuedMessageCount` is deliberately not consulted: it also counts hidden
 * next-turn context (e.g. `/tan`'s dispatch breadcrumb) and interrupt-held
 * follow-ups, which only the user's next prompt consumes. Waiting on them
 * would never resolve; a queued message that will drain is already visible as
 * scheduled post-prompt work.
 */
export function isAcpSessionQuiescent(
	host: AcpQuiescenceHost,
	work: ForegroundWork,
	/** Whether owner-scoped background jobs still hold the work open (v1: yes; v2: they wake as separate work). */
	includeBackgroundWork: boolean,
): boolean {
	const session = host.session;
	return (
		host.pendingSteers === 0 &&
		!host.goal.continuationPending &&
		!host.inputs.holdsWork &&
		!session.isStreaming &&
		!session.hasAdmittedSubmission &&
		!session.hasPostPromptWork &&
		(!includeBackgroundWork || !session.isRunActive)
	);
}

export function cloneUsageStatistics(usage: UsageStatistics): UsageStatistics {
	return { ...usage };
}

/** Token usage `work` consumed: `current` minus the baseline taken when it started. */
export function buildTurnUsage(work: ForegroundWork | undefined, current: UsageStatistics): Usage | undefined {
	if (!work) return undefined;
	const previous = work.usageBaseline;
	const inputTokens = Math.max(0, current.input - previous.input);
	const outputTokens = Math.max(0, current.output - previous.output);
	const cachedReadTokens = Math.max(0, current.cacheRead - previous.cacheRead);
	const cachedWriteTokens = Math.max(0, current.cacheWrite - previous.cacheWrite);
	const totalTokens = Math.max(0, current.totalTokens - previous.totalTokens);

	if (totalTokens === 0) {
		return undefined;
	}

	const usage: Usage = {
		inputTokens,
		outputTokens,
		totalTokens,
	};
	if (cachedReadTokens > 0) {
		usage.cachedReadTokens = cachedReadTokens;
	}
	if (cachedWriteTokens > 0) {
		usage.cachedWriteTokens = cachedWriteTokens;
	}
	return usage;
}

/**
 * Whether a failed reply is a model refusal rather than a failure: the provider's stop details say
 * so, or its error text names a content filter or refusal. A refused connection is a transport
 * failure, not a model refusal.
 */
function isRefusal(message: AssistantMessage): boolean {
	const { errorMessage = "", stopDetails } = message;
	return (
		stopDetails?.type === "refusal" ||
		stopDetails?.type === "sensitive" ||
		/content[_ ]?filter|\brefusal\b/i.test(errorMessage) ||
		(/\brefused\b/i.test(errorMessage) &&
			!AIError.is(message.errorId ?? AIError.classify(errorMessage), AIError.Flag.Transient))
	);
}

function lastFailedReply(work: ForegroundWork): AssistantMessage | undefined {
	if (work.cancelRequested) return undefined;
	const lastAssistant = work.lastAgentEnd?.messages.findLast(
		(message): message is AssistantMessage => message.role === "assistant",
	);
	if (lastAssistant?.stopReason !== "error" || isRefusal(lastAssistant)) return undefined;
	return lastAssistant;
}

/**
 * The provider failure that ended `work`, if its last reply failed with an error other than a
 * refusal and no cancel was requested. v1 rejects such a prompt ({@link resolveProviderFailure});
 * v2 reports `idle(error)` with this message.
 */
export function resolveTurnFailure(work: ForegroundWork): string | undefined {
	const failed = lastFailedReply(work);
	return failed ? failed.errorMessage || "The model request failed" : undefined;
}

/**
 * The v1 prompt error for a provider failure that ended `work`. Errors the agent loop raised
 * itself (`errorFromAgentLoop`) end the turn normally instead.
 */
export function resolveProviderFailure(work: ForegroundWork): RequestError | undefined {
	const failed = lastFailedReply(work);
	if (!failed || failed.errorFromAgentLoop) return undefined;
	const failure = failed.errorInternal ? "Agent run failed" : "Provider request failed";
	return RequestError.internalError(
		{ provider: failed.provider, model: failed.model, httpStatus: failed.errorStatus },
		failed.errorMessage ? `${failure}: ${stripRawHttpRequestDiagnostics(failed.errorMessage)}` : failure,
	);
}

/** Stop reason of `work`: its last `agent_end`, or `cancelled` once a cancel was requested. */
export function resolveStopReason(work: ForegroundWork): PromptResponse["stopReason"] {
	if (work.cancelRequested) {
		return "cancelled";
	}
	const lastAssistant = work.lastAgentEnd?.messages.findLast(
		(message): message is AssistantMessage => message.role === "assistant",
	);
	switch (lastAssistant?.stopReason) {
		case "aborted":
			return "cancelled";
		case "length":
			return "max_tokens";
		case "error":
			return isRefusal(lastAssistant) ? "refusal" : "end_turn";
		default:
			return "end_turn";
	}
}

/**
 * True when `work` waits on the client and nothing else progresses: an interaction is open and every running
 * tool is blocked on one (or no tool runs). Interactions are counted per call, not per tool, so a tool holding
 * two interactions at once can mask a sibling that is still running.
 */
export function isBlockedOnInteraction(work: ForegroundWork): boolean {
	return work.pendingInteractions > 0 && work.pendingInteractions >= work.runningTools.size;
}

/** Runs one open client interaction (permission request, elicitation) and counts it against the current foreground work. */
export type InteractionTracker = <T>(run: () => Promise<T>) => Promise<T>;

/**
 * Count one open client interaction against `work` while `run` is pending.
 * `changed` fires on every open and every close, so the aggregate state follows the count, not only its zero boundaries.
 */
export async function trackInteraction<T>(
	work: ForegroundWork | undefined,
	changed: (work: ForegroundWork) => void,
	run: () => Promise<T>,
): Promise<T> {
	if (!work) return await run();
	// `run` starts first so the client's request is on the wire before `changed` announces it.
	const pending = run();
	work.pendingInteractions++;
	changed(work);
	try {
		return await pending;
	} finally {
		work.pendingInteractions--;
		changed(work);
	}
}

/** Wraps an outcome callback so a submission reports at most once; later reports (e.g. a builtin finishing after Stop) are dropped. */
export function singleShotOutcome(
	report: ((outcome: SubmissionOutcome) => void) | undefined,
): ((outcome: SubmissionOutcome) => void) | undefined {
	if (!report) return undefined;
	let reported = false;
	return outcome => {
		if (reported) return;
		reported = true;
		report(outcome);
	};
}
