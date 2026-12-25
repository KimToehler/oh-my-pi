/**
 * ACP goal and mode ownership. One {@link AcpGoalActor} per session record owns every piece of
 * state that decides who may change the goal, the tool set, and the mode the client sees:
 * the transcript generation, the client's goal selection and armed objective, the mode
 * last reported to the client, the stale client config per transcript, and the extension
 * session-change state. The goal lifecycle itself stays {@link GoalHostController}; selecting
 * mode `goal` arms the session and the next prompt that is not a registered command becomes the
 * objective.
 *
 * Processing model. Every intent (prompt admission, Stop, explicit mode change, plan approval,
 * extension session change, reconcile completion, the agent's own `goal` tool, lifetime events)
 * has a synchronous reserve phase: it runs at arrival, in arrival order, and does nothing but
 * read and bump the generation counters below. Async effects (tool swaps, runtime persistence,
 * reconcile, ACP transport notifications) run afterwards, outside that phase, and commit only
 * if the generation they reserved still owns the state:
 *
 * - `#lane` serialises the goal-mutating effects (goal entry, leave/select, Stop compensation)
 *   in reserve order. It is held across tool swaps and runtime persistence but never across an
 *   ACP transport notification, and a session change never queues on it, so an extension
 *   handler running inside a goal effect can start and end a session change without waiting.
 * - Ownership is enforced centrally, in `GoalRuntime`. Every runtime mutator reserves a stamp from this
 *   actor's {@link GoalMutationGate} when it is called, and the runtime re-checks it synchronously right
 *   before each write to goal state, the journal or accounting; a stale stamp writes nothing. The stamp's
 *   scope says what must still hold: a goal entry and the agent's `goal` tool need the transcript with no
 *   session change begun, ended or running since (the tool also no reconcile); pauses, usage accounting and
 *   budget changes need only the transcript; an interrupted abort carries the stamp its own Stop reserved at
 *   arrival, so its pause reaches only the transcript that Stop interrupted. A lost entry is discarded and the
 *   host re-applies the tool set the new owner wants.
 * - Mode effects and Stop compensation carry the stamp reserved at arrival, so their pause is refused after a
 *   transcript switch and a Plan install from a stale mode effect is skipped.
 * - A mode change bumps `#modes` at arrival. A prompt admitted before it is not submitted
 *   (`confirm()` is the last synchronous step before `session.prompt`); the mode change's own
 *   effect, queued behind the entry on the lane, pauses whatever the entry created.
 * - `/goal` and `/guided-goal` reserve an admission on arrival and run the controller's command on the lane.
 *   A command whose admission was overtaken changes nothing.
 */
import { isRecord, logger } from "@oh-my-pi/pi-utils";
import { GoalHostController, type GoalHostSession } from "../../goals/host-controller";
import { type GoalOwnerScope, type GoalOwnerStamp, GoalOwnerStale } from "../../goals/runtime";
import type { AgentSessionEvent } from "../../session/agent-session";
import { type GoalSubcommand, parseGoalSubcommand } from "../../slash-commands/helpers/goal";
import type { GoalCommandResult } from "../../slash-commands/types";

export const ACP_DEFAULT_MODE_ID = "default";
export const ACP_PLAN_MODE_ID = "plan";
export const ACP_GOAL_MODE_ID = "goal";
export const ACP_MODE_CONFIG_ID = "mode";

/**
 * Session entry holding config values (`configId` → value) that omp replaced on
 * its own, e.g. plan approval exiting plan mode or switching the execution
 * model. JetBrains IDEs ignore `current_mode_update`, rank their stored
 * dropdown choice above the agent's `currentValue`, and re-send that stored
 * choice via `session/set_config_option` before every prompt. Re-sends of a
 * recorded value are dropped until the client picks a different value.
 * Persisted so the guard survives an agent restart followed by `session/resume`.
 */
const ACP_STALE_CLIENT_CONFIG_ENTRY = "acp-stale-client-config";

/** Refusal of a goal command whose session moved on before it could run. */
const SESSION_CHANGED = "The session changed. Run the command again.";

export interface AcpGoalActorOptions {
	/** Whether a client prompt is open: continuations stream into it and never run after it closed. */
	promptOpen: () => boolean;
	/** The client pins its stored config choices (JetBrains), so stale re-sends are recorded and ignored. */
	clientPinsConfig: () => boolean;
	/** Every select config option's current value, keyed by config id (mode included). */
	selectValues: () => Map<string, string>;
	/** Send `current_mode_update` and the full config options. Transport: never called from the lane. */
	announce: () => Promise<void>;
	/** Runs after every reattach, once the final goal state is in place; also deferred ones. */
	onReconciled: () => Promise<void>;
	/** A goal command let the goal work on: agent-initiated turns an earlier Stop held back may start again. */
	onWorkReleased: () => void;
}

/**
 * One client-initiated mode transition. The plan hooks run on the lane: each mutates the plan state
 * synchronously, then awaits the plan-role model switch (or its restore) the state change implies.
 */
export interface AcpModeTransition {
	modeId: string;
	/** Throws for a mode the session does not offer; runs before the transition is reserved. */
	assertAvailable(): void;
	installPlan(): Promise<void>;
	clearPlan(): Promise<void>;
}

export interface AcpPromptAdmission {
	/**
	 * Last synchronous gate before the host submits the prompt: true when no Stop, mode change,
	 * session change or transcript switch has landed since admission. Call it immediately before
	 * `session.prompt`; nothing may be awaited in between.
	 */
	confirm(): boolean;
	/** Drop the admission without submitting. Idempotent; `confirm` releases too. */
	release(): void;
}

/** A Stop in flight: the stamp its own abort carries and the release of that abort's hold on the gate. */
export interface AcpGoalStop {
	/** Pass to `session.abort({ goalStamp })`: the interrupted pause is checked against this Stop's own transcript. */
	stamp: GoalOwnerStamp;
	/** Call when the underlying `session.abort()` has settled, never on a cleanup timeout alone. */
	abortSettled(): void;
}

interface Stamp {
	transcript: number;
	changes: number;
	modes: number;
	scope: GoalOwnerScope;
}

class PromptAdmission implements AcpPromptAdmission {
	readonly stamp: Stamp;
	transition: "created" | "resumed" | undefined;
	/** A Stop landed after admission and before the prompt was submitted. */
	stopped = false;
	/** The lane already paused what this admission entered, for a Stop that landed during its entry. */
	compensated = false;
	/** The prompt must not be submitted: the entry saw its ownership lost. */
	refused = false;
	/** A later goal command withdrew the first turn before it had its place. */
	superseded = false;
	#submitted = false;
	#releaseContinuation: (() => void) | undefined;
	readonly #onSubmitted: (admission: PromptAdmission) => void;
	readonly #onReleased: (admission: PromptAdmission) => void;
	readonly #owns: (stamp: Stamp, withModes: boolean) => boolean;

	constructor(
		stamp: Stamp,
		onSubmitted: (admission: PromptAdmission) => void,
		onReleased: (admission: PromptAdmission) => void,
		owns: (stamp: Stamp, withModes: boolean) => boolean,
	) {
		this.stamp = stamp;
		this.#onSubmitted = onSubmitted;
		this.#onReleased = onReleased;
		this.#owns = owns;
	}

	/** Whether the entry may still commit: Stop and mode changes are handled by the lane, a session change is not. */
	entryOwned(): boolean {
		return this.#owns(this.stamp, false);
	}

	/** Whether a mode change arrived since the admission was reserved. */
	modeChanged(): boolean {
		return this.entryOwned() && !this.#owns(this.stamp, true);
	}

	/** Whether the prompt may still be submitted: no Stop, mode change or session change landed since admission. */
	owned(): boolean {
		return !this.refused && !this.stopped && !this.superseded && this.#owns(this.stamp, true);
	}

	confirm(): boolean {
		const ok = this.owned();
		this.release();
		return ok;
	}

	/** Keep goal continuation held back until this admission's prompt is submitted: its prompt is the goal's first turn. */
	holdContinuation(release: () => void): void {
		if (this.#submitted) release();
		else this.#releaseContinuation = release;
	}

	/** Withdraw the pending first turn. The goal is the later command's now, so nothing holds its continuation back. */
	supersede(): void {
		this.superseded = true;
		this.#releaseContinuation?.();
	}

	/**
	 * The session took the prompt over and prepares its turn. A Stop reaches it through the session's abort from here on;
	 * a later goal command can still withdraw it until {@link release}.
	 */
	submitted(): void {
		if (this.#submitted) return;
		this.#submitted = true;
		this.#releaseContinuation?.();
		this.#onSubmitted(this);
	}

	release(): void {
		this.submitted();
		this.#onReleased(this);
	}
}

/** One `/goal` or `/guided-goal`, from its arrival until its first turn has its place or it is done. */
export type AcpGoalCommandAdmission = PromptAdmission;

export class AcpGoalActor {
	readonly #session: GoalHostSession;
	readonly #host: GoalHostController;
	readonly #options: AcpGoalActorOptions;

	/** The client selected goal mode; survives an interrupt pause, cleared by leaving, completion, or drop. */
	#selected = false;
	/** Goal mode is selected with no goal yet: the next ordinary prompt is its objective. */
	#objectivePending = false;
	/** Mode id the client was last told about; agent-side goal changes are reported against it. */
	#reportedModeId = ACP_DEFAULT_MODE_ID;

	/** Transcript the generation counts; bumped when the session manager's id is seen to differ. */
	#transcriptId: string;
	#transcriptGeneration = 0;
	/** Bumped when an explicit mode change or plan exit is reserved. */
	#modes = 0;
	/** Bumped when an extension session change begins or ends. */
	#changes = 0;
	/** Extension session changes begun and not yet ended. */
	#sessionChanges = 0;
	#transcriptBeforeChange: string | undefined;
	/**
	 * Stamps of the Stops whose `session.abort()` has not settled. Each is released when its own abort
	 * settles (not when a cleanup timeout wins); the gate outlives disposal until the last is.
	 */
	readonly #aborts = new Set<Stamp>();
	#disposed = false;

	/** Explicit mode transitions in flight; lifecycle sync is held back while above zero. */
	#explicit = 0;
	#syncDeferred = false;
	/** Explicit transitions reserved and not yet finished: a continuation must not start under them. */
	#modeEffects = 0;

	#laneTail: Promise<void> = Promise.resolve();
	readonly #admissions = new Set<PromptAdmission>();
	/** Goal commands whose first turn can still be withdrawn: not submitted yet, or the session still prepares it. */
	readonly #firstTurns = new Set<PromptAdmission>();
	readonly #stale = new Map<string, Map<string, string>>();

	constructor(session: GoalHostSession, options: AcpGoalActorOptions) {
		this.#session = session;
		this.#options = options;
		this.#transcriptId = session.sessionManager.getSessionId();
		this.#host = new GoalHostController(session, {
			continuationMode: "acp",
			canAutoContinue: () => options.promptOpen() && this.#modeEffects === 0,
			onReconciled: async () => {
				// The client's selection never crosses transcripts on its own: it follows the
				// reattached goal. A preserved active goal (or a completing one) stays selected, so
				// a later Stop keeps Goal and the next prompt resumes it; a paused or absent goal
				// is unselected until the client picks Goal.
				this.#objectivePending = false;
				const state = this.#session.getGoalModeState();
				this.#selected =
					state?.mode === "exiting" ||
					(state?.enabled === true && (state.goal.status === "active" || state.goal.status === "budget-limited"));
				await options.onReconciled();
			},
		});
		session.goalRuntime.setMutationGate({
			reserve: scope => this.#stamp(scope),
			owns: stamp => this.#gateOwns(stamp as Stamp),
			// The agent's own `goal` tool enters a goal. Plan and goal are exclusive.
			admitEntry: () => {
				if (this.#session.getPlanModeState()?.enabled) throw new Error("Exit plan mode before starting a goal.");
				if (this.#modeEffects > 0)
					throw new Error("A mode change is in progress; start the goal after it finishes.");
			},
		});
	}

	/**
	 * The gate outlives disposal while an abort is still unwinding: its late interrupted pause must
	 * still be refused for a goal the transcript switch adopted. It is removed when the last settles.
	 */
	dispose(): void {
		this.#disposed = true;
		if (this.#aborts.size === 0) this.#session.goalRuntime.setMutationGate(undefined);
	}

	// ---- reads -----------------------------------------------------------------------------

	/** The mode ACP reports: plan, else goal for an enabled/completing goal or the client's selection, else default. */
	get modeId(): string {
		if (this.#session.getPlanModeState()?.enabled) return ACP_PLAN_MODE_ID;
		const state = this.#session.getGoalModeState();
		return this.#selected || state?.enabled === true || state?.mode === "exiting"
			? ACP_GOAL_MODE_ID
			: ACP_DEFAULT_MODE_ID;
	}

	/** Counts mode changes; a surface reads it when a prompt arrives, see {@link reserveCommand}. */
	get modeGeneration(): number {
		return this.#modes;
	}

	/** A continuation has been decided and not yet admitted; the open prompt must not settle. */
	get continuationPending(): boolean {
		return this.#host.continuationPending;
	}

	/** An extension session change has begun and not ended: its target transcript is not known yet. */
	get sessionChangeInFlight(): boolean {
		return this.#sessionChanges > 0;
	}

	// ---- lane ------------------------------------------------------------------------------

	/** Serialise a goal-mutating effect in reserve order. A failure reaches only its caller. */
	#lane<T>(effect: () => Promise<T>): Promise<T> {
		const result = this.#laneTail.then(effect);
		this.#laneTail = result.then(
			() => undefined,
			() => undefined,
		);
		return result;
	}

	#syncTranscript(): void {
		// The transcript id, not `session.sessionId`: a host-pinned provider session id
		// does not change when the transcript does.
		const id = this.#session.sessionManager.getSessionId();
		if (id === this.#transcriptId) return;
		// Defensive: ACP refuses extension newSession/branch/switchSession, so the transcript id
		// cannot change under a live record today. Kept in case ACP gains session replacement.
		this.#transcriptId = id;
		this.#transcriptGeneration++;
	}

	#stamp(scope: GoalOwnerScope): Stamp {
		this.#syncTranscript();
		return { transcript: this.#transcriptGeneration, changes: this.#changes, modes: this.#modes, scope };
	}

	/** The runtime's commit-time check: whether `stamp` still owns what its scope names. Synchronous. */
	#gateOwns(stamp: Stamp): boolean {
		switch (stamp.scope) {
			case "entry":
				return this.#owns(stamp, false);
			case "tool":
				return this.#owns(stamp, true) && !this.#host.reconciling;
			case "transcript":
				this.#syncTranscript();
				return stamp.transcript === this.#transcriptGeneration;
		}
	}

	#owns(stamp: Stamp, withModes: boolean): boolean {
		this.#syncTranscript();
		return (
			this.#sessionChanges === 0 &&
			stamp.transcript === this.#transcriptGeneration &&
			stamp.changes === this.#changes &&
			(!withModes || stamp.modes === this.#modes)
		);
	}

	// ---- client prompt admission -----------------------------------------------------------

	/**
	 * Admit an ordinary (non-command) host prompt: an armed objective is created from its text
	 * (an empty text throws and stays armed); a paused goal still selected resumes, the prompt
	 * being guidance. The returned admission must be {@link AcpPromptAdmission.confirm}ed
	 * right before the prompt is submitted.
	 *
	 * A Stop that landed during the entry is compensated in the same lane operation (paused,
	 * selection kept) before any later operation can run between the entry and its compensation.
	 * A session change since arrival discards the entry and refuses the prompt: the reconcile
	 * owns the goal state, so there is nothing to compensate.
	 */
	async admitPrompt(text: string): Promise<AcpPromptAdmission> {
		const admission = this.#reserve(this.#stamp("entry"));
		try {
			await this.#lane(async () => {
				await this.#host.settled();
				if (admission.refused || !admission.entryOwned()) {
					admission.refused = true;
					return;
				}
				try {
					await this.#enter(admission, text);
				} catch (error) {
					if (!(error instanceof GoalOwnerStale)) throw error;
					admission.refused = true;
				}
				if (admission.transition && admission.stopped && admission.entryOwned() && !admission.refused) {
					admission.compensated = true;
					await this.#pauseForCancel({ ...admission.stamp, scope: "transcript" });
				}
			});
		} catch (error) {
			admission.release();
			throw error;
		}
		return admission;
	}

	#reserve(stamp: Stamp): PromptAdmission {
		const admission = new PromptAdmission(
			stamp,
			done => void this.#admissions.delete(done),
			done => void this.#firstTurns.delete(done),
			(candidate, withModes) => this.#owns(candidate, withModes),
		);
		this.#admissions.add(admission);
		if (this.#sessionChanges > 0) admission.refused = true;
		return admission;
	}

	async #enter(admission: PromptAdmission, text: string): Promise<void> {
		const stamp = admission.stamp;
		if (this.#objectivePending) {
			await this.#host.createForHostPrompt({ objective: text }, { stamp });
			this.#objectivePending = false;
			admission.transition = "created";
			return;
		}
		const state = this.#session.getGoalModeState();
		if (this.#selected && state?.goal.status === "paused") {
			await this.#host.resumeForHostPrompt({ stamp });
			admission.transition = "resumed";
		}
	}

	// ---- goal commands ---------------------------------------------------------------------

	/**
	 * Reserve ownership for a `/goal` or `/guided-goal` before it waits for anything.
	 * @param modeGeneration {@link modeGeneration} when the command's prompt arrived. A prompt can wait behind an
	 *   earlier one, whose turn may move the session but whose client may also have picked another mode meanwhile.
	 * @param stopped the client pressed Stop during that wait
	 */
	reserveCommand(modeGeneration = this.#modes, stopped = false): AcpGoalCommandAdmission {
		const admission = this.#reserve({ ...this.#stamp("entry"), modes: modeGeneration });
		admission.stopped = stopped;
		return admission;
	}

	/** Run `/goal` with its raw arguments. Refusals throw and leave goal, mode and armed objective as they were. */
	async runCommand(admission: AcpGoalCommandAdmission, args: string): Promise<GoalCommandResult> {
		const { sub } = parseGoalSubcommand(args);
		return await this.#runOnLane(admission, async () => {
			const status = this.#session.getGoalModeState()?.goal.status;
			const limited = status === "budget-limited";
			let result: GoalCommandResult;
			if (sub === "pause" && this.#selected && status === "paused") {
				// A Stop or the agent paused the goal and kept Goal selected: the command still has to leave Goal mode.
				await this.#leave({ ...admission.stamp, scope: "transcript" });
				result = { message: "Goal paused." };
			} else {
				result = await this.#host.runCommand(args, {
					queued: true,
					onFirstTurnReserved: release => admission.holdContinuation(release),
				});
			}
			this.#selectAfterCommand(sub, result);
			if (result.prompt !== undefined || sub === "pause" || sub === "drop") this.#supersedeFirstTurns();
			if (result.prompt !== undefined) this.#firstTurns.add(admission);
			if (result.prompt !== undefined) admission.transition = "created";
			else if (sub === "resume" || (limited && this.#session.getGoalModeState()?.goal.status === "active")) {
				admission.transition = "resumed";
				if (!admission.stopped) this.#options.onWorkReleased();
			}
			return result;
		});
	}

	/**
	 * Run `/guided-goal`: the agent interviews the user and creates the goal itself, so an armed objective is
	 * disarmed; it would take the user's first answer.
	 * @returns the interview's kickoff prompt
	 */
	async startGuided(admission: AcpGoalCommandAdmission, initial: string): Promise<string> {
		return await this.#runOnLane(admission, async () => {
			const kickoff = await this.#host.startGuided(initial, { queued: true });
			this.#selected = false;
			this.#objectivePending = false;
			this.#supersedeFirstTurns();
			this.#firstTurns.add(admission);
			return kickoff;
		});
	}

	/**
	 * A command that paused, dropped or replaced the goal withdraws the first turns of earlier commands that have no
	 * place yet: they would start work the user has just called off, or arrive behind their replacement.
	 */
	#supersedeFirstTurns(): void {
		for (const admission of this.#firstTurns) admission.supersede();
	}

	/** The client's selection follows a goal command that succeeded, as it follows the mode selector. */
	#selectAfterCommand(sub: GoalSubcommand | undefined, result: GoalCommandResult): void {
		if (result.prompt !== undefined || sub === "resume") this.#selected = true;
		else if (sub === "pause" || sub === "drop") this.#selected = false;
		else return;
		this.#objectivePending = false;
	}

	/**
	 * Run a goal command's effect in lane order, unless its admission was overtaken while it waited. A Stop that lands
	 * during the effect is compensated here, as in {@link admitPrompt}, whether or not the effect then fails.
	 */
	async #runOnLane<T>(admission: PromptAdmission, effect: () => Promise<T>): Promise<T> {
		return await this.#lane(async () => {
			await this.#host.settled();
			if (admission.modeChanged()) throw new Error("The mode changed. Run the command again.");
			if (admission.refused || !admission.entryOwned()) throw new Error(SESSION_CHANGED);
			if (admission.stopped) throw new Error("The goal command was aborted.");
			try {
				return await effect();
			} catch (error) {
				if (error instanceof GoalOwnerStale) throw new Error(SESSION_CHANGED);
				throw error;
			} finally {
				if (admission.stopped && admission.entryOwned() && this.#session.getGoalModeState()?.enabled) {
					admission.compensated = true;
					await this.#pauseForCancel({ ...admission.stamp, scope: "transcript" });
				}
			}
		});
	}

	// ---- Stop ------------------------------------------------------------------------------

	/**
	 * The client pressed Stop. Synchronous part, before the abort starts: the aborted run's own
	 * `agent_end` must not schedule a goal turn, and the Stop reserves its stamp for the transcript running
	 * now. That stamp rides this Stop's own `session.abort()` to its interrupted pause, so the pause reaches only
	 * the transcript this Stop interrupted, whatever other aborts are unwinding. A lane effect compensates
	 * admissions Stop overtook (their entry paused, tools restored, selection kept, continuation held until the
	 * next host prompt). Never rejects; Stop answers the client without waiting for it.
	 */
	stop(): AcpGoalStop {
		const stamp = this.#stamp("transcript");
		this.#aborts.add(stamp);
		this.#host.stopForHostAbort();
		const overtaken = [...this.#admissions];
		for (const admission of overtaken) admission.stopped = true;
		void this.#lane(async () => {
			await this.#host.settled();
			// A pause for a transcript the session left is refused by its stamp, in the runtime.
			const needsPause = overtaken.some(admission => admission.transition && !admission.compensated);
			if (needsPause) await this.#pauseForCancel(stamp);
		}).catch(error => {
			logger.warn("ACP goal Stop compensation failed", {
				error: error instanceof Error ? error.message : String(error),
			});
		});
		return {
			stamp,
			// The aborted run has unwound (the abort itself settled): the gate may go once the last one has.
			abortSettled: () => {
				this.#aborts.delete(stamp);
				if (this.#disposed && this.#aborts.size === 0) this.#session.goalRuntime.setMutationGate(undefined);
			},
		};
	}

	/** Pause for a Stop. A stale `stamp` means the session moved to another transcript: the pause is not ours. */
	async #pauseForCancel(stamp: GoalOwnerStamp): Promise<void> {
		try {
			await this.#host.pause({ stamp });
		} catch (error) {
			if (!(error instanceof GoalOwnerStale)) throw error;
			return;
		}
		this.#host.stopForHostAbort();
	}

	// ---- explicit mode change --------------------------------------------------------------

	/**
	 * A client-initiated transition (`session/set_mode`, or the mode config option), Plan state
	 * included. Reserved at arrival; its effect runs behind earlier goal effects on the lane, so
	 * concurrent Plan→Goal and Goal→Plan end in the state of the later request. Lifecycle mode
	 * sync is held back until the outermost explicit transition ends.
	 */
	async explicitModeChange(transition: AcpModeTransition): Promise<void> {
		this.#explicit++;
		try {
			if (!this.isStaleClientReassert(ACP_MODE_CONFIG_ID, transition.modeId)) {
				transition.assertAvailable();
				this.#modes++;
				this.#modeEffects++;
				const stamp = this.#stamp("transcript");
				try {
					await this.#lane(() => this.#applyMode(transition, stamp));
				} finally {
					this.#modeEffects--;
				}
			}
			await this.announceMode();
		} finally {
			await this.#endExplicit();
		}
	}

	async #applyMode(transition: AcpModeTransition, stamp: Stamp): Promise<void> {
		await this.#host.settled();
		// The selection was made in the transcript it arrived in; once the session moved on, none of its effects apply.
		if (!this.#gateOwns(stamp)) return;
		// Goal and plan are exclusive: leave goal mode before planning, clear plan before a goal.
		if (transition.modeId !== ACP_GOAL_MODE_ID) {
			try {
				await this.#leave(stamp);
			} catch (error) {
				if (!(error instanceof GoalOwnerStale)) throw error;
				return;
			}
			// The leave awaited a tool restore; its Plan install must not land in a transcript adopted meanwhile.
			if (!this.#gateOwns(stamp)) return;
		}
		if (transition.modeId === ACP_PLAN_MODE_ID) {
			await transition.installPlan();
		} else {
			await transition.clearPlan();
			if (transition.modeId === ACP_GOAL_MODE_ID) this.#select();
		}
		// Plan mode decides whether `propose` presents top-level while `bash` does not carry it
		// as a command: re-partition the current selection under the new plan state.
		await this.#session.setActiveToolsByName(this.#session.getEnabledToolNames());
	}

	/** The client selected goal mode. A stored goal (active or paused) is kept; none arms the next prompt. */
	#select(): void {
		this.#selected = true;
		if (!this.#session.getGoalModeState()) this.#objectivePending = true;
	}

	/** The client selected another mode: pause the goal and restore the pre-goal tools. */
	async #leave(stamp: Stamp): Promise<void> {
		this.#selected = false;
		this.#objectivePending = false;
		const state = this.#session.getGoalModeState();
		// Also covers a reattached paused goal the client never selected: Default/Plan must still restore the pre-goal tools.
		if (!state || state.mode === "exiting") return;
		const status = state.goal.status;
		if (status !== "active" && status !== "budget-limited" && status !== "paused") return;
		await this.#host.pause({ stamp });
	}

	/**
	 * Reserve ownership for a plan proposal when it is dispatched. The returned check is false once a later
	 * mode change arrived, an extension session change began or ended, or the transcript is no longer the
	 * one the proposal was made in; it reads the same stamp every other actor commit does.
	 */
	reservePlanProposal(): () => boolean {
		const stamp = this.#stamp("entry");
		return () => this.#owns(stamp, true);
	}

	/** The approved plan exits plan mode. A mode change that already cleared it wins; the goal is not touched. */
	exitPlan(clearPlan: () => void): void {
		this.#modes++;
		if (this.#session.getPlanModeState()?.enabled) clearPlan();
	}

	async #endExplicit(): Promise<void> {
		this.#explicit--;
		if (this.#explicit > 0 || !this.#syncDeferred) return;
		this.#syncDeferred = false;
		await this.syncAgentModeChange();
	}

	// ---- mode reporting --------------------------------------------------------------------

	/** Adopt the current mode as already reported (a session just registered; the response carries it). */
	adoptReportedMode(): void {
		this.#reportedModeId = this.modeId;
	}

	/** Tell the client the current mode. Recorded before sending, so a concurrent lifecycle sync sees it reported. */
	async announceMode(): Promise<void> {
		this.#reportedModeId = this.modeId;
		await this.#options.announce();
	}

	/**
	 * Report a mode the agent changed on its own (goal created by the `goal` tool,
	 * completed, or dropped). The old mode is recorded as stale so a JetBrains
	 * client re-sending its stored dropdown choice does not re-arm goal mode.
	 * Held back while an explicit transition is in flight: its pause emits `goal_updated`
	 * before the transition's own announcement, and syncing then would report an
	 * intermediate mode and record the mode being left as stale.
	 */
	async syncAgentModeChange(): Promise<void> {
		if (this.#explicit > 0) {
			this.#syncDeferred = true;
			return;
		}
		const reported = this.#reportedModeId;
		if (this.modeId === reported) return;
		const before = this.#options.selectValues();
		before.set(ACP_MODE_CONFIG_ID, reported);
		this.recordAgentConfigOverrides(before);
		await this.announceMode();
	}

	// ---- stale client config, per transcript -----------------------------------------------

	#staleValues(): Map<string, string> {
		const id = this.#session.sessionManager.getSessionId();
		const cached = this.#stale.get(id);
		if (cached) return cached;
		const values = new Map<string, string>();
		const branch = this.#session.sessionManager.getBranchView();
		for (let index = branch.length - 1; index >= 0; index--) {
			const entry = branch[index];
			if (entry.type !== "custom" || entry.customType !== ACP_STALE_CLIENT_CONFIG_ENTRY) continue;
			if (isRecord(entry.data) && isRecord(entry.data.values)) {
				for (const [configId, value] of Object.entries(entry.data.values)) {
					if (typeof value === "string") values.set(configId, value);
				}
			}
			break;
		}
		this.#stale.set(id, values);
		return values;
	}

	#persistStale(values: Map<string, string>): void {
		this.#session.sessionManager.appendCustomEntry(ACP_STALE_CLIENT_CONFIG_ENTRY, {
			values: Object.fromEntries(values),
		});
	}

	/**
	 * Whether a client config request only re-sends a value omp has since replaced in the
	 * current transcript. A different value is a real user choice: it clears the entry and
	 * applies normally.
	 */
	isStaleClientReassert(configId: string, value: string): boolean {
		if (!this.#options.clientPinsConfig()) return false;
		const stale = this.#staleValues();
		const staleValue = stale.get(configId);
		if (staleValue === undefined) return false;
		if (staleValue === value) {
			logger.debug("Ignoring stale ACP client config re-assert", { configId, value });
			return true;
		}
		stale.delete(configId);
		this.#persistStale(stale);
		return false;
	}

	/** Record every select value omp changed since `before` so the client's re-send of it is ignored. */
	recordAgentConfigOverrides(before: Map<string, string>): void {
		if (!this.#options.clientPinsConfig()) return;
		const after = this.#options.selectValues();
		const stale = this.#staleValues();
		let changed = false;
		for (const [configId, value] of before) {
			if (after.get(configId) === value || stale.get(configId) === value) continue;
			stale.set(configId, value);
			changed = true;
		}
		if (changed) this.#persistStale(stale);
	}

	// ---- session events --------------------------------------------------------------------

	/**
	 * Feed session events; must run before the ACP prompt handlers see the same event.
	 * Lifetime events (`goal_updated`, terminal `agent_end`) update the selection here, in
	 * event order, which is also arrival order for every other intent.
	 */
	observe(event: AgentSessionEvent): void {
		this.#host.observe(event);
		if (event.type === "goal_updated") {
			if (event.state?.goal.status === "dropped") {
				this.#selected = false;
				this.#objectivePending = false;
			} else if (event.state?.enabled) {
				// Created or resumed, also by the agent's own `goal` tool.
				this.#selected = true;
			}
			return;
		}
		// A completed goal is journaled at its run's agent_end, which leaves no goal state.
		if (event.type === "agent_end") {
			if (!this.#session.getGoalModeState() && !this.#objectivePending) this.#selected = false;
		}
	}

	// ---- reconcile and extension session changes -------------------------------------------

	/** Adopt the goal journaled in the current transcript; the client's selection does not carry over. */
	async reconcile(): Promise<void> {
		this.#selected = false;
		this.#objectivePending = false;
		await this.#host.reconcile();
		await this.#host.settled();
	}

	/**
	 * An extension is about to change the session. Never queued on the lane: the change may
	 * run inside a goal effect's extension callback. Admissions and entries from before it are
	 * fenced by the bumped change counter instead.
	 */
	async beginSessionChange(): Promise<void> {
		this.#syncTranscript();
		this.#changes++;
		if (this.#sessionChanges++ === 0) this.#transcriptBeforeChange = this.#session.sessionManager.getSessionId();
		await this.#host.beginSessionChange();
	}

	async endSessionChange(options: { detachedRun: boolean }): Promise<void> {
		this.#syncTranscript();
		this.#changes++;
		if (--this.#sessionChanges === 0) {
			// Defensive, as in #syncTranscript: unreachable while ACP refuses session replacement.
			if (this.#session.sessionManager.getSessionId() !== this.#transcriptBeforeChange) {
				this.#selected = false;
				this.#objectivePending = false;
			}
			this.#transcriptBeforeChange = undefined;
		}
		await this.#host.endSessionChange(options);
	}
}
