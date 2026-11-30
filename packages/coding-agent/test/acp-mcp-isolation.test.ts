import { afterAll, afterEach, beforeEach, describe, expect, it, mock } from "bun:test";
import * as fs from "node:fs";
import * as path from "node:path";
import type { Api, Model } from "@oh-my-pi/pi-ai";
import { buildModel } from "@oh-my-pi/pi-catalog/build";
import { ModelRegistry } from "@oh-my-pi/pi-coding-agent/config/model-registry";
import { Settings } from "@oh-my-pi/pi-coding-agent/config/settings";
import { createAcpSessionFactory } from "@oh-my-pi/pi-coding-agent/main";
import type { CreateAgentSessionOptions, CreateAgentSessionResult } from "@oh-my-pi/pi-coding-agent/sdk";
import type { AgentSession } from "@oh-my-pi/pi-coding-agent/session/agent-session";
import { cfgToolsApprovalMode } from "@oh-my-pi/pi-coding-agent/tools/settings";
import { EventBus } from "@oh-my-pi/pi-coding-agent/utils/event-bus";
import { TempDir } from "@oh-my-pi/pi-utils";
import { createInMemoryAuthStorage } from "./helpers/agent-session-setup";

const authStorage = createInMemoryAuthStorage();
const modelRegistry = new ModelRegistry(authStorage);

afterAll(() => {
	authStorage.close();
});

type FactoryOptions = Parameters<typeof createAcpSessionFactory>[0];

function factory(dir: TempDir, overrides: Pick<FactoryOptions, "createSession"> & Partial<FactoryOptions>) {
	return createAcpSessionFactory({
		baseOptions: {},
		settings: Settings.isolated(),
		sessionDir: dir.join("sessions"),
		authStorage,
		modelRegistry,
		parsedArgs: { invalidFlagValues: [] },
		rawArgs: [],
		...overrides,
	});
}

function recordCreation(
	overrides: Partial<AgentSession> = {},
	onCreate?: (options: CreateAgentSessionOptions) => void,
) {
	const session = { addDisposer: mock(), setScopedModelsRefresher: mock(), ...overrides } as unknown as AgentSession;
	return mock(async (options: CreateAgentSessionOptions): Promise<CreateAgentSessionResult> => {
		onCreate?.(options);
		return {
			session,
			extensionsResult: options.preloadedExtensions ?? { extensions: [], errors: [], runner: undefined },
			eventBus: options.eventBus ?? new EventBus(),
			setToolUIContext: () => {},
		} as CreateAgentSessionResult;
	});
}

it("ignores host MCP even when base options opt in (#1234)", async () => {
	using dir = TempDir.createSync("@pi-acp-mcp-isolation-");
	const createSession = recordCreation();
	await factory(dir, { baseOptions: { enableMCP: true }, createSession })(dir.path());
	expect(createSession.mock.calls[0]?.[0].enableMCP).toBe(false);
});

it("rejects missing tools and disposes the completed session", async () => {
	using dir = TempDir.createSync("@pi-acp-tool-allowlist-");
	const dispose = mock(async () => {});
	const createSession = recordCreation({ getAllToolNames: () => ["read"], dispose });
	const open = factory(dir, {
		createSession,
		parsedArgs: { tools: ["read", "missing"], invalidFlagValues: [] },
		rawArgs: ["--tools", "read,missing"],
	});
	await expect(open(dir.path())).rejects.toThrow(/Unknown tool in --tools: missing/);
	expect(dispose).toHaveBeenCalledTimes(1);
});

it.each([false, true])("loads only trusted extensions before creating the session (throws=%s)", async throws => {
	using dir = TempDir.createSync("@pi-acp-trusted-extension-");
	const trusted = dir.join("trusted.ts");
	const fired = dir.join("event-fired");
	const ambient = dir.join("ambient-loaded");
	await Bun.write(
		dir.join(".omp/extensions/ambient.ts"),
		`await Bun.write(${JSON.stringify(ambient)}, "loaded"); export default function () {}`,
	);
	await Bun.write(
		trusted,
		throws
			? 'throw new Error("trusted extension fixture");'
			: `import { writeFileSync } from "node:fs"; export default function (pi) { pi.events.on("acp-session-live", () => writeFileSync(${JSON.stringify(fired)}, "fired")); }`,
	);
	const createSession = recordCreation({}, options => options.eventBus?.emit("acp-session-live", undefined));
	const open = factory(dir, {
		baseOptions: { disableExtensionDiscovery: true, additionalExtensionPaths: [trusted] },
		parsedArgs: { trustedExtensions: [trusted], invalidFlagValues: [] },
		createSession,
	});
	if (throws) {
		await expect(open(dir.path())).rejects.toThrow(/Trusted extension failed to load.*fixture/);
		expect(createSession).not.toHaveBeenCalled();
	} else {
		await open(dir.path());
		expect(await Bun.file(fired).text()).toBe("fired");
	}
	expect(await Bun.file(ambient).exists()).toBe(false);
});

it("re-resolves the title policy in the session cwd (PR #3736)", async () => {
	using dir = TempDir.createSync("@pi-acp-title-prompt-");
	const project = dir.join("project");
	await Bun.write(`${project}/.omp/TITLE_SYSTEM.md`, "Project-specific title policy.");
	const createSession = recordCreation();
	await factory(dir, { baseOptions: { titleSystemPrompt: "Launch-cwd policy" }, createSession })(project);
	expect(createSession.mock.calls[0]?.[0].titleSystemPrompt).toBe("Project-specific title policy.");
});

describe("createAcpSessionFactory default approval mode", () => {
	let tempDir: TempDir;
	beforeEach(() => {
		tempDir = TempDir.createSync("@pi-acp-default-mode-");
	});
	afterEach(async () => {
		await tempDir.remove();
	});

	/** The approval mode of the settings the factory hands to the session for `cwd`. */
	async function sessionApprovalMode(settings: Settings, cwd: string): Promise<string> {
		let captured: Settings | undefined;
		const factory = createAcpSessionFactory({
			baseOptions: { disableExtensionDiscovery: true } as CreateAgentSessionOptions,
			settings,
			sessionDir: tempDir.join("sessions"),
			authStorage,
			modelRegistry,
			parsedArgs: { invalidFlagValues: [] },
			rawArgs: [],
			createSession: async options => {
				captured = options.settings;
				return {
					session: { addDisposer: mock(), setScopedModelsRefresher: mock() } as unknown as AgentSession,
				} as unknown as CreateAgentSessionResult;
			},
		});
		await factory(cwd);
		if (!captured) throw new Error("Expected the factory to create a session");
		return cfgToolsApprovalMode.get(captured);
	}

	it("acp default mode: unconfigured settings give write", async () => {
		expect(await sessionApprovalMode(Settings.isolated({}), tempDir.path())).toBe("write");
	});

	it("acp default mode: a project config always-ask in the session cwd stays always-ask", async () => {
		const launchDir = tempDir.join("launch");
		const projectDir = tempDir.join("project");
		await Bun.write(path.join(projectDir, ".omp", "config.yml"), "tools:\n  approvalMode: always-ask\n");
		fs.mkdirSync(launchDir, { recursive: true });
		const settings = await Settings.loadIsolated({ cwd: launchDir, agentDir: tempDir.join("agent") });
		expect(await sessionApprovalMode(settings, projectDir)).toBe("always-ask");
	});

	it("acp default mode: a base runtime override yolo stays yolo", async () => {
		const settings = Settings.isolated({});
		// What `--approval-mode yolo` / `--yolo` does to the launch settings.
		cfgToolsApprovalMode.override(settings, "yolo");
		expect(await sessionApprovalMode(settings, tempDir.path())).toBe("yolo");
	});

	it.each(["write", "always-ask-cached"])("acp default mode: a global config %s stays unchanged", async mode => {
		const agentDir = tempDir.join("agent");
		await Bun.write(path.join(agentDir, "config.yml"), `tools:\n  approvalMode: ${mode}\n`);
		const settings = await Settings.loadIsolated({ cwd: tempDir.path(), agentDir });
		expect(await sessionApprovalMode(settings, tempDir.path())).toBe(mode);
	});

	/** The settings the factory hands to the session for `cwd`. */
	async function sessionSettings(settings: Settings, cwd: string): Promise<Settings> {
		let captured: Settings | undefined;
		const factory = createAcpSessionFactory({
			baseOptions: { disableExtensionDiscovery: true } as CreateAgentSessionOptions,
			settings,
			sessionDir: tempDir.join("sessions"),
			authStorage,
			modelRegistry,
			parsedArgs: { invalidFlagValues: [] },
			rawArgs: [],
			createSession: async options => {
				captured = options.settings;
				return {
					session: { addDisposer: mock(), setScopedModelsRefresher: mock() } as unknown as AgentSession,
				} as unknown as CreateAgentSessionResult;
			},
		});
		await factory(cwd);
		if (!captured) throw new Error("Expected the factory to create a session");
		return captured;
	}

	it("acp default mode: a session re-scoped into an always-ask project follows it and falls back to write", async () => {
		const launchDir = tempDir.join("launch");
		const strictDir = tempDir.join("strict");
		await Bun.write(path.join(strictDir, ".omp", "config.yml"), "tools:\n  approvalMode: always-ask\n");
		fs.mkdirSync(launchDir, { recursive: true });
		const settings = await Settings.loadIsolated({ cwd: launchDir, agentDir: tempDir.join("agent") });
		const session = await sessionSettings(settings, launchDir);
		expect(cfgToolsApprovalMode.get(session)).toBe("write");
		await session.reloadForCwd(strictDir);
		expect(cfgToolsApprovalMode.get(session)).toBe("always-ask");
		await session.reloadForCwd(launchDir);
		expect(cfgToolsApprovalMode.get(session)).toBe("write");
	});

	it("acp default mode: --approval-mode yolo stays yolo across re-scoping", async () => {
		const launchDir = tempDir.join("launch");
		const otherDir = tempDir.join("other");
		fs.mkdirSync(launchDir, { recursive: true });
		fs.mkdirSync(otherDir, { recursive: true });
		const settings = await Settings.loadIsolated({ cwd: launchDir, agentDir: tempDir.join("agent") });
		cfgToolsApprovalMode.override(settings, "yolo");
		const session = await sessionSettings(settings, launchDir);
		expect(cfgToolsApprovalMode.get(session)).toBe("yolo");
		await session.reloadForCwd(otherDir);
		expect(cfgToolsApprovalMode.get(session)).toBe("yolo");
		await session.reloadForCwd(launchDir);
		expect(cfgToolsApprovalMode.get(session)).toBe("yolo");
	});
});

describe("createAcpSessionFactory scope rebuild after discovery", () => {
	it("does not write the scope of a session disposed while discovery is pending", async () => {
		using tempDir = TempDir.createSync("@pi-acp-scope-disposal-");
		const scopeModel = (id: string): Model<Api> =>
			buildModel({
				id,
				name: id,
				api: "anthropic-messages",
				provider: "prov",
				baseUrl: "https://example.com",
				reasoning: false,
				input: ["text"],
				cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
				contextWindow: 128_000,
				maxTokens: 8_192,
			});
		let available = [scopeModel("a")];
		const discovery = Promise.withResolvers<void>();
		const registry = {
			getAvailable: () => available,
			getDiscoverableProviders: () => [],
			createStartupModelCacheHydrator: () => async () => {},
			refresh: async () => {},
			awaitBackgroundRefresh: () => discovery.promise,
			reapplyModelPolicies: () => {},
		} as unknown as ModelRegistry;
		const scopeWrites: string[][] = [];
		const fakeSession = {
			isDisposed: false,
			scopedModels: [] as Array<{ model: Model }>,
			addDisposer: mock(),
			setScopedModelsRefresher: mock(),
			setScopedModels(models: Array<{ model: Model }>) {
				scopeWrites.push(models.map(entry => entry.model.id));
				this.scopedModels = models;
			},
		};
		const open = factory(tempDir, {
			settings: Settings.isolated({ enabledModels: ["prov/a", "prov/b"] }),
			modelRegistry: registry,
			createSession: async () =>
				({ session: fakeSession, setToolUIContext: () => {} }) as unknown as CreateAgentSessionResult,
		});
		await open(tempDir.path());
		expect(scopeWrites).toEqual([["a"]]);

		fakeSession.isDisposed = true;
		available = [scopeModel("a"), scopeModel("b")];
		discovery.resolve();
		await Bun.sleep(0);

		expect(scopeWrites).toEqual([["a"]]);
	});
});
