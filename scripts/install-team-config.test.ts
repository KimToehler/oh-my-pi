import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import { getSupportedEfforts } from "@oh-my-pi/pi-catalog/model-thinking";
import { getBundledModels } from "@oh-my-pi/pi-catalog/models";
import {
	expandRoleAlias,
	normalizeModelPatternList,
	resolveEffectiveAgentModelSelection,
} from "@oh-my-pi/pi-coding-agent/config/model-resolver";
import { MAX_THINKING_SUFFIX_OPTIONS, parseModelString } from "@oh-my-pi/pi-coding-agent/config/model-selector";
import { getBundledAgent } from "@oh-my-pi/pi-coding-agent/task/agents";
import { discoverAgents } from "@oh-my-pi/pi-coding-agent/task/discovery";
import { __saveDirsForTests, isEnoent, parseFrontmatter, setAgentDir, TempDir } from "@oh-my-pi/pi-utils";
import { resolvePin } from "../team-config/agent/skills/review-work/scripts/reviewer-pin.mjs";
import {
	type InstallOptions,
	type InstallReport,
	installTeamConfig,
	runInstall,
	teamConfigTargets,
} from "./install-team-config";
import { checkShippedSettingReferences } from "./team-config-settings";

const dirs: TempDir[] = [];
afterEach(async () => {
	await Promise.all(dirs.splice(0).map(dir => dir.remove()));
});

const REPO_DIR = path.join(import.meta.dir, "..");
/** Where the checkout keeps omp's built-in plan-reviewer definition, and where the installer puts it. */
const BUILT_IN = "packages/coding-agent/src/prompts/agents/plan-reviewer.md";
const INSTALLED = "agents/plan-reviewer.md";

function builtInDefinition(model: string, body = "body"): string {
	return `---\nname: plan-reviewer\ndescription: reviews plans\nmodel: ${model}\n---\n${body}\n`;
}

interface Fixture {
	repoDir: string;
	agentDir: string;
	/** The checkout's built-in plan-reviewer definition. */
	builtIn: string;
	install: (extra?: Partial<InstallOptions>) => Promise<InstallReport>;
	/** Path of a file below the checkout's `team-config/`. */
	repo: (rel: string) => string;
	/** Path of a file in the agent dir. */
	agent: (rel: string) => string;
	read: (file: string) => Promise<string>;
}

/** A fixture checkout with `files` below `team-config/` and a small built-in plan-reviewer definition. */
async function setup(files: Record<string, string>): Promise<Fixture> {
	const tmp = await TempDir.create("team-config-");
	dirs.push(tmp);
	const repoDir = path.join(tmp.path(), "repo");
	const agentDir = path.join(tmp.path(), "agent");
	await fs.mkdir(path.join(repoDir, "team-config", "agent"), { recursive: true });
	for (const [rel, content] of Object.entries(files)) await Bun.write(path.join(repoDir, "team-config", rel), content);
	const builtIn = path.join(repoDir, BUILT_IN);
	await Bun.write(builtIn, builtInDefinition("openai-codex/gpt-6.1-sol:high"));
	let run = 0;
	const install = (extra?: Partial<InstallOptions>) =>
		installTeamConfig({ repoDir, agentDir, timestamp: `t${++run}`, ...extra });
	const repo = (rel: string) => path.join(repoDir, "team-config", rel);
	const agent = (rel: string) => path.join(agentDir, rel);
	const read = (file: string) => Bun.file(file).text();
	return { repoDir, agentDir, builtIn, install, repo, agent, read };
}

describe("installTeamConfig", () => {
	test("seeds once and never overwrites the user's copy", async () => {
		const t = await setup({ "seed/config.yml": "team: 1\n" });
		expect((await t.install()).seeded).toEqual(["config.yml"]);
		await Bun.write(t.agent("config.yml"), "mine: 1\n");
		await Bun.write(t.repo("seed/config.yml"), "team: 2\n");
		expect((await t.install()).seeded).toEqual([]);
		expect(await t.read(t.agent("config.yml"))).toBe("mine: 1\n");
	});

	test("updates a managed file it wrote without a backup, but backs up a local edit first", async () => {
		const t = await setup({ "agent/rules/a.md": "v1\n" });
		await t.install();
		await Bun.write(t.repo("agent/rules/a.md"), "v2\n");
		const clean = await t.install();
		expect(clean.updated).toEqual(["rules/a.md"]);
		expect(clean.backupDir).toBeUndefined();

		await Bun.write(t.agent("rules/a.md"), "local edit\n");
		await Bun.write(t.repo("agent/rules/a.md"), "v3\n");
		const edited = await t.install();
		expect(await t.read(t.agent("rules/a.md"))).toBe("v3\n");
		expect(await t.read(path.join(edited.backupDir!, "rules/a.md"))).toBe("local edit\n");
	});

	test("backs up a same-named file that predates the manifest", async () => {
		const t = await setup({ "agent/AGENTS.md": "team\n" });
		await Bun.write(t.agent("AGENTS.md"), "personal\n");
		const report = await t.install();
		expect(await t.read(t.agent("AGENTS.md"))).toBe("team\n");
		expect(await t.read(path.join(report.backupDir!, "AGENTS.md"))).toBe("personal\n");
	});

	test("manifest handles files named like Object.prototype members", async () => {
		const t = await setup({ "agent/constructor": "c\n", "agent/__proto__": "p\n", "agent/keep.md": "k\n" });
		await t.install();
		expect(await t.read(t.agent("constructor"))).toBe("c\n");
		expect(await t.read(t.agent("__proto__"))).toBe("p\n");
		const manifestFile = t.agent(".team-config-manifest.json");
		const parsed = JSON.parse(await t.read(manifestFile)) as { files: Record<string, unknown> };
		expect(Object.hasOwn(parsed.files, "constructor")).toBe(true);
		expect(Object.hasOwn(parsed.files, "__proto__")).toBe(true);

		await fs.rm(t.repo("agent/constructor"));
		await fs.rm(t.repo("agent/__proto__"));
		const report = await t.install();
		expect(report.removed.sort()).toEqual(["__proto__", "constructor"]);
		expect(await Bun.file(t.agent("constructor")).exists()).toBe(false);
		expect(await Bun.file(t.agent("__proto__")).exists()).toBe(false);
		const after = JSON.parse(await t.read(manifestFile)) as { files: Record<string, unknown> };
		expect(Object.hasOwn(after.files, "constructor")).toBe(false);
		expect(Object.hasOwn(after.files, "__proto__")).toBe(false);
		expect(Object.hasOwn(after.files, "keep.md")).toBe(true);
	});

	test("removes files that left the repo, keeps local edits in backup, and leaves unmanaged files alone", async () => {
		const t = await setup({
			"agent/skills/old/SKILL.md": "old\n",
			"agent/rules/gone.md": "gone\n",
			"agent/rules/keep.md": "keep\n",
		});
		await Bun.write(t.agent("rules/mine.md"), "mine\n");
		await t.install();
		await Bun.write(t.agent("rules/gone.md"), "edited\n");
		await fs.rm(t.repo("agent/skills"), { recursive: true });
		await fs.rm(t.repo("agent/rules/gone.md"));

		const report = await t.install();
		expect(report.removed).toEqual(["rules/gone.md", "skills/old/SKILL.md"]);
		await expect(fs.stat(t.agent("skills"))).rejects.toThrow("ENOENT");
		expect(await t.read(path.join(report.backupDir!, "rules/gone.md"))).toBe("edited\n");
		expect(await t.read(t.agent("rules/mine.md"))).toBe("mine\n");
		expect(await t.read(t.agent("rules/keep.md"))).toBe("keep\n");
	});

	test("keeps the executable bit of shipped scripts", async () => {
		const t = await setup({ "agent/skills/s/run.sh": "#!/bin/sh\n" });
		await fs.chmod(t.repo("agent/skills/s/run.sh"), 0o755);
		await t.install();
		expect((await fs.stat(t.agent("skills/s/run.sh"))).mode & 0o111).not.toBe(0);
	});

	test("never touches pre-existing files that look like temp files", async () => {
		const t = await setup({ "agent/rules/a.md": "v1\n" });
		await Bun.write(t.agent("rules/a.md.team-config-tmp"), "sentinel-1");
		await Bun.write(t.agent(".team-config-manifest.json.tmp"), "sentinel-2");
		await t.install();
		expect(await t.read(t.agent("rules/a.md"))).toBe("v1\n");
		expect(await t.read(t.agent("rules/a.md.team-config-tmp"))).toBe("sentinel-1");
		expect(await t.read(t.agent(".team-config-manifest.json.tmp"))).toBe("sentinel-2");
	});

	test("rejects a symlinked parent directory without changing anything", async () => {
		const t = await setup({ "agent/rules/a.md": "team\n", "agent/AGENTS.md": "team\n" });
		const outside = path.join(path.dirname(t.agentDir), "outside");
		await Bun.write(path.join(outside, "a.md"), "outside\n");
		await fs.mkdir(t.agentDir, { recursive: true });
		await fs.symlink(outside, t.agent("rules"));
		await expect(t.install()).rejects.toThrow(t.agent("rules"));
		expect(await fs.readdir(outside)).toEqual(["a.md"]);
		expect(await t.read(path.join(outside, "a.md"))).toBe("outside\n");
		expect((await fs.readdir(t.agentDir)).sort()).toEqual(["rules"]);
	});

	test("replaces a symlinked target with a regular file and moves the link into the backup", async () => {
		const t = await setup({ "agent/AGENTS.md": "team\n" });
		const outsideFile = path.join(path.dirname(t.agentDir), "outside.md");
		await Bun.write(outsideFile, "outside\n");
		await fs.mkdir(t.agentDir, { recursive: true });
		await fs.symlink(outsideFile, t.agent("AGENTS.md"));
		const report = await t.install();
		expect((await fs.lstat(t.agent("AGENTS.md"))).isFile()).toBe(true);
		expect(await t.read(t.agent("AGENTS.md"))).toBe("team\n");
		expect(await t.read(outsideFile)).toBe("outside\n");
		expect((await fs.lstat(path.join(report.backupDir!, "AGENTS.md"))).isSymbolicLink()).toBe(true);
	});

	test("installs through a symlinked agent dir", async () => {
		const t = await setup({ "agent/rules/a.md": "team\n" });
		const real = path.join(path.dirname(t.agentDir), "real-agent");
		await fs.mkdir(real, { recursive: true });
		await fs.symlink(real, t.agentDir);
		await t.install();
		expect(await t.read(path.join(real, "rules/a.md"))).toBe("team\n");
	});

	test("rejects when the managed source root disappears and keeps installed files", async () => {
		const t = await setup({ "agent/rules/a.md": "team\n" });
		await t.install();
		await fs.rm(t.repo("agent"), { recursive: true });
		await expect(t.install()).rejects.toThrow("ENOENT");
		expect(await t.read(t.agent("rules/a.md"))).toBe("team\n");
	});

	test("rejects on an unreadable nested source dir without removing anything", async () => {
		const t = await setup({ "agent/rules/a.md": "team\n", "agent/old.md": "old\n" });
		await t.install();
		await fs.rm(t.repo("agent/old.md"));
		await fs.chmod(t.repo("agent/rules"), 0o000);
		try {
			await expect(t.install()).rejects.toThrow();
		} finally {
			await fs.chmod(t.repo("agent/rules"), 0o755);
		}
		expect(await t.read(t.agent("old.md"))).toBe("old\n");
		expect(await t.read(t.agent("rules/a.md"))).toBe("team\n");
	});

	test("rejects a managed source file replaced by a symlink and keeps installed files", async () => {
		const t = await setup({ "agent/rules/a.md": "team\n", "agent/b.md": "b\n", "agent/other.md": "other\n" });
		await t.install();
		await fs.rm(t.repo("agent/rules/a.md"));
		await fs.symlink(t.repo("agent/other.md"), t.repo("agent/rules/a.md"));
		await expect(t.install()).rejects.toThrow(
			`Unsupported entry in team config source (symlink): ${t.repo("agent/rules/a.md")}`,
		);
		expect(await t.read(t.agent("rules/a.md"))).toBe("team\n");
		expect(await t.read(t.agent("b.md"))).toBe("b\n");
		expect(await t.read(t.agent("other.md"))).toBe("other\n");
	});

	test("rejects a managed source directory replaced by a symlink and keeps its files installed", async () => {
		const t = await setup({ "agent/rules/a.md": "team\n", "agent/real/x.md": "x\n" });
		await t.install();
		await fs.rm(t.repo("agent/rules"), { recursive: true });
		await fs.symlink(t.repo("agent/real"), t.repo("agent/rules"));
		await expect(t.install()).rejects.toThrow(
			`Unsupported entry in team config source (symlink): ${t.repo("agent/rules")}`,
		);
		expect(await t.read(t.agent("rules/a.md"))).toBe("team\n");
		expect(await t.read(t.agent("real/x.md"))).toBe("x\n");
	});

	test("rejects a symlink named like an Object.prototype member (only exact listed names are skipped)", async () => {
		const t = await setup({ "agent/a.md": "a\n" });
		await fs.symlink(t.repo("agent/a.md"), t.repo("agent/constructor"));
		await expect(t.install()).rejects.toThrow(
			`Unsupported entry in team config source (symlink): ${t.repo("agent/constructor")}`,
		);
		await expect(fs.lstat(t.agent("a.md"))).rejects.toThrow("ENOENT");
	});

	test("rejects a symlink under seed/", async () => {
		const t = await setup({ "seed/config.yml": "team: 1\n", "agent/a.md": "a\n" });
		await fs.symlink(t.repo("seed/config.yml"), t.repo("seed/link.yml"));
		await expect(t.install()).rejects.toThrow(
			`Unsupported entry in team config source (symlink): ${t.repo("seed/link.yml")}`,
		);
		await expect(fs.lstat(t.agent("a.md"))).rejects.toThrow("ENOENT");
	});

	test("rejects a managed source root replaced by a symlink and keeps installed files", async () => {
		const t = await setup({ "agent/rules/a.md": "team\n" });
		await t.install();
		const manifestBefore = await t.read(t.agent(".team-config-manifest.json"));
		const empty = path.join(path.dirname(t.agentDir), "empty-source");
		await fs.mkdir(empty, { recursive: true });
		await fs.rm(t.repo("agent"), { recursive: true });
		await fs.symlink(empty, t.repo("agent"));
		await expect(t.install()).rejects.toThrow(t.repo("agent"));
		expect(await t.read(t.agent("rules/a.md"))).toBe("team\n");
		expect(await t.read(t.agent(".team-config-manifest.json"))).toBe(manifestBefore);
	});

	test("rejects a symlinked seed root without seeding", async () => {
		const t = await setup({ "agent/a.md": "a\n" });
		const real = path.join(path.dirname(t.agentDir), "real-seed");
		await Bun.write(path.join(real, "config.yml"), "team: 1\n");
		await fs.symlink(real, t.repo("seed"));
		await expect(t.install()).rejects.toThrow(t.repo("seed"));
		await expect(fs.lstat(t.agent("config.yml"))).rejects.toThrow("ENOENT");
	});

	test("never overwrites a pre-existing backup file that shares the run's timestamp", async () => {
		const t = await setup({ "agent/rules/a.md": "v1\n" });
		await t.install();
		const sentinel = t.agent("backups/team-config-t2/rules/a.md");
		await Bun.write(sentinel, "sentinel\n");
		await Bun.write(t.agent("rules/a.md"), "local edit\n");
		const report = await t.install();
		expect(await t.read(sentinel)).toBe("sentinel\n");
		expect(report.backupDir).not.toBe(t.agent("backups/team-config-t2"));
		expect(await t.read(path.join(report.backupDir!, "rules/a.md"))).toBe("local edit\n");
	});

	test("does not write through a symlink planted at the backup leaf", async () => {
		const t = await setup({ "agent/AGENTS.md": "team\n" });
		await t.install();
		const outsideFile = path.join(path.dirname(t.agentDir), "outside.md");
		await Bun.write(outsideFile, "outside\n");
		await fs.mkdir(t.agent("backups/team-config-t2"), { recursive: true });
		await fs.symlink(outsideFile, t.agent("backups/team-config-t2/AGENTS.md"));
		await Bun.write(t.agent("AGENTS.md"), "local edit\n");
		const report = await t.install();
		expect(await t.read(outsideFile)).toBe("outside\n");
		expect(await t.read(path.join(report.backupDir!, "AGENTS.md"))).toBe("local edit\n");
	});

	test("does not write through a symlink planted at the run's backup dir", async () => {
		const t = await setup({ "agent/AGENTS.md": "team\n" });
		await t.install();
		const outside = path.join(path.dirname(t.agentDir), "outside");
		await fs.mkdir(outside, { recursive: true });
		await fs.mkdir(t.agent("backups"), { recursive: true });
		await fs.symlink(outside, t.agent("backups/team-config-t2"));
		await Bun.write(t.agent("AGENTS.md"), "local edit\n");
		const report = await t.install();
		expect(await fs.readdir(outside)).toEqual([]);
		expect(await t.read(path.join(report.backupDir!, "AGENTS.md"))).toBe("local edit\n");
	});

	test("rejects a symlinked backups dir before changing anything, even when no backup is needed", async () => {
		const t = await setup({ "agent/rules/a.md": "team\n" });
		const outside = path.join(path.dirname(t.agentDir), "outside");
		await fs.mkdir(outside, { recursive: true });
		await fs.mkdir(t.agentDir, { recursive: true });
		await fs.symlink(outside, t.agent("backups"));
		await expect(t.install()).rejects.toThrow(t.agent("backups"));
		expect(await fs.readdir(outside)).toEqual([]);
		expect((await fs.readdir(t.agentDir)).sort()).toEqual(["backups"]);
	});

	test("installs a mode-only change without backup and restores a locally removed exec bit", async () => {
		const t = await setup({ "agent/skills/s/run.sh": "#!/bin/sh\n" });
		await t.install();
		expect((await fs.stat(t.agent("skills/s/run.sh"))).mode & 0o111).toBe(0);
		await fs.chmod(t.repo("agent/skills/s/run.sh"), 0o755);
		const gained = await t.install();
		expect(gained.updated).toEqual(["skills/s/run.sh"]);
		expect(gained.backupDir).toBeUndefined();
		expect((await fs.stat(t.agent("skills/s/run.sh"))).mode & 0o777).toBe(0o755);

		await fs.chmod(t.agent("skills/s/run.sh"), 0o644);
		const restored = await t.install();
		expect(restored.updated).toEqual(["skills/s/run.sh"]);
		expect(restored.backupDir).toBeUndefined();
		expect((await fs.stat(t.agent("skills/s/run.sh"))).mode & 0o777).toBe(0o755);

		const settled = await t.install();
		expect(settled.updated).toEqual([]);
	});

	test("installs the bytes it hashed even when the source changes before apply", async () => {
		const t = await setup({ "agent/AGENTS.md": "v1\n" });
		await t.install({ beforeApply: () => Bun.write(t.repo("agent/AGENTS.md"), "v2\n").then(() => {}) });
		expect(await t.read(t.agent("AGENTS.md"))).toBe("v1\n");
		const manifest = await Bun.file(t.agent(".team-config-manifest.json")).json();
		expect(manifest.files["AGENTS.md"]).toEqual({
			hash: new Bun.CryptoHasher("sha256").update("v1\n").digest("hex"),
		});
	});

	test("aborts instead of overwriting a managed file edited after planning", async () => {
		const t = await setup({ "agent/AGENTS.md": "v1\n" });
		await t.install();
		await Bun.write(t.repo("agent/AGENTS.md"), "v2\n");
		await expect(
			t.install({ beforeApply: () => Bun.write(t.agent("AGENTS.md"), "edited\n").then(() => {}) }),
		).rejects.toThrow(t.agent("AGENTS.md"));
		expect(await t.read(t.agent("AGENTS.md"))).toBe("edited\n");
	});

	test("aborts when a parent directory becomes a symlink after planning", async () => {
		const t = await setup({ "agent/rules/a.md": "v1\n" });
		await t.install();
		await Bun.write(t.repo("agent/rules/a.md"), "v2\n");
		const outside = path.join(path.dirname(t.agentDir), "outside");
		await Bun.write(path.join(outside, "a.md"), "outside\n");
		await expect(
			t.install({
				beforeApply: async () => {
					await fs.rename(t.agent("rules"), path.join(path.dirname(t.agentDir), "moved-rules"));
					await fs.symlink(outside, t.agent("rules"));
				},
			}),
		).rejects.toThrow(t.agent("rules"));
		expect(await fs.readdir(outside)).toEqual(["a.md"]);
		expect(await t.read(path.join(outside, "a.md"))).toBe("outside\n");
	});

	test("aborts when a managed file's mode changes after planning", async () => {
		const t = await setup({ "agent/AGENTS.md": "v1\n" });
		await t.install();
		await Bun.write(t.repo("agent/AGENTS.md"), "v2\n");
		await expect(t.install({ beforeApply: () => fs.chmod(t.agent("AGENTS.md"), 0o600) })).rejects.toThrow(
			t.agent("AGENTS.md"),
		);
		expect(await t.read(t.agent("AGENTS.md"))).toBe("v1\n");
		expect((await fs.stat(t.agent("AGENTS.md"))).mode & 0o777).toBe(0o600);
	});

	test("aborts when a symlink is retargeted after planning", async () => {
		const t = await setup({ "agent/AGENTS.md": "v1\n" });
		const outside = path.join(path.dirname(t.agentDir), "outside");
		await Bun.write(path.join(outside, "one.md"), "one\n");
		await Bun.write(path.join(outside, "two.md"), "two\n");
		await fs.mkdir(t.agentDir, { recursive: true });
		await fs.symlink(path.join(outside, "one.md"), t.agent("AGENTS.md"));
		await expect(
			t.install({
				beforeApply: async () => {
					await fs.rm(t.agent("AGENTS.md"));
					await fs.symlink(path.join(outside, "two.md"), t.agent("AGENTS.md"));
				},
			}),
		).rejects.toThrow(t.agent("AGENTS.md"));
		expect(await fs.readlink(t.agent("AGENTS.md"))).toBe(path.join(outside, "two.md"));
		expect(await t.read(path.join(outside, "one.md"))).toBe("one\n");
		expect(await t.read(path.join(outside, "two.md"))).toBe("two\n");
	});

	test("rejects a symlinked manifest before writing anything", async () => {
		const t = await setup({ "agent/AGENTS.md": "v1\n" });
		const outside = path.join(path.dirname(t.agentDir), "outside.json");
		const linked = '{"version":1,"files":{}}\n';
		await Bun.write(outside, linked);
		await fs.mkdir(t.agentDir, { recursive: true });
		await fs.symlink(outside, t.agent(".team-config-manifest.json"));
		await expect(t.install()).rejects.toThrow(t.agent(".team-config-manifest.json"));
		expect(await fs.readlink(t.agent(".team-config-manifest.json"))).toBe(outside);
		expect(await t.read(outside)).toBe(linked);
		expect(await Bun.file(t.agent("AGENTS.md")).exists()).toBe(false);
	});

	test("final manifest write refuses a manifest changed after planning and keeps its bytes", async () => {
		const t = await setup({ "agent/AGENTS.md": "v1\n" });
		await t.install();
		await Bun.write(t.repo("agent/AGENTS.md"), "v2\n");
		const changed = '{"version":1,"files":{}}\n';
		// A change before apply is caught by the intent write, before any mutation; one during apply, by the final write.
		await expect(
			t.install({ beforeApply: () => Bun.write(t.agent(".team-config-manifest.json"), changed).then(() => {}) }),
		).rejects.toThrow("changed after planning");
		expect(await t.read(t.agent("AGENTS.md"))).toBe("v1\n");
		expect(await t.read(t.agent(".team-config-manifest.json"))).toBe(changed);
		await expect(
			t.install({ afterStep: () => Bun.write(t.agent(".team-config-manifest.json"), changed).then(() => {}) }),
		).rejects.toThrow("manifest was not updated");
		expect(await t.read(t.agent("AGENTS.md"))).toBe("v2\n");
		expect(await t.read(t.agent(".team-config-manifest.json"))).toBe(changed);
	});

	test("surfaces a failed partial manifest write together with the apply error", async () => {
		const t = await setup({ "agent/AGENTS.md": "v1\n", "agent/b.md": "v1\n" });
		await t.install();
		await Bun.write(t.repo("agent/AGENTS.md"), "v2\n");
		await Bun.write(t.repo("agent/b.md"), "v2\n");
		const changed = '{"version":1,"files":{}}\n';
		// AGENTS.md is applied first (so the partial manifest is due); the b.md edit then aborts the apply; the manifest change makes the partial write's recheck fail too.
		const failure = await t
			.install({
				afterStep: async rel => {
					if (rel !== "AGENTS.md") return;
					await Bun.write(t.agent("b.md"), "edited\n");
					await Bun.write(t.agent(".team-config-manifest.json"), changed);
				},
			})
			.then(
				() => undefined,
				err => err as unknown,
			);
		expect(failure).toBeInstanceOf(AggregateError);
		const [original, writeErr] = (failure as AggregateError).errors as Error[];
		expect(original.message).toContain(t.agent("b.md"));
		expect(writeErr.message).toContain(t.agent(".team-config-manifest.json"));
		expect((failure as Error).message.startsWith(original.message)).toBe(true);
		expect(await t.read(t.agent(".team-config-manifest.json"))).toBe(changed);
	});

	const manifestPath = ".team-config-manifest.json";
	const failOn = (kind: "intent" | "partial" | "final") => async (got: string) => {
		if (got === kind) throw new Error(`injected ${kind} manifest write failure`);
	};

	test("a failed final manifest write leaves the touched path adopted, so a later edit back to the old bytes is backed up", async () => {
		const t = await setup({ "agent/AGENTS.md": "v1\n" });
		await t.install();
		await Bun.write(t.repo("agent/AGENTS.md"), "v2\n");
		await expect(t.install({ writeManifestHook: failOn("final") })).rejects.toThrow("injected final");
		expect(await t.read(t.agent("AGENTS.md"))).toBe("v2\n");

		await Bun.write(t.agent("AGENTS.md"), "v1\n");
		await Bun.write(t.repo("agent/AGENTS.md"), "v3\n");
		const report = await t.install();
		expect(await t.read(t.agent("AGENTS.md"))).toBe("v3\n");
		expect(await t.read(path.join(report.backupDir!, "AGENTS.md"))).toBe("v1\n");
	});

	test("a failed partial manifest write leaves the touched path adopted, so a later edit back to the old bytes is backed up", async () => {
		const t = await setup({ "agent/a.md": "v1\n", "agent/b.md": "v1\n" });
		await t.install();
		await Bun.write(t.repo("agent/a.md"), "v2\n");
		await Bun.write(t.repo("agent/b.md"), "v2\n");
		const failure = await t
			.install({
				writeManifestHook: failOn("partial"),
				afterStep: async rel => {
					if (rel === "a.md") throw new Error("abort mid-apply");
				},
			})
			.then(
				() => undefined,
				err => err as unknown,
			);
		expect(failure).toBeInstanceOf(AggregateError);
		expect(await t.read(t.agent("a.md"))).toBe("v2\n");
		expect(await t.read(t.agent("b.md"))).toBe("v1\n");

		await Bun.write(t.agent("a.md"), "v1\n");
		await Bun.write(t.repo("agent/a.md"), "v3\n");
		const report = await t.install();
		expect(await t.read(t.agent("a.md"))).toBe("v3\n");
		expect(await t.read(path.join(report.backupDir!, "a.md"))).toBe("v1\n");
	});

	test("a successful partial manifest keeps written paths adopted, so a later edit is backed up", async () => {
		const t = await setup({ "agent/a.md": "v1\n", "agent/b.md": "v1\n" });
		await t.install();
		await Bun.write(t.repo("agent/a.md"), "v2\n");
		await Bun.write(t.repo("agent/b.md"), "v2\n");
		await expect(
			t.install({
				afterStep: async rel => {
					if (rel === "a.md") throw new Error("abort mid-apply");
				},
			}),
		).rejects.toThrow("abort mid-apply");
		const entry = (await Bun.file(t.agent(manifestPath)).json()).files["a.md"];
		expect(entry.adopted).toBe(true);
		expect(entry.hash).toBe(new Bun.CryptoHasher("sha256").update("v2\n").digest("hex"));

		await Bun.write(t.agent("a.md"), "user edit\n");
		await Bun.write(t.repo("agent/a.md"), "v3\n");
		const report = await t.install();
		expect(await t.read(t.agent("a.md"))).toBe("v3\n");
		expect(await t.read(path.join(report.backupDir!, "a.md"))).toBe("user edit\n");
	});

	test("a partial manifest keeps a removed path adopted; only the final manifest drops it", async () => {
		const t = await setup({ "agent/a.md": "v1\n", "agent/b.md": "v1\n" });
		await t.install();
		await fs.rm(t.repo("agent/a.md"));
		await Bun.write(t.repo("agent/b.md"), "v2\n");
		await expect(
			t.install({
				afterStep: async rel => {
					if (rel === "a.md") throw new Error("abort mid-apply");
				},
			}),
		).rejects.toThrow("abort mid-apply");
		expect(await Bun.file(t.agent("a.md")).exists()).toBe(false);
		const partial = (await Bun.file(t.agent(manifestPath)).json()).files["a.md"];
		expect(partial.adopted).toBe(true);

		await t.install();
		expect((await Bun.file(t.agent(manifestPath)).json()).files["a.md"]).toBeUndefined();
		expect(await t.read(t.agent("b.md"))).toBe("v2\n");
	});

	test("a failed intent manifest write aborts before any mutation", async () => {
		const t = await setup({ "agent/AGENTS.md": "v1\n", "agent/old.md": "old\n" });
		await t.install();
		const before = await t.read(t.agent(manifestPath));
		await Bun.write(t.repo("agent/AGENTS.md"), "v2\n");
		await fs.rm(t.repo("agent/old.md"));
		await expect(t.install({ writeManifestHook: failOn("intent") })).rejects.toThrow("injected intent");
		expect(await t.read(t.agent("AGENTS.md"))).toBe("v1\n");
		expect(await t.read(t.agent("old.md"))).toBe("old\n");
		expect(await t.read(t.agent(manifestPath))).toBe(before);
		expect(await fs.readdir(t.agentDir)).not.toContain("backups");
	});

	test("backs up an adopted file once, then treats it as owned", async () => {
		const t = await setup({ "agent/AGENTS.md": "orig\n" });
		await Bun.write(t.agent("AGENTS.md"), "orig\n");
		const adopt = await t.install();
		expect(adopt.backupDir).toBeUndefined();
		expect((await Bun.file(t.agent(".team-config-manifest.json")).json()).files["AGENTS.md"].adopted).toBe(true);

		await Bun.write(t.repo("agent/AGENTS.md"), "v2\n");
		const second = await t.install();
		expect(await t.read(t.agent("AGENTS.md"))).toBe("v2\n");
		expect(await t.read(path.join(second.backupDir!, "AGENTS.md"))).toBe("orig\n");

		await Bun.write(t.repo("agent/AGENTS.md"), "v3\n");
		const third = await t.install();
		expect(await t.read(t.agent("AGENTS.md"))).toBe("v3\n");
		expect(third.backupDir).toBeUndefined();
	});

	test("moves an adopted file into the backup when it leaves the repo", async () => {
		const t = await setup({ "agent/AGENTS.md": "orig\n", "agent/b.md": "b\n" });
		await Bun.write(t.agent("b.md"), "b\n");
		await t.install();
		await fs.rm(t.repo("agent/b.md"));
		const report = await t.install();
		expect(report.removed).toEqual(["b.md"]);
		expect(await t.read(path.join(report.backupDir!, "b.md"))).toBe("b\n");
		expect(await Bun.file(t.agent("b.md")).exists()).toBe(false);
	});

	test("reads a version 1 manifest as adopted and rewrites it as version 2", async () => {
		const t = await setup({ "agent/AGENTS.md": "v1\n" });
		await fs.mkdir(t.agentDir, { recursive: true });
		await Bun.write(t.agent("AGENTS.md"), "v1\n");
		const sha = new Bun.CryptoHasher("sha256").update("v1\n").digest("hex");
		await Bun.write(
			t.agent(".team-config-manifest.json"),
			JSON.stringify({ version: 1, files: { "AGENTS.md": sha } }),
		);
		await Bun.write(t.repo("agent/AGENTS.md"), "v2\n");
		const report = await t.install();
		expect(await t.read(path.join(report.backupDir!, "AGENTS.md"))).toBe("v1\n");
		const manifest = await Bun.file(t.agent(".team-config-manifest.json")).json();
		expect(manifest.version).toBe(2);
		expect(manifest.files["AGENTS.md"].adopted).toBeUndefined();
	});

	test("loads a version 1 manifest shaped like a real one (tabs, trailing newline)", async () => {
		const t = await setup({ "agent/AGENTS.md": "v1\n" });
		await fs.mkdir(t.agentDir, { recursive: true });
		await Bun.write(t.agent("AGENTS.md"), "v1\n");
		const sha = new Bun.CryptoHasher("sha256").update("v1\n").digest("hex");
		await Bun.write(
			t.agent(".team-config-manifest.json"),
			`{\n\t"version": 1,\n\t"files": {\n\t\t"AGENTS.md": "${sha}"\n\t}\n}\n`,
		);
		const report = await t.install();
		expect(report.updated).toEqual([]);
		expect((await Bun.file(t.agent(".team-config-manifest.json")).json()).version).toBe(2);
	});

	describe("strict manifest schema", () => {
		const sha = new Bun.CryptoHasher("sha256").update("v1\n").digest("hex");
		const cases: Array<[string, unknown]> = [
			["a duplicated top-level files member", `{"version":2,"files":{"AGENTS.md":{"hash":"${sha}"}},"files":{}}`],
			[
				"a duplicated file entry key",
				`{"version":2,"files":{"AGENTS.md":{"hash":"${sha}"},"AGENTS.md":{"hash":"${sha}"}}}`,
			],
			[
				"an escaped-equivalent duplicate member",
				`{"version":2,"files":{"AGENTS.md":{"hash":"${sha}"}},"\\u0066iles":{}}`,
			],
			["a duplicated entry hash member", `{"version":2,"files":{"AGENTS.md":{"hash":"${sha}","hash":"${sha}"}}}`],
			["an extra top-level key", { version: 2, files: {}, extra: 1 }],
			["an extra top-level key in a version 1 manifest", { version: 1, files: {}, extra: 1 }],
			["an extra entry key", { version: 2, files: { "AGENTS.md": { hash: sha, note: "x" } } }],
			["a non-hex hash", { version: 2, files: { "AGENTS.md": { hash: "not-a-hash" } } }],
			["a non-hex version 1 hash", { version: 1, files: { "AGENTS.md": "zz" } }],
			["a non-true adopted flag", { version: 2, files: { "AGENTS.md": { hash: sha, adopted: false } } }],
		];
		for (const [name, manifest] of cases) {
			test(`rejects ${name} naming the manifest and leaves the agent dir unchanged`, async () => {
				const t = await setup({ "agent/AGENTS.md": "v2\n", "agent/b.md": "b\n" });
				await fs.mkdir(t.agentDir, { recursive: true });
				await Bun.write(t.agent("AGENTS.md"), "v1\n");
				const manifestFile = t.agent(".team-config-manifest.json");
				await Bun.write(
					manifestFile,
					typeof manifest === "string" ? manifest : JSON.stringify(manifest, null, "\t"),
				);
				const snapshot = async () =>
					Promise.all(
						(await fs.readdir(t.agentDir, { recursive: true })).sort().map(async rel => {
							const stat = await fs.stat(t.agent(rel));
							return [rel, stat.isFile() ? await t.read(t.agent(rel)) : "<dir>"];
						}),
					);
				const before = await snapshot();
				await expect(t.install()).rejects.toThrow(manifestFile);
				expect(await snapshot()).toEqual(before);
			});
		}
	});

	test("leaves no manifest or managed file when a fresh install aborts before its first step", async () => {
		const t = await setup({ "agent/rules/a.md": "team\n" });
		const outside = path.join(path.dirname(t.agentDir), "outside");
		await Bun.write(path.join(outside, "keep.md"), "outside\n");
		await expect(
			t.install({
				beforeApply: async () => {
					await fs.symlink(outside, t.agent("rules"));
				},
			}),
		).rejects.toThrow(t.agent("rules"));
		expect(await Bun.file(t.agent(".team-config-manifest.json")).exists()).toBe(false);
		expect(await fs.readdir(outside)).toEqual(["keep.md"]);
		expect(await t.read(path.join(outside, "keep.md"))).toBe("outside\n");
	});

	test("treats a local edit that later matches the source as adopted, so the next update backs it up", async () => {
		const t = await setup({ "agent/AGENTS.md": "v1\n" });
		await t.install();
		await Bun.write(t.agent("AGENTS.md"), "v2\n");
		await Bun.write(t.repo("agent/AGENTS.md"), "v2\n");
		expect((await t.install()).backupDir).toBeUndefined();
		await Bun.write(t.repo("agent/AGENTS.md"), "v3\n");
		const report = await t.install();
		expect(await t.read(t.agent("AGENTS.md"))).toBe("v3\n");
		expect(await t.read(path.join(report.backupDir!, "AGENTS.md"))).toBe("v2\n");
	});

	for (const target of ["run dir", "backups root"] as const) {
		test(`rechecks the backup location before every backup: ${target} swapped for a symlink between two backups`, async () => {
			const t = await setup({ "agent/a.md": "a1\n", "agent/b.md": "b1\n" });
			await t.install();
			await Bun.write(t.agent("a.md"), "a local\n");
			await Bun.write(t.agent("b.md"), "b local\n");
			await Bun.write(t.repo("agent/a.md"), "a2\n");
			await Bun.write(t.repo("agent/b.md"), "b2\n");
			const outside = path.join(path.dirname(t.agentDir), "outside");
			await fs.mkdir(outside, { recursive: true });
			await expect(
				t.install({
					afterStep: async rel => {
						if (rel !== "a.md") return;
						const root = t.agent("backups");
						const [run] = await fs.readdir(root);
						if (target === "run dir") {
							await fs.rename(path.join(root, run), path.join(root, "moved"));
							await fs.symlink(outside, path.join(root, run));
						} else {
							await fs.rename(root, t.agent("backups-moved"));
							await fs.symlink(outside, root);
							await fs.mkdir(path.join(outside, run));
						}
					},
				}),
			).rejects.toThrow(/symlink/);
			const leaked =
				target === "run dir"
					? await fs.readdir(outside)
					: await fs.readdir(path.join(outside, (await fs.readdir(outside))[0]));
			expect(leaked).toEqual([]);
		});
	}

	describe("plan-directory notice", () => {
		async function withUserConfig(content: string) {
			const t = await setup({ "seed/config.yml": "team: 1\n" });
			await Bun.write(t.agent("config.yml"), content);
			return t;
		}

		test("plan-directory notice: names the file, key and value for a .omo plans dir and leaves bytes unchanged", async () => {
			const content = "plan:\n  autosave: true\n  autosaveDir: .omo/plans\n";
			const t = await withUserConfig(content);
			const report = await t.install();
			expect(report.notices).toHaveLength(1);
			const [notice] = report.notices;
			expect(notice).toContain(path.join(await fs.realpath(t.agentDir), "config.yml"));
			expect(notice).toContain("plan.autosaveDir");
			expect(notice).toContain(".omo/plans");
			expect(notice).toContain(".omp/plans");
			expect(await t.read(t.agent("config.yml"))).toBe(content);
		});

		test("plan-directory notice: none for docs/plans", async () => {
			const t = await withUserConfig("plan:\n  autosaveDir: docs/plans\n");
			expect((await t.install()).notices).toEqual([]);
		});

		test("plan-directory notice: none when the key is absent", async () => {
			const t = await withUserConfig("plan:\n  autosave: true\n");
			expect((await t.install()).notices).toEqual([]);
		});

		test("plan-directory notice: invalid YAML gives no notice, install completes, bytes unchanged", async () => {
			const content = "plan: [unterminated\n  autosaveDir: .omo/plans\n";
			const t = await withUserConfig(content);
			const report = await t.install();
			expect(report.notices).toEqual([]);
			expect(await t.read(t.agent("config.yml"))).toBe(content);
		});
	});
});

describe("teamConfigTargets", () => {
	test("adds the default agent dir and only profiles that already carry the team config, each once", async () => {
		const tmp = await TempDir.create("team-config-targets-");
		dirs.push(tmp);
		const root = tmp.path();
		const manifest = (dir: string) => Bun.write(path.join(root, dir, ".team-config-manifest.json"), "{}");
		await manifest("agent");
		await manifest("profiles/prp/agent");
		await manifest("profiles/active/agent");
		await fs.mkdir(path.join(root, "profiles", "plain", "agent"), { recursive: true });
		await manifest("profiles/Bad Name/agent");
		await fs.mkdir(path.join(root, "profiles", "dirmanifest", "agent", ".team-config-manifest.json"), {
			recursive: true,
		});

		const primary = path.join(root, "profiles", "active", "agent");
		expect(await teamConfigTargets(primary, root)).toEqual([
			primary,
			path.join(root, "agent"),
			path.join(root, "profiles", "prp", "agent"),
		]);
	});
});

const BUILT_IN_PROVIDERS = ["anthropic", "openai-codex"];

interface SeededModelConfig {
	modelRoles?: Record<string, string>;
	retry?: { fallbackChains?: Record<string, string[]> };
	modelProviderOrder?: string[];
	enabledModels?: string[];
	compaction?: { modelThresholds?: Record<string, number> };
	task?: { agentModelOverrides?: Record<string, string> };
}

async function agentDefinitions(dir: string): Promise<string[]> {
	try {
		return (await fs.readdir(dir)).filter(name => name.endsWith(".md")).sort();
	} catch (err) {
		if (isEnoent(err)) return [];
		throw err;
	}
}

/**
 * Every model selector an installed agent dir names outside the built-in providers, as `<where>: <selector>`.
 * Role references (`@review`) are expanded through the seeded `modelRoles`, so a role that points at
 * another provider is reported at every reference.
 */
async function nonBuiltInSelectors(agentDir: string, repoDir: string): Promise<string[]> {
	const config = Bun.YAML.parse(await Bun.file(path.join(agentDir, "config.yml")).text()) as SeededModelConfig;
	const roles = config.modelRoles ?? {};
	const lookup = { getModelRole: (role: string) => roles[role] };
	const found: string[] = [];
	const check = (where: string, selector: string) => {
		for (const pattern of normalizeModelPatternList(selector)) {
			const resolved = expandRoleAlias(pattern, lookup);
			if (!BUILT_IN_PROVIDERS.some(provider => resolved.startsWith(`${provider}/`)))
				found.push(`${where}: ${pattern}`);
		}
	};
	for (const [role, selector] of Object.entries(roles)) check(`modelRoles.${role}`, selector);
	for (const [from, chain] of Object.entries(config.retry?.fallbackChains ?? {})) {
		check("retry.fallbackChains", from);
		for (const to of chain) check(`retry.fallbackChains.${from}`, to);
	}
	for (const pattern of config.enabledModels ?? []) check("enabledModels", pattern);
	for (const key of Object.keys(config.compaction?.modelThresholds ?? {})) check("compaction.modelThresholds", key);
	for (const [agent, selector] of Object.entries(config.task?.agentModelOverrides ?? {})) {
		check(`task.agentModelOverrides.${agent}`, selector);
	}
	for (const provider of config.modelProviderOrder ?? []) {
		if (!BUILT_IN_PROVIDERS.includes(provider)) found.push(`modelProviderOrder: ${provider}`);
	}
	for (const [label, dir] of [
		["agents", path.join(agentDir, "agents")],
		[".omp/agents", path.join(repoDir, ".omp", "agents")],
	]) {
		for (const name of await agentDefinitions(dir)) {
			const { frontmatter } = parseFrontmatter(await Bun.file(path.join(dir, name)).text());
			const model = frontmatter.model;
			if (model !== undefined) check(`${label}/${name}`, Array.isArray(model) ? model.join(",") : String(model));
		}
	}
	return found;
}

describe("team config providers", () => {
	test("seed and agent definitions name only built-in providers", async () => {
		const tmp = await TempDir.create("team-config-providers-");
		dirs.push(tmp);
		const repoDir = path.join(import.meta.dir, "..");
		const agentDir = tmp.path();
		const report = await installTeamConfig({ repoDir, agentDir, timestamp: "t1" });
		expect(await nonBuiltInSelectors(agentDir, repoDir)).toEqual([]);
		expect(report.seeded).toEqual(["config.yml"]);
	});

	test("provider check reports router routes behind literal pins and role references", async () => {
		const tmp = await TempDir.create("team-config-providers-");
		dirs.push(tmp);
		const agentDir = path.join(tmp.path(), "agent");
		const files: Record<string, string> = {
			"config.yml": "modelRoles:\n  default: anthropic/claude-opus-5-5:high\n  review: router/cx/gpt-6.1-sol\n",
			"agents/by-role.md": '---\nname: by-role\nmodel: "@review"\n---\nbody\n',
			"agents/literal.md": "---\nname: literal\nmodel: router/cc/claude-fable-5-2:high\n---\nbody\n",
			"agents/native.md": "---\nname: native\nmodel: anthropic/claude-fable-5-2:high\n---\nbody\n",
		};
		for (const [rel, content] of Object.entries(files)) await Bun.write(path.join(agentDir, rel), content);
		expect(await nonBuiltInSelectors(agentDir, path.join(tmp.path(), "repo"))).toEqual([
			"modelRoles.review: router/cx/gpt-6.1-sol",
			"agents/by-role.md: @review",
			"agents/literal.md: router/cc/claude-fable-5-2:high",
		]);
	});
});

/** Why `selector` is not one `provider/model` with an effort (`effort` when given), or undefined when it is. */
function pinProblem(selector: unknown, effort?: string): string | undefined {
	if (Array.isArray(selector)) return "a list, not one model";
	const patterns = normalizeModelPatternList(String(selector ?? ""));
	if (patterns.length === 0) return "no model";
	if (patterns.length > 1) return "several models";
	const pattern = String(patterns[0]);
	if (pattern.startsWith("@")) return `role reference ${pattern}`;
	const parsed = parseModelString(pattern, MAX_THINKING_SUFFIX_OPTIONS);
	if (!parsed) return `no provider in ${pattern}`;
	const level = EFFORTS.find(known => known === parsed.thinkingLevel);
	if (!level) return `no effort in ${pattern}`;
	if (effort && level !== effort) return `effort ${level}, not ${effort}`;
	return undefined;
}

/** Every pin of an installed agent dir that breaks its spec's rule, as `<setting>: <problem>`; the rules name no model. */
async function shippedPinProblems(agentDir: string): Promise<string[]> {
	const config = Bun.YAML.parse(await Bun.file(path.join(agentDir, "config.yml")).text()) as SeededModelConfig;
	const [oracle, reviewer] = await Promise.all(
		["architecture-oracle.md", "plan-reviewer.md"].map(
			async name => parseFrontmatter(await Bun.file(path.join(agentDir, "agents", name)).text()).frontmatter,
		),
	);
	const tools = Array.isArray(oracle.tools) ? oracle.tools.join(", ") : String(oracle.tools);
	const override = config.task?.agentModelOverrides?.["plan-reviewer"];
	const checks: [setting: string, problem: string | undefined][] = [
		["plan-reviewer.md model", pinProblem(reviewer.model)],
		["task.agentModelOverrides.plan-reviewer", override === undefined ? undefined : `seed sets ${override}`],
		["modelRoles.default", pinProblem(config.modelRoles?.default, "medium")],
		["modelRoles.slow", pinProblem(config.modelRoles?.slow, "xhigh")],
		["modelRoles.plan", pinProblem(config.modelRoles?.plan, "xhigh")],
		["architecture-oracle.md model", pinProblem(oracle.model)],
		["architecture-oracle.md tools", tools === "read, grep, glob" ? undefined : tools || "no tools"],
	];
	return checks.flatMap(([setting, problem]) => (problem ? [`${setting}: ${problem}`] : []));
}

describe("shipped pins", () => {
	test("the shipped plan-reviewer, architecture-oracle and role pins follow the rules", async () => {
		const tmp = await TempDir.create("team-config-pins-");
		dirs.push(tmp);
		await installTeamConfig({ repoDir: path.join(import.meta.dir, ".."), agentDir: tmp.path(), timestamp: "t1" });
		expect(await shippedPinProblems(tmp.path())).toEqual([]);
	});

	/** Pins that follow the rules on models the team config does not ship; each case breaks one of them. */
	const valid = {
		reviewer: "model: anthropic/claude-next:low",
		overrides: "auditor: a/b:high",
		default: "openai-codex/gpt-next:medium",
		slow: "openai-codex/gpt-next:xhigh",
		plan: "anthropic/claude-next:xhigh",
		model: "model: openai-codex/gpt-next:max",
		tools: "read, grep, glob",
	};
	const REVIEWER = "plan-reviewer.md model";
	const cases: [name: string, change: Partial<typeof valid>, problems: string[]][] = [
		["accepts every role and agent on another model with the efforts kept", {}, []],
		["reports plan-reviewer without a model", { reviewer: "color: blue" }, [`${REVIEWER}: no model`]],
		[
			"reports plan-reviewer on a role reference",
			{ reviewer: 'model: "@advisor"' },
			[`${REVIEWER}: role reference @advisor`],
		],
		[
			"reports plan-reviewer with several models",
			{ reviewer: "model: a/b:high, a/c:high" },
			[`${REVIEWER}: several models`],
		],
		[
			"reports plan-reviewer with a one-entry list",
			{ reviewer: "model:\n  - a/b:high" },
			[`${REVIEWER}: a list, not one model`],
		],
		["reports plan-reviewer without an effort", { reviewer: "model: a/b" }, [`${REVIEWER}: no effort in a/b`]],
		[
			"reports a seed that overrides plan-reviewer",
			{ overrides: "plan-reviewer: a/b:high" },
			["task.agentModelOverrides.plan-reviewer: seed sets a/b:high"],
		],
		[
			"reports architecture-oracle without a model",
			{ model: "color: blue" },
			["architecture-oracle.md model: no model"],
		],
		[
			"reports architecture-oracle on a role reference",
			{ model: 'model: "@deep:high"' },
			["architecture-oracle.md model: role reference @deep:high"],
		],
		[
			"reports architecture-oracle with several models",
			{ model: "model: a/b:high, a/c:high" },
			["architecture-oracle.md model: several models"],
		],
		[
			"reports architecture-oracle with a one-entry list",
			{ model: "model:\n  - a/b:high" },
			["architecture-oracle.md model: a list, not one model"],
		],
		[
			"reports architecture-oracle without an effort",
			{ model: "model: a/b" },
			["architecture-oracle.md model: no effort in a/b"],
		],
		[
			"reports architecture-oracle with an editing tool",
			{ tools: "read, grep, glob, edit" },
			["architecture-oracle.md tools: read, grep, glob, edit"],
		],
		[
			"reports architecture-oracle with an empty tool list",
			{ tools: "[]" },
			["architecture-oracle.md tools: no tools"],
		],
		[
			"reports architecture-oracle with an empty tools string",
			{ tools: '""' },
			["architecture-oracle.md tools: no tools"],
		],
		["reports the default role at high", { default: "a/b:high" }, ["modelRoles.default: effort high, not medium"]],
		["reports the default role without an effort", { default: "a/b" }, ["modelRoles.default: no effort in a/b"]],
		["reports the slow role below xhigh", { slow: "a/b:high" }, ["modelRoles.slow: effort high, not xhigh"]],
		["reports the plan role above xhigh", { plan: "a/b:max" }, ["modelRoles.plan: effort max, not xhigh"]],
		["reports a role on a role reference", { slow: '"@plan"' }, ["modelRoles.slow: role reference @plan"]],
	];
	for (const [name, change, problems] of cases) {
		test(name, async () => {
			const tmp = await TempDir.create("team-config-pins-");
			dirs.push(tmp);
			const pins = { ...valid, ...change };
			await Bun.write(
				path.join(tmp.path(), "config.yml"),
				`modelRoles:\n  default: ${pins.default}\n  slow: ${pins.slow}\n  plan: ${pins.plan}\ntask:\n  agentModelOverrides:\n    ${pins.overrides}\n`,
			);
			await Bun.write(
				path.join(tmp.path(), "agents", "plan-reviewer.md"),
				`---\nname: plan-reviewer\n${pins.reviewer}\n---\nbody\n`,
			);
			await Bun.write(
				path.join(tmp.path(), "agents", "architecture-oracle.md"),
				`---\nname: architecture-oracle\ntools: ${pins.tools}\n${pins.model}\n---\nbody\n`,
			);
			expect(await shippedPinProblems(tmp.path())).toEqual(problems);
		});
	}
});

/** Every file under `dir` (recursive, manifest included) with its bytes as base64; empty when `dir` is missing. */
async function snapshot(dir: string): Promise<Record<string, string>> {
	const files: Record<string, string> = {};
	let entries: string[];
	try {
		entries = await fs.readdir(dir, { recursive: true });
	} catch (err) {
		if (isEnoent(err)) return files;
		throw err;
	}
	for (const rel of entries.sort()) {
		const file = path.join(dir, rel);
		if ((await fs.lstat(file)).isFile()) files[rel] = Buffer.from(await fs.readFile(file)).toString("base64");
	}
	return files;
}

/** The message the install fails with; fails the test when it succeeds. */
async function refusal(install: () => Promise<unknown>): Promise<string> {
	try {
		await install();
	} catch (err) {
		return err instanceof Error ? err.message : String(err);
	}
	throw new Error("install succeeded");
}

const UNKNOWN = "openai-codex/gpt-6.1-sool";
const KNOWN = "anthropic/claude-opus-5-5";
const EFFORTS = ["minimal", "low", "medium", "high", "xhigh", "max"] as const;

/** A bundled model with one effort it supports and one it does not, chosen from the current catalog. */
function modelWithUnsupportedEffort(): {
	selector: string;
	supported: string;
	unsupported: string;
	efforts: readonly string[];
} {
	for (const provider of BUILT_IN_PROVIDERS) {
		for (const model of getBundledModels(provider)) {
			const efforts = getSupportedEfforts(model);
			const unsupported = EFFORTS.find(effort => !efforts.includes(effort));
			if (efforts.length > 0 && unsupported)
				return { selector: `${provider}/${model.id}`, supported: efforts[0], unsupported, efforts };
		}
	}
	throw new Error("no bundled model lacks an effort");
}

describe("shipped model selectors", () => {
	for (const [source, files, named] of [
		[
			"a modelRoles value",
			{ "seed/config.yml": `modelRoles:\n  review: ${UNKNOWN}:high\n` },
			`seed/config.yml modelRoles.review: ${UNKNOWN}:high`,
		],
		[
			"a task.agentModelOverrides value",
			{ "seed/config.yml": `task:\n  agentModelOverrides:\n    auditor: ${UNKNOWN}\n` },
			`seed/config.yml task.agentModelOverrides.auditor: ${UNKNOWN}`,
		],
		[
			"a retry.fallbackChains key",
			{ "seed/config.yml": `retry:\n  fallbackChains:\n    ${UNKNOWN}:\n      - ${KNOWN}\n` },
			`seed/config.yml retry.fallbackChains: ${UNKNOWN}`,
		],
		[
			"a retry.fallbackChains entry",
			{ "seed/config.yml": `retry:\n  fallbackChains:\n    ${KNOWN}:\n      - ${UNKNOWN}\n` },
			`seed/config.yml retry.fallbackChains.${KNOWN}: ${UNKNOWN}`,
		],
		[
			"an agent model string",
			{ "agent/agents/a.md": `---\nname: a\nmodel: ${UNKNOWN}:high\n---\nbody\n` },
			`agent/agents/a.md model: ${UNKNOWN}:high`,
		],
		[
			"a comma-list agent model",
			{ "agent/agents/a.md": `---\nname: a\nmodel: ${KNOWN}, ${UNKNOWN}\n---\nbody\n` },
			`agent/agents/a.md model: ${UNKNOWN}`,
		],
		[
			"a YAML-list agent model",
			{ "agent/agents/a.md": `---\nname: a\nmodel:\n  - ${KNOWN}\n  - ${UNKNOWN}\n---\nbody\n` },
			`agent/agents/a.md model: ${UNKNOWN}`,
		],
	] as const) {
		test(`refuses an unknown model in every selector source: ${source}`, async () => {
			const t = await setup(files);
			const message = await refusal(() => t.install());
			expect(message).toContain(`${named}: unknown model`);
			expect(await fs.exists(t.agentDir)).toBe(false);
		});
	}

	test("refuses an effort the model does not support, naming the supported efforts", async () => {
		const { selector, supported, unsupported, efforts } = modelWithUnsupportedEffort();
		const t = await setup({
			"seed/config.yml": `modelRoles:\n  deep: ${selector}:${supported}\n`,
			"agent/agents/literal.md": `---\nname: literal\nmodel: ${selector}:${unsupported}\n---\nbody\n`,
			"agent/agents/alias.md": `---\nname: alias\nmodel: "@deep:${unsupported}"\n---\nbody\n`,
		});
		const message = await refusal(() => t.install());
		const reason = `effort "${unsupported}" not supported by ${selector} (supports: ${efforts.join(", ")})`;
		expect(message).toContain(`agent/agents/literal.md model: ${selector}:${unsupported}: ${reason}`);
		expect(message).toContain(
			`agent/agents/alias.md model: @deep:${unsupported}: ${selector}:${unsupported}: ${reason}`,
		);
		expect(message).not.toContain("modelRoles.deep:");
		expect(await fs.exists(t.agentDir)).toBe(false);
	});

	test("refuses an unset role and a role cycle", async () => {
		const t = await setup({
			"seed/config.yml":
				'modelRoles:\n  a: "@b"\n  b: "@a"\ntask:\n  agentModelOverrides:\n    reviewer: "@review"\n',
		});
		const message = await refusal(() => t.install());
		expect(message).toContain(
			"seed/config.yml task.agentModelOverrides.reviewer: @review: modelRoles.review is not set",
		);
		expect(message).toMatch(/seed\/config\.yml modelRoles\.a: @b: roles form a cycle through modelRoles\.[ab]/);
		expect(await fs.exists(t.agentDir)).toBe(false);
	});

	test("refuses a value that names no model, and every alias to it", async () => {
		const t = await setup({
			"seed/config.yml":
				'modelRoles:\n  none: []\n  blank: "  "\n  comma: ","\ntask:\n  agentModelOverrides:\n    reviewer: "@none"\n    auditor: "@blank:high"\n    scout: []\n',
			"agent/agents/a.md": '---\nname: a\nmodel: " "\n---\nbody\n',
		});
		const message = await refusal(() => t.install());
		for (const line of [
			"seed/config.yml modelRoles.none: []: names no model",
			'seed/config.yml modelRoles.blank: "  ": names no model',
			'seed/config.yml modelRoles.comma: ",": names no model',
			"seed/config.yml task.agentModelOverrides.reviewer: @none: modelRoles.none names no model",
			"seed/config.yml task.agentModelOverrides.auditor: @blank:high: modelRoles.blank names no model",
			"seed/config.yml task.agentModelOverrides.scout: []: names no model",
			'agent/agents/a.md model: " ": names no model',
		])
			expect(message).toContain(line);
		expect(await fs.exists(t.agentDir)).toBe(false);
	});

	test("passes an empty fallback chain", async () => {
		const t = await setup({ "seed/config.yml": `retry:\n  fallbackChains:\n    ${KNOWN}: []\n` });
		await t.install();
		expect(await fs.exists(t.agent("config.yml"))).toBe(true);
	});

	test("refuses a selector without a provider", async () => {
		const t = await setup({ "agent/agents/a.md": "---\nname: a\nmodel: gpt-6.1-sol:high\n---\nbody\n" });
		expect(await refusal(() => t.install())).toContain("agent/agents/a.md model: gpt-6.1-sol:high: no provider");
		expect(await fs.exists(t.agentDir)).toBe(false);
	});

	test("names every failing selector in one error", async () => {
		const t = await setup({
			"seed/config.yml": `modelRoles:\n  review: ${UNKNOWN}\n`,
			"agent/agents/a.md": "---\nname: a\nmodel: gpt-6.1-sol\n---\nbody\n",
			"agent/agents/b.md": `---\nname: b\nmodel: "@missing"\n---\nbody\n`,
		});
		const message = await refusal(() => t.install());
		expect(message).toContain(`seed/config.yml modelRoles.review: ${UNKNOWN}: unknown model`);
		expect(message).toContain("agent/agents/a.md model: gpt-6.1-sol: no provider");
		expect(message).toContain("agent/agents/b.md model: @missing: modelRoles.missing is not set");
	});

	test("a failing check with profiles leaves every target byte-identical", async () => {
		const t = await setup({
			"seed/config.yml": `modelRoles:\n  review: ${KNOWN}:high\n`,
			"agent/agents/a.md": `---\nname: a\nmodel: "@review"\n---\nbody\n`,
			"agent/rules/r.md": "rule\n",
		});
		const profileDir = path.join(path.dirname(t.agentDir), "profiles", "p", "agent");
		const targets = [t.agentDir, profileDir];
		await runInstall({ repoDir: t.repoDir, targets, timestamp: "t0" });
		await Bun.write(t.agent("rules/r.md"), "local edit\n");
		const before = await Promise.all(targets.map(snapshot));
		await Bun.write(t.repo("agent/rules/r.md"), "rule 2\n");
		await Bun.write(t.repo("agent/agents/a.md"), `---\nname: a\nmodel: ${UNKNOWN}:high\n---\nbody\n`);
		const message = await refusal(() => runInstall({ repoDir: t.repoDir, targets, timestamp: "t1" }));
		expect(message).toContain(`agent/agents/a.md model: ${UNKNOWN}:high: unknown model`);
		expect(await Promise.all(targets.map(snapshot))).toEqual(before);
	});
});

describe("shipped setting references", () => {
	test("refuses a removed setting name in an omp config command and a cfg:// path", async () => {
		const t = await setup({
			"agent/skills/s/SKILL.md":
				"# S\n\nRun `omp config get computer.backgroundFallback` first.\nThen read `cfg://computer.backgroundFallback`.\n",
		});
		const message = await refusal(() => t.install());
		expect(message).toContain(
			"agent/skills/s/SKILL.md:3 omp config get computer.backgroundFallback: unknown setting",
		);
		expect(message).toContain(
			"agent/skills/s/SKILL.md:4 cfg://computer.backgroundFallback: Unknown setting: computer.backgroundFallback",
		);
		expect(await fs.exists(t.agentDir)).toBe(false);
	});

	test("refuses a value the setting does not accept, with omp's own reason", async () => {
		const t = await setup({
			"agent/rules/r.md":
				"Needs `computer.takeover: takeover`.\nRun `omp config set computer.enabled maybe`.\nRun `omp config set wait.idleTimeout banana`.\n",
		});
		const message = await refusal(() => t.install());
		expect(message).toContain(
			"agent/rules/r.md:1 computer.takeover: takeover: Invalid value: takeover. Valid values: fallback, foreground, always, refuse",
		);
		expect(message).toContain(
			"agent/rules/r.md:2 omp config set computer.enabled maybe: Invalid boolean value: maybe",
		);
		expect(message).toContain(
			'agent/rules/r.md:3 omp config set wait.idleTimeout banana: wait.idleTimeout takes ladder, none, or a duration such as 90s, 30m or 1h30m, got "banana"',
		);
		expect(await fs.exists(t.agentDir)).toBe(false);
	});

	test("judges a quoted omp config set value without its shell quotes", async () => {
		const t = await setup({
			"agent/rules/r.md": [
				"Run `omp config set computer.enabled 'true'`.",
				'Run `omp config set computer.enabled "false"`.',
				"Run `omp config set computer.enabled 'maybe'`.",
				"Run `omp config set computer.enabled 'true false'`.",
				"Run `omp config set computer.enabled 'true`.",
				`Run \`omp config set computer.enabled '"true"'\`.`,
				`Run \`omp config set computer.enabled "'true'"\`.`,
				"",
			].join("\n"),
		});
		const message = await refusal(() => t.install());
		expect(message).not.toContain("agent/rules/r.md:1 ");
		expect(message).not.toContain("agent/rules/r.md:2 ");
		expect(message).toContain(
			"agent/rules/r.md:3 omp config set computer.enabled 'maybe': Invalid boolean value: maybe",
		);
		expect(message).toContain(
			"agent/rules/r.md:4 omp config set computer.enabled 'true false': Invalid boolean value: true false",
		);
		expect(message).toContain(
			"agent/rules/r.md:5 omp config set computer.enabled 'true: Invalid boolean value: 'true",
		);
		// The shell removes only the outer pair, so omp would receive the inner quotes.
		expect(message).toContain(
			`agent/rules/r.md:6 omp config set computer.enabled '"true"': Invalid boolean value: "true"`,
		);
		expect(message).toContain(
			`agent/rules/r.md:7 omp config set computer.enabled "'true'": Invalid boolean value: 'true'`,
		);
	});

	test("judges the whole cfg:// path, not its longest valid start", async () => {
		const t = await setup({
			"agent/rules/r.md": [
				"Read `cfg://computer.enabled-typo`.",
				"Read cfg://computer/enabled, then (cfg://computer.takeover). Or cfg://computer.enabled: it is short.",
				"Write `cfg://computer.enabled/save`, read `cfg://<key>` and `cfg://computer.enabled?x#y`.",
				"Read `cfg://computer.enabled-`.",
				"Read cfg://computer.enabled- in running text.",
				"Read `cfg://computer.enabled,typo` and `cfg://computer.enabled!`.",
				'Call `read("cfg://computer.enabled")` or **cfg://computer.enabled**, never both!',
				'Call `read("cfg://computer.enabled!")`.',
				"",
			].join("\n"),
		});
		const message = await refusal(() => t.install());
		expect(message).toContain(
			"agent/rules/r.md:1 cfg://computer.enabled-typo: Unknown setting: computer.enabled-typo",
		);
		expect(message).not.toContain("agent/rules/r.md:2 ");
		expect(message).not.toContain("agent/rules/r.md:3 ");
		expect(message).toContain("agent/rules/r.md:4 cfg://computer.enabled-: Unknown setting: computer.enabled-");
		expect(message).toContain("agent/rules/r.md:5 cfg://computer.enabled-: Unknown setting: computer.enabled-");
		expect(message).toContain("agent/rules/r.md:6 cfg://computer.enabled,typo: Unknown setting");
		expect(message).toContain("agent/rules/r.md:6 cfg://computer.enabled!: Unknown setting");
		expect(message).not.toContain("agent/rules/r.md:7 ");
		expect(message).toContain("agent/rules/r.md:8 cfg://computer.enabled!: Unknown setting");
	});

	test("judges the whole key of an omp config command", async () => {
		const t = await setup({
			"agent/rules/r.md": [
				"Run `omp config get computer.enabled-typo`.",
				"Run `omp config set computer.enabled- true`.",
				"Run omp config get computer.enabled, or omp config get computer.takeover.",
				"Run `omp config get <key>` or `omp config set KEY VALUE`.",
				'Run `sh -c "omp config get computer.enabled!"`.',
				"Run omp config set computer.enabled, then restart.",
				"",
			].join("\n"),
		});
		const message = await refusal(() => t.install());
		expect(message).toContain("agent/rules/r.md:1 omp config get computer.enabled-typo: unknown setting");
		expect(message).toContain("agent/rules/r.md:2 omp config set computer.enabled- true: unknown setting");
		expect(message).not.toContain("agent/rules/r.md:3 ");
		expect(message).not.toContain("agent/rules/r.md:4 ");
		expect(message).toContain("agent/rules/r.md:5 omp config get computer.enabled!: unknown setting");
		expect(message).not.toContain("agent/rules/r.md:6 ");
	});

	test("judges a name with what follows it at a colon or a square bracket", async () => {
		const t = await setup({
			"agent/rules/r.md": [
				"Run `omp config get computer.enabled:typo`.",
				"Run `omp config set computer.enabled: true`.",
				"Run `omp config get computer.enabled[0]`.",
				"Read `cfg://computer.enabled[0]`.",
				"Read cfg://computer.enabled[0] in running text.",
				"Read `cfg://computer.enabled:1-5` and `cfg://computer:raw`.",
				"Two ways to run omp config get computer.enabled: by hand or [omp config get computer.enabled].",
				"See [cfg://computer.enabled](cfg://computer.enabled) and [omp config get computer.enabled](x.md).",
				"Run omp config set computer.enabled: it needs a value.",
				"",
			].join("\n"),
		});
		const message = await refusal(() => t.install());
		expect(message).toContain("agent/rules/r.md:1 omp config get computer.enabled:typo: unknown setting");
		expect(message).toContain("agent/rules/r.md:2 omp config set computer.enabled: true: unknown setting");
		expect(message).toContain("agent/rules/r.md:3 omp config get computer.enabled[0]: unknown setting");
		expect(message).toContain("agent/rules/r.md:4 cfg://computer.enabled[0]: Unknown setting: computer.enabled[0]");
		expect(message).toContain("agent/rules/r.md:5 cfg://computer.enabled[0]: Unknown setting: computer.enabled[0]");
		// A `cfg://` path may carry a line selector of `read`; the other lines only stand next to a name.
		for (const line of [6, 7, 8, 9]) expect(message).not.toContain(`agent/rules/r.md:${line} `);
	});

	test("refuses an unknown setting named in prose and passes a known one", async () => {
		const t = await setup({
			"agent/rules/r.md":
				"Needs the setting `computer.backgroundFallback`.\nAnd the settings `computer.enabled` too.\n",
		});
		const message = await refusal(() => t.install());
		expect(message).toContain("agent/rules/r.md:1 computer.backgroundFallback: unknown setting");
		expect(message).not.toContain("agent/rules/r.md:2");
		expect(await fs.exists(t.agentDir)).toBe(false);
	});

	test("passes a cfg:// setting group", async () => {
		const t = await setup({ "agent/skills/s/SKILL.md": "Read `cfg://computer` first.\n" });
		await t.install();
		expect(await t.read(t.agent("skills/s/SKILL.md"))).toBe("Read `cfg://computer` first.\n");
	});

	test("passes names that are not settings", async () => {
		const text = [
			"Call `computer.apps.open` never, and `computer.window(id)` once.",
			"A field `self.lock: Mutex<()>` guards it.",
			"Hide it with `display: none` and reset `usage: { totalTokens: 0 }`.",
			"Run `omp config get KEY` for any key.",
			"",
		].join("\n");
		const t = await setup({ "agent/skills/s/SKILL.md": text });
		await t.install();
		expect(await t.read(t.agent("skills/s/SKILL.md"))).toBe(text);
	});

	test("names every reference problem in one run", async () => {
		const t = await setup({
			"agent/rules/a.md": "Run `omp config get computer.backgroundFallback`.\n",
			"agent/rules/b.md": "Read `cfg://computer.noSuchSetting`.\n",
			"agent/skills/c/SKILL.md": "Needs `computer.enabled: maybe`.\n",
		});
		const message = await refusal(() => t.install());
		expect(message).toContain("agent/rules/a.md:1 omp config get computer.backgroundFallback: unknown setting");
		expect(message).toContain(
			"agent/rules/b.md:1 cfg://computer.noSuchSetting: Unknown setting: computer.noSuchSetting",
		);
		expect(message).toContain("agent/skills/c/SKILL.md:1 computer.enabled: maybe: Invalid boolean value: maybe");
	});

	test("a refused deploy leaves an installed target byte-identical", async () => {
		const t = await setup({ "agent/skills/s/SKILL.md": "Run `omp config get computer.enabled`.\n" });
		await t.install();
		const before = await snapshot(t.agentDir);
		await Bun.write(t.repo("agent/skills/s/SKILL.md"), "Run `omp config get computer.backgroundFallback`.\n");
		const message = await refusal(() => t.install());
		expect(message).toContain(
			"agent/skills/s/SKILL.md:1 omp config get computer.backgroundFallback: unknown setting",
		);
		expect(await snapshot(t.agentDir)).toEqual(before);
	});
});

describe("repository team config", () => {
	test("names only registered omp settings", async () => {
		expect(await checkShippedSettingReferences(path.join(import.meta.dir, ".."))).toEqual([]);
	});
});

describe("built-in plan-reviewer", () => {
	/** The plan-reviewer pin of an installed agent dir, resolved by the gate's own resolver. */
	async function installedPin(agentDir: string): Promise<{ pin: string; source: string[] }> {
		const config = Bun.YAML.parse(await Bun.file(path.join(agentDir, "config.yml")).text()) as SeededModelConfig;
		const settings: Record<string, unknown> = {
			modelRoles: config.modelRoles,
			"task.agentModelOverrides": config.task?.agentModelOverrides,
		};
		return resolvePin("plan-reviewer", {
			readSetting: (key: string) => settings[key],
			agentsDir: path.join(agentDir, "agents"),
		});
	}

	test("a fresh install from the repository is byte-identical to the built-in definition", async () => {
		const tmp = await TempDir.create("team-config-built-in-");
		dirs.push(tmp);
		const agentDir = path.join(tmp.path(), "agent");
		const report = await installTeamConfig({ repoDir: REPO_DIR, agentDir, timestamp: "t1" });
		expect(report.added).toContain(INSTALLED);
		const installed = await fs.readFile(path.join(agentDir, INSTALLED));
		expect(installed.equals(await fs.readFile(path.join(REPO_DIR, BUILT_IN)))).toBe(true);
	});

	test("omp dispatches the installed definition with the built-in tools, output schema and structured flag", async () => {
		const t = await setup({ "seed/config.yml": "setupVersion: 2\n" });
		const definition = await Bun.file(path.join(REPO_DIR, BUILT_IN)).text();
		await Bun.write(t.builtIn, definition.replace(/^model:.*$/m, `model: ${KNOWN}:low`));
		await t.install();
		const home = path.dirname(t.agentDir);
		const restoreDirs = __saveDirsForTests();
		try {
			setAgentDir(t.agentDir);
			const agent = (await discoverAgents(home, home)).agents.find(({ name }) => name === "plan-reviewer");
			const bundled = getBundledAgent("plan-reviewer");
			if (!agent || !bundled) throw new Error("plan-reviewer not found");
			expect(agent.source).toBe("user");
			expect({ tools: agent.tools, output: agent.output, structured: agent.structured }).toEqual({
				tools: bundled.tools,
				output: bundled.output,
				structured: true,
			});
			expect(resolveEffectiveAgentModelSelection({ agentModel: agent.model }).patterns).toEqual([`${KNOWN}:low`]);
		} finally {
			restoreDirs();
		}
	});

	test("a new built-in model reaches an existing installation without touching config.yml", async () => {
		const t = await setup({ "seed/config.yml": "setupVersion: 2\n" });
		await t.install();
		const config = "# mine\nmodelRoles:\n  review: anthropic/claude-opus-5-5:high\n";
		await Bun.write(t.agent("config.yml"), config);
		expect((await installedPin(t.agentDir)).pin).toBe("openai-codex/gpt-6.1-sol:high");

		await Bun.write(t.builtIn, builtInDefinition(`${KNOWN}:low`));
		const report = await t.install();
		expect(report.updated).toEqual([INSTALLED]);
		expect(report.backupDir).toBeUndefined();
		expect(await installedPin(t.agentDir)).toMatchObject({ pin: `${KNOWN}:low`, source: [t.agent(INSTALLED)] });
		expect(await t.read(t.agent("config.yml"))).toBe(config);
	});

	for (const [kind, value, pin] of [
		["model", `${KNOWN}:low`, `${KNOWN}:low`],
		["role", '"@review"', "openai-codex/gpt-6.1-terra:high"],
	] as const) {
		test(`a member's override set to a ${kind} keeps winning after an install`, async () => {
			const t = await setup({ "seed/config.yml": "setupVersion: 2\n" });
			const config = `modelRoles:\n  review: openai-codex/gpt-6.1-terra:high\ntask:\n  agentModelOverrides:\n    plan-reviewer: ${value}\n`;
			await Bun.write(t.agent("config.yml"), config);
			expect((await t.install()).added).toContain(INSTALLED);
			expect((await installedPin(t.agentDir)).pin).toBe(pin);
			expect(await t.read(t.agent("config.yml"))).toBe(config);
		});
	}

	test("a personal definition from before is saved in the run's backup", async () => {
		const t = await setup({});
		await Bun.write(t.agent(INSTALLED), "personal\n");
		const report = await t.install();
		expect(report.updated).toEqual([INSTALLED]);
		expect(await t.read(t.agent(INSTALLED))).toBe(await t.read(t.builtIn));
		expect(await t.read(path.join(report.backupDir ?? "", INSTALLED))).toBe("personal\n");
	});

	test("refuses an unknown model and an unknown setting reference by the built-in file's path", async () => {
		const t = await setup({});
		await Bun.write(
			t.builtIn,
			builtInDefinition(`${UNKNOWN}:high`, "Run `omp config get computer.backgroundFallback`."),
		);
		const message = await refusal(() => t.install());
		expect(message).toContain(`${BUILT_IN} model: ${UNKNOWN}:high: unknown model`);
		expect(message).toContain(`${BUILT_IN}:6 omp config get computer.backgroundFallback: unknown setting`);
		expect(await fs.exists(t.agentDir)).toBe(false);
	});

	const broken: [name: string, named: string, breakIt: (t: Fixture) => Promise<void>][] = [
		["a missing built-in definition", BUILT_IN, t => fs.rm(t.builtIn)],
		[
			"a built-in definition that is a link",
			BUILT_IN,
			async t => {
				const real = path.join(t.repoDir, "real.md");
				await fs.rename(t.builtIn, real);
				await fs.symlink(real, t.builtIn);
			},
		],
		[
			"a second definition in the team config",
			`team-config/agent/${INSTALLED}`,
			async t => {
				await fs.mkdir(t.repo("agent/agents"), { recursive: true });
				await fs.copyFile(t.builtIn, t.repo(`agent/${INSTALLED}`));
			},
		],
	];
	for (const [name, named, breakIt] of broken) {
		test(`refuses ${name} before any write, also for an installed profile`, async () => {
			const t = await setup({ "seed/config.yml": "setupVersion: 2\n", "agent/rules/r.md": "rule\n" });
			const profileDir = path.join(path.dirname(t.agentDir), "profiles", "p", "agent");
			await installTeamConfig({ repoDir: t.repoDir, agentDir: profileDir, timestamp: "t0" });
			const before = await snapshot(profileDir);
			await Bun.write(t.repo("agent/rules/r.md"), "rule 2\n");
			await breakIt(t);
			for (const targets of [[t.agentDir], [profileDir, t.agentDir]]) {
				const message = await refusal(() => runInstall({ repoDir: t.repoDir, targets, timestamp: "t1" }));
				expect(message).toContain(named);
				expect(message).toContain("nothing was installed");
			}
			expect(await fs.exists(t.agentDir)).toBe(false);
			expect(await snapshot(profileDir)).toEqual(before);
		});
	}
});

describe("retired plan-reviewer override", () => {
	const KEY = "task.agentModelOverrides.plan-reviewer";
	/** Both values a team seed ever shipped for the key. */
	const SEEDED = ["onara/cx/gpt-6.1-sol:high", "openai-codex/gpt-6.1-sol:high"];

	/** Installs into an agent dir whose config.yml already holds `content`, which has to survive byte for byte. */
	async function noticesFor(content: string): Promise<{ configPath: string; notices: string[] }> {
		const t = await setup({ "seed/config.yml": "team: 1\n" });
		await Bun.write(t.agent("config.yml"), content);
		const { notices } = await t.install();
		expect(await t.read(t.agent("config.yml"))).toBe(content);
		expect(await t.read(t.agent("agents/plan-reviewer.md"))).toBe(await t.read(t.builtIn));
		return { configPath: path.join(await fs.realpath(t.agentDir), "config.yml"), notices };
	}

	for (const value of SEEDED) {
		test(`names the file, key and value for the seeded ${value}`, async () => {
			const { configPath, notices } = await noticesFor(
				`task:\n  agentModelOverrides:\n    plan-reviewer: ${value} # seeded\n`,
			);
			expect(notices).toHaveLength(1);
			for (const part of [configPath, KEY, value]) expect(notices[0]).toContain(part);
		});
	}

	const silent: [name: string, content: string][] = [
		["a role", 'task:\n  agentModelOverrides:\n    plan-reviewer: "@review"\n'],
		["a model no seed shipped", "task:\n  agentModelOverrides:\n    plan-reviewer: anthropic/claude-opus-5-6:high\n"],
		["an absent key", 'task:\n  agentModelOverrides:\n    reviewer: "@review"\n'],
		["invalid YAML", `task: [unterminated\n  agentModelOverrides:\n    plan-reviewer: ${SEEDED[0]}\n`],
	];
	for (const [name, content] of silent) {
		test(`gives no notice for ${name}`, async () => {
			expect((await noticesFor(content)).notices).toEqual([]);
		});
	}

	test("prints both notices when both retired settings are present", async () => {
		const { notices } = await noticesFor(
			`plan:\n  autosaveDir: .omo/plans\ntask:\n  agentModelOverrides:\n    plan-reviewer: ${SEEDED[1]}\n`,
		);
		expect(notices).toHaveLength(2);
		expect(notices.filter(notice => notice.includes("plan.autosaveDir"))).toHaveLength(1);
		expect(notices.filter(notice => notice.includes(KEY))).toHaveLength(1);
	});

	test("--with-profiles prints the notice only in the section of the profile that holds the value", async () => {
		const tmp = await TempDir.create("team-config-cli-");
		dirs.push(tmp);
		const home = tmp.path();
		const defaultDir = path.join(home, ".omp", "agent");
		const profileDir = path.join(home, ".omp", "profiles", "p", "agent");
		await installTeamConfig({ repoDir: REPO_DIR, agentDir: profileDir, timestamp: "t0" });
		const configPath = path.join(profileDir, "config.yml");
		const config = Bun.YAML.parse(await Bun.file(configPath).text()) as {
			task: { agentModelOverrides: Record<string, string> };
		};
		config.task.agentModelOverrides["plan-reviewer"] = SEEDED[0];
		const content = JSON.stringify(config);
		await Bun.write(configPath, content);
		const result = Bun.spawnSync(
			[process.execPath, path.join(import.meta.dir, "install-team-config.ts"), "--with-profiles"],
			{ cwd: home, env: { HOME: home, PATH: "/usr/bin:/bin" } },
		);
		expect({ exitCode: result.exitCode, stderr: result.stderr.toString() }).toEqual({ exitCode: 0, stderr: "" });
		const blocks = result.stdout.toString().split(/^(?=Team config → )/m);
		const [defaultBlock, profileBlock] = [defaultDir, profileDir].map(dir =>
			blocks.find(block => block.startsWith(`Team config → ${dir}\n`)),
		);
		expect(defaultBlock).toBeDefined();
		expect(defaultBlock).not.toContain("notice:");
		const notices = profileBlock?.split("\n").filter(line => line.startsWith("  notice: ")) ?? [];
		expect(notices).toHaveLength(1);
		for (const part of [path.join(await fs.realpath(profileDir), "config.yml"), KEY, SEEDED[0]])
			expect(notices[0]).toContain(part);
		expect(await Bun.file(configPath).text()).toBe(content);
	});
});

const GATE_DEFINITIONS = {
	"agent/agents/blocker-verifier.md":
		"---\nname: blocker-verifier\nmodel: openai-codex/gpt-6.1-sol:medium\n---\nbody\n",
	"agent/agents/architecture-oracle.md":
		"---\nname: architecture-oracle\nmodel: anthropic/claude-fable-5-2:high\n---\nbody\n",
	"agent/agents/auditor.md": "---\nname: auditor\nmodel: openai-codex/gpt-6.1-sol:high\n---\nbody\n",
};
/** Resolves every gate pin: plan-reviewer through a role, the others through their definitions. */
const GATE_SEED =
	'modelRoles:\n  review: openai-codex/gpt-6.1-terra:high\ntask:\n  agentModelOverrides:\n    plan-reviewer: "@review"\n';

describe("gate pin warnings", () => {
	// Any `omp` the check starts writes the marker and fails, so a process start shows in the marker and in the warnings.
	let marker = "";
	let savedPath: string | undefined;
	beforeEach(async () => {
		const tmp = await TempDir.create("team-config-fake-omp-");
		dirs.push(tmp);
		marker = path.join(tmp.path(), "omp-ran");
		const bin = path.join(tmp.path(), "bin");
		await Bun.write(path.join(bin, "omp"), `#!/bin/sh\necho "$@" >> '${marker}'\nexit 70\n`);
		await fs.chmod(path.join(bin, "omp"), 0o755);
		savedPath = process.env.PATH;
		process.env.PATH = `${bin}${path.delimiter}${savedPath ?? ""}`;
	});
	afterEach(() => {
		if (savedPath === undefined) delete process.env.PATH;
		else process.env.PATH = savedPath;
	});

	const gateSetup = () => setup({ "seed/config.yml": GATE_SEED, ...GATE_DEFINITIONS });

	test("no warning when every pin resolves", async () => {
		const t = await gateSetup();
		const [target] = await runInstall({ repoDir: t.repoDir, targets: [t.agentDir], timestamp: "t1" });
		expect(target.report.seeded).toEqual(["config.yml"]);
		expect(target.warnings).toEqual([]);
		expect(await fs.exists(marker)).toBe(false);
	});

	test("warns naming the unset role and still installs", async () => {
		const t = await gateSetup();
		await Bun.write(
			t.agent("config.yml"),
			'task:\n  agentModelOverrides:\n    plan-reviewer: openai-codex/gpt-6.1-sol:high\n    auditor: "@audit"\n',
		);
		const [target] = await runInstall({ repoDir: t.repoDir, targets: [t.agentDir], timestamp: "t1" });
		expect(target.report.added).toContain("agents/auditor.md");
		expect(target.warnings).toHaveLength(1);
		expect(target.warnings[0]).toStartWith("auditor: ");
		expect(target.warnings[0]).toContain("modelRoles.audit");
	});

	test("judges each target by its own configuration", async () => {
		const t = await gateSetup();
		const profileDir = path.join(path.dirname(t.agentDir), "profiles", "p", "agent");
		await Bun.write(
			path.join(profileDir, "config.yml"),
			'task:\n  agentModelOverrides:\n    plan-reviewer: "@review"\n',
		);
		const [primary, profile] = await runInstall({
			repoDir: t.repoDir,
			targets: [t.agentDir, profileDir],
			timestamp: "t1",
		});
		expect(primary.warnings).toEqual([]);
		expect(profile.warnings).toHaveLength(1);
		expect(profile.warnings[0]).toStartWith("plan-reviewer: ");
		expect(profile.warnings[0]).toContain("modelRoles.review");
	});

	test("reads neither .env nor agent.db and starts no process", async () => {
		const t = await gateSetup();
		const twin = path.join(path.dirname(t.agentDir), "twin");
		const secrets = { ".env": "OMP_TEST_SENTINEL=dotenv\n", "agent.db": "not a database\n" };
		for (const dir of [t.agentDir, twin]) {
			for (const [name, content] of Object.entries(secrets)) {
				await Bun.write(path.join(dir, name), content);
				await fs.chmod(path.join(dir, name), 0o000);
			}
		}
		const [target] = await runInstall({ repoDir: t.repoDir, targets: [t.agentDir], timestamp: "t1" });
		await installTeamConfig({ repoDir: t.repoDir, agentDir: twin, timestamp: "t1" });
		expect(target.warnings).toEqual([]);
		expect(await fs.exists(marker)).toBe(false);
		const list = async (dir: string) => (await fs.readdir(dir, { recursive: true })).sort();
		expect(await list(t.agentDir)).toEqual(await list(twin));
		for (const [name, content] of Object.entries(secrets)) {
			const file = path.join(t.agentDir, name);
			expect((await fs.stat(file)).mode & 0o777).toBe(0);
			await fs.chmod(file, 0o600);
			expect(await Bun.file(file).text()).toBe(content);
		}
	});

	test("one warning per target when config.yml does not parse", async () => {
		const t = await gateSetup();
		await Bun.write(t.agent("config.yml"), "modelRoles: [unclosed\n");
		const [target] = await runInstall({ repoDir: t.repoDir, targets: [t.agentDir], timestamp: "t1" });
		expect(target.report.added).toContain("agents/auditor.md");
		expect(target.warnings).toHaveLength(1);
		expect(target.warnings[0]).toContain("config.yml");
		expect(target.warnings[0]).toContain("not checked");
	});

	test("--with-profiles warns only for the profile's unset role", async () => {
		const tmp = await TempDir.create("team-config-cli-");
		dirs.push(tmp);
		const home = tmp.path();
		const repoDir = path.join(import.meta.dir, "..");
		const defaultDir = path.join(home, ".omp", "agent");
		const profileDir = path.join(home, ".omp", "profiles", "p", "agent");
		await installTeamConfig({ repoDir, agentDir: profileDir, timestamp: "t0" });
		const seed = Bun.YAML.parse(await Bun.file(path.join(profileDir, "config.yml")).text()) as {
			modelRoles?: Record<string, string>;
			task?: { agentModelOverrides?: Record<string, string> };
		};
		expect(seed.modelRoles?.audit).toBeUndefined();
		seed.task = { ...seed.task, agentModelOverrides: { ...seed.task?.agentModelOverrides, auditor: "@audit" } };
		await Bun.write(path.join(profileDir, "config.yml"), JSON.stringify(seed));
		const result = Bun.spawnSync(
			[process.execPath, path.join(import.meta.dir, "install-team-config.ts"), "--with-profiles"],
			{
				cwd: home,
				env: { HOME: home, PATH: "/usr/bin:/bin" },
			},
		);
		const stdout = result.stdout.toString();
		expect({ exitCode: result.exitCode, stderr: result.stderr.toString() }).toEqual({ exitCode: 0, stderr: "" });
		const blocks = stdout.split(/^(?=Team config → )/m);
		const blockOf = (dir: string) => blocks.find(block => block.startsWith(`Team config → ${dir}\n`)) ?? "";
		expect(blockOf(defaultDir)).not.toContain("warning:");
		const warnings = blockOf(profileDir)
			.split("\n")
			.filter(line => line.startsWith("  warning: "));
		expect(warnings).toHaveLength(1);
		expect(warnings[0]).toStartWith("  warning: auditor: ");
		expect(warnings[0]).toContain("modelRoles.audit");
		expect(stdout).not.toContain("omp config get");
		expect(stdout).not.toContain("not on PATH");
	});
});

describe("installer command line", () => {
	interface CliHome {
		agentDir: string;
		run(...args: string[]): { exitCode: number; stdout: string; stderr: string };
	}

	/** An empty home directory and the installer started as a process in it. */
	async function cliHome(): Promise<CliHome> {
		const tmp = await TempDir.create("team-config-cli-");
		dirs.push(tmp);
		const home = tmp.path();
		return {
			agentDir: path.join(home, ".omp", "agent"),
			run(...args) {
				const result = Bun.spawnSync(
					[process.execPath, path.join(import.meta.dir, "install-team-config.ts"), ...args],
					{
						cwd: home,
						env: { HOME: home, PATH: "/usr/bin:/bin" },
					},
				);
				return {
					exitCode: result.exitCode,
					stdout: result.stdout.toString(),
					stderr: result.stderr.toString(),
				};
			},
		};
	}

	/** An installed agent directory with a local edit that an install would back up and replace. */
	async function editedInstall(): Promise<CliHome & { before: Record<string, string> }> {
		const cli = await cliHome();
		await installTeamConfig({ repoDir: REPO_DIR, agentDir: cli.agentDir, timestamp: "t0" });
		await Bun.write(path.join(cli.agentDir, "agents", "auditor.md"), "local edit\n");
		return { ...cli, before: await snapshot(cli.agentDir) };
	}

	test("an unknown argument stops the install before any change", async () => {
		for (const { args, named } of [
			{ args: ["--dry-run"], named: "--dry-run" },
			{ args: ["--with-profiles=false"], named: "--with-profiles=false" },
			{ args: ["some/dir"], named: "some/dir" },
			{ args: ["--with-profiles", "--dry-run"], named: "--dry-run" },
			{ args: ["--help", "--dry-run"], named: "--dry-run" },
		]) {
			const cli = await cliHome();
			const { exitCode, stdout, stderr } = cli.run(...args);
			expect({ args, refused: exitCode !== 0, stdout }).toEqual({ args, refused: true, stdout: "" });
			expect(stderr).toContain(named);
			expect(stderr).toContain("Usage: bun scripts/install-team-config.ts");
			expect(await fs.exists(cli.agentDir)).toBe(false);
		}

		const installed = await editedInstall();
		const misspelt = installed.run("--with-profile");
		expect(misspelt.exitCode).not.toBe(0);
		expect(misspelt.stderr).toContain("--with-profile");
		expect(await snapshot(installed.agentDir)).toEqual(installed.before);
	});

	test("help prints the usage and installs nothing", async () => {
		for (const args of [["--help"], ["-h"], ["--help", "--with-profiles"]]) {
			const cli = await cliHome();
			const { exitCode, stdout, stderr } = cli.run(...args);
			expect({ args, exitCode, stderr }).toEqual({ args, exitCode: 0, stderr: "" });
			expect(stdout).toContain("Usage: bun scripts/install-team-config.ts");
			expect(stdout).toContain("--with-profiles");
			expect(stdout).toContain("--help");
			expect(await fs.exists(cli.agentDir)).toBe(false);
		}

		const installed = await editedInstall();
		expect(installed.run("--help").stdout).not.toContain("Team config →");
		expect(await snapshot(installed.agentDir)).toEqual(installed.before);
	});

	test("known arguments still install", async () => {
		for (const args of [[], ["--with-profiles"]]) {
			const cli = await cliHome();
			const { exitCode, stdout, stderr } = cli.run(...args);
			expect({ args, exitCode, stderr }).toEqual({ args, exitCode: 0, stderr: "" });
			expect(stdout).toContain(`Team config → ${cli.agentDir}\n`);
			expect(await fs.exists(path.join(cli.agentDir, "config.yml"))).toBe(true);
		}
	});
});
