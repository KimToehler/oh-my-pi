import { afterEach, describe, expect, test } from "bun:test";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { RpcClient } from "@oh-my-pi/pi-coding-agent/modes/rpc/rpc-client";
import type { RpcSessionState } from "@oh-my-pi/pi-coding-agent/modes/rpc/rpc-types";
import { removeWithRetries, withTimeout } from "@oh-my-pi/pi-utils";
import { untilSettled } from "./helpers/rpc-settled";

/**
 * The rejection of a request to the RPC child. Settled before `expect` sees it:
 * `expect(pending).rejects` against a live child-process request can stall until the
 * request times out (observed with Bun 1.4.2 on Windows).
 */
async function rejectionOf(request: Promise<unknown>): Promise<unknown> {
	return await request.then(
		() => new Error("expected the request to fail"),
		(error: unknown) => error,
	);
}

const toolsOf = (state: RpcSessionState) => state.dumpTools?.map(tool => tool.name) ?? [];

/** The text of every user message in the transcript, in order. */
async function userTexts(rpc: RpcClient): Promise<string[]> {
	const texts: string[] = [];
	for (const message of await rpc.getMessages()) {
		if (message.role !== "user") continue;
		const { content } = message;
		texts.push(
			typeof content === "string"
				? content
				: content.map(block => (block.type === "text" ? block.text : "")).join(""),
		);
	}
	return texts;
}

describe("RPC goal command", () => {
	let client: RpcClient | undefined;
	let directory: string | undefined;

	afterEach(async () => {
		await client?.stop();
		client = undefined;
		if (directory) await removeWithRetries(directory);
		directory = undefined;
	});

	async function start(options: {
		continuation: boolean;
		script?: "complete" | "idle" | "slow" | "slow-idle";
		plan?: boolean;
		persist?: boolean;
		restrict?: boolean;
		memory?: "mnemopi";
		headless?: boolean;
	}): Promise<RpcClient> {
		directory = await fs.mkdtemp(path.join(os.tmpdir(), "omp-rpc-goal-"));
		const flag = (on?: boolean) => (on ? "1" : "0");
		client = new RpcClient({
			command: [process.execPath, path.join(import.meta.dir, "fixtures", "goal-rpc-agent.ts")],
			cwd: directory,
			env: {
				PI_CODING_AGENT_DIR: directory,
				PI_NO_TITLE: "1",
				GOAL_RPC_CONTINUATION: flag(options.continuation),
				GOAL_RPC_SCRIPT: options.script ?? "complete",
				GOAL_RPC_PLAN: flag(options.plan),
				GOAL_RPC_PERSIST: flag(options.persist),
				GOAL_RPC_RESTRICT: flag(options.restrict),
				GOAL_RPC_MEMORY: options.memory ?? "",
				GOAL_RPC_HEADLESS: flag(options.headless),
			},
		});
		await client.start();
		return client;
	}

	/** Resolves once an event matching `match` arrives; dispose to unsubscribe. */
	function nextEvent(rpc: RpcClient, match: (event: { type: string; message?: { role?: string } }) => boolean) {
		const seen = Promise.withResolvers<void>();
		const unsubscribe = rpc.onEvent(event => {
			if (match(event as { type: string; message?: { role?: string } })) seen.resolve();
		});
		return { promise: seen.promise, [Symbol.dispose]: unsubscribe };
	}

	async function continuationCount(rpc: RpcClient): Promise<number> {
		const messages = await rpc.getMessages();
		return messages.filter(message => message.role === "custom" && message.customType === "goal-continuation").length;
	}

	/** Records every prompt_result by id; `statusOf` resolves once that prompt's result has arrived. */
	function watchPromptResults(rpc: RpcClient) {
		const results = new Map<string, string>();
		const waiters = new Map<string, PromiseWithResolvers<string>>();
		const unsubscribe = rpc.onPromptResult(result => {
			if (!result.id) return;
			results.set(result.id, result.status);
			waiters.get(result.id)?.resolve(result.status);
		});
		const statusOf = (id: string): Promise<string> => {
			const status = results.get(id);
			if (status !== undefined) return Promise.resolve(status);
			let waiter = waiters.get(id);
			if (!waiter) {
				waiter = Promise.withResolvers<string>();
				waiters.set(id, waiter);
			}
			return withTimeout(waiter.promise, 10_000, `Prompt ${id} was never reported`);
		};
		return { results, statusOf, [Symbol.dispose]: unsubscribe };
	}

	async function branchAt(rpc: RpcClient, text: string): Promise<void> {
		const entry = (await rpc.getBranchMessages()).find(message => message.text === text);
		if (!entry) throw new Error(`No branch message "${text}"`);
		expect((await rpc.branch(entry.entryId)).cancelled).toBe(false);
	}

	test("get is a read without a model call; create activates the goal tool without prompting", async () => {
		const rpc = await start({ continuation: false });
		expect(await rpc.goal("get")).toEqual({ goal: null, state: null });
		expect((await rpc.getState()).goal).toBeNull();

		const created = await rpc.goal("create", { objective: "  ship it  ", tokenBudget: 5000 });
		expect(created.goal).toMatchObject({ objective: "ship it", status: "active", tokenBudget: 5000 });
		expect(created.state).toMatchObject({ enabled: true, mode: "active" });

		const state = await rpc.getState();
		expect(state.goal?.goal.objective).toBe("ship it");
		expect(toolsOf(state)).toContain("goal");
		// Continuation is off: no model turn happened.
		expect(state).toMatchObject({ messageCount: 0, isStreaming: false });
	}, 30_000);

	test.each([
		["plan mode", { plan: true }, "Exit plan mode before starting a goal.", undefined],
		["a --no-tools session", { restrict: true }, "Goal mode is unavailable in a --no-tools session.", ["read"]],
	])(
		"%s refuses create and keeps its tools",
		async (_name, options, message, tools) => {
			const rpc = await start({ continuation: true, ...options });
			expect(await rejectionOf(rpc.goal("create", { objective: "refused" }))).toMatchObject({
				command: "goal",
				message,
			});
			const state = await rpc.getState();
			expect(state.goal).toBeNull();
			expect(state.messageCount).toBe(0);
			if (tools) expect(toolsOf(state)).toEqual(tools);
		},
		30_000,
	);

	test("continuation stops after a turn with no progress and the goal stays active", async () => {
		const rpc = await start({ continuation: true, script: "idle" });
		await untilSettled(rpc, "No-progress continuation", () => rpc.goal("create", { objective: "loop forever" }));
		const state = await rpc.getState();
		expect(state.goal?.goal.status).toBe("active");
		expect(state.isSettled).toBe(true);
		expect(await continuationCount(rpc)).toBe(1);
	}, 30_000);

	test("create refuses a second goal, a paused goal, and invalid input; pause/resume/drop restore tools", async () => {
		const rpc = await start({ continuation: false });
		const refused = { command: "goal" };
		expect(await rejectionOf(rpc.goal("create", { objective: "   " }))).toMatchObject(refused);
		expect(await rejectionOf(rpc.goal("create", { objective: "x", tokenBudget: 0 }))).toMatchObject(refused);
		expect(await rejectionOf(rpc.goal("resume"))).toMatchObject(refused);

		const toolsBefore = toolsOf(await rpc.getState());
		expect(toolsBefore).not.toContain("goal");
		await rpc.goal("create", { objective: "first" });
		expect(await rejectionOf(rpc.goal("create", { objective: "second" }))).toMatchObject(refused);

		expect((await rpc.goal("pause")).goal?.status).toBe("paused");
		expect(toolsOf(await rpc.getState())).toEqual(toolsBefore);
		expect(await rejectionOf(rpc.goal("create", { objective: "second" }))).toMatchObject(refused);

		expect((await rpc.goal("resume")).goal).toMatchObject({ objective: "first", status: "active" });
		expect(toolsOf(await rpc.getState())).toContain("goal");

		expect((await rpc.goal("drop")).goal).toBeNull();
		expect(toolsOf(await rpc.getState())).toEqual(toolsBefore);
		expect((await rpc.goal("create", { objective: "again" })).goal?.status).toBe("active");
	}, 30_000);

	test("with rpc continuation opted in, create drives turns until the agent completes the goal", async () => {
		const rpc = await start({ continuation: true });
		const updates: string[] = [];
		const unsubscribe = rpc.onSessionEvent(event => {
			if (event.type === "goal_updated") updates.push(event.state?.goal.status ?? "none");
		});
		try {
			await untilSettled(rpc, "Goal continuation", () => rpc.goal("create", { objective: "finish the task" }));
		} finally {
			unsubscribe();
		}
		expect(updates).toContain("complete");
		const state = await rpc.getState();
		expect(state.goal).toBeNull();
		expect(state.isSettled).toBe(true);
		expect(toolsOf(state)).not.toContain("goal");
		// One continuation after create, and a second after that turn yielded unfinished.
		expect(await continuationCount(rpc)).toBe(2);
		// The goal tool, not a text prompt, completed it.
		const messages = await rpc.getMessages();
		expect(
			messages.some(
				message =>
					message.role === "toolResult" &&
					message.toolName === "goal" &&
					JSON.stringify(message.content).includes("complete"),
			),
		).toBe(true);
	}, 30_000);

	test("host abort of a continuation turn pauses the goal and starts no further goal turn", async () => {
		const rpc = await start({ continuation: true, script: "slow" });
		let agentStarts = 0;
		using started = nextEvent(rpc, event => event.type === "agent_start" && ++agentStarts > 0);
		await rpc.goal("create", { objective: "long task" });
		await withTimeout(started.promise, 10_000, "Continuation turn never started");
		await rpc.abort();
		// A continuation escaping the abort is admitted one macrotask after the aborted run's agent_end;
		// this later round-trip would observe it as busy.
		const state = await rpc.getState();
		expect(agentStarts).toBe(1);
		expect(state.goal?.goal.status).toBe("paused");
		expect(state).toMatchObject({ isStreaming: false, isSettled: true });
	}, 30_000);

	test.each([
		{
			label: "an RPC new_session",
			refuse: async (rpc: RpcClient) => {
				expect(await rejectionOf(rpc.newSession())).toMatchObject({
					message: expect.stringContaining("vibe mode is active"),
				});
			},
		},
		{
			// The command's error goes to the extension error channel, not to the prompt; the fixture also writes it
			// to a file, so the test sees that the extension reached ctx.newSession() and was refused.
			label: "an extension's new session",
			refuse: async (rpc: RpcClient) => {
				await rpc.promptAndWait("/goaltest-new-session");
				// A missing file fails the read, so no existence check comes first.
				const refusal = await Bun.file(path.join(directory!, "goaltest-new-session-error.txt")).text();
				expect(refusal).toContain("vibe mode is active");
			},
		},
	])(
		"$label refused mid-continuation keeps the running turn counted as a continuation",
		async ({ refuse }) => {
			const rpc = await start({ continuation: true, script: "slow-idle" });
			using started = nextEvent(rpc, event => event.type === "agent_start");
			await rpc.goal("create", { objective: "long task" });
			await withTimeout(started.promise, 10_000, "Continuation turn never started");
			const sessionBefore = (await rpc.getState()).sessionId;
			// Vibe mode refuses a new session before anything is torn down, so the turn runs on.
			await rpc.promptAndWait("/goaltest-vibe");
			await refuse(rpc);
			expect((await rpc.getState()).sessionId).toBe(sessionBefore);
			await untilSettled(rpc, "Released continuation turn", () => rpc.promptAndWait("/goaltest-release"));
			// That turn made no progress, so the loop stops after it, as it does without the failed change.
			expect(await continuationCount(rpc)).toBe(1);
		},
		30_000,
	);

	/** Starts a goal whose first continuation turn stalls in its model call; returns the session id before any change. */
	async function stallContinuationTurn(rpc: RpcClient): Promise<string> {
		using started = nextEvent(rpc, event => event.type === "agent_start");
		await rpc.goal("create", { objective: "long task" });
		await withTimeout(started.promise, 10_000, "Continuation turn never started");
		// The script stalls the first model call of the process: make sure this turn is the one that makes it.
		await rpc.promptAndWait("/goaltest-await-stall");
		return (await rpc.getState()).sessionId;
	}

	test("a switch_session that fails after it closed the stopped continuation turn stops counting that turn", async () => {
		const rpc = await start({ continuation: true, script: "slow-idle", persist: true, memory: "mnemopi" });
		const sessionBefore = await stallContinuationTurn(rpc);
		// Another saved session. Switching to it stops the turn, cancels the session's background jobs, which closes
		// the turn's run without an agent_end, and then fails: with a memory backend, the switch rebuilds the system
		// prompt, and the fixture's prompt fails for this file.
		const target = path.join(directory!, "goaltest-prompt-fails.jsonl");
		const header = { type: "session", version: 3, id: crypto.randomUUID(), timestamp: new Date().toISOString() };
		await Bun.write(target, `${JSON.stringify({ ...header, cwd: await fs.realpath(directory!) })}\n`);
		await untilSettled(rpc, "Failed switch", async () => {
			expect(await rejectionOf(rpc.switchSession({ sessionPath: target }))).toMatchObject({
				message: expect.stringContaining("goaltest: the system prompt rebuild failed"),
			});
		});
		expect((await rpc.getState()).sessionId).toBe(sessionBefore);
		// The stopped turn never ends, so the goal goes on with one more continuation turn, which makes no progress.
		expect(await continuationCount(rpc)).toBe(2);
		// A turn nobody prompted is not a goal turn, so it starts the loop again, as after any no-progress stop.
		// Counting the stopped turn as still pending would take this turn for it and stop the loop instead.
		await untilSettled(rpc, "Unprompted turn", () => rpc.promptAndWait("/goaltest-wake"));
		expect(await continuationCount(rpc)).toBe(3);
	}, 30_000);

	test("a late-failing switch_session stops counting the stopped turn even when its hook starts another", async () => {
		const rpc = await start({ continuation: true, script: "slow-idle", persist: true, memory: "mnemopi" });
		const sessionBefore = await stallContinuationTurn(rpc);
		// The switch's session_switch hook starts a turn of its own (a triggerTurn message), after the switch closed
		// the stopped turn's run and before its prompt rebuild fails. That turn's model call stalls through the rollback.
		await rpc.promptAndWait("/goaltest-hook-turn");
		const target = path.join(directory!, "goaltest-prompt-fails.jsonl");
		const header = { type: "session", version: 3, id: crypto.randomUUID(), timestamp: new Date().toISOString() };
		await Bun.write(target, `${JSON.stringify({ ...header, cwd: await fs.realpath(directory!) })}\n`);
		expect(await rejectionOf(rpc.switchSession({ sessionPath: target }))).toMatchObject({
			message: expect.stringContaining("goaltest: the system prompt rebuild failed"),
		});
		expect(await rpc.getState()).toMatchObject({ sessionId: sessionBefore, isStreaming: true });
		await untilSettled(rpc, "Hook turn", () => rpc.promptAndWait("/goaltest-release-hook"));
		// The hook's turn is not a goal turn, so the goal goes on after it with one more continuation turn. Counting
		// the stopped turn as still pending would take the hook's turn for it and stop the loop instead.
		expect(await continuationCount(rpc)).toBe(2);
	}, 30_000);

	test("control: a switch_session whose load fails before it closes the stopped turn's run counts that turn off once", async () => {
		// A file with no session header fails as soon as it is read, before the switch cancels the session's
		// background jobs. The stopped turn's agent_end still comes then, so the count is the same with or without
		// the change's reset.
		const rpc = await start({ continuation: true, script: "slow-idle", persist: true });
		const sessionBefore = await stallContinuationTurn(rpc);
		const broken = path.join(directory!, "not-a-session.jsonl");
		await Bun.write(broken, "not a session\n");
		await untilSettled(rpc, "Failed switch", async () => {
			expect(await rejectionOf(rpc.switchSession({ sessionPath: broken }))).toMatchObject({
				message: expect.stringContaining("the session header is missing or malformed"),
			});
		});
		expect((await rpc.getState()).sessionId).toBe(sessionBefore);
		// The stopped turn's agent_end counts it as a continuation turn without progress, so the loop stops.
		expect(await continuationCount(rpc)).toBe(1);
		await untilSettled(rpc, "Unprompted turn", () => rpc.promptAndWait("/goaltest-wake"));
		expect(await continuationCount(rpc)).toBe(2);
	}, 30_000);

	test("a new session leaves the previous session's goal, goal tool and continuation behind", async () => {
		const rpc = await start({ continuation: true, script: "idle" });
		const toolsBefore = toolsOf(await rpc.getState());
		await untilSettled(rpc, "First session", () => rpc.goal("create", { objective: "belongs to the first session" }));
		expect((await rpc.newSession()).cancelled).toBe(false);
		const state = await rpc.getState();
		expect(state.goal).toBeNull();
		expect(toolsOf(state)).toEqual(toolsBefore);
		// A turn in the new session must not pick up the old objective's continuation.
		await rpc.promptAndWait("hello in the second session");
		expect((await rpc.getState()).isSettled).toBe(true);
		expect(await continuationCount(rpc)).toBe(0);
		expect((await rpc.goal("create", { objective: "second session goal" })).goal?.status).toBe("active");
	}, 30_000);

	test("an extension command that starts a new session leaves the goal behind; navigation within the session keeps it", async () => {
		const rpc = await start({ continuation: false });
		await rpc.goal("create", { objective: "survives in-session navigation" });
		await rpc.promptAndWait("/goaltest-navigate-here");
		const kept = await rpc.getState();
		expect(kept.goal?.goal).toMatchObject({ objective: "survives in-session navigation", status: "active" });
		expect(toolsOf(kept)).toContain("goal");

		await rpc.promptAndWait("/goaltest-new-session");
		const fresh = await rpc.getState();
		expect(fresh.goal).toBeNull();
		expect(toolsOf(fresh)).not.toContain("goal");
	}, 30_000);

	test("branching within the process keeps an active goal active", async () => {
		const rpc = await start({ continuation: false, script: "idle", persist: true });
		await rpc.promptAndWait("first");
		await rpc.goal("create", { objective: "survives a branch" });
		await rpc.promptAndWait("second");
		await rpc.promptAndWait("third");
		await branchAt(rpc, "third");

		const state = await rpc.getState();
		expect(state.goal).toMatchObject({ enabled: true, goal: { objective: "survives a branch", status: "active" } });
		expect(toolsOf(state)).toContain("goal");
		// The branch journaled no pause.
		const { entries } = await rpc.getEntries();
		expect(entries.flatMap(entry => (entry.type === "mode_change" ? [entry.mode] : []))).toEqual(["goal"]);
	}, 30_000);

	test("with rpc continuation opted in, the goal continues in the branch", async () => {
		const rpc = await start({ continuation: true, script: "idle", persist: true });
		await untilSettled(rpc, "First prompt", () => rpc.promptAndWait("first"));
		// Each goal turn makes no progress, so one continuation follows create and each host prompt.
		await untilSettled(rpc, "Goal create", () => rpc.goal("create", { objective: "continues in the branch" }));
		await untilSettled(rpc, "Second prompt", () => rpc.promptAndWait("second"));
		// The branch keeps "first" and the create's continuation, and drops "second" and its continuation.
		await untilSettled(rpc, "Branch", () => branchAt(rpc, "second"));
		const state = await rpc.getState();
		expect(state.goal?.goal.status).toBe("active");
		expect(state.isSettled).toBe(true);
		expect(await continuationCount(rpc)).toBe(2);
	}, 30_000);

	test("an extension session change aborts the detached run's prompt; the command's own result is unaffected", async () => {
		const rpc = await start({ continuation: false, script: "slow" });
		using prompts = watchPromptResults(rpc);
		// A run aborted before its model call starts would leave the script's stall to the new session's run.
		using stalled = nextEvent(rpc, event => event.type === "message_end" && event.message?.role === "user");
		const first = await rpc.prompt("first, stalls");
		await withTimeout(stalled.promise, 10_000, "First run's model call never started");
		// The command then starts a run of its own in the new session.
		await rpc.promptAndWait("/goaltest-new-session hello from the new session");
		// The detached run never yields; its prompt must still be closed, as aborted.
		expect(await prompts.statusOf(first)).toBe("aborted");
		expect((await rpc.getState()).isSettled).toBe(true);
		expect([...prompts.results.values()].filter(status => status !== "aborted")).toEqual(["completed"]);
	}, 30_000);

	test("an extension navigation during a live run leaves that run's prompt to complete normally", async () => {
		const rpc = await start({ continuation: false, script: "slow" });
		using prompts = watchPromptResults(rpc);
		using started = nextEvent(rpc, event => event.type === "agent_start");
		const first = await rpc.prompt("first, stalls");
		await withTimeout(started.promise, 10_000, "First run never started");
		// Navigation does not stop the run, so it must not close the run's prompt.
		await rpc.promptAndWait("/goaltest-navigate-here");
		expect(prompts.results.has(first)).toBe(false);
		await rpc.promptAndWait("/goaltest-release");
		expect(await prompts.statusOf(first)).toBe("completed");
	}, 30_000);

	test("an extension navigation while the continuation run waits on a background job admits no second continuation turn", async () => {
		const rpc = await start({ continuation: true, script: "idle" });
		await rpc.promptAndWait("/goaltest-hold-job");
		{
			// The continuation turn's model loop ends, but the job keeps its run open: the wire reports the pause as an
			// agent_end that awaits async work, and nothing streams.
			using paused = nextEvent(rpc, event => "awaitingAsyncWork" in event && event.awaitingAsyncWork === true);
			await rpc.goal("create", { objective: "long task" });
			await withTimeout(paused.promise, 10_000, "Continuation run never paused on the job");
		}
		expect((await rpc.getState()).isStreaming).toBe(false);
		// Navigation within the session resumes the goal, but the run that holds the continuation turn is still open.
		await rpc.promptAndWait("/goaltest-navigate-here");
		await untilSettled(rpc, "Job-held continuation run", () => rpc.promptAndWait("/goaltest-release-job"));
		// That turn made no progress, so the loop stops after it, as it does without the navigation.
		expect(await continuationCount(rpc)).toBe(1);
		// A turn nobody prompted re-arms the loop, and one more continuation turn follows.
		await untilSettled(rpc, "Unprompted turn", () => rpc.promptAndWait("/goaltest-wake"));
		expect(await continuationCount(rpc)).toBe(2);
	}, 30_000);

	test("an extension reload detaches the live run and closes its prompt as aborted", async () => {
		const rpc = await start({ continuation: false, script: "slow", persist: true });
		using prompts = watchPromptResults(rpc);
		using started = nextEvent(rpc, event => event.type === "agent_start");
		const first = await rpc.prompt("first, stalls");
		await withTimeout(started.promise, 10_000, "First run never started");
		await rpc.promptAndWait("/goaltest-reload");
		expect(await prompts.statusOf(first)).toBe("aborted");
		expect((await rpc.getState()).isSettled).toBe(true);
	}, 30_000);

	test("prompt_result reports the session unsettled when a goal continuation follows the prompt", async () => {
		const rpc = await start({ continuation: true, script: "idle" });
		const results: boolean[] = [];
		const unsubscribe = rpc.onPromptResult(result => {
			if (result.id) results.push(result.sessionSettled);
		});
		try {
			// The first continuation makes no progress, so the loop stops and the session settles.
			await untilSettled(rpc, "Initial continuation", () => rpc.goal("create", { objective: "keep going" }));
			const events = await rpc.promptAndWait("host input re-arms the goal");
			expect(events.some(event => event.type === "agent_end")).toBe(true);
		} finally {
			unsubscribe();
		}
		// The host prompt re-armed continuation; a goal turn follows it.
		expect(results).toEqual([false]);
	}, 30_000);

	test("/goal and /guided-goal are listed over RPC", async () => {
		const rpc = await start({ continuation: false });
		const names = (await rpc.getAvailableCommands()).map(command => command.name);
		expect(names).toContain("goal");
		expect(names).toContain("guided-goal");
	}, 30_000);

	test("/goal <objective> runs the objective as the first turn; subcommands manage the goal", async () => {
		const rpc = await start({ continuation: false, script: "idle" });
		const toolsBefore = toolsOf(await rpc.getState());
		await untilSettled(rpc, "/goal first turn", () => rpc.prompt("/goal ship it"));
		let state = await rpc.getState();
		expect(state.goal?.goal).toMatchObject({ objective: "ship it", status: "active" });
		expect(toolsOf(state)).toContain("goal");
		expect(await userTexts(rpc)).toEqual(["ship it"]);
		expect(await continuationCount(rpc)).toBe(0);

		// Budget changes apply to the active goal; an invalid budget leaves it as it is.
		await rpc.prompt("/goal budget 5000");
		expect((await rpc.getState()).goal?.goal.tokenBudget).toBe(5000);
		await rpc.prompt("/goal budget off");
		expect((await rpc.getState()).goal?.goal.tokenBudget).toBeUndefined();
		await rpc.prompt("/goal budget 0");
		expect((await rpc.getState()).goal?.goal.tokenBudget).toBeUndefined();
		await rpc.prompt("/goal budget 12k");
		expect((await rpc.getState()).goal?.goal.tokenBudget).toBeUndefined();

		// `set` replaces the active goal and runs the new objective once.
		await untilSettled(rpc, "/goal set", () => rpc.prompt("/goal set new thing"));
		expect((await rpc.getState()).goal?.goal).toMatchObject({ objective: "new thing", status: "active" });
		expect(await userTexts(rpc)).toEqual(["ship it", "new thing"]);

		// A paused goal gives back its tool and refuses a new objective until resumed.
		await rpc.prompt("/goal pause");
		state = await rpc.getState();
		expect(state.goal?.goal.status).toBe("paused");
		expect(toolsOf(state)).toEqual(toolsBefore);
		await rpc.prompt("/goal other");
		expect((await rpc.getState()).goal?.goal).toMatchObject({ objective: "new thing", status: "paused" });
		expect(await userTexts(rpc)).toEqual(["ship it", "new thing"]);

		await rpc.prompt("/goal resume");
		expect((await rpc.getState()).goal?.goal.status).toBe("active");
		await rpc.prompt("/goal drop");
		state = await rpc.getState();
		expect(state.goal).toBeNull();
		expect(toolsOf(state)).toEqual(toolsBefore);
	}, 30_000);

	test("with rpc continuation opted in, /goal <objective> runs one prompt turn, then continues until complete", async () => {
		const rpc = await start({ continuation: true });
		await untilSettled(rpc, "/goal to completion", () => rpc.prompt("/goal finish the task"));
		expect((await rpc.getState()).goal).toBeNull();
		expect(await userTexts(rpc)).toEqual(["finish the task"]);
		expect(await continuationCount(rpc)).toBe(1);
	}, 30_000);

	test("/guided-goal sends the interview kickoff and exposes the goal tool without creating a goal", async () => {
		const rpc = await start({ continuation: false, script: "idle" });
		await untilSettled(rpc, "/guided-goal kickoff", () => rpc.prompt("/guided-goal tighten tests"));
		const state = await rpc.getState();
		expect(state.goal).toBeNull();
		expect(toolsOf(state)).toContain("goal");
		const [kickoff] = await userTexts(rpc);
		expect(kickoff).toContain("<rough-goal>");
		expect(kickoff).toContain("tighten tests");

		// The tool belongs to the interview's session.
		await rpc.newSession();
		expect(toolsOf(await rpc.getState())).not.toContain("goal");
	}, 30_000);

	test("a goal set by hand after /guided-goal gives back the interview's tool when dropped", async () => {
		const rpc = await start({ continuation: false, script: "idle" });
		const toolsBefore = toolsOf(await rpc.getState());
		await untilSettled(rpc, "/guided-goal kickoff", () => rpc.prompt("/guided-goal tighten tests"));
		await untilSettled(rpc, "/goal first turn", () => rpc.prompt("/goal tighten tests"));
		expect(toolsOf(await rpc.getState())).toContain("goal");
		await rpc.prompt("/goal drop");
		const state = await rpc.getState();
		expect(state.goal).toBeNull();
		expect(toolsOf(state)).toEqual(toolsBefore);
	}, 30_000);

	test("a busy session refuses /goal and /guided-goal without a streamingBehavior, and queues them with one", async () => {
		const rpc = await start({ continuation: false, script: "slow" });
		using stalled = nextEvent(rpc, event => event.type === "message_end" && event.message?.role === "user");
		await rpc.prompt("first, stalls");
		await withTimeout(stalled.promise, 10_000, "First run's model call never started");

		// Refused before any goal change: no goal, no goal tool.
		await rpc.prompt("/goal ship it");
		await rpc.prompt("/guided-goal ship it");
		let state = await rpc.getState();
		expect(state.goal).toBeNull();
		expect(toolsOf(state)).not.toContain("goal");

		// Queued behind the running turn, the objective runs once as the next turn.
		await rpc.prompt("/goal ship it", undefined, "followUp");
		expect((await rpc.getState()).goal?.goal).toMatchObject({ objective: "ship it", status: "active" });
		await untilSettled(rpc, "Queued goal turn", () => rpc.promptAndWait("/goaltest-release"));
		state = await rpc.getState();
		expect(state.goal?.goal.objective).toBe("ship it");
		expect(await userTexts(rpc)).toEqual(["first, stalls", "ship it"]);
	}, 30_000);

	test("a queued /goal is removed by the invocation the client sent", async () => {
		const rpc = await start({ continuation: false, script: "slow" });
		using stalled = nextEvent(rpc, event => event.type === "message_end" && event.message?.role === "user");
		await rpc.prompt("first, stalls");
		await withTimeout(stalled.promise, 10_000, "First run's model call never started");
		await rpc.prompt("/goal ship it", undefined, "followUp");
		expect((await rpc.removeQueuedMessage("/goal ship it", "followUp")).removed).toBe(true);
		await untilSettled(rpc, "Stalled turn", () => rpc.promptAndWait("/goaltest-release"));
		expect(await userTexts(rpc)).toEqual(["first, stalls"]);
	}, 30_000);

	test("plan mode refuses /goal and /guided-goal", async () => {
		const rpc = await start({ continuation: false, plan: true });
		await rpc.prompt("/goal ship it");
		await rpc.prompt("/guided-goal ship it");
		const state = await rpc.getState();
		expect(state.goal).toBeNull();
		expect(state.messageCount).toBe(0);
		expect(toolsOf(state)).not.toContain("goal");
	}, 30_000);

	test("/plan switches plan mode over RPC and refuses while a goal is set", async () => {
		const rpc = await start({ continuation: false });
		expect((await rpc.getAvailableCommands()).map(command => command.name)).toContain("plan");

		// A local command answers its prompt once it ran; `on` and `off` set the mode and the state reports it.
		for (const [command, planning] of [
			["/plan on", true],
			["/plan on", true],
			["/plan off", false],
		] as const) {
			await rpc.prompt(command);
			expect((await rpc.getState()).planModeEnabled).toBe(planning);
		}

		// A goal blocks entering plan mode, as plan mode blocks a goal.
		await rpc.goal("create", { objective: "ship it" });
		await rpc.prompt("/plan on");
		expect((await rpc.getState()).planModeEnabled).toBe(false);

		// Plan mode stays with its session: a new session starts outside it.
		await rpc.goal("drop");
		await rpc.prompt("/plan on");
		expect((await rpc.getState()).planModeEnabled).toBe(true);
		await rpc.newSession();
		expect((await rpc.getState()).planModeEnabled).toBe(false);
	}, 30_000);

	test("forking the whole session starts the fork outside plan mode", async () => {
		const rpc = await start({ continuation: false, persist: true });
		await rpc.prompt("/plan on");
		expect((await rpc.getState()).planModeEnabled).toBe(true);
		expect((await rpc.fork()).cancelled).toBe(false);
		expect((await rpc.getState()).planModeEnabled).toBe(false);
	}, 30_000);

	test("/plan is refused for a --no-ui host, which cannot show a plan approval", async () => {
		const rpc = await start({ continuation: false, headless: true });
		await rpc.prompt("/plan on");
		expect((await rpc.getState()).planModeEnabled).toBe(false);
	}, 30_000);
});
