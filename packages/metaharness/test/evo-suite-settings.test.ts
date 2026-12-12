import { describe, expect, it } from "bun:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { harborRunnerArgs } from "../src/launch-args";
import { executorConfigHash, mergeOverlayConfig, stageAgentOverlay } from "../src/evo/overlay";
import { canonicalSuiteJson, parseSuiteManifest, suiteHash } from "../src/evo/suites";

const BASE = {
	id: "s3-advisor",
	split: "search",
	benchmark: "harbor",
	dataset: "terminal-bench@2.0",
	include: ["a", "b"],
	attempts: 2,
	timeoutMultiplier: 1,
	model: "onara/x/m",
	thinking: "medium",
	environment: "docker",
	platform: "linux/arm64",
	minPairedTasks: 2,
	minAttemptsPerTask: 1,
	concurrency: 2,
};
/** Hash the unchanged code produced for BASE with task hashes null; stored suites re-hash against this on load. */
const PINNED_NO_SETTINGS_HASH = "4a1740e4d3bcc3c86f2d8a183434c1948c5c62c3214e050f8cdd726870f02d11";
const SETTINGS = { "modelRoles.advisor": "x/y:medium", enabledModels: ["a/b", "x/y"], "advisor.enabled": true };

describe("suite settings", () => {
	it("keeps the hash of a manifest without settings byte-identical", () => {
		const manifest = parseSuiteManifest(BASE);
		expect(canonicalSuiteJson(manifest)).not.toContain("settings");
		expect(suiteHash(manifest, null)).toBe(PINNED_NO_SETTINGS_HASH);
	});
	it("includes settings in the identity, independent of key order", () => {
		const a = parseSuiteManifest({ ...BASE, settings: SETTINGS });
		const b = parseSuiteManifest({
			...BASE,
			settings: { "advisor.enabled": true, enabledModels: ["a/b", "x/y"], "modelRoles.advisor": "x/y:medium" },
		});
		expect(a.settings).toEqual(SETTINGS);
		expect(suiteHash(a, null)).toBe(suiteHash(b, null));
		expect(suiteHash(a, null)).not.toBe(PINNED_NO_SETTINGS_HASH);
	});
	it("rejects malformed settings", () => {
		for (const settings of [
			{},
			[],
			"x",
			null,
			{ "bad key": 1 },
			{ "a..b": 1 },
			{ "1a": 1 },
			{ a: undefined },
			{ a: () => 1 },
		]) {
			expect(() => parseSuiteManifest({ ...BASE, settings })).toThrow();
		}
	});
});

describe("launch argv", () => {
	it("emits sorted JSON-encoded --setting entries", () => {
		const argv = harborRunnerArgs(
			{ model: "m/x", settings: { b: "1", a: true, "c.d": ["x"] } },
			{ jobsDir: "/tmp/j", jobName: "j", dataset: "terminal-bench@2.0" },
		);
		const pairs: string[] = [];
		argv.forEach((v, i) => {
			if (v === "--setting") pairs.push(argv[i + 1]);
		});
		expect(pairs).toEqual(["a=true", 'b="1"', 'c.d=["x"]']);
	});
});

describe("overlay with suite settings", () => {
	const spec = { model: "onara/x/m", thinking: "medium", webSearch: false, findTool: false };
	it("pins advisor over the executor roles and widens enabledModels", () => {
		const yaml = mergeOverlayConfig(null, { ...spec, settings: SETTINGS });
		const tree = Bun.YAML.parse(yaml) as { modelRoles: Record<string, string>; enabledModels: string[] };
		expect(tree.modelRoles.advisor).toBe("x/y:medium");
		expect(tree.modelRoles.default).toBe("onara/x/m:medium");
		expect(tree.enabledModels).toEqual(["a/b", "x/y"]);
	});
	it("changes the executor hash, and launch fields agree with the staged overlay", async () => {
		expect(executorConfigHash({ ...spec, settings: SETTINGS })).not.toBe(
			executorConfigHash({ ...spec, settings: {} }),
		);
		const root = fs.mkdtempSync(path.join(os.tmpdir(), "suite-settings-"));
		try {
			const cfgDir = path.join(root, "cfg");
			fs.mkdirSync(cfgDir);
			fs.writeFileSync(path.join(cfgDir, "config.yml"), "theme: dark\n");
			const models = path.join(root, "models.yml");
			fs.writeFileSync(models, "providers: {}\n");
			const modelsHash = new Bun.CryptoHasher("sha256").update(fs.readFileSync(models)).digest("hex");
			const stage = (settings: Record<string, unknown>) =>
				stageAgentOverlay({
					variantConfigDir: cfgDir,
					dest: path.join(root, `dest-${Object.keys(settings).length}`),
					spec: { ...spec, settings },
					modelsYaml: models,
					expectedModelsYamlHash: modelsHash,
				});
			const staged = await stage(SETTINGS);
			expect(staged.executorConfigHash).toBe(executorConfigHash({ ...spec, settings: SETTINGS }));
			expect((await stage({})).executorConfigHash).not.toBe(staged.executorConfigHash);
		} finally {
			fs.rmSync(root, { recursive: true, force: true });
		}
	});
});

describe("suite keepSession", () => {
	it("accepts true and false, rejects non-booleans", () => {
		expect(parseSuiteManifest({ ...BASE, keepSession: true }).keepSession).toBe(true);
		expect(parseSuiteManifest({ ...BASE, keepSession: false }).keepSession).toBeUndefined();
		for (const keepSession of ["true", 1, null, {}]) {
			expect(() => parseSuiteManifest({ ...BASE, keepSession })).toThrow();
		}
	});
	it("keeps the hash of absent/false manifests byte-identical and changes it for true, after settings", () => {
		expect(suiteHash(parseSuiteManifest({ ...BASE, keepSession: false }), null)).toBe(PINNED_NO_SETTINGS_HASH);
		const on = parseSuiteManifest({ ...BASE, settings: SETTINGS, keepSession: true });
		expect(suiteHash(on, null)).not.toBe(suiteHash(parseSuiteManifest({ ...BASE, settings: SETTINGS }), null));
		expect(canonicalSuiteJson(on).endsWith('["keepSession",true]]')).toBe(true);
		expect(canonicalSuiteJson(on).indexOf('"settings"')).toBeLessThan(
			canonicalSuiteJson(on).indexOf('"keepSession"'),
		);
	});
	it("emits --keep-session in launch argv only when set", () => {
		const base = { jobsDir: "/tmp/j", jobName: "j", dataset: "terminal-bench@2.0" };
		expect(harborRunnerArgs({ model: "m/x", keepSession: true }, base)).toContain("--keep-session");
		expect(harborRunnerArgs({ model: "m/x" }, base)).not.toContain("--keep-session");
	});
});
