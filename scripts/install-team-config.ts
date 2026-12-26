#!/usr/bin/env bun
/**
 * Sync the team config shipped in this repo into the omp agent dir (default ~/.omp/agent).
 *
 * - `team-config/agent/**` is managed: every file is mirrored into the agent dir and recorded in
 *   `<agentDir>/.team-config-manifest.json`. A file that left the repo is removed on the next run.
 * - omp's built-in plan-reviewer definition (`packages/coding-agent/src/prompts/agents/plan-reviewer.md`) is managed the
 *   same way as `agents/plan-reviewer.md`, so its prompt and model exist once in the repo. A checkout without that file,
 *   or with a second copy in `team-config/agent/agents/`, refuses the whole run before any target is touched.
 * - `team-config/seed/*` is copied only when the target does not exist yet (config.yml).
 * - Files outside the manifest are never touched. Before a file is overwritten or removed, any
 *   content this installer did not write itself (a local edit, or a same-named file that predates
 *   the manifest) is moved to a fresh `<agentDir>/backups/team-config-<timestamp>-<random>/`.
 *
 * `.team-config-manifest.json` is installer control state, not a user file: the installer rewrites it
 * canonically on every run, so do not edit it by hand. A manifest that is not exactly the v1 or v2
 * shape is rejected before any change.
 *
 * Usage: bun scripts/install-team-config.ts [--with-profiles | --help]
 *   Any other argument stops the run before any target is touched.
 *   Installs into the active agent dir. `--with-profiles` (what scripts/deploy-local.sh passes) also
 *   updates the default agent dir and every `~/.omp/profiles/<name>/agent` that already holds a
 *   team-config manifest: they all run the one deployed omp binary, so a profile left on older
 *   team config can break against it. Profiles never installed into stay untouched.
 *   A shipped model selector that does not resolve, or a shipped Markdown reference to an omp setting or setting value
 *   omp does not accept, refuses the whole run before any target is touched.
 *   After each target, a gate pin that does not resolve under that target's own config.yml and agents/
 *   prints a `warning:` line; warnings never fail the install.
 */
import type { Stats } from "node:fs";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import { parseArgs } from "node:util";
import {
	getAgentDir,
	getBaseConfigRoot,
	isEexist,
	isEnoent,
	normalizeProfileName,
	resolveEquivalentPath,
} from "@oh-my-pi/pi-utils";
import { BUILT_IN_PLAN_REVIEWER, checkGatePins, checkShippedSelectors } from "./team-config-models";
import { checkShippedSettingReferences } from "./team-config-settings";

const MANIFEST_NAME = ".team-config-manifest.json";
const SKIPPED_NAMES = new Set([".DS_Store", "__pycache__", ".pytest_cache"]);

interface ManifestEntry {
	/** sha256 of the content the installer last knew this file to hold. */
	hash: string;
	/** The file was already byte-identical when first seen, so the installer never wrote it. Backed up on first replace/remove. */
	adopted?: true;
}

interface Manifest {
	version: 2;
	/** Agent-dir-relative path (always `/`-separated) → entry. */
	files: Record<string, ManifestEntry>;
}

export interface InstallOptions {
	/** Repo checkout containing `team-config/`. */
	repoDir: string;
	agentDir: string;
	/** Names the backup directory of this run. */
	timestamp: string;
	/** Test hook: awaited once after planning and before the first mutation. Lets tests change the filesystem in that window. */
	beforeApply?: () => Promise<void>;
	/** Test hook: awaited after each planned step completes, with that step's relative path. Lets tests change the filesystem between steps. */
	afterStep?: (rel: string) => Promise<void>;
	/** Test hook: awaited right before each manifest write (`intent`, `partial`, `final`); throw to simulate that write failing. */
	writeManifestHook?: (kind: "intent" | "partial" | "final") => Promise<void>;
}

export interface InstallReport {
	added: string[];
	updated: string[];
	removed: string[];
	backedUp: string[];
	seeded: string[];
	/** Informational messages for the CLI; never change any file. */
	notices: string[];
	/** Set only when this run backed something up. */
	backupDir?: string;
}

function entryKind(e: {
	isSymbolicLink(): boolean;
	isFile(): boolean;
	isDirectory(): boolean;
	isFIFO(): boolean;
	isSocket(): boolean;
	isCharacterDevice(): boolean;
	isBlockDevice(): boolean;
}): string {
	if (e.isSymbolicLink()) return "symlink";
	if (e.isFile()) return "file";
	if (e.isDirectory()) return "directory";
	if (e.isFIFO()) return "fifo";
	if (e.isSocket()) return "socket";
	if (e.isCharacterDevice()) return "character device";
	if (e.isBlockDevice()) return "block device";
	return "unknown";
}

/** Sorted relative file paths under `root`. Any readdir failure throws; a missing root only passes when `optional`. */
async function listFiles(root: string, optional = false): Promise<string[]> {
	const out: string[] = [];
	async function walk(dir: string, rel: string): Promise<void> {
		const entries = await fs.readdir(dir, { withFileTypes: true });
		for (const entry of entries) {
			if (SKIPPED_NAMES.has(entry.name)) continue;
			const childRel = rel ? `${rel}/${entry.name}` : entry.name;
			const full = path.join(dir, entry.name);
			if (entry.isDirectory()) await walk(full, childRel);
			else if (entry.isFile()) out.push(childRel);
			else throw new Error(`Unsupported entry in team config source (${entryKind(entry)}): ${full}`);
		}
	}
	const rootStat = await fs.lstat(root).catch(err => {
		if (optional && isEnoent(err)) return undefined;
		throw err;
	});
	if (!rootStat) return [];
	if (!rootStat.isDirectory()) {
		throw new Error(`Unsupported entry in team config source (${entryKind(rootStat)}): ${root}`);
	}
	await walk(root, "");
	return out.sort();
}

/** What a destination path holds: a regular file (content hash + permission bits), a symlink (never followed; its target) or nothing. */
type DestState = { kind: "file"; hash: string; mode: number } | { kind: "link"; target: string } | undefined;

/** Comparable form of a state. A link never equals a file: its key carries no sha256. */
function stateKey(state: DestState): string | undefined {
	if (!state) return undefined;
	return state.kind === "link" ? `link:${state.target}` : `file:${state.hash}:${state.mode.toString(8)}`;
}

async function inspect(file: string): Promise<DestState> {
	let stat: Stats;
	try {
		stat = await fs.lstat(file);
		if (stat.isSymbolicLink()) return { kind: "link", target: await fs.readlink(file) };
	} catch (err) {
		if (isEnoent(err)) return undefined;
		throw err;
	}
	const hash = await hashFile(file);
	return hash === undefined ? undefined : { kind: "file", hash, mode: stat.mode & 0o777 };
}

/** Throw if any directory component strictly between `root` and `target` is a symlink (or not a directory). */
async function assertContained(root: string, target: string): Promise<void> {
	const rel = path.relative(root, target);
	if (rel === "" || rel.startsWith("..") || path.isAbsolute(rel)) {
		throw new Error(`Refusing path outside the agent dir: ${target}`);
	}
	const parts = rel.split(path.sep).slice(0, -1);
	let current = root;
	for (const part of parts) {
		current = path.join(current, part);
		let stat: Stats;
		try {
			stat = await fs.lstat(current);
		} catch (err) {
			if (isEnoent(err)) return;
			throw err;
		}
		if (stat.isSymbolicLink()) throw new Error(`Refusing to install through symlink: ${current}`);
		if (!stat.isDirectory()) throw new Error(`Expected a directory but found a file: ${current}`);
	}
}

function hashBytes(bytes: Uint8Array): string {
	const hasher = new Bun.CryptoHasher("sha256");
	hasher.update(bytes);
	return hasher.digest("hex");
}

async function hashFile(file: string): Promise<string | undefined> {
	try {
		return hashBytes(await Bun.file(file).bytes());
	} catch (err) {
		if (isEnoent(err)) return undefined;
		throw err;
	}
}

/** Bytes of the manifest file; undefined when absent. Throws, naming the path, unless it is a regular file. */
async function readManifestBytes(file: string): Promise<Uint8Array | undefined> {
	let stat: Stats;
	try {
		stat = await fs.lstat(file);
	} catch (err) {
		if (isEnoent(err)) return undefined;
		throw err;
	}
	if (!stat.isFile()) throw new Error(`Refusing to use manifest that is not a regular file: ${file}`);
	try {
		return await Bun.file(file).bytes();
	} catch (err) {
		if (isEnoent(err)) return undefined;
		throw err;
	}
}

/** Manifest `files` dictionary without a prototype, so every relative path is a plain own key. */
function newFiles(): Record<string, ManifestEntry> {
	return Object.create(null) as Record<string, ManifestEntry>;
}

const SHA256_HEX = /^[0-9a-f]{64}$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Path of the first duplicated object member in syntactically valid JSON `text`, or undefined.
 * `JSON.parse` silently keeps the last duplicate, so this walks the text itself. Keys are decoded
 * before comparison, so `"a"` and `"\u0061"` collide.
 */
function findDuplicateMember(text: string): string | undefined {
	let i = 0;
	const skipWs = (): void => {
		while (text[i] === " " || text[i] === "\t" || text[i] === "\n" || text[i] === "\r") i++;
	};
	const readString = (): string => {
		const start = i++;
		while (text[i] !== '"') i += text[i] === "\\" ? 2 : 1;
		i++;
		return JSON.parse(text.slice(start, i)) as string;
	};
	const walk = (at: string): string | undefined => {
		skipWs();
		const ch = text[i];
		if (ch === "{") {
			i++;
			const seen = new Set<string>();
			for (skipWs(); text[i] !== "}"; skipWs()) {
				const key = readString();
				const here = at === "" ? key : `${at}.${key}`;
				if (seen.has(key)) return here;
				seen.add(key);
				skipWs();
				i++; // ':'
				const dup = walk(here);
				if (dup !== undefined) return dup;
				skipWs();
				if (text[i] === ",") i++;
			}
			i++;
		} else if (ch === "[") {
			i++;
			for (let n = 0; skipWs(), text[i] !== "]"; n++) {
				const dup = walk(`${at}[${n}]`);
				if (dup !== undefined) return dup;
				skipWs();
				if (text[i] === ",") i++;
			}
			i++;
		} else if (ch === '"') {
			readString();
		} else {
			while (i < text.length && !",]} \t\n\r".includes(text[i]!)) i++;
		}
		return undefined;
	};
	return walk("");
}

/** Parse the manifest strictly: exactly the v1 or v2 shape, nothing else. Throws naming `file`; never rewrites it. */
function parseManifest(file: string, bytes: Uint8Array | undefined): Manifest {
	if (bytes === undefined) return { version: 2, files: newFiles() };
	const invalid = (why: string): Error => new Error(`Invalid team config manifest ${file}: ${why}`);
	let manifest: unknown;
	try {
		const text = new TextDecoder().decode(bytes);
		manifest = JSON.parse(text);
		const dup = findDuplicateMember(text);
		if (dup !== undefined) throw new Error(`duplicate member "${dup}"`);
	} catch (err) {
		throw invalid(err instanceof Error ? err.message : String(err));
	}
	if (!isPlainObject(manifest)) throw invalid("not a JSON object");
	const version = manifest.version;
	if (version !== 1 && version !== 2) throw invalid("unsupported version");
	for (const key of Object.keys(manifest)) {
		if (key !== "version" && key !== "files") throw invalid(`unexpected top-level key "${key}"`);
	}
	if (!isPlainObject(manifest.files)) throw invalid('"files" is not an object');
	// Null-prototype dict: `__proto__`/`constructor` are ordinary file names here.
	const files = newFiles();
	for (const [rel, entry] of Object.entries(manifest.files)) {
		if (version === 1) {
			if (typeof entry !== "string" || !SHA256_HEX.test(entry)) throw invalid(`"${rel}" has a non-sha256 hash`);
			// Version 1 cannot tell written from adopted files; treat all as adopted so the first replace backs up.
			files[rel] = { hash: entry, adopted: true };
			continue;
		}
		if (!isPlainObject(entry)) throw invalid(`"${rel}" is not an object`);
		for (const key of Object.keys(entry)) {
			if (key !== "hash" && key !== "adopted") throw invalid(`"${rel}" has unexpected key "${key}"`);
		}
		if (typeof entry.hash !== "string" || !SHA256_HEX.test(entry.hash))
			throw invalid(`"${rel}" has a non-sha256 hash`);
		if ("adopted" in entry && entry.adopted !== true) throw invalid(`"${rel}" has a non-true "adopted"`);
		files[rel] = entry.adopted === true ? { hash: entry.hash, adopted: true } : { hash: entry.hash };
	}
	return { version: 2, files };
}

/** Write `bytes` to `dst` atomically via an exclusively created, run-unique temp; sets `mode`. */
async function replaceFile(bytes: Uint8Array, dst: string, mode: number): Promise<void> {
	await fs.mkdir(path.dirname(dst), { recursive: true });
	const tmp = `${dst}.${process.pid}-${crypto.randomUUID().slice(0, 8)}.team-config-tmp`;
	try {
		await fs.writeFile(tmp, bytes, { flag: "wx" });
	} catch (err) {
		if (!isEexist(err)) await fs.rm(tmp, { force: true });
		throw err;
	}
	try {
		await fs.chmod(tmp, mode);
		await fs.rename(tmp, dst);
	} catch (err) {
		await fs.rm(tmp, { force: true });
		throw err;
	}
}

/** Serialized manifest, exactly as written to disk. */
function manifestBytesOf(manifest: Manifest): Uint8Array {
	return Buffer.from(`${JSON.stringify(manifest, null, "\t")}\n`);
}

/** Replace the manifest, but only while it is still exactly what the caller last knew (`expected`; undefined = absent). */
async function writeManifest(
	manifestPath: string,
	manifest: Manifest,
	expected: Uint8Array | undefined,
): Promise<void> {
	const now = await readManifestBytes(manifestPath);
	if (now === undefined ? expected !== undefined : expected === undefined || !Buffer.from(now).equals(expected)) {
		throw new Error(`Refusing to replace manifest ${manifestPath}: it changed after planning`);
	}
	const tmp = `${manifestPath}.${process.pid}-${crypto.randomUUID().slice(0, 8)}.tmp`;
	try {
		await fs.writeFile(tmp, manifestBytesOf(manifest), { flag: "wx" });
		await fs.rename(tmp, manifestPath);
	} catch (err) {
		if (!isEexist(err)) await fs.rm(tmp, { force: true });
		throw err;
	}
}

/** Remove now-empty directories from `dir` up to, not including, `stopAt`. */
async function pruneEmptyDirs(dir: string, stopAt: string): Promise<void> {
	let current = dir;
	while (current !== stopAt && current.startsWith(stopAt + path.sep)) {
		try {
			await fs.rmdir(current);
		} catch {
			return;
		}
		current = path.dirname(current);
	}
}

interface WriteStep {
	kind: "write";
	rel: string;
	/** The exact bytes hashed in phase 1; written as-is, never re-read from the source path. */
	bytes: Uint8Array;
	hash: string;
	mode: number;
	/** How the existing target is preserved first; absent when nothing needs preserving. */
	backup?: "copy" | "move";
	existed: boolean;
	/** State of the destination phase 1 planned on; phase 2 aborts if it differs. */
	planned: DestState;
}

/** Bytes already match; only the permission bits differ. */
interface ChmodStep {
	kind: "chmod";
	rel: string;
	mode: number;
	planned: DestState;
}

interface RemoveStep {
	kind: "remove";
	rel: string;
	backup?: "move";
	planned: DestState;
}

/**
 * Every value a team seed ever set for `task.agentModelOverrides.plan-reviewer`. The list is closed: the seed no longer
 * sets the key, so any other value is the member's own choice.
 */
const SEEDED_PLAN_REVIEWER_OVERRIDES: readonly unknown[] = [
	"onara/cx/gpt-6.1-sol:high",
	"openai-codex/gpt-6.1-sol:high",
];

/**
 * Notices for retired settings in a user's config.yml: a `plan.autosaveDir` that still points into a `.omo` directory,
 * and a plan-reviewer override an earlier seed wrote, which keeps team model updates away from that agent.
 * Missing file or unparseable YAML yields no notice; the file is never written.
 */
async function retiredSettingNotices(configPath: string): Promise<string[]> {
	let config: {
		plan?: { autosaveDir?: unknown };
		task?: { agentModelOverrides?: Record<string, unknown> };
	} | null;
	try {
		config = Bun.YAML.parse(await Bun.file(configPath).text()) as typeof config;
	} catch {
		return [];
	}
	const notices: string[] = [];
	const dir = config?.plan?.autosaveDir;
	if (typeof dir === "string" && dir.split(/[\\/]/).includes(".omo"))
		notices.push(`${configPath}: plan.autosaveDir is "${dir}". Remove that key and plans default to .omp/plans.`);
	const override = config?.task?.agentModelOverrides?.["plan-reviewer"];
	if (SEEDED_PLAN_REVIEWER_OVERRIDES.includes(override))
		notices.push(
			`${configPath}: task.agentModelOverrides.plan-reviewer is "${override}", which an earlier team seed set. Remove that line and plan-reviewer follows ${BUILT_IN_PLAN_REVIEWER.target} and later team model updates; keep it if you chose that provider on purpose.`,
		);
	return notices;
}

/** Throw if `<agentDir>/backups` exists as anything but a real directory. */
async function assertBackupsRoot(backupsRoot: string): Promise<void> {
	let stat: Stats;
	try {
		stat = await fs.lstat(backupsRoot);
	} catch (err) {
		if (isEnoent(err)) return;
		throw err;
	}
	if (stat.isSymbolicLink()) throw new Error(`Refusing to back up through symlink: ${backupsRoot}`);
	if (!stat.isDirectory()) throw new Error(`Expected a directory but found a file: ${backupsRoot}`);
}

/** Kind of the entry at `file` (links not followed), or undefined when nothing is there. */
async function kindAt(file: string): Promise<string | undefined> {
	try {
		return entryKind(await fs.lstat(file));
	} catch (err) {
		if (isEnoent(err)) return undefined;
		throw err;
	}
}

/** Why the plan-reviewer definition has no single regular source file in `repoDir`; empty when it has one. */
async function checkPlanReviewerSource(repoDir: string): Promise<string[]> {
	const { source, target } = BUILT_IN_PLAN_REVIEWER;
	const problems: string[] = [];
	const kind = await kindAt(path.join(repoDir, source));
	if (kind !== "file") problems.push(`${source}: ${kind ? `is a ${kind}, not a regular file` : "missing"}`);
	const second = `team-config/agent/${target}`;
	if (await kindAt(path.join(repoDir, second)))
		problems.push(`${second}: second definition; ${target} is installed from ${source}`);
	return problems;
}

export async function installTeamConfig(options: InstallOptions): Promise<InstallReport> {
	const managedRoot = path.join(options.repoDir, "team-config", "agent");
	const seedRoot = path.join(options.repoDir, "team-config", "seed");

	// Phase 0: a shipped model selector that names no bundled model, an unsupported effort or an unset role, and a
	// shipped Markdown reference to an omp setting or value omp does not accept, refuse the whole install before anything
	// is read from or written to the agent dir. So does a missing or doubled plan-reviewer definition. One error names
	// every problem of all checks.
	const sourceProblems = await checkPlanReviewerSource(options.repoDir);
	const selectorProblems = await checkShippedSelectors(options.repoDir);
	const settingProblems = await checkShippedSettingReferences(options.repoDir);
	const refusals: string[] = [];
	if (sourceProblems.length > 0)
		refusals.push(
			`The team config needs exactly one plan-reviewer definition, so nothing was installed:\n${sourceProblems.map(problem => `  ${problem}`).join("\n")}`,
		);
	if (selectorProblems.length > 0)
		refusals.push(
			`The team config ships model selectors that do not resolve, so nothing was installed:\n${selectorProblems.map(problem => `  ${problem}`).join("\n")}`,
		);
	if (settingProblems.length > 0)
		refusals.push(
			`The team config names omp settings or setting values omp does not accept, so nothing was installed:\n${settingProblems.map(problem => `  ${problem}`).join("\n")}`,
		);
	if (refusals.length > 0) throw new Error(refusals.join("\n"));

	// Phase 1: enumerate and read every source exactly once, then plan every mutation. Nothing is written here.
	// The in-memory bytes are what gets hashed AND what phase 2 writes, so the manifest always describes installed content.
	const { source: builtInSource, target: builtInTarget } = BUILT_IN_PLAN_REVIEWER;
	const managedFiles = [...(await listFiles(managedRoot)), builtInTarget].sort();
	const seedFiles = await listFiles(seedRoot, true);
	const sources = new Map<string, { bytes: Uint8Array; hash: string; mode: number }>();
	for (const rel of managedFiles) {
		const src = rel === builtInTarget ? path.join(options.repoDir, builtInSource) : path.join(managedRoot, rel);
		const bytes = await Bun.file(src).bytes();
		sources.set(rel, { bytes, hash: hashBytes(bytes), mode: (await fs.stat(src)).mode & 0o777 });
	}

	await fs.mkdir(options.agentDir, { recursive: true });
	const agentDir = await fs.realpath(options.agentDir);
	const manifestPath = path.join(agentDir, MANIFEST_NAME);
	const backupsRoot = path.join(agentDir, "backups");
	await assertBackupsRoot(backupsRoot);
	const manifestBytes = await readManifestBytes(manifestPath);
	const previous = parseManifest(manifestPath, manifestBytes);
	const next: Manifest = { version: 2, files: newFiles() };
	const report: InstallReport = { added: [], updated: [], removed: [], backedUp: [], seeded: [], notices: [] };
	const steps: Array<WriteStep | ChmodStep | RemoveStep> = [];
	const seeds: Array<{ rel: string; planned: DestState }> = [];
	// Manifest to persist if phase 2 aborts midway. Rule: the previous manifest, plus the new hash for every file whose
	// bytes now equal the source (written this run, or already identical); removed files keep their adopted intent entry. Planned-but-
	// unapplied writes keep their previous entry (or stay absent if never installed), so the next run classifies each
	// file by what is really on disk instead of trusting a plan that never completed.
	const applied = newFiles();
	for (const [rel, entry] of Object.entries(previous.files)) applied[rel] = entry;

	for (const rel of managedFiles) {
		const { bytes, hash: wanted, mode } = sources.get(rel)!;
		const dst = path.join(agentDir, rel);
		await assertContained(agentDir, dst);
		const current = await inspect(dst);
		const prior = Object.hasOwn(previous.files, rel) ? previous.files[rel] : undefined;
		if (current?.kind === "file" && current.hash === wanted) {
			// Already identical: the installer did not write it. Only a previously owned entry whose hash still equals the
			// current bytes stays owned; anything else (adopted, unknown, or edited to match the source) is adopted.
			const owned = prior !== undefined && !prior.adopted && prior.hash === current.hash;
			const entry: ManifestEntry = owned ? { hash: wanted } : { hash: wanted, adopted: true };
			next.files[rel] = entry;
			applied[rel] = entry;
			if (current.mode !== mode) steps.push({ kind: "chmod", rel, mode, planned: current });
			continue;
		}
		let backup: WriteStep["backup"];
		if (current?.kind === "link") backup = "move";
		else if (current && (current.hash !== prior?.hash || prior.adopted)) backup = "copy";
		next.files[rel] = { hash: wanted };
		steps.push({
			kind: "write",
			rel,
			bytes,
			hash: wanted,
			mode,
			backup,
			existed: current !== undefined,
			planned: current,
		});
	}

	for (const rel of Object.keys(previous.files).sort()) {
		if (Object.hasOwn(next.files, rel)) continue;
		const dst = path.join(agentDir, rel);
		await assertContained(agentDir, dst);
		const current = await inspect(dst);
		if (current === undefined) continue;
		const prior = previous.files[rel];
		const backup = current.kind === "file" && current.hash === prior?.hash && !prior.adopted ? undefined : "move";
		steps.push({ kind: "remove", rel, backup, planned: current });
	}

	for (const rel of seedFiles) {
		const dst = path.join(agentDir, rel);
		await assertContained(agentDir, dst);
		seeds.push({ rel, planned: await inspect(dst) });
	}

	await options.beforeApply?.();

	/** Abort unless `rel` is still contained and in exactly the state phase 1 planned on. */
	const verify = async (rel: string, planned: DestState): Promise<void> => {
		const dst = path.join(agentDir, rel);
		await assertContained(agentDir, dst);
		if (stateKey(await inspect(dst)) !== stateKey(planned))
			throw new Error(`Refusing to touch ${dst}: it changed after planning`);
	};

	// Every manifest write after planning is checked against the bytes this run last wrote (initially what phase 1 read).
	let expectedManifest = manifestBytes;
	const persist = async (kind: "intent" | "partial" | "final", manifest: Manifest): Promise<void> => {
		await options.writeManifestHook?.(kind);
		await writeManifest(manifestPath, manifest, expectedManifest);
		expectedManifest = manifestBytesOf(manifest);
	};

	// Intent manifest: before the first mutation, every path phase 2 will write, chmod or remove is recorded as adopted.
	// If the run is interrupted anywhere after this, including a failed partial or final manifest write, the next run backs
	// those paths up before replacing or removing them, instead of trusting a stale "owned" entry that a user edit could
	// have matched again. Seed-only paths are never in the manifest and need no intent.
	if (steps.length > 0) {
		// Changes made after planning are detected here, before the manifest is touched, so such an abort leaves it as it was.
		for (const step of steps) await verify(step.rel, step.planned);
		for (const { rel, planned } of seeds) await verify(rel, planned);
		const intent: Manifest = { version: 2, files: newFiles() };
		for (const [rel, entry] of Object.entries(previous.files)) intent.files[rel] = entry;
		for (const step of steps) {
			// Keep the last hash the installer knew; a path it never knew gets the hash it is about to write.
			const hash = previous.files[step.rel]?.hash ?? next.files[step.rel]?.hash ?? "";
			intent.files[step.rel] = { hash, adopted: true };
		}
		await persist("intent", intent);
		// Until a step completes, a partial manifest keeps its path adopted too.
		for (const step of steps) applied[step.rel] = intent.files[step.rel];
	}

	// Phase 2: apply. The backup dir is created lazily and exclusively, so no destination inside it pre-exists.
	let backupDir: string | undefined;
	// True once any step changed the agent dir; gates the partial manifest.
	let changed = false;
	const backup = async (rel: string, mode: "copy" | "move"): Promise<void> => {
		// Every backup re-validates its whole destination chain right before touching it: the run dir may have been
		// swapped for a symlink since the previous backup.
		await assertContained(agentDir, path.join(backupsRoot, "x"));
		if (!backupDir) {
			await fs.mkdir(backupsRoot, { recursive: true });
			await assertBackupsRoot(backupsRoot);
			backupDir = await fs.mkdtemp(path.join(backupsRoot, `team-config-${options.timestamp}-`));
		}
		await assertBackupsRoot(backupsRoot);
		const runStat = await fs.lstat(backupDir);
		if (runStat.isSymbolicLink()) throw new Error(`Refusing to back up through symlink: ${backupDir}`);
		if (!runStat.isDirectory()) throw new Error(`Expected a directory but found a file: ${backupDir}`);
		const dst = path.join(backupDir, rel);
		await assertContained(agentDir, dst);
		await fs.mkdir(path.dirname(dst), { recursive: true });
		await assertContained(agentDir, dst);
		const src = path.join(agentDir, rel);
		if (mode === "move") {
			await fs.rename(src, dst);
			changed = true;
		} else await fs.copyFile(src, dst, fs.constants.COPYFILE_EXCL);
		report.backedUp.push(rel);
		report.backupDir = backupDir;
	};

	try {
		for (const step of steps) {
			const dst = path.join(agentDir, step.rel);
			await verify(step.rel, step.planned);
			if (step.kind === "chmod") {
				await fs.chmod(dst, step.mode);
				changed = true;
				report.updated.push(step.rel);
				await options.afterStep?.(step.rel);
				continue;
			}
			if (step.backup) await backup(step.rel, step.backup);
			if (step.kind === "write") {
				await replaceFile(step.bytes, dst, step.mode);
				changed = true;
				// Only the successful final manifest converts a written path to owned; a partial one keeps it adopted.
				applied[step.rel] = { hash: step.hash, adopted: true };
				(step.existed ? report.updated : report.added).push(step.rel);
			} else {
				if (!step.backup) await fs.rm(dst);
				changed = true;
				// The intent entry (adopted) stays in a partial manifest; only the final manifest drops removed paths.
				report.removed.push(step.rel);
				await pruneEmptyDirs(path.dirname(dst), agentDir);
			}
			await options.afterStep?.(step.rel);
		}

		for (const { rel, planned } of seeds) {
			const dst = path.join(agentDir, rel);
			await verify(rel, planned);
			await fs.mkdir(path.dirname(dst), { recursive: true });
			try {
				await fs.copyFile(path.join(seedRoot, rel), dst, fs.constants.COPYFILE_EXCL);
				changed = true;
				report.seeded.push(rel);
			} catch (err) {
				if (!isEexist(err)) throw err;
			}
		}
	} catch (err) {
		// Nothing changed the agent dir: leave the manifest path exactly as it was.
		if (!changed) throw err;
		// Persist what was actually applied; if that fails too, the original error stays first and the write error rides along.
		try {
			await persist("partial", { version: 2, files: applied });
		} catch (writeErr) {
			const message = err instanceof Error ? err.message : String(err);
			throw new AggregateError([err, writeErr], `${message} (and the partial manifest could not be written)`);
		}
		throw err;
	}

	try {
		await persist("final", next);
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		throw new Error(`Team config files were applied but the manifest was not updated: ${message}`, { cause: err });
	}

	report.notices.push(...(await retiredSettingNotices(path.join(agentDir, "config.yml"))));
	return report;
}

/**
 * Agent dirs one deploy updates: `primary` first, then the default agent dir and every named
 * profile's agent dir under `configRoot` that already holds a team-config manifest, each once.
 */
export async function teamConfigTargets(primary: string, configRoot: string): Promise<string[]> {
	const candidates = [path.join(configRoot, "agent")];
	let profiles: string[] = [];
	try {
		profiles = (await fs.readdir(path.join(configRoot, "profiles"))).sort();
	} catch (err) {
		if (!isEnoent(err)) throw err;
	}
	for (const name of profiles) {
		let valid: string | undefined;
		try {
			valid = normalizeProfileName(name);
		} catch {
			continue;
		}
		if (valid === name) candidates.push(path.join(configRoot, "profiles", name, "agent"));
	}
	const targets = [primary];
	const seen = new Set([resolveEquivalentPath(primary)]);
	for (const dir of candidates) {
		const key = resolveEquivalentPath(dir);
		if (seen.has(key)) continue;
		try {
			if (!(await fs.lstat(path.join(dir, MANIFEST_NAME))).isFile()) continue;
		} catch (err) {
			if (isEnoent(err)) continue;
			throw err;
		}
		seen.add(key);
		targets.push(dir);
	}
	return targets;
}

export interface TargetReport {
	agentDir: string;
	report: InstallReport;
	/** Gate pins that do not resolve in this agent dir; never fail the install. */
	warnings: string[];
}

export interface RunInstallOptions {
	/** Repo checkout containing `team-config/`. */
	repoDir: string;
	/** Agent dirs, installed in this order; the first failure stops the run and leaves later dirs untouched. */
	targets: string[];
	timestamp: string;
	/** Called after each target, so a caller can report it before a later target fails. */
	onTarget?: (target: TargetReport) => void;
}

/** Install the team config into every target in order, then check each target's gate pins against its own configuration. */
export async function runInstall(options: RunInstallOptions): Promise<TargetReport[]> {
	const reports: TargetReport[] = [];
	for (const agentDir of options.targets) {
		const report = await installTeamConfig({ repoDir: options.repoDir, agentDir, timestamp: options.timestamp });
		const target: TargetReport = { agentDir, report, warnings: await checkGatePins(agentDir) };
		reports.push(target);
		options.onTarget?.(target);
	}
	return reports;
}

const USAGE = `Usage: bun scripts/install-team-config.ts [--with-profiles | --help]

Installs the team config of this checkout into the active omp agent directory.

  --with-profiles  also update the default agent directory and every profile that already holds the team config
  -h, --help       print this text and install nothing`;

/** The options of the command line. Anything else ends the process before an agent dir is touched. */
function readCommandLine(args: string[]): { withProfiles: boolean; help: boolean } {
	try {
		const { values } = parseArgs({
			args,
			options: { "with-profiles": { type: "boolean" }, help: { type: "boolean", short: "h" } },
			strict: true,
			allowPositionals: false,
		});
		return { withProfiles: values["with-profiles"] === true, help: values.help === true };
	} catch (err) {
		// parseArgs names only the flag of `--flag=value`, so the arguments follow as they were given.
		console.error(`${err instanceof Error ? err.message : err}\nArguments: ${args.join(" ")}\n\n${USAGE}`);
		process.exit(2);
	}
}

if (import.meta.main) {
	const { withProfiles, help } = readCommandLine(process.argv.slice(2));
	if (help) {
		console.log(USAGE);
		process.exit(0);
	}
	const primary = getAgentDir();
	const targets = withProfiles ? await teamConfigTargets(primary, getBaseConfigRoot()) : [primary];
	await runInstall({
		repoDir: path.resolve(import.meta.dir, ".."),
		targets,
		timestamp: new Date().toISOString().replace(/[:.]/g, "-"),
		onTarget: ({ agentDir, report, warnings }) => {
			const list = (label: string, items: string[]) => {
				if (items.length > 0) console.log(`  ${label} (${items.length}): ${items.join(", ")}`);
			};
			console.log(`Team config → ${agentDir}`);
			list("added", report.added);
			list("updated", report.updated);
			list("removed", report.removed);
			list("seeded", report.seeded);
			if (report.backupDir)
				console.log(`  previous content of ${report.backedUp.length} file(s) saved in ${report.backupDir}`);
			for (const notice of report.notices) console.log(`  notice: ${notice}`);
			for (const warning of warnings) console.log(`  warning: ${warning}`);
		},
	});
}
