import { describe, expect, test } from "bun:test";
import { Settings } from "@oh-my-pi/pi-coding-agent/config/settings";
import { GoalHostController, type GoalHostSession } from "@oh-my-pi/pi-coding-agent/goals/host-controller";
import { GoalOwnerStale } from "@oh-my-pi/pi-coding-agent/goals/runtime";
import type { GoalModeState } from "@oh-my-pi/pi-coding-agent/goals/state";
import {
	RpcSessionSettleWatcher,
	watchedScheduledTurnProbe,
} from "@oh-my-pi/pi-coding-agent/modes/rpc/rpc-session-settle";
import type { AgentSessionEvent } from "@oh-my-pi/pi-coding-agent/session/agent-session";
import { isSessionSettled, type SessionSettleState } from "@oh-my-pi/pi-coding-agent/session/session-settle";

function nextMacrotask(): Promise<void> {
	const { promise, resolve } = Promise.withResolvers<void>();
	setImmediate(resolve);
	return promise;
}

describe("GoalHostController continuation gate", () => {
	const agentEnd = { type: "agent_end", messages: [] } as unknown as AgentSessionEvent;
	const hostInput = { type: "message_start", message: { role: "user", content: [] } } as unknown as AgentSessionEvent;

	function fakeSession(
		admit: (customType: string) => Promise<boolean>,
		options: { canAutoContinue?: () => boolean; onReconciled?: () => void | Promise<void> } = {},
	) {
		let goalState: GoalModeState | undefined = {
			enabled: true,
			mode: "active",
			goal: {
				id: "g1",
				objective: "o",
				status: "active",
				tokensUsed: 0,
				timeUsedSeconds: 0,
				createdAt: 0,
				updatedAt: 0,
			},
		};
		let idle = Promise.withResolvers<void>();
		idle.resolve();
		const journal: string[] = [];
		let tools: string[] = ["read"];
		let journaledGoal = false;
		let resumed = Promise.withResolvers<void>();
		resumed.resolve();
		let threadResumes = 0;
		const preservedActive: boolean[] = [];
		const transcript = { id: "t1" };
		let owner = true;
		const session = {
			settings: Settings.isolated({ "goal.continuationModes": ["rpc"] }),
			// Provider-facing id pinned by the host: must not be used to detect a session change.
			sessionId: "pinned-provider-id",
			sessionManager: {
				getSessionId: () => transcript.id,
				buildSessionContext: () =>
					journaledGoal
						? {
								mode: "goal_paused",
								modeData: {
									goal: {
										id: "j1",
										objective: "journaled",
										status: "paused",
										tokensUsed: 0,
										timeUsedSeconds: 0,
										createdAt: 0,
										updatedAt: 0,
									},
								},
							}
						: { mode: "none" },
				appendModeChange: (mode: string) => journal.push(`${transcript.id}:mode:${mode}`),
				appendCustomEntry: (type: string) => journal.push(`${transcript.id}:${type}`),
			},
			isDisposed: false,
			isSessionTransitioning: false,
			isStreaming: false,
			hasAdmittedSubmission: false,
			queuedMessageCount: 0,
			getPlanModeState: () => undefined,
			getGoalModeState: () => goalState,
			setGoalModeState: (state: GoalModeState | undefined) => {
				goalState = state;
			},
			getEnabledToolNames: () => [...tools],
			setActiveToolsByName: async (names: string[]) => {
				tools = [...names];
			},
			getTodoPhases: () => [],
			goalRuntime: {
				owns: () => owner,
				buildContinuationPrompt: () => "continue",
				clearAccounting: () => {},
				onThreadResumed: async (options?: { preserveActiveGoal?: boolean }) => {
					threadResumes++;
					preservedActive.push(options?.preserveActiveGoal === true);
					await resumed.promise;
					return goalState;
				},
				// Like GoalRuntime, the entries install the new state in the session themselves.
				createGoal: async ({ objective }: { objective: string }): Promise<GoalModeState> => {
					goalState = {
						enabled: true,
						mode: "active",
						goal: {
							id: "g2",
							objective,
							status: "active",
							tokensUsed: 0,
							timeUsedSeconds: 0,
							createdAt: 0,
							updatedAt: 0,
						},
					};
					return goalState;
				},
				resumeGoal: async (): Promise<GoalModeState> => {
					const resumedState: GoalModeState = {
						enabled: true,
						mode: "active",
						goal: { ...goalState!.goal, status: "active" },
					};
					goalState = resumedState;
					return resumedState;
				},
			},
			promptCustomMessage: (message: { customType: string }) => admit(message.customType),
			waitForIdle: () => idle.promise,
		};
		let dropped = 0;
		const controller = new GoalHostController(session as unknown as GoalHostSession, {
			continuationMode: "rpc",
			canAutoContinue: options.canAutoContinue,
			onContinuationDropped: () => dropped++,
			onReconciled: options.onReconciled,
		});
		return {
			session,
			controller,
			journal,
			transcript,
			goalState: () => goalState,
			tools: () => tools,
			threadResumes: () => threadResumes,
			/** `preserveActiveGoal` of each `onThreadResumed` call, in order. */
			preservedActive: () => preservedActive,
			/** Whether the stamp every entry carries still owns the transcript. */
			setOwner: (owns: boolean) => {
				owner = owns;
			},
			journalGoal: () => {
				journaledGoal = true;
			},
			holdResume: () => {
				resumed = Promise.withResolvers<void>();
			},
			releaseResume: () => resumed.resolve(),
			dropped: () => dropped,
			/** Hold waitForIdle until {@link release}. */
			hold: () => {
				idle = Promise.withResolvers<void>();
			},
			release: () => idle.resolve(),
		};
	}

	test("a continuation decided before the session closes is never admitted after it", async () => {
		const admitted: string[] = [];
		const { session, controller } = fakeSession(async customType => {
			admitted.push(customType);
			return true;
		});

		controller.observe(agentEnd);
		expect(controller.continuationPending).toBe(true);
		session.isDisposed = true;
		await nextMacrotask();
		expect(admitted).toEqual([]);
		expect(controller.continuationPending).toBe(false);

		// A host abort closes the gate before the aborted run's agent_end arrives.
		session.isDisposed = false;
		controller.stopForHostAbort();
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual([]);

		// Host input re-arms it; the next yield continues exactly once.
		controller.observe(hostInput);
		controller.observe(agentEnd);
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual(["goal-continuation"]);
	});

	test("a host abort of a continuation turn that ran a tool admits no further continuation", async () => {
		const admitted: string[] = [];
		const { controller } = fakeSession(async customType => {
			admitted.push(customType);
			return true;
		});
		const toolTurnEnd = {
			type: "agent_end",
			messages: [
				{ role: "assistant", content: [{ type: "toolCall", id: "t1", name: "read", arguments: { path: "a" } }] },
				{ role: "toolResult", toolName: "read", content: [{ type: "text", text: "x" }], isError: false },
			],
		} as unknown as AgentSessionEvent;

		// A yield admits continuation #1, so the next run is a continuation turn.
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual(["goal-continuation"]);

		// The host aborts that turn after it ran a tool (new activity); its agent_end follows.
		controller.stopForHostAbort();
		controller.observe(toolTurnEnd);
		await nextMacrotask();
		expect(controller.continuationPending).toBe(false);
		expect(admitted).toEqual(["goal-continuation"]);
	});

	test("a turn that was not a continuation re-arms after a no-progress stop, but never after a host abort", async () => {
		const admitted: string[] = [];
		const { controller } = fakeSession(async customType => {
			admitted.push(customType);
			return true;
		});
		// Continuation #1 makes no progress, so continuation stops.
		controller.observe(agentEnd);
		await nextMacrotask();
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual(["goal-continuation"]);
		expect(controller.continuationPending).toBe(false);

		// A turn nobody prompted (a delivery or job wake) ends: as in the TUI, the goal continues.
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual(["goal-continuation", "goal-continuation"]);

		// After a host abort, such a turn does not re-arm; only host input does.
		controller.stopForHostAbort();
		controller.observe(agentEnd);
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual(["goal-continuation", "goal-continuation"]);
		controller.observe(hostInput);
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual(["goal-continuation", "goal-continuation", "goal-continuation"]);
	});

	test("a rejected continuation does not claim the next run as its own", async () => {
		let calls = 0;
		const { controller } = fakeSession(async () => {
			calls++;
			if (calls === 1) throw new Error("Agent is busy");
			return true;
		});

		controller.observe(agentEnd);
		await nextMacrotask();
		await nextMacrotask();
		expect(calls).toBe(1);
		// Another source's run ends without tool activity. It is not a continuation turn,
		// so it must not count as "no progress" and stop the goal loop.
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(calls).toBe(2);
	});

	test("a continuation that finds the session busy or is refused releases settlement", async () => {
		let result = true;
		const admitted: string[] = [];
		const { session, controller, dropped } = fakeSession(async customType => {
			admitted.push(customType);
			return result;
		});

		// Another turn was admitted while the continuation waited: dropped, settle re-checked.
		session.hasAdmittedSubmission = true;
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual([]);
		expect(dropped()).toBe(1);

		// Mid-transition: dropped the same way.
		session.hasAdmittedSubmission = false;
		session.isSessionTransitioning = true;
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual([]);
		expect(dropped()).toBe(2);

		// Admitted but the session refuses to start it: no run follows, so settlement is released.
		session.isSessionTransitioning = false;
		result = false;
		controller.observe(agentEnd);
		await nextMacrotask();
		await nextMacrotask();
		expect(admitted).toEqual(["goal-continuation"]);
		expect(dropped()).toBe(3);
		expect(controller.continuationPending).toBe(false);
	});

	test("session move: goal continuation is not admitted while the transition fence is open and decides again after it", async () => {
		const admitted: string[] = [];
		const { session, controller, dropped } = fakeSession(async customType => {
			admitted.push(customType);
			return true;
		});

		// agent_end of the run that requested the move: the fence is already open.
		session.isSessionTransitioning = true;
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual([]);
		expect(dropped()).toBe(1);

		// The move continuation's agent_end, fence closed: the goal decides again.
		session.isSessionTransitioning = false;
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual(["goal-continuation"]);
	});

	test("a change that stays in the same session holds, then resumes the goal without settling in between", async () => {
		const admitted: string[] = [];
		const { controller, hold, release, dropped } = fakeSession(async customType => {
			admitted.push(customType);
			return true;
		});

		hold();
		controller.observe(agentEnd);
		await controller.beginSessionChange();
		// The change may be cancelled and the goal resumed: still reported as pending.
		expect(controller.continuationPending).toBe(true);
		release();
		await nextMacrotask();
		// A run that yields during the change (for example while a before-switch hook waits) is held too.
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual([]);
		const droppedDuringChange = dropped();

		// Same session afterwards (cancelled, or navigation within it): the goal resumes exactly once.
		await controller.endSessionChange();
		await nextMacrotask();
		expect(admitted).toEqual(["goal-continuation"]);
		expect(controller.continuationPending).toBe(false);
		// Settlement is re-checked only once the change has ended.
		expect(dropped()).toBeGreaterThan(droppedDuringChange);
	});

	test("a transcript switch is detected even when the host pins the provider session id", async () => {
		const admitted: string[] = [];
		const { controller, transcript, goalState } = fakeSession(async customType => {
			admitted.push(customType);
			return true;
		});
		await controller.beginSessionChange();
		transcript.id = "t2";
		await controller.endSessionChange();
		await nextMacrotask();
		// The old goal is left behind, and nothing continues it in the new transcript.
		expect(goalState()).toBeUndefined();
		expect(admitted).toEqual([]);
	});

	test("a goal completed while a switch is pending is journaled in its own session", async () => {
		const { session, controller, transcript, journal } = fakeSession(async () => true);
		await controller.beginSessionChange();
		// The goal tool completes the goal while a before-switch hook is still pending; the records
		// are journaled synchronously at that yield, before the switch can commit.
		const current = session.getGoalModeState();
		session.setGoalModeState(current && { ...current, enabled: false, mode: "exiting", reason: "completed" });
		controller.observe(agentEnd);
		// The switch commits before any queued exit work could run.
		transcript.id = "t2";
		await controller.settled();
		await controller.endSessionChange();
		expect(journal).toEqual(["t1:mode:none", "t1:goal-completed"]);
	});

	test("a session change with no goal turn to hold does not withhold settlement", async () => {
		const { session, controller } = fakeSession(async () => true);
		session.setGoalModeState(undefined);
		await controller.beginSessionChange();
		expect(controller.continuationPending).toBe(false);
		await controller.endSessionChange();
	});

	test("a goal created while a session change is in progress is held, not reported settled", async () => {
		const admitted: string[] = [];
		const { session, controller } = fakeSession(async customType => {
			admitted.push(customType);
			return true;
		});
		session.setGoalModeState(undefined);
		await controller.beginSessionChange();
		expect(controller.continuationPending).toBe(false);
		await controller.handle({ op: "create", objective: "during the change" });
		expect(controller.continuationPending).toBe(true);
		await nextMacrotask();
		expect(admitted).toEqual([]);
		await controller.endSessionChange();
		await nextMacrotask();
		expect(admitted).toEqual(["goal-continuation"]);
	});

	test("a pending goal turn reported during a change is always closed by session_settled", async () => {
		const frames: string[] = [];
		const { session, controller, transcript } = fakeSession(async () => true);
		session.setGoalModeState(undefined);
		// Same wiring as rpc-mode: the probe marks the watcher active whenever it reports pending.
		// The same probe rpc-mode wires: every "pending" answer marks the watcher active.
		const ref: { watcher?: RpcSessionSettleWatcher } = {};
		const probe = watchedScheduledTurnProbe(
			() => controller.continuationPending,
			() => ref.watcher,
		);
		const watcher = new RpcSessionSettleWatcher(
			session as unknown as ConstructorParameters<typeof RpcSessionSettleWatcher>[0],
			frame => frames.push(frame.type),
			probe,
		);
		ref.watcher = watcher;
		await controller.beginSessionChange();
		await controller.handle({ op: "create", objective: "held during the change" });
		expect(isSessionSettled(session as unknown as SessionSettleState, probe)).toBe(false);
		// The change switches away, so the held turn is abandoned and nothing will run.
		transcript.id = "t2";
		await controller.endSessionChange();
		await watcher.check();
		expect(isSessionSettled(session as unknown as SessionSettleState, probe)).toBe(true);
		expect(frames).toEqual(["session_settled"]);
	});

	test("a change that overlaps a running reconcile reconciles after it, never alongside it", async () => {
		const f = fakeSession(async () => true);
		f.session.setGoalModeState(undefined);
		f.journalGoal();
		// Change A switches t1 -> t2; its reconcile stalls inside onThreadResumed.
		f.holdResume();
		await f.controller.beginSessionChange();
		f.transcript.id = "t2";
		const endA = f.controller.endSessionChange();
		await nextMacrotask();
		expect(f.threadResumes()).toBe(1);
		// Change B begins and ends in the same transcript while A is still running.
		await f.controller.beginSessionChange();
		const endB = f.controller.endSessionChange();
		await nextMacrotask();
		// B queued a reconcile behind A instead of running one concurrently.
		expect(f.threadResumes()).toBe(1);
		f.releaseResume();
		await endA;
		await endB;
		await f.controller.settled();
		for (let i = 0; i < 5; i++) await nextMacrotask();
		expect(f.threadResumes()).toBe(2);
		// The pre-goal tool set was captured without the goal tool.
		expect(f.tools()).toEqual(["read", "goal"]);
		// When the goal later completes, exactly the pre-goal tools come back.
		const current = f.session.getGoalModeState();
		f.session.setGoalModeState(current && { ...current, enabled: false, mode: "exiting", reason: "completed" });
		f.controller.observe(agentEnd);
		await f.controller.settled();
		expect(f.tools()).toEqual(["read"]);
	});

	test("onReconciled fires after a reconcile queued behind a running one, with the final state in place", async () => {
		const observed: Array<{ transcript: string; goal: string | undefined; resumes: number }> = [];
		const holder: { f?: ReturnType<typeof fakeSession> } = {};
		const f = fakeSession(async () => true, {
			onReconciled: () => {
				observed.push({
					transcript: holder.f!.transcript.id,
					goal: holder.f!.goalState()?.goal.objective,
					resumes: holder.f!.threadResumes(),
				});
			},
		});
		holder.f = f;
		f.session.setGoalModeState(undefined);
		f.journalGoal();
		f.holdResume();
		await f.controller.beginSessionChange();
		f.transcript.id = "t2";
		const endA = f.controller.endSessionChange();
		await nextMacrotask();
		expect(f.threadResumes()).toBe(1);
		// Change B moves to a transcript with no goal while A's reconcile is still running.
		await f.controller.beginSessionChange();
		f.transcript.id = "t3";
		await f.controller.endSessionChange();
		await nextMacrotask();
		expect(observed).toEqual([]);
		f.releaseResume();
		await endA;
		await f.controller.settled();
		for (let i = 0; i < 5; i++) await nextMacrotask();
		// One call per reconcile; the last one ran after the queued reconcile.
		expect(observed.length).toBe(2);
		expect(observed.at(-1)?.transcript).toBe("t3");
		expect(observed.at(-1)?.resumes).toBe(2);
	});

	test("settled() waits for a reattach queued behind a running one", async () => {
		const f = fakeSession(async () => true);
		f.session.setGoalModeState(undefined);
		f.journalGoal();
		f.holdResume();
		// An extension change's reconcile is running (stalled in onThreadResumed).
		await f.controller.beginSessionChange();
		f.transcript.id = "t2";
		const endExtension = f.controller.endSessionChange();
		await nextMacrotask();
		// A host command's change ends meanwhile: its reattach is queued, not awaited.
		await f.controller.beginSessionChange();
		f.transcript.id = "t3";
		await f.controller.endSessionChange();
		let settled = false;
		const done = f.controller.settled().then(() => {
			settled = true;
		});
		await nextMacrotask();
		expect(settled).toBe(false);
		f.releaseResume();
		await endExtension;
		await done;
		expect(f.threadResumes()).toBe(2);
	});

	test("the startup reattach lets the runtime pause an active goal; an in-process change preserves it", async () => {
		const f = fakeSession(async () => true);
		f.journalGoal();
		await f.controller.reconcile();
		await f.controller.beginSessionChange();
		f.transcript.id = "t2";
		await f.controller.endSessionChange();
		await f.controller.settled();
		expect(f.preservedActive()).toEqual([false, true]);
	});

	test("a change that detached a continuation turn does not count the next turn as a continuation", async () => {
		const admitted: string[] = [];
		const { controller } = fakeSession(async customType => {
			admitted.push(customType);
			return true;
		});
		// A yield admits continuation #1.
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual(["goal-continuation"]);

		// A reload reopens the same transcript and detaches that turn: its terminal agent_end never comes.
		await controller.beginSessionChange();
		await controller.endSessionChange({ detachedRun: true });
		await nextMacrotask();
		// The goal resumes with continuation #2, which makes no progress, so continuation stops.
		expect(admitted).toEqual(["goal-continuation", "goal-continuation"]);
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toHaveLength(2);

		// A turn nobody prompted ends. It is not a continuation (#1 was detached), so as after
		// any no-progress stop the goal continues.
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual(["goal-continuation", "goal-continuation", "goal-continuation"]);
	});

	test("a goal created for a host prompt waits for that prompt's own turn before continuing", async () => {
		const admitted: string[] = [];
		const { session, controller } = fakeSession(async customType => {
			admitted.push(customType);
			return true;
		});
		session.setGoalModeState(undefined);

		await controller.createForHostPrompt({ objective: "objective from the host prompt" });
		await nextMacrotask();
		// The host is about to submit the objective prompt itself: nothing may race ahead of it.
		expect(admitted).toEqual([]);
		expect(controller.continuationPending).toBe(false);
		expect(session.getGoalModeState()?.goal.objective).toBe("objective from the host prompt");

		// That prompt's terminal agent_end decides the first continuation.
		controller.observe(hostInput);
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual(["goal-continuation"]);
	});

	test("a paused goal resumed for a host prompt waits for that prompt's own turn", async () => {
		const admitted: string[] = [];
		const { session, controller } = fakeSession(async customType => {
			admitted.push(customType);
			return true;
		});
		const current = session.getGoalModeState();
		session.setGoalModeState(current && { ...current, enabled: false, goal: { ...current.goal, status: "paused" } });

		await controller.resumeForHostPrompt();
		await nextMacrotask();
		expect(admitted).toEqual([]);
		expect(session.getGoalModeState()?.goal.status).toBe("active");

		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual(["goal-continuation"]);
	});

	describe("an entry abandoned by its stamp", () => {
		/**
		 * Transcript A's stamped entry is held in its tool swap while the host switches to transcript B.
		 * The switch starts at once and is given a macrotask to run, then the swap is released.
		 */
		async function abandonedEntry(options: { goalInB: boolean; bTools?: string[] }) {
			const f = fakeSession(async () => true);
			f.session.setGoalModeState(undefined);
			const swap = f.session.setActiveToolsByName;
			const entered = Promise.withResolvers<void>();
			const release = Promise.withResolvers<void>();
			f.session.setActiveToolsByName = async names => {
				f.session.setActiveToolsByName = swap;
				entered.resolve();
				await release.promise;
				await swap(names);
			};
			const entry = f.controller.createForHostPrompt({ objective: "A" }, { stamp: {} }).then(
				() => undefined,
				(error: unknown) => error,
			);
			await entered.promise;

			// Transcript B has a different tool selection and, optionally, a goal.
			f.setOwner(false);
			const switching = (async () => {
				await f.controller.beginSessionChange();
				f.transcript.id = "t2";
				await swap(options.bTools ?? ["read", "write"]);
				if (options.goalInB) f.journalGoal();
				await f.controller.endSessionChange({ detachedRun: true });
			})();
			await nextMacrotask();
			release.resolve();
			const error = await entry;
			await switching;
			await f.controller.settled();
			return { f, error };
		}

		test("with a goal in B, B's tools are restored with goal and B's snapshot survives for the goal exit", async () => {
			const { f, error } = await abandonedEntry({ goalInB: true });
			expect(error).toBeInstanceOf(GoalOwnerStale);
			expect(f.session.getGoalModeState()?.goal.id).toBe("j1");
			expect(f.tools()).toEqual(["read", "write", "goal"]);

			// B's goal completes: exactly B's pre-goal tools come back, not A's.
			const current = f.session.getGoalModeState();
			f.session.setGoalModeState(current && { ...current, enabled: false, mode: "exiting", reason: "completed" });
			f.controller.observe(agentEnd);
			await f.controller.settled();
			expect(f.tools()).toEqual(["read", "write"]);
		});

		test("without a goal in B, B's own tools are restored and A's are not installed", async () => {
			const { f, error } = await abandonedEntry({ goalInB: false });
			expect(error).toBeInstanceOf(GoalOwnerStale);
			expect(f.session.getGoalModeState()).toBeUndefined();
			expect(f.tools()).toEqual(["read", "write"]);
		});

		test("a goal tool B selected itself survives the abandoned entry and the later goal exit", async () => {
			const { f, error } = await abandonedEntry({ goalInB: true, bTools: ["read", "write", "goal"] });
			expect(error).toBeInstanceOf(GoalOwnerStale);
			expect(f.tools().toSorted()).toEqual(["goal", "read", "write"]);

			// B's goal completes: B's own `goal` selection is exactly what comes back.
			const current = f.session.getGoalModeState();
			f.session.setGoalModeState(current && { ...current, enabled: false, mode: "exiting", reason: "completed" });
			f.controller.observe(agentEnd);
			await f.controller.settled();
			expect(f.tools().toSorted()).toEqual(["goal", "read", "write"]);
		});

		test("a goal tool B selected itself survives the abandoned entry when B has no goal", async () => {
			const { f, error } = await abandonedEntry({ goalInB: false, bTools: ["read", "write", "goal"] });
			expect(error).toBeInstanceOf(GoalOwnerStale);
			expect(f.session.getGoalModeState()).toBeUndefined();
			expect(f.tools().toSorted()).toEqual(["goal", "read", "write"]);
		});
	});

	describe("an abandoned entry's tool phase", () => {
		for (const goalInC of [true, false]) {
			test(`never writes tools after the changes to B and then C ${goalInC ? "with" : "without"} a goal have begun`, async () => {
				const f = fakeSession(async () => true);
				f.session.setGoalModeState(undefined);
				const swap = f.session.setActiveToolsByName;
				const entered = Promise.withResolvers<void>();
				const release = Promise.withResolvers<void>();
				f.session.setActiveToolsByName = async names => {
					f.session.setActiveToolsByName = swap;
					entered.resolve();
					await release.promise;
					await swap(names);
				};
				const entry = f.controller.createForHostPrompt({ objective: "A" }, { stamp: {} }).then(
					() => undefined,
					(error: unknown) => error,
				);
				await entered.promise;

				// The host moves A -> B -> C while A's entry is still in its swap. C begins and chooses its
				// tools as soon as the controller lets it; its reconcile is held until A's entry has finished.
				const cMayEnd = Promise.withResolvers<void>();
				f.setOwner(false);
				const switching = (async () => {
					await f.controller.beginSessionChange();
					f.transcript.id = "t2";
					await swap(["read", "write"]);
					await f.controller.endSessionChange({ detachedRun: true });
					await f.controller.settled();
					await f.controller.beginSessionChange();
					f.transcript.id = "t3";
					await swap(["read", "exec"]);
					if (goalInC) f.journalGoal();
					await cMayEnd.promise;
					await f.controller.endSessionChange({ detachedRun: true });
				})();
				await nextMacrotask();

				release.resolve();
				expect(await entry).toBeInstanceOf(GoalOwnerStale);
				cMayEnd.resolve();
				await switching;
				await f.controller.settled();

				expect(f.tools()).toEqual(goalInC ? ["read", "exec", "goal"] : ["read", "exec"]);
			});
		}
	});

	describe("a stamped pause's tool restore", () => {
		for (const goalInB of [true, false]) {
			test(`is finished by the session change before transcript B ${goalInB ? "with" : "without"} a goal chooses its tools`, async () => {
				const f = fakeSession(async () => true);
				f.session.setGoalModeState(undefined);
				await f.controller.createForHostPrompt({ objective: "A" }, { stamp: {} });
				expect(f.tools()).toEqual(["read", "goal"]);
				// A's goal is paused, as the runtime would leave it; only the tool restore remains.
				const paused = f.session.getGoalModeState();
				f.session.setGoalModeState(
					paused && { ...paused, enabled: false, goal: { ...paused.goal, status: "paused" } },
				);

				const swap = f.session.setActiveToolsByName;
				const entered = Promise.withResolvers<void>();
				const release = Promise.withResolvers<void>();
				f.session.setActiveToolsByName = async names => {
					f.session.setActiveToolsByName = swap;
					entered.resolve();
					await release.promise;
					await swap(names);
				};
				const pausing = f.controller.pause({ stamp: {} });
				await entered.promise;

				let changeBegun = false;
				const begin = f.controller.beginSessionChange().then(() => {
					changeBegun = true;
				});
				await nextMacrotask();
				// The change waits for A's restore: B cannot choose tools before it has landed.
				expect(changeBegun).toBe(false);

				release.resolve();
				await pausing;
				await begin;
				expect(f.tools()).toEqual(["read"]);
				f.setOwner(false);
				f.transcript.id = "t2";
				await swap(["read", "write"]);
				if (goalInB) f.journalGoal();
				await f.controller.endSessionChange({ detachedRun: true });
				await f.controller.settled();

				expect(f.tools()).toEqual(goalInB ? ["read", "write", "goal"] : ["read", "write"]);
			});
		}
	});

	test("an ACP continuation gate that is closed admits no continuation turn", async () => {
		const admitted: string[] = [];
		let promptOpen = true;
		const { controller } = fakeSession(
			async customType => {
				admitted.push(customType);
				return true;
			},
			{ canAutoContinue: () => promptOpen },
		);

		// The owning prompt closes while the continuation waits for idle: dropped at admission.
		controller.observe(agentEnd);
		promptOpen = false;
		await nextMacrotask();
		expect(admitted).toEqual([]);
		expect(controller.continuationPending).toBe(false);

		// With no prompt open, a yield does not even schedule one.
		controller.observe(agentEnd);
		expect(controller.continuationPending).toBe(false);

		promptOpen = true;
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual(["goal-continuation"]);
	});
});

describe("GoalHostController tool roster", () => {
	test("a tool enabled during goal mode stays available after pause, resume and drop", async () => {
		const makeGoal = (objective: string, status: "active" | "paused" = "active"): GoalModeState => ({
			enabled: status === "active",
			mode: "active",
			goal: {
				id: "g1",
				objective,
				status,
				tokensUsed: 0,
				timeUsedSeconds: 0,
				createdAt: 0,
				updatedAt: 0,
			},
		});

		let goalState: GoalModeState | undefined;
		let tools: string[] = ["read"];
		const session = {
			settings: Settings.isolated({ "goal.continuationModes": [] }),
			sessionManager: {
				getSessionId: () => "t1",
				buildSessionContext: () => ({ mode: "none" }),
				appendModeChange: () => {},
				appendCustomEntry: () => {},
			},
			isDisposed: false,
			isSessionTransitioning: false,
			isStreaming: false,
			hasAdmittedSubmission: false,
			queuedMessageCount: 0,
			getPlanModeState: () => undefined,
			getGoalModeState: () => goalState,
			setGoalModeState: (state: GoalModeState | undefined) => {
				goalState = state;
			},
			getEnabledToolNames: () => [...tools],
			setActiveToolsByName: async (names: string[]) => {
				tools = [...names];
			},
			getTodoPhases: () => [],
			promptCustomMessage: async () => true,
			waitForIdle: async () => {},
			goalRuntime: {
				buildContinuationPrompt: () => "continue",
				clearAccounting: () => {},
				createGoal: async ({ objective }: { objective: string }) => {
					goalState = makeGoal(objective);
					return goalState;
				},
				resumeGoal: async () => {
					if (goalState?.goal.status !== "paused") throw new Error("No paused goal.");
					goalState = makeGoal(goalState.goal.objective);
					return goalState;
				},
				pauseGoal: async () => {
					if (!goalState) return undefined;
					goalState = makeGoal(goalState.goal.objective, "paused");
					return goalState;
				},
				dropGoal: async () => {
					if (!goalState) return undefined;
					const dropped = { ...goalState.goal, status: "dropped" as const };
					const droppedState: GoalModeState = { ...goalState, enabled: false, goal: dropped };
					// Mirror the runtime's goal_updated(dropped): observe() queues #exit,
					// which handle("drop") then awaits before reporting state.
					controller.observe({
						type: "goal_updated",
						goal: dropped,
						state: droppedState,
					} as unknown as AgentSessionEvent);
					goalState = undefined;
					return dropped;
				},
			},
		};
		const controller = new GoalHostController(session as unknown as GoalHostSession, { continuationMode: "rpc" });
		const toolNames = (): string[] => [...tools];

		expect(toolNames()).not.toContain("goaltest_late_tool");
		await controller.handle({ op: "create", objective: "keep the late tool" });
		expect(toolNames()).toContain("goal");
		expect(toolNames()).not.toContain("goaltest_late_tool");

		// A deferred extension enables its tool only after goal entry.
		await session.setActiveToolsByName([...session.getEnabledToolNames(), "goaltest_late_tool"]);
		expect(toolNames()).toContain("goaltest_late_tool");
		expect(toolNames()).toContain("goal");

		await controller.handle({ op: "pause" });
		expect(toolNames()).toContain("goaltest_late_tool");
		expect(toolNames()).not.toContain("goal");

		await controller.handle({ op: "resume" });
		expect(toolNames()).toContain("goaltest_late_tool");
		expect(toolNames()).toContain("goal");

		await controller.handle({ op: "drop" });
		expect(toolNames()).toContain("goaltest_late_tool");
		expect(toolNames()).not.toContain("goal");
	});
});

describe("GoalHostController /goal and /guided-goal commands", () => {
	const agentEnd = { type: "agent_end", messages: [] } as unknown as AgentSessionEvent;
	const C = "goal-continuation";

	function goalState(objective: string, status: "active" | "paused" = "active", id = "g1"): GoalModeState {
		return {
			enabled: status === "active",
			mode: "active",
			goal: { id, objective, status, tokensUsed: 0, timeUsedSeconds: 0, createdAt: 0, updatedAt: 0 },
		};
	}

	/**
	 * A session with an active goal whose runtime installs each new state itself, as GoalRuntime does; every
	 * continuation is recorded and accepted. `blocked` is the host's continuation gate (an active RPC loop).
	 */
	function fakeSession(blocked?: () => boolean) {
		let state: GoalModeState | undefined = goalState("o");
		const admitted: string[] = [];
		let idle = Promise.withResolvers<void>();
		idle.resolve();
		let tools = ["read"];
		let journaledGoal: false | "goal" | "goal_paused" = false;
		const transcript = { id: "t1" };
		const session = {
			settings: Settings.isolated({ "goal.continuationModes": ["rpc"] }),
			sessionManager: {
				getSessionId: () => transcript.id,
				buildSessionContext: () =>
					journaledGoal
						? {
								mode: journaledGoal,
								modeData: {
									goal: goalState("journaled", journaledGoal === "goal" ? "active" : "paused", "j1").goal,
								},
							}
						: { mode: "none" },
				appendModeChange: () => {},
				appendCustomEntry: () => {},
			},
			isDisposed: false,
			isSessionTransitioning: false,
			isStreaming: false,
			isRunActive: false,
			hasAdmittedSubmission: false,
			queuedMessageCount: 0,
			getPlanModeState: () => undefined,
			getGoalModeState: () => state,
			setGoalModeState: (next: GoalModeState | undefined) => {
				state = next;
			},
			getEnabledToolNames: () => [...tools],
			setActiveToolsByName: async (names: string[]) => {
				tools = [...names];
			},
			sendGoalModeContext: async () => {},
			getTodoPhases: () => [],
			goalRuntime: {
				owns: () => true,
				buildContinuationPrompt: () => "continue",
				clearAccounting: () => {},
				onThreadResumed: async () => state,
				createGoal: async ({ objective }: { objective: string }) => {
					state = goalState(objective, "active", "g2");
					return state;
				},
				resumeGoal: async () => {
					state = goalState(state!.goal.objective);
					return state;
				},
				pauseGoal: async () => {
					if (state) state = goalState(state.goal.objective, "paused");
				},
				dropGoal: async () => {
					if (!state) return undefined;
					const dropped = { ...state.goal, status: "dropped" as const };
					// Mirror the runtime's goal_updated(dropped): observe() queues #exit, which the drop awaits.
					controller.observe({
						type: "goal_updated",
						goal: dropped,
						state: { ...state, enabled: false, goal: dropped },
					} as unknown as AgentSessionEvent);
					state = undefined;
					return dropped;
				},
			},
			promptCustomMessage: async ({ customType }: { customType: string }) => {
				admitted.push(customType);
				return true;
			},
			waitForIdle: () => idle.promise,
		};
		const controller = new GoalHostController(session as unknown as GoalHostSession, {
			continuationMode: "rpc",
			canAutoContinue: blocked && (() => !blocked()),
		});
		return {
			session,
			controller,
			admitted,
			transcript,
			tools: () => tools,
			/** The transcript journals a goal: paused unless `mode` is "goal". */
			journalGoal: (mode: "goal" | "goal_paused" = "goal_paused") => {
				journaledGoal = mode;
			},
			/** Hold waitForIdle until {@link release}. */
			hold: () => {
				idle = Promise.withResolvers<void>();
			},
			release: () => idle.resolve(),
			/** Observes each event, then lets queued continuation work run. */
			async yields(...events: AgentSessionEvent[]) {
				for (const event of events) controller.observe(event);
				await nextMacrotask();
			},
		};
	}

	/** Hold the next tool change until the returned resolver runs; later changes apply at once. */
	function holdNextToolChange(session: { setActiveToolsByName: (names: string[]) => Promise<void> }): () => void {
		const apply = session.setActiveToolsByName;
		const gate = Promise.withResolvers<void>();
		let held = false;
		Object.assign(session, {
			setActiveToolsByName: async (names: string[]) => {
				if (!held) {
					held = true;
					await gate.promise;
				}
				await apply(names);
			},
		});
		return gate.resolve;
	}

	test("an active loop holds goal continuation until it ends", async () => {
		let loopActive = true;
		const { controller, admitted, yields } = fakeSession(() => loopActive);
		await yields(agentEnd);
		expect(controller.continuationPending).toBe(false);
		expect(admitted).toEqual([]);

		// The loop ends after its last yield; no other yield follows.
		loopActive = false;
		controller.continuationUnblocked();
		await yields();
		expect(admitted).toEqual([C]);
	});

	test("/goal set voids a continuation still waiting from the replaced goal's turn", async () => {
		const { session, controller, admitted, hold, release } = fakeSession();
		hold();
		controller.observe(agentEnd);
		expect(controller.continuationPending).toBe(true);
		// The runtime's goal_updated handlers can let the waiting continuation run mid-replace.
		Object.assign(session.goalRuntime, {
			replaceGoal: async ({ objective }: { objective: string }) => {
				release();
				await nextMacrotask();
				const state = goalState(objective, "active", "g3");
				session.setGoalModeState(state);
				return state;
			},
		});
		expect(await controller.runCommand("set new objective", { queued: false })).toEqual({
			prompt: "new objective",
		});
		await nextMacrotask();
		expect(admitted).toEqual([]);
		expect(controller.continuationPending).toBe(false);
	});

	test("a turn that ends while /goal sets up the goal schedules no continuation ahead of the first turn", async () => {
		const { session, controller, admitted } = fakeSession();
		session.setGoalModeState(undefined);
		// As in the runtime, the new goal is active as soon as it is created; the tool change is held.
		const toolChange = Promise.withResolvers<void>();
		Object.assign(session.goalRuntime, {
			createGoal: async ({ objective }: { objective: string }) => {
				const state = goalState(objective, "active", "g2");
				session.setGoalModeState(state);
				return state;
			},
		});
		Object.assign(session, { setActiveToolsByName: () => toolChange.promise });
		let release: (() => void) | undefined;
		const result = controller.runCommand("ship it", {
			queued: true,
			onFirstTurnReserved: next => {
				release = next;
			},
		});
		await nextMacrotask();
		// The running turn ends mid-setup.
		controller.observe(agentEnd);
		toolChange.resolve();
		expect(await result).toEqual({ prompt: "ship it" });
		await nextMacrotask();
		expect(admitted).toEqual([]);
		expect(controller.continuationPending).toBe(false);

		// Admission of the first turn lifts the hold without starting a turn; that turn's end continues the goal.
		release?.();
		await nextMacrotask();
		expect(admitted).toEqual([]);
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual([C]);
	});

	test("a released first-turn hold leaves later goal commands free to continue", async () => {
		const { session, controller, admitted } = fakeSession();
		session.setGoalModeState(undefined);
		let release: (() => void) | undefined;
		await controller.runCommand("ship it", {
			queued: false,
			onFirstTurnReserved: next => {
				release = next;
			},
		});
		// The first turn's prompt failed before admission: the host releases the hold, and nothing runs.
		release?.();
		release?.();
		await nextMacrotask();
		expect(admitted).toEqual([]);
		await controller.handle({ op: "pause" });
		await controller.handle({ op: "resume" });
		await nextMacrotask();
		expect(admitted).toEqual([C]);
	});

	test("a goal still exiting refuses /goal <objective>, /goal set and /guided-goal without changing anything", async () => {
		const { session, controller } = fakeSession();
		// The goal completed during the running turn; its exit runs at that turn's agent_end.
		const exiting: GoalModeState = {
			enabled: false,
			mode: "exiting",
			goal: { ...goalState("old").goal, status: "complete" },
		};
		session.setGoalModeState(exiting);
		Object.assign(session.goalRuntime, {
			createGoal: () => {
				throw new Error("createGoal must not run");
			},
		});
		const tools = session.getEnabledToolNames();
		for (const start of [
			() => controller.runCommand("new", { queued: true }),
			() => controller.runCommand("set new", { queued: true }),
			() => controller.startGuided("new", { queued: true }),
		]) {
			await expect(start()).rejects.toThrow("The previous goal is still finishing");
		}
		expect(session.getGoalModeState()).toBe(exiting);
		expect(session.getEnabledToolNames()).toEqual(tools);
		// Reading the goal is still allowed.
		expect((await controller.runCommand("show")).message).toContain("old");
	});

	test("a host abort during /goal setup keeps the goal paused and continuation stopped", async () => {
		const { session, controller, admitted } = fakeSession();
		session.setGoalModeState(undefined);
		const toolChange = Promise.withResolvers<void>();
		Object.assign(session, { setActiveToolsByName: () => toolChange.promise });
		const result = controller.runCommand("ship it", { queued: false });
		await nextMacrotask();
		// Mid-setup the host aborts, and the runtime pauses the goal.
		controller.stopForHostAbort();
		await session.goalRuntime.pauseGoal();
		const paused = session.getGoalModeState();
		toolChange.resolve();
		await result;
		expect(session.getGoalModeState()).toBe(paused);
		expect(paused?.goal.status).toBe("paused");

		// A later turn end starts nothing.
		controller.observe(agentEnd);
		await nextMacrotask();
		expect(admitted).toEqual([]);
		expect(controller.continuationPending).toBe(false);
	});

	test("goal setup keeps usage that lands while it awaits", async () => {
		const { session, controller } = fakeSession();
		session.setGoalModeState(undefined);
		const toolChange = Promise.withResolvers<void>();
		Object.assign(session, { setActiveToolsByName: () => toolChange.promise });
		const result = controller.runCommand("ship it", { queued: false });
		await nextMacrotask();
		const updated = { ...session.getGoalModeState()!, goal: { ...session.getGoalModeState()!.goal, tokensUsed: 42 } };
		session.setGoalModeState(updated);
		toolChange.resolve();
		await result;
		expect(session.getGoalModeState()).toBe(updated);
	});
	test("a branch landing while /goal enables the tool takes back the tool when the branch has no goal", async () => {
		const { session, controller, transcript, tools } = fakeSession();
		session.setGoalModeState(undefined);
		const releaseToolChange = holdNextToolChange(session);
		const result = controller.runCommand("ship it", { queued: false });
		await nextMacrotask();
		await controller.beginSessionChange();
		transcript.id = "t2";
		await controller.endSessionChange();
		releaseToolChange();
		await expect(result).rejects.toThrow("The session changed");
		expect(session.getGoalModeState()).toBeUndefined();
		expect(tools()).toEqual(["read"]);
	});

	test("a branch landing while /goal enables the tool leaves the tool to the branch's own goal", async () => {
		const { session, controller, transcript, tools, journalGoal } = fakeSession();
		session.setGoalModeState(undefined);
		const releaseToolChange = holdNextToolChange(session);
		const result = controller.runCommand("ship it", { queued: false });
		await nextMacrotask();
		await controller.beginSessionChange();
		transcript.id = "t2";
		journalGoal("goal");
		await controller.endSessionChange();
		releaseToolChange();
		await expect(result).rejects.toThrow("The session changed");
		expect(session.getGoalModeState()?.goal.objective).toBe("journaled");
		expect(tools()).toContain("goal");
		// Goal mode still owns the tool: ending the branch's goal gives it back.
		await controller.handle({ op: "drop" });
		expect(tools()).toEqual(["read"]);
	});

	test("a branch landing while /goal pause reaches the extensions keeps the branch's goal tool and continuation", async () => {
		const { session, controller, transcript, tools, admitted, journalGoal } = fakeSession();
		session.setGoalModeState(undefined);
		await controller.runCommand("ship it", { queued: false });
		expect(tools()).toContain("goal");
		// pauseGoal saves the paused state, then awaits its goal_updated handlers.
		const handlers = Promise.withResolvers<void>();
		Object.assign(session.goalRuntime, {
			pauseGoal: async () => {
				session.setGoalModeState(goalState("ship it", "paused"));
				await handlers.promise;
			},
		});
		const result = controller.runCommand("pause", { queued: false });
		await nextMacrotask();
		await controller.beginSessionChange();
		transcript.id = "t2";
		journalGoal("goal");
		await controller.endSessionChange();
		await nextMacrotask();
		expect(admitted).toEqual([C]);
		handlers.resolve();
		expect((await result).message).toBe("Goal paused.");
		expect(tools()).toContain("goal");
		expect(session.getGoalModeState()?.goal.objective).toBe("journaled");
	});

	test("a branch waits for the /goal pause exit, so its restored goal still owns the goal tool", async () => {
		const { session, controller, transcript, tools, journalGoal } = fakeSession();
		session.setGoalModeState(undefined);
		await controller.runCommand("ship it", { queued: false });
		// The pause exit waits behind an outstanding tool change.
		const releaseToolChange = holdNextToolChange(session);
		const pausing = controller.runCommand("pause", { queued: false });
		await nextMacrotask();
		let changeStarted = false;
		const change = controller.beginSessionChange().then(() => {
			changeStarted = true;
		});
		await nextMacrotask();
		expect(changeStarted).toBe(false);
		releaseToolChange();
		await change;
		expect((await pausing).message).toBe("Goal paused.");
		transcript.id = "t2";
		journalGoal("goal");
		await controller.endSessionChange();
		expect(tools()).toContain("goal");
		// Goal mode owns the re-enabled tool: dropping the branch's goal gives it back.
		await controller.handle({ op: "drop" });
		expect(tools()).toEqual(["read"]);
	});

	test("a structured drop landing while /goal enables the tool takes the tool back", async () => {
		const { session, controller, tools } = fakeSession();
		session.setGoalModeState(undefined);
		const releaseToolChange = holdNextToolChange(session);
		const result = controller.runCommand("ship it", { queued: false });
		await nextMacrotask();
		await controller.handle({ op: "drop" });
		releaseToolChange();
		await expect(result).rejects.toThrow("The goal was dropped");
		expect(session.getGoalModeState()).toBeUndefined();
		expect(tools()).toEqual(["read"]);
	});

	test("/goal set returns no objective once the session changed during the replacement", async () => {
		const { session, controller, transcript } = fakeSession();
		Object.assign(session.goalRuntime, {
			replaceGoal: async () => {
				// A branch lands while the replacement's goal_updated handlers run, after its last check.
				transcript.id = "t2";
				return session.getGoalModeState();
			},
		});
		await expect(controller.runCommand("set new", { queued: false })).rejects.toThrow("The session changed");
	});

	test("a branch landing while /goal creates the goal never touches the tools", async () => {
		const { session, controller, transcript, tools } = fakeSession();
		session.setGoalModeState(undefined);
		// createGoal installs the state, then awaits its goal_updated handlers.
		const handlers = Promise.withResolvers<void>();
		Object.assign(session.goalRuntime, {
			createGoal: async ({ objective }: { objective: string }) => {
				const state = goalState(objective, "active", "g2");
				session.setGoalModeState(state);
				await handlers.promise;
				return state;
			},
		});
		const result = controller.runCommand("ship it", { queued: false });
		await nextMacrotask();
		await controller.beginSessionChange();
		transcript.id = "t2";
		await controller.endSessionChange();
		// From here on, any tool change comes from the stale setup.
		const toolChanges: string[][] = [];
		Object.assign(session, {
			setActiveToolsByName: async (names: string[]) => {
				toolChanges.push(names);
			},
		});
		handlers.resolve();
		await expect(result).rejects.toThrow("The session changed");
		expect(toolChanges).toEqual([]);
		expect(tools()).toEqual(["read"]);
		expect(session.getGoalModeState()).toBeUndefined();
	});

	test("an abort while /goal waits for the previous goal's exit creates no goal", async () => {
		const { session, controller, tools } = fakeSession();
		session.setGoalModeState(undefined);
		await controller.runCommand("first", { queued: false });
		expect(tools()).toContain("goal");
		// Dropping the first goal queues its exit, which is held while it gives back the tool.
		const releaseToolChange = holdNextToolChange(session);
		const dropping = controller.handle({ op: "drop" });
		await nextMacrotask();
		const result = controller.runCommand("second", { queued: false });
		await nextMacrotask();
		controller.stopForHostAbort();
		releaseToolChange();
		await dropping;
		await expect(result).rejects.toThrow("The goal command was aborted.");
		expect(session.getGoalModeState()).toBeUndefined();
		expect(tools()).toEqual(["read"]);
	});

	test("a branch or abort landing while /guided-goal enables the tool takes the tool back", async () => {
		for (const [supersede, error] of [
			[
				async (f: { controller: GoalHostController; transcript: { id: string } }) => {
					await f.controller.beginSessionChange();
					f.transcript.id = "t2";
					await f.controller.endSessionChange();
				},
				"The session changed",
			],
			[
				async (f: { controller: GoalHostController; transcript: { id: string } }) =>
					f.controller.stopForHostAbort(),
				"aborted",
			],
		] as const) {
			const f = fakeSession();
			f.session.setGoalModeState(undefined);
			const releaseToolChange = holdNextToolChange(f.session);
			const kickoff = f.controller.startGuided("tighten tests", { queued: false });
			await nextMacrotask();
			await supersede(f);
			releaseToolChange();
			await expect(kickoff).rejects.toThrow(error);
			expect(f.tools()).toEqual(["read"]);
		}
	});

	test("/goal budget leaves continuation alone once the session changed during its update", async () => {
		const { session, controller, transcript, admitted } = fakeSession();
		// Continuation is stopped in the transcript the branch lands in.
		controller.stopForHostAbort();
		Object.assign(session.goalRuntime, {
			onBudgetMutated: async () => {
				// A branch lands while goal_updated handlers run; no budget-limit steer is due.
				transcript.id = "t2";
				return session.getGoalModeState();
			},
		});
		expect((await controller.runCommand("budget 500")).message).toBe("Goal budget set to 500.");
		await nextMacrotask();
		expect(admitted).toEqual([]);
		expect(controller.continuationPending).toBe(false);
	});

	test("a /goal set hold from the old transcript does not block the goal a branch restores", async () => {
		const { session, controller, transcript, admitted, journalGoal } = fakeSession();
		const flush = Promise.withResolvers<void>();
		Object.assign(session.goalRuntime, {
			replaceGoal: async ({ assertCurrent }: { assertCurrent: () => void }) => {
				// The usage flush awaits a goal_updated handler.
				await flush.promise;
				assertCurrent();
				throw new Error("replaceGoal must not write after a branch");
			},
		});
		let release: (() => void) | undefined;
		const result = controller.runCommand("set new", {
			queued: false,
			onFirstTurnReserved: next => {
				release = next;
			},
		});
		await nextMacrotask();
		await controller.beginSessionChange();
		transcript.id = "t2";
		journalGoal("goal");
		await controller.endSessionChange();
		await nextMacrotask();
		expect(admitted).toEqual([C]);
		flush.resolve();
		await expect(result).rejects.toThrow("The session changed");
		release?.();
	});
});
