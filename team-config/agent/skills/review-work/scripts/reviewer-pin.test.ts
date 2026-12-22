import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { afterEach, describe, expect, it } from "bun:test";
import { PinError, resolvePin } from "./reviewer-pin.mjs";

const NODE = Bun.which("node") ?? "node";
const AGENTS = path.join(import.meta.dir, "..", "..", "..", "agents");
const REPO = path.join(import.meta.dir, "..", "..", "..", "..", "..");
const README = path.join(REPO, "team-config", "README.md");
/** The four gate agents, each with the file its deployed definition comes from; plan-reviewer's is built into omp. */
const GATE_DEFINITIONS: Record<string, string> = {
	"plan-reviewer": path.join(REPO, "packages", "coding-agent", "src", "prompts", "agents", "plan-reviewer.md"),
	"blocker-verifier": path.join(AGENTS, "blocker-verifier.md"),
	"architecture-oracle": path.join(AGENTS, "architecture-oracle.md"),
	auditor: path.join(AGENTS, "auditor.md"),
};
const roots: string[] = [];

afterEach(async () => {
	await Promise.all(roots.splice(0).map(root => fs.rm(root, { recursive: true, force: true })));
});

type Config = { overrides?: Record<string, unknown>; roles?: Record<string, unknown> };
type Run = { exitCode: number; stdout: string; stderr: string };
type MemberConfig = { modelRoles?: Record<string, unknown>; task?: { agentModelOverrides?: Record<string, unknown> } };

/**
 * A deployed layout in a temporary home: the scripts at `skills/review-work/scripts/`, the team's definitions copied to
 * `agents/` with the given `model:` lines (`null` drops the file), and a fake `omp` on `PATH` serving `config`.
 */
async function deployed(config: Config, models: Record<string, string | null> = {}): Promise<{ home: string; pin: (agent?: string) => Run }> {
	const home = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), "reviewer-pin-")));
	roots.push(home);
	const scripts = path.join(home, "skills", "review-work", "scripts");
	for (const name of ["reviewer-pin.mjs", "model-name.mjs", "trailer.mjs"]) await fs.cp(path.join(import.meta.dir, name), path.join(scripts, name)).catch(() => {});
	for (const [agent, model] of Object.entries(models)) {
		if (model === null) continue;
		const text = await Bun.file(path.join(AGENTS, `${agent}.md`)).text();
		await Bun.write(path.join(home, "agents", `${agent}.md`), text.replace(/^model:.*$/m, `model: ${model}`));
	}
	const bin = await fakeOmp(home, config);
	return { home, pin: (...args) => runPin(path.join(scripts, "reviewer-pin.mjs"), bin, ...args.filter(arg => arg !== undefined)) };
}

/** A `bin` directory whose `omp config get <key> --json` prints `{ key, value }` as the real CLI does. */
async function fakeOmp(home: string, config: Config): Promise<string> {
	const bin = path.join(home, "bin");
	const settings: Record<string, unknown> = { "task.agentModelOverrides": config.overrides, modelRoles: config.roles };
	for (const [key, value] of Object.entries(settings)) await Bun.write(path.join(home, `${key}.json`), JSON.stringify({ key, value, type: "record" }));
	await Bun.write(
		path.join(bin, "omp"),
		`#!/bin/sh\n[ "$1" = config ] && [ "$2" = get ] && [ "$4" = --json ] || exit 64\nexec /bin/cat "${home}/$3.json"\n`,
	);
	await fs.chmod(path.join(bin, "omp"), 0o755);
	return bin;
}

function runPin(script: string, bin: string, ...args: string[]): Run {
	const result = Bun.spawnSync([NODE, script, ...args], { env: { PATH: bin } });
	return { exitCode: result.exitCode, stdout: result.stdout.toString(), stderr: result.stderr.toString() };
}

/** The first YAML block of the README section `heading`. */
async function readmeExample(heading: string): Promise<string> {
	const section = (await Bun.file(README).text()).split(new RegExp(`^#+ ${heading}$`, "m"))[1]?.split(/^#+ /m)[0];
	const block = section && /^```yaml\n([\s\S]*?)^```$/m.exec(section)?.[1];
	if (!block) throw new Error(`README has no yaml block under "${heading}"`);
	return block;
}

/** Copies the four gate agents' shipped definitions into the deployed layout at `home`. */
async function deployDefinitions(home: string): Promise<void> {
	for (const [agent, file] of Object.entries(GATE_DEFINITIONS)) await fs.cp(file, path.join(home, "agents", `${agent}.md`));
}

/**
 * Why `example`, merged into a freshly seeded config, does not put each gate agent on the value it assigns: one line per
 * agent it leaves out, that the real resolver refuses, or that resolves to something else.
 */
async function ownModelsProblems(example: string): Promise<string[]> {
	const seed = Bun.YAML.parse(await Bun.file(path.join(REPO, "team-config", "seed", "config.yml")).text()) as MemberConfig;
	const member = Bun.YAML.parse(example) as MemberConfig;
	const roles = { ...seed.modelRoles, ...member.modelRoles };
	const { home, pin } = await deployed({ overrides: { ...seed.task?.agentModelOverrides, ...member.task?.agentModelOverrides }, roles });
	await deployDefinitions(home);
	const problems: string[] = [];
	for (const agent of Object.keys(GATE_DEFINITIONS)) {
		const assigned = member.task?.agentModelOverrides?.[agent];
		if (assigned === undefined) {
			problems.push(`${agent}: no entry`);
			continue;
		}
		const result = pin(agent);
		if (result.exitCode !== 0) {
			problems.push(`${agent}: ${result.stderr.trim()}`);
			continue;
		}
		const [, role, effort] = /^@([^:]+)(?::(.+))?$/.exec(String(assigned)) ?? [];
		const expected = role === undefined ? assigned : effort ? String(roles[role]).replace(/[^:]*$/, effort) : roles[role];
		const actual = resolved(result).pin;
		if (actual !== expected) problems.push(`${agent}: ${actual}, not ${expected}`);
	}
	return problems;
}

function resolved(result: Run): Record<string, unknown> {
	expect(result.stderr).toBe("");
	expect(result.exitCode).toBe(0);
	return JSON.parse(result.stdout);
}

function refused(result: Run, ...names: string[]): void {
	expect(result.stdout).toBe("");
	expect(result.exitCode).toBe(1);
	for (const name of names) expect(result.stderr).toContain(name);
}

describe("reviewer-pin", () => {
	it("override through a role", async () => {
		const { pin } = await deployed(
			{ overrides: { auditor: "@review" }, roles: { review: "anthropic/claude-opus-5-5:high" } },
			{ auditor: "openai-codex/gpt-6.1-sol:high" },
		);
		expect(resolved(pin("auditor"))).toEqual({
			agent: "auditor",
			pin: "anthropic/claude-opus-5-5:high",
			model: "claude-opus-5-5",
			effort: "high",
			source: ["task.agentModelOverrides.auditor", "modelRoles.review"],
		});
	});

	it("level on the alias", async () => {
		const { pin } = await deployed({ overrides: { "blocker-verifier": "@review:medium" }, roles: { review: "anthropic/claude-opus-5-5:high" } });
		expect(resolved(pin("blocker-verifier"))).toMatchObject({ pin: "anthropic/claude-opus-5-5:medium", model: "claude-opus-5-5", effort: "medium" });
	});

	it("level on the outer alias of a nested role", async () => {
		const { pin } = await deployed({
			overrides: { "blocker-verifier": "@review:medium" },
			roles: { review: "@deep", deep: "router/cc/claude-fable-5-2:high" },
		});
		expect(resolved(pin("blocker-verifier"))).toMatchObject({
			pin: "router/cc/claude-fable-5-2:medium",
			source: ["task.agentModelOverrides.blocker-verifier", "modelRoles.review", "modelRoles.deep"],
		});
	});

	it("definition without an override", async () => {
		const { home, pin } = await deployed(
			{ overrides: { auditor: "@review" }, roles: { review: "anthropic/claude-opus-5-5:high" } },
			{ "architecture-oracle": "anthropic/claude-fable-5-2:high" },
		);
		expect(resolved(pin("architecture-oracle"))).toEqual({
			agent: "architecture-oracle",
			pin: "anthropic/claude-fable-5-2:high",
			model: "claude-fable-5-2",
			effort: "high",
			source: [path.join(home, "agents", "architecture-oracle.md")],
		});
	});

	it("override wins over the definition", async () => {
		const { pin } = await deployed({ overrides: { auditor: "anthropic/claude-fable-5-2" } }, { auditor: "openai-codex/gpt-6.1-sol:high" });
		expect(resolved(pin("auditor"))).toMatchObject({ pin: "anthropic/claude-fable-5-2", model: "claude-fable-5-2", effort: null, source: ["task.agentModelOverrides.auditor"] });
	});

	it("no override and no definition names the override", async () => {
		const { pin } = await deployed({ overrides: { auditor: "@review" }, roles: { review: "anthropic/claude-opus-5-5:high" } }, { "plan-reviewer": null });
		refused(pin("plan-reviewer"), "task.agentModelOverrides.plan-reviewer");
	});

	it("unset role names modelRoles", async () => {
		const { pin } = await deployed({ overrides: { "blocker-verifier": "@verify" }, roles: { review: "anthropic/claude-opus-5-5:high" } }, { "blocker-verifier": "openai-codex/gpt-6.1-sol:medium" });
		refused(pin("blocker-verifier"), "modelRoles.verify");
	});

	it("unset role in a definition names modelRoles, with no roles configured at all", async () => {
		const { pin } = await deployed({}, { auditor: "@audit" });
		refused(pin("auditor"), "modelRoles.audit");
	});

	for (const [shape, value] of [
		["an array", ["anthropic/claude-opus-5-5", "openai-codex/gpt-6.1-sol"]],
		["a comma list", "anthropic/claude-opus-5-5, openai-codex/gpt-6.1-sol"],
	] as const) {
		it(`list names the override: ${shape}`, async () => {
			const { pin } = await deployed({ overrides: { auditor: value } }, { auditor: "openai-codex/gpt-6.1-sol:high" });
			refused(pin("auditor"), "task.agentModelOverrides.auditor");
		});
	}

	it("list in a role names the role", async () => {
		const { pin } = await deployed({ overrides: { auditor: "@review" }, roles: { review: "anthropic/claude-opus-5-5,openai-codex/gpt-6.1-sol" } });
		refused(pin("auditor"), "modelRoles.review");
	});

	it("role cycle names the setting", async () => {
		const { pin } = await deployed({ overrides: { auditor: "@review" }, roles: { review: "@deep", deep: "@review" } });
		refused(pin("auditor"), "modelRoles.deep", "cycle");
	});

	it("CLI exits 1 with the setting on stderr", async () => {
		const { pin } = await deployed({ overrides: { "blocker-verifier": "@verify" } });
		const result = pin("blocker-verifier");
		refused(result, "modelRoles.verify");
		expect(result.stderr.trimEnd().split("\n")).toHaveLength(1);
		expect(pin()).toMatchObject({ exitCode: 2, stdout: "" });
	});

	it("CLI exits 1 naming omp when it is not on PATH", async () => {
		const { home } = await deployed({});
		const empty = path.join(home, "empty");
		await fs.mkdir(empty);
		refused(runPin(path.join(home, "skills", "review-work", "scripts", "reviewer-pin.mjs"), empty, "auditor"), "omp");
	});

	it("README Claude-only configuration resolves every gate agent to Claude", async () => {
		const doc = Bun.YAML.parse(await readmeExample("Members signed in only to Anthropic")) as MemberConfig;
		const { home, pin } = await deployed({ overrides: doc.task?.agentModelOverrides, roles: doc.modelRoles });
		await deployDefinitions(home);
		for (const agent of Object.keys(GATE_DEFINITIONS)) expect({ agent, pin: resolved(pin(agent)).pin }).toEqual({ agent, pin: expect.stringMatching(/^anthropic\/claude-/) });
	});

	it("README own-models example resolves every gate agent to its assigned value", async () => {
		const example = await readmeExample("Choose your own review models");
		expect(await ownModelsProblems(example)).toEqual([]);
		const overrides = Object.values((Bun.YAML.parse(example) as MemberConfig).task?.agentModelOverrides ?? {}).map(String);
		expect(overrides.some(value => value.startsWith("@"))).toBe(true);
		expect(overrides.some(value => /^[^@/]+\/[^/]+:[a-z]+$/.test(value))).toBe(true);

		const broken: [auditor: string, problem: RegExp][] = [
			["", /^auditor: no entry$/],
			['    auditor: "@nobody"\n', /^auditor: .*modelRoles\.nobody/],
			["    auditor:\n      - openai-codex/gpt-6.1-sol:high\n", /^auditor: .*task\.agentModelOverrides\.auditor/],
		];
		for (const [auditor, problem] of broken) {
			const changed = example.replace(/^ {4}auditor:.*\n/m, auditor);
			expect(changed).not.toBe(example);
			expect(await ownModelsProblems(changed)).toEqual([expect.stringMatching(problem)]);
		}
	});

	it("resolvePin with a source reads only that source", async () => {
		const root = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), "reviewer-pin-source-")));
		roots.push(root);
		const marker = path.join(root, "omp-ran");
		const bin = path.join(root, "bin");
		await Bun.write(path.join(bin, "omp"), `#!/bin/sh\necho "$@" >> '${marker}'\nexit 70\n`);
		await fs.chmod(path.join(bin, "omp"), 0o755);
		const agentsDir = path.join(root, "agents");
		const definition = await Bun.file(path.join(AGENTS, "architecture-oracle.md")).text();
		await Bun.write(path.join(agentsDir, "architecture-oracle.md"), definition.replace(/^model:.*$/m, "model: anthropic/claude-fable-5-2:high"));
		const settings: Record<string, unknown> = {
			"task.agentModelOverrides": { auditor: "@review", "blocker-verifier": "@verify" },
			modelRoles: { review: "anthropic/claude-opus-5-5:high" },
		};
		const source = { readSetting: (key: string) => settings[key], agentsDir };
		const savedPath = process.env.PATH;
		process.env.PATH = bin;
		let unset: unknown;
		try {
			expect(resolvePin("auditor", source)).toEqual({
				agent: "auditor",
				pin: "anthropic/claude-opus-5-5:high",
				model: "claude-opus-5-5",
				effort: "high",
				source: ["task.agentModelOverrides.auditor", "modelRoles.review"],
			});
			expect(resolvePin("architecture-oracle", source)).toMatchObject({
				pin: "anthropic/claude-fable-5-2:high",
				source: [path.join(agentsDir, "architecture-oracle.md")],
			});
			try {
				resolvePin("blocker-verifier", source);
			} catch (error) {
				unset = error;
			}
		} finally {
			if (savedPath === undefined) delete process.env.PATH;
			else process.env.PATH = savedPath;
		}
		expect(await fs.exists(marker)).toBe(false);
		expect(unset).toBeInstanceOf(PinError);
		const { pin } = await deployed({ overrides: settings["task.agentModelOverrides"] as Record<string, unknown>, roles: settings.modelRoles as Record<string, unknown> });
		expect(pin("blocker-verifier").stderr).toBe(`reviewer-pin: blocker-verifier: ${(unset as Error).message}\n`);
	});
});
