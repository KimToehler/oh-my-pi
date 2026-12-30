import { afterEach, describe, expect, it, spyOn } from "bun:test";
import * as fs from "node:fs";
import * as path from "node:path";
import type { Message } from "@oh-my-pi/pi-ai";
import { createMockModel, type MockResponse } from "@oh-my-pi/pi-ai/providers/mock";
import { ACP_BOOTSTRAP_RACE_GUARD_MS } from "@oh-my-pi/pi-coding-agent/modes/acp/acp-agent";
import { createAcpConnection } from "@oh-my-pi/pi-coding-agent/modes/acp/acp-mode";
import { SessionManager } from "@oh-my-pi/pi-coding-agent/session/session-manager";
import { getAgentDir } from "@oh-my-pi/pi-utils";
import { ClientSideConnection, ndJsonStream, type SessionNotification } from "@oh-my-pi/pi-utils/acp";
import {
	type AgentHarness,
	cleanupHarnessState,
	createHarness,
	FakeAgentSession,
	makeAssistantMessage,
} from "./acp-test-harness";
import { createTestSession, disposeTestSessions } from "./helpers/t-agent-session-7";

afterEach(cleanupHarnessState);

const userMessage = (content: string) => ({ role: "user" as const, content, timestamp: Date.now() });

/** Whether `promise` settles before the next macrotask. */
function settlesThisTick(promise: Promise<unknown>): Promise<boolean> {
	return Promise.race([promise.then(() => true), Bun.sleep(0).then(() => false)]);
}

type SessionUpdate = SessionNotification["update"];
type UpdateOf<K extends SessionUpdate["sessionUpdate"]> = SessionUpdate & { sessionUpdate: K };

function updatesOf<K extends SessionUpdate["sessionUpdate"]>(
	harness: AgentHarness,
	kind: K,
	sessionId?: string,
	from = 0,
): UpdateOf<K>[] {
	return harness.updates
		.slice(from)
		.filter(n => (sessionId === undefined || n.sessionId === sessionId) && n.update.sessionUpdate === kind)
		.map(n => n.update as UpdateOf<K>);
}

async function openSession() {
	const harness = await createHarness();
	const created = await harness.agent.newSession({ cwd: harness.cwdA, mcpServers: [] });
	return { harness, sessionId: created.sessionId, session: harness.findSession(created.sessionId)! };
}

function loadSession(harness: AgentHarness, sessionId: string) {
	return harness.agent.loadSession({ sessionId, cwd: harness.cwdA, mcpServers: [] });
}

async function storeSession(harness: AgentHarness, messages: Message[]): Promise<FakeAgentSession> {
	const stored = new FakeAgentSession(harness.cwdA);
	harness.sessions.push(stored);
	for (const message of messages) stored.sessionManager.appendMessage(message);
	await stored.sessionManager.ensureOnDisk();
	await stored.sessionManager.flush();
	return stored;
}

describe("ACP session titles", () => {
	afterEach(disposeTestSessions);

	it("renames an unloaded session without starting it and reports the stored title in session/list", async () => {
		const bootstrapTitle = Promise.withResolvers<UpdateOf<"session_info_update">>();
		const harness = await createHarness({
			sessionUpdateHook: ({ update }) => {
				if (update.sessionUpdate === "session_info_update" && update.title === "Check the parser") {
					bootstrapTitle.resolve(update);
				}
			},
		});
		const stored = await storeSession(harness, [userMessage("Check the parser."), makeAssistantMessage("Done.")]);
		await stored.dispose();
		const before = harness.sessionFactoryOptions.length;
		expect(
			await harness.agent.setSessionTitle({ sessionId: stored.sessionId, title: "  Check\n\tthe parser  " }),
		).toEqual({
			title: "Check the parser",
		});
		expect(harness.sessionFactoryOptions).toHaveLength(before);
		const listed = (await harness.agent.listSessions({})).sessions.find(
			session => session.sessionId === stored.sessionId,
		);
		expect(listed?.title).toBe("Check the parser");
		await loadSession(harness, stored.sessionId);
		expect(await bootstrapTitle.promise).toEqual({ sessionUpdate: "session_info_update", title: "Check the parser" });
		const manager = harness.sessions.at(-1)!.sessionManager;
		expect(manager.getSessionName()).toBe("Check the parser");
		expect(await manager.setSessionName("New generated title", "auto")).toBe(false);
	});

	describe("threads", () => {
		const say = (session: FakeAgentSession, text: string) => {
			session.sessionManager.appendMessage(userMessage(text));
			session.sessionManager.appendMessage(makeAssistantMessage("Done."));
		};
		const rows = async (harness: AgentHarness) =>
			(await harness.agent.listSessions({ cwd: harness.cwdA })).sessions.map(row => [row.sessionId, row.title]);

		it("lists, renames, forks and loads the conversation a thread went on in", async () => {
			const { harness, sessionId, session } = await openSession();
			say(session, "Before.");
			await session.sessionManager.setSessionName("Before the switch", "user");
			const original = session.sessionManager.getSessionFile()!;
			await session.newSession();
			await session.sessionManager.ensureOnDisk();
			// Nothing was said in the new session yet, so the thread keeps its row.
			expect(await rows(harness)).toEqual([[sessionId, "Before the switch"]]);

			await harness.agent.setSessionTitle({ sessionId, title: "Open rename" });
			expect(await session.sessionManager.setSessionName("Generated", "auto")).toBe(false);
			expect(await rows(harness)).toEqual([[sessionId, "Open rename"]]);
			say(session, "After.");
			const continued = session.sessionId;
			await harness.agent.closeSession({ sessionId });
			await harness.agent.setSessionTitle({ sessionId, title: "Closed rename" });
			expect(await rows(harness)).toEqual([[sessionId, "Closed rename"]]);
			expect(await Bun.file(original).text()).not.toContain("rename");

			const fork = await harness.agent.unstable_forkSession({ sessionId, cwd: harness.cwdA, mcpServers: [] });
			const forked = harness.sessions.at(-1)!;
			expect(JSON.stringify(forked.sessionManager.getEntries())).toContain("After.");
			await loadSession(harness, sessionId);
			expect(harness.sessions.at(-1)!.sessionId).toBe(continued);
			// The fork is a thread of its own, not the newest session of this one.
			expect((await rows(harness)).map(([id]) => id).sort()).toEqual([sessionId, fork.sessionId].sort());
		});

		it.each(["unsaved", "deleted"])("falls back to the previous conversation when the last one is %s", async last => {
			const { harness, sessionId, session } = await openSession();
			say(session, "First.");
			await session.newSession();
			say(session, "Second.");
			await session.sessionManager.setSessionName("Second", "user");
			const second = session.sessionId;
			await session.newSession();
			if (last === "deleted") say(session, "Third.");
			await session.sessionManager.flush();
			const third = session.sessionManager.getSessionFile()!;
			await harness.agent.closeSession({ sessionId });
			if (last === "deleted") await fs.promises.rm(third);
			expect(await rows(harness)).toEqual([[sessionId, "Second"]]);
			await loadSession(harness, sessionId);
			expect(harness.sessions.at(-1)!.sessionId).toBe(second);
		});

		it("lists a branched thread once", async () => {
			const { harness, sessionId, session } = await openSession();
			say(session, "Before.");
			await session.sessionManager.flush();
			const leaf = session.sessionManager.getEntries().at(-1)!.id;
			await session.switchSession(session.sessionManager.createBranchedSession(leaf)!);
			say(session, "Branched.");
			const branched = session.sessionId;
			expect(branched).not.toBe(sessionId);
			await harness.agent.closeSession({ sessionId });
			expect((await rows(harness)).map(([id]) => id)).toEqual([sessionId]);
			await loadSession(harness, sessionId);
			expect(harness.sessions.at(-1)!.sessionId).toBe(branched);
		});

		it("leaves both threads their own conversation when an extension switches one to the other", async () => {
			const { harness, sessionId, session } = await openSession();
			say(session, "Thread A.");
			await session.sessionManager.setSessionName("Thread A", "user");
			const other = await storeSession(harness, [userMessage("Thread B."), makeAssistantMessage("Done.")]);
			await other.sessionManager.setSessionName("Thread B", "user");
			const file = other.sessionManager.getSessionFile()!;
			await other.dispose();
			await session.switchSession(file);
			await harness.agent.closeSession({ sessionId });
			expect(Object.fromEntries(await rows(harness))).toEqual({
				[sessionId]: "Thread A",
				[other.sessionId]: "Thread B",
			});
			await loadSession(harness, sessionId);
			expect(harness.sessions.at(-1)!.sessionId).toBe(sessionId);
		});

		it("stays on its latest conversation when an earlier one is renamed elsewhere", async () => {
			const { harness, sessionId, session } = await openSession();
			say(session, "First.");
			await session.sessionManager.flush();
			const first = session.sessionManager.getSessionFile()!;
			await session.newSession();
			say(session, "Second.");
			await session.sessionManager.setSessionName("Second", "user");
			const second = session.sessionId;
			await harness.agent.closeSession({ sessionId });
			// As the terminal's resume picker does; this makes the first file the most recently modified.
			await Bun.sleep(5);
			await SessionManager.renameSessionTitle(first, "First renamed", { cwd: harness.cwdA });
			expect(await rows(harness)).toEqual([[sessionId, "Second"]]);
			await loadSession(harness, sessionId);
			expect(harness.sessions.at(-1)!.sessionId).toBe(second);
		});

		it("renames through the live writer when a load reached the same session by the thread's ID", async () => {
			const { harness, sessionId, session } = await openSession();
			say(session, "First.");
			await session.newSession();
			say(session, "Second.");
			const second = session.sessionId;
			await harness.agent.closeSession({ sessionId });
			const read = Promise.withResolvers<void>();
			const register = Promise.withResolvers<void>();
			const switchSession = FakeAgentSession.prototype.switchSession;
			const spy = spyOn(FakeAgentSession.prototype, "switchSession").mockImplementation(async function (
				this: FakeAgentSession,
				sessionPath,
			) {
				const switched = await switchSession.call(this, sessionPath);
				read.resolve();
				await register.promise;
				return switched;
			});
			const load = loadSession(harness, sessionId);
			const tasks: Promise<unknown>[] = [load];
			try {
				await Promise.race([read.promise, load]);
				const other = await storeSession(harness, [userMessage("Other."), makeAssistantMessage("Done.")]);
				await other.dispose();
				const rename = harness.agent.setSessionTitle({ sessionId: second, title: "By its own ID" });
				tasks.push(rename);
				// An unrelated rename started later finishes while this one waits for the load.
				await harness.agent.setSessionTitle({ sessionId: other.sessionId, title: "Other" });
				expect(await settlesThisTick(rename)).toBe(false);
			} finally {
				register.resolve();
				await Promise.all(tasks);
				spy.mockRestore();
			}
			const live = harness.sessions.at(-1)!;
			const opened = harness.sessions.findLast(candidate => candidate.sessionId === second) ?? live;
			expect(opened.sessionManager.getSessionName()).toBe("By its own ID");
			expect(await opened.sessionManager.setSessionName("Generated", "auto")).toBe(false);
		});

		it("follows a thread whose first session has a caller-supplied ID that sorts last", async () => {
			const harness = await createHarness();
			const sessionId = "f47ac10b-58cc-4372-a567-0e02b2c3d479";
			const first = SessionManager.create(harness.cwdA);
			await first.newSession({ sessionId });
			first.appendMessage(userMessage("First."));
			first.appendMessage(makeAssistantMessage("Done."));
			await first.close();
			await Bun.sleep(5);
			await loadSession(harness, sessionId);
			const session = harness.sessions.at(-1)!;
			await session.newSession();
			say(session, "Second.");
			const second = session.sessionId;
			await harness.agent.closeSession({ sessionId });
			expect((await rows(harness)).map(([id]) => id)).toEqual([sessionId]);
			await loadSession(harness, sessionId);
			expect(harness.sessions.at(-1)!.sessionId).toBe(second);
		});

		it("keeps a session started while the thread is being opened in the thread", async () => {
			const { harness, sessionId, session } = await openSession();
			say(session, "Before.");
			await harness.agent.closeSession({ sessionId });
			// As when another process writes the file: opening it moves the conversation to a new one.
			const switchSession = FakeAgentSession.prototype.switchSession;
			const spy = spyOn(FakeAgentSession.prototype, "switchSession").mockImplementation(async function (
				this: FakeAgentSession,
				sessionPath,
			) {
				await switchSession.call(this, sessionPath);
				return await this.fork();
			});
			try {
				await loadSession(harness, sessionId);
			} finally {
				spy.mockRestore();
			}
			const moved = harness.sessions.at(-1)!;
			expect(moved.sessionId).not.toBe(sessionId);
			say(moved, "After.");
			await harness.agent.closeSession({ sessionId });
			expect((await rows(harness)).map(([id]) => id)).toEqual([sessionId]);
			await loadSession(harness, sessionId);
			expect(harness.sessions.at(-1)!.sessionId).toBe(moved.sessionId);
		});

		it("ignores a recorded move to a session older than the thread", async () => {
			const harness = await createHarness();
			const older = await storeSession(harness, [userMessage("Older."), makeAssistantMessage("Done.")]);
			const thread = await storeSession(harness, [userMessage("Thread."), makeAssistantMessage("Done.")]);
			await older.dispose();
			await thread.dispose();
			await Bun.write(
				path.join(getAgentDir(), "acp-session-handles.json"),
				JSON.stringify({ [thread.sessionId]: older.sessionId }),
			);
			expect((await rows(harness)).map(([id]) => id).sort()).toEqual([older.sessionId, thread.sessionId].sort());
		});

		it("still follows a thread recorded in acp-session-handles.json", async () => {
			const harness = await createHarness();
			const original = await storeSession(harness, [userMessage("Before."), makeAssistantMessage("Done.")]);
			const continued = await storeSession(harness, [userMessage("After."), makeAssistantMessage("Done.")]);
			await original.dispose();
			await continued.dispose();
			const { sessionId } = original;
			await Bun.write(
				path.join(getAgentDir(), "acp-session-handles.json"),
				JSON.stringify({ [sessionId]: continued.sessionId }),
			);
			expect((await rows(harness)).map(([id]) => id)).toEqual([sessionId]);
			await loadSession(harness, sessionId);
			expect(harness.sessions.at(-1)!.sessionId).toBe(continued.sessionId);
		});

		it("opens the conversation being closed, not an older one, when a load overlaps the close", async () => {
			const { harness, sessionId, session } = await openSession();
			say(session, "First.");
			await session.newSession();
			say(session, "Second.");
			const second = session.sessionId;
			const closing = Promise.withResolvers<void>();
			const dispose = session.dispose.bind(session);
			const spy = spyOn(session, "dispose").mockImplementation(async () => {
				await closing.promise;
				await dispose();
			});
			const close = harness.agent.closeSession({ sessionId });
			const load = loadSession(harness, sessionId);
			try {
				expect(await settlesThisTick(load)).toBe(false);
			} finally {
				closing.resolve();
				await Promise.all([close, load]);
				spy.mockRestore();
			}
			expect(harness.sessions.at(-1)!.sessionId).toBe(second);
		});
	});

	it("names the unknown session in the error of every method that opens a stored one", async () => {
		const harness = await createHarness();
		const error = { code: -32002, data: { sessionId: "missing" } };
		const target = { sessionId: "missing", cwd: harness.cwdA, mcpServers: [] };
		await expect(harness.agent.setSessionTitle({ sessionId: "missing", title: "T" })).rejects.toMatchObject(error);
		await expect(harness.agent.loadSession(target)).rejects.toMatchObject(error);
		await expect(harness.agent.unstable_forkSession(target)).rejects.toMatchObject(error);
	});

	it("clears a sent title when the session turns unnamed right after a reload", async () => {
		const { harness, sessionId, session } = await openSession();
		await harness.agent.setSessionTitle({ sessionId, title: "Named" });
		await loadSession(harness, sessionId);
		// A switch before the bootstrap timer fires.
		await session.newSession();
		await Bun.sleep(ACP_BOOTSTRAP_RACE_GUARD_MS * 3);
		expect(updatesOf(harness, "session_info_update", sessionId).at(-1)).toEqual({
			sessionUpdate: "session_info_update",
			title: null,
		});
	});

	it("never clears the client's own title for an unnamed session, and resends a title on every load", async () => {
		const harness = await createHarness();
		const stored = await storeSession(harness, [userMessage("Check the parser."), makeAssistantMessage("Done.")]);
		await stored.dispose();
		const { sessionId } = stored;
		const titlesAfterLoad = async () => {
			const before = harness.updates.length;
			await loadSession(harness, sessionId);
			await Bun.sleep(ACP_BOOTSTRAP_RACE_GUARD_MS * 3);
			return updatesOf(harness, "session_info_update", sessionId, before);
		};
		expect(await titlesAfterLoad()).toEqual([]);
		await harness.agent.setSessionTitle({ sessionId, title: "Named" });
		const named = { sessionUpdate: "session_info_update" as const, title: "Named" };
		expect(await titlesAfterLoad()).toEqual([named]);
		expect(await titlesAfterLoad()).toEqual([named]);

		// A switch to an unnamed session does clear the title this client was sent.
		const before = harness.updates.length;
		await harness.sessions.at(-1)!.newSession();
		expect(updatesOf(harness, "session_info_update", sessionId, before)).toEqual([
			{ sessionUpdate: "session_info_update", title: null },
		]);
	});

	it("renames through the live writer if session/load has read the journal", async () => {
		const harness = await createHarness();
		const stored = await storeSession(harness, [userMessage("Check the parser."), makeAssistantMessage("Done.")]);
		const other = await storeSession(harness, []);
		const file = stored.sessionManager.getSessionFile();
		await stored.dispose();
		await other.dispose();
		const read = Promise.withResolvers<void>();
		const register = Promise.withResolvers<void>();
		const switchSession = FakeAgentSession.prototype.switchSession;
		const spy = spyOn(FakeAgentSession.prototype, "switchSession").mockImplementation(async function (
			this: FakeAgentSession,
			sessionPath,
		) {
			const switched = await switchSession.call(this, sessionPath);
			if (sessionPath === file) {
				read.resolve();
				await register.promise;
			}
			return switched;
		});
		const load = loadSession(harness, stored.sessionId);
		const tasks: Promise<unknown>[] = [load];
		try {
			await Promise.race([read.promise, load]);
			const rename = harness.agent.setSessionTitle({ sessionId: stored.sessionId, title: "Loaded parser session" });
			tasks.push(rename);
			// An unrelated journal can advance while this rename waits for registration.
			await harness.agent.setSessionTitle({ sessionId: other.sessionId, title: "Other session" });
			expect(await settlesThisTick(rename)).toBe(false);
			register.resolve();
			await load;
			expect(await rename).toEqual({ title: "Loaded parser session" });
			const live = harness.sessions.at(-1)!;
			expect(live.sessionManager.getSessionName()).toBe("Loaded parser session");
			expect(await live.sessionManager.setSessionName("Late generated title", "auto")).toBe(false);
		} finally {
			register.resolve();
			await Promise.allSettled(tasks);
			spy.mockRestore();
		}
	});

	it("session/resume reads the new title when the offline rename starts first", async () => {
		const harness = await createHarness();
		const stored = await storeSession(harness, [userMessage("Check the parser."), makeAssistantMessage("Done.")]);
		const other = await storeSession(harness, []);
		const file = stored.sessionManager.getSessionFile();
		await stored.dispose();
		await other.dispose();
		const entered = Promise.withResolvers<void>();
		const write = Promise.withResolvers<void>();
		const renameSessionTitle = SessionManager.renameSessionTitle;
		const spy = spyOn(SessionManager, "renameSessionTitle").mockImplementation(
			async (sessionPath, title, options) => {
				if (sessionPath === file) {
					entered.resolve();
					await write.promise;
				}
				return renameSessionTitle(sessionPath, title, options);
			},
		);
		const rename = harness.agent.setSessionTitle({ sessionId: stored.sessionId, title: "Saved parser session" });
		const tasks: Promise<unknown>[] = [rename];
		try {
			await Promise.race([entered.promise, rename]);
			const resume = harness.agent.resumeSession({ sessionId: stored.sessionId, cwd: harness.cwdA, mcpServers: [] });
			tasks.push(resume);
			await loadSession(harness, other.sessionId);
			expect(await settlesThisTick(resume)).toBe(false);
			write.resolve();
			await Promise.all([rename, resume]);
			expect(
				harness.sessions
					.findLast(session => session.sessionId === stored.sessionId)
					?.sessionManager.getSessionName(),
			).toBe("Saved parser session");
		} finally {
			write.resolve();
			await Promise.allSettled(tasks);
			spy.mockRestore();
		}
	});

	it.each([
		{ name: "publishes a generated title once after the prompt returns", rename: false },
		{ name: "preserves the client title when an in-flight generated title returns", rename: true },
	])("$name", async ({ rename }) => {
		const { cwdA: cwd } = await createHarness();
		const titleStarted = Promise.withResolvers<void>();
		const titleReply = Promise.withResolvers<MockResponse>();
		const titleUpdate = Promise.withResolvers<void>();
		const generated = "🧪 FLAKY: Fix flaky park tests";
		const expected = rename ? "My park tests" : generated;
		const side = createMockModel({
			handler: () => {
				titleStarted.resolve();
				return titleReply.promise;
			},
		});
		const { session, sessionManager } = createTestSession({
			responses: [{ content: ["I found the flaky test."] }],
			sessionManager: SessionManager.create(cwd),
			settings: { "title.icons": "emoji" },
			config: { autoTitle: true, sideStreamFn: side.stream },
		});
		const fork = spyOn(session, "runEphemeralTurn");
		const titles: UpdateOf<"session_info_update">[] = [];
		const clientToAgent = new TransformStream<Uint8Array>();
		const agentToClient = new TransformStream<Uint8Array>();
		const client = new ClientSideConnection(
			() => ({
				requestPermission: async () => ({ outcome: { outcome: "cancelled" } }),
				sessionUpdate: async ({ update }) => {
					if (update.sessionUpdate === "session_info_update" && update.title) titles.push(update);
					if (update.sessionUpdate === "session_info_update" && update.title === expected) titleUpdate.resolve();
				},
			}),
			ndJsonStream(clientToAgent.writable, agentToClient.readable),
		);
		const server = createAcpConnection(
			ndJsonStream(agentToClient.writable, clientToAgent.readable),
			async () => session,
		);
		const previous = Bun.env.PI_NO_TITLE;
		delete Bun.env.PI_NO_TITLE;
		try {
			await client.initialize({ protocolVersion: 1, clientCapabilities: {} });
			const { sessionId } = await client.newSession({ cwd, mcpServers: [] });
			const turn = client.prompt({ sessionId, prompt: [{ type: "text", text: "Fix the flaky park tests." }] });
			expect((await turn).stopReason).toBe("end_turn");
			await titleStarted.promise;

			if (rename) {
				await expect(client.setSessionTitle({ sessionId: "missing", title: "Title" })).rejects.toMatchObject({
					code: -32002,
				});
				await expect(client.setSessionTitle({ sessionId, title: " \r\n\t " })).rejects.toMatchObject({
					code: -32602,
				});
				await expect(client.setSessionTitle({ sessionId, title: "🧪".repeat(256) })).rejects.toMatchObject({
					code: -32602,
				});
				expect(await client.setSessionTitle({ sessionId, title: "  My\npark tests  " })).toEqual({
					title: expected,
				});
			}
			titleReply.resolve({
				content: ['<title nf="nf-md-flask" emoji="🧪" code="FLAKY">Fix flaky park tests</title>'],
			});
			await fork.mock.results[0]?.value;
			await titleUpdate.promise;
			// Let the bootstrap snapshot and any deferred title delivery finish before looking for duplicates.
			await Bun.sleep(ACP_BOOTSTRAP_RACE_GUARD_MS);
			expect(titles).toEqual([{ sessionUpdate: "session_info_update", title: expected }]);
			expect((await client.listSessions({})).sessions).toContainEqual(
				expect.objectContaining({ sessionId, title: expected }),
			);
			expect(sessionManager.getSessionName()).toBe(expected);
			await client.closeSession({ sessionId });
		} finally {
			if (previous === undefined) delete Bun.env.PI_NO_TITLE;
			else Bun.env.PI_NO_TITLE = previous;
			titleReply.resolve({ content: ["<title/>"] });
			fork.mockRestore();
			await clientToAgent.writable.close();
			await server.closed;
			await agentToClient.writable.close();
			await client.closed;
		}
	});
});
