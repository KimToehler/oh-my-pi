/**
 * Shared launch surface: the POST /api/runs request shape and its mapping to
 * runner CLI argv. The server uses it to spawn new harbor runs; the runner's
 * `--resume` uses it to rebuild the original invocation from a job dir's
 * manager.json launch record when no runner-config.json snapshot exists.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import type { BenchmarkKind, RunRole } from "./store";

const REPO_ROOT = path.resolve(import.meta.dir, "..", "..", "..");

/** Task container platforms the runner can execute (`--platform`). */
export type TaskPlatform = "linux/amd64" | "linux/arm64";

/** POST /api/runs body. Mirrors the runner CLI surface we actually use. */
export interface LaunchRequest {
	/** Executor-owned omp settings (dotted key to JSON value); emitted as `--setting key=<json>`. */
	settings?: Record<string, unknown>;
	/** Keep omp session files under each trial's `agent/sessions/`; emitted as `--keep-session`. */
	keepSession?: boolean;
	/** Benchmark adapter to execute. */
	benchmark?: BenchmarkKind;
	model: string;
	dataset?: string;
	/** Task count for a dataset sample, or omit when `include` is given. */
	tasks?: number;
	/** Explicit task names (passed as repeated --include). */
	include?: string[];
	concurrency?: number;
	/** SnapCompact conditions; ignored by other benchmarks. */
	conditions?: string[];
	timeoutMultiplier?: number;
	attempts?: number;
	agent?: string;
	jobName?: string;
	webSearch?: boolean;
	/** Harbor container backend. Defaults to apple-container whenever the Apple `container` CLI is installed; docker is an explicit opt-in. */
	environment?: "docker" | "apple-container";
	/** Task container platform (`--platform`, validated by the runner); omitted runs the daemon's native arch. */
	platform?: string;
	/** Prewalk to a fast/cheap model at the first edit/write once the todo list exists; `into` overrides the default "smol" target. */
	prewalk?: { into?: string };
	/** Role of this run inside its experiment (baseline vs treatment). */
	role?: RunRole;
	/** One-line description of what this arm tests. */
	note?: string;
	/** Experiment goal; upserted for the run's experiment (job-name prefix). */
	goal?: string;
	/** Use prebuilt dist/omp-linux-* binaries instead of the default source mount. */
	prebuiltBinaries?: boolean;
	/** Fixed executor thinking level (`--thinking`). */
	thinking?: string;
	/** Evo variant under evaluation; recorded on the run row. */
	variantId?: string;
	/** Evo suite this run evaluates; recorded on the run row. */
	suiteId?: string;
	/** Variant agent dir staged as a read-only overlay (`--agent-dir`). */
	agentDir?: string;
	/** Registered sha256 of the `agentDir` config; the runner re-verifies it before staging (`--agent-dir-hash`). */
	agentDirHash?: string;
	/** Source worktree mounted instead of this repo (`--source-root`). */
	sourceRoot?: string;
	/** Expected `<HEAD>[+<dirty hash>]` of the source root (`--source-identity`). */
	sourceIdentity?: string;
	/** Fixed container-safe models.yml (`--models-yaml`). */
	modelsYaml?: string;
	/** Pass provider keys into containers instead of the auth gateway (`--no-gateway`). */
	noGateway?: boolean;
	/** Evo-only: provider traffic goes through the manager's host proxy; no provider credential reaches the agent (`--provider-proxy`). */
	providerProxy?: boolean;
	/** Host env var NAMES forwarded into the container (`--env NAME`); values never recorded. */
	envNames?: string[];
	/** Evo-only: hash of the merged config.yml staged for this run. */
	stagedConfigHash?: string;
	/** Evo-only: hash of the fixed executor routing fields. */
	executorConfigHash?: string;
	/** Evo-only: content hash of the staged models.yml the run used. */
	modelsYamlHash?: string;
	/** Evo-only: sha256 of the proxy-rewritten models.yml with the endpoint canonicalized; the runner re-derives and checks it. */
	stagedModelsHash?: string;
	/** Evo-only: content hash of the suite manifest. */
	suiteHash?: string;
	/** Evo-only: identity of the task bytes evaluated (per-task hash digest, or pinned registry reference). */
	taskHash?: string;
	/** Extra raw runner args, appended verbatim. */
	extraArgs?: string[];
}

const ENV_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** Harbor flags whose value is always an env assignment `NAME=VALUE`. */
const HARBOR_ENV_FLAGS: Record<string, true> = {
	"--ae": true,
	"--agent-env": true,
	"--ve": true,
	"--verifier-env": true,
};
/** `-e`/`--env` is harbor's environment type: an env assignment only when the value has `=`. */
const HARBOR_ENVTYPE_FLAGS: Record<string, true> = { "-e": true, "--env": true };

/** NAME of every env assignment in a harbor argv tail. Never returns values. */
export function harborEnvAssignmentNames(args: readonly string[]): string[] {
	const names: string[] = [];
	const take = (value: string | undefined): void => {
		const eq = value?.indexOf("=") ?? -1;
		if (value !== undefined && eq > 0) names.push(value.slice(0, eq));
	};
	for (let i = 0; i < args.length; i++) {
		const arg = args[i];
		let flag = arg;
		let inline: string | undefined;
		if (arg.startsWith("-e=")) {
			flag = "-e";
			inline = arg.slice(3);
		} else if (arg.startsWith("-e") && arg.length > 2) {
			flag = "-e";
			inline = arg.slice(2);
		} else {
			const eq = arg.startsWith("--") ? arg.indexOf("=") : -1;
			if (eq !== -1) {
				flag = arg.slice(0, eq);
				inline = arg.slice(eq + 1);
			}
		}
		if (!HARBOR_ENV_FLAGS[flag] && !HARBOR_ENVTYPE_FLAGS[flag]) continue;
		if (inline !== undefined) take(inline);
		else take(args[++i]);
	}
	return names;
}

/** Host credential values at least this long match as substrings; shorter ones only match as a complete token. */
export const MIN_SECRET_VALUE_LENGTH = 8;

/** Word characters may continue a token; every other character, or a string edge, is a boundary. */
const WORD_CHAR = /\w/;

const HOST_VALUE_LABEL = "<host value>";

/** Deduped non-empty host values of the named credential env vars. */
export function credentialValuesFromEnv(names: readonly string[], env: Record<string, string | undefined>): string[] {
	const values = new Set<string>();
	for (const name of names) {
		const value = env[name];
		if (typeof value === "string" && value.length > 0) values.add(value);
	}
	return [...values];
}

/**
 * Values of `MIN_SECRET_VALUE_LENGTH` or more match as plain substrings. Shorter values match only on word
 * boundaries (string edge or non-word character on each side), so `abc` hits `rules/abc-x.md` and `A=abc&b` but
 * not `abcdef`. A secret whose own edge is a non-word character needs no boundary on that side.
 */
export function containsHostValue(node: string, secret: string): boolean {
	if (secret.length >= MIN_SECRET_VALUE_LENGTH) return node.includes(secret);
	if (secret.length === 0) return false;
	const needStart = WORD_CHAR.test(secret[0]);
	const needEnd = WORD_CHAR.test(secret[secret.length - 1]);
	for (let at = node.indexOf(secret); at !== -1; at = node.indexOf(secret, at + 1)) {
		const end = at + secret.length;
		if (needStart && at > 0 && WORD_CHAR.test(node[at - 1])) continue;
		if (needEnd && end < node.length && WORD_CHAR.test(node[end])) continue;
		return true;
	}
	return false;
}

/**
 * Walk every string leaf of a decoded config (also its JSON-decoded and `KEY=VALUE` value forms) and report
 * credential names assigned as `NAME=` plus the literal label `<host value>` when a host credential value appears.
 * Never returns or embeds values.
 */
export function findCredentialLeaks(value: unknown, names: readonly string[], values: readonly string[]): string[] {
	const hits = new Set<string>();
	const seenObjects = new WeakSet<object>();
	const seenStrings = new Set<string>();
	const stack: unknown[] = [value];
	while (stack.length > 0) {
		const node = stack.pop();
		if (typeof node === "string") {
			if (seenStrings.has(node)) continue;
			seenStrings.add(node);
			for (const name of names) if (node.includes(`${name}=`)) hits.add(name);
			if (values.some(secret => containsHostValue(node, secret))) hits.add(HOST_VALUE_LABEL);
			let decoded: unknown;
			try {
				decoded = JSON.parse(node);
			} catch {
				decoded = undefined;
			}
			if (decoded !== null && typeof decoded === "object") stack.push(decoded);
			else if (typeof decoded === "string" && decoded !== node) stack.push(decoded);
			const eq = node.indexOf("=");
			if (eq !== -1) stack.push(node.slice(eq + 1));
			continue;
		}
		if (node === null || typeof node !== "object") continue;
		if (seenObjects.has(node)) continue;
		seenObjects.add(node);
		if (Array.isArray(node)) {
			for (const item of node) stack.push(item);
			continue;
		}
		for (const [key, item] of Object.entries(node)) {
			stack.push(key);
			stack.push(item);
		}
	}
	return [...hits].sort();
}

/** Every models.yml the runner will read: `request.modelsYaml` plus each `--models-yaml <v>` / `--models-yaml=<v>` in extraArgs. */
export function effectiveModelsYaml(request: LaunchRequest): string[] {
	const files = new Set<string>();
	if (request.modelsYaml) files.add(request.modelsYaml);
	const args = request.extraArgs ?? [];
	for (let i = 0; i < args.length; i++) {
		const arg = args[i];
		if (arg === "--models-yaml") {
			const next = args[i + 1];
			if (next !== undefined) files.add(next);
		} else if (arg.startsWith("--models-yaml=")) {
			files.add(arg.slice("--models-yaml=".length));
		}
	}
	return [...files];
}

/** Reject launch requests that would carry env values (secrets) into persisted run state. Never echoes entries. */
export function assertLaunchEnvSafe(
	request: LaunchRequest,
	benchmark: string,
	credentials: { names: readonly string[]; values: readonly string[] } = { names: [], values: [] },
): void {
	for (const name of request.envNames ?? []) {
		if (typeof name !== "string" || !ENV_NAME.test(name)) {
			throw new Error(
				"envNames entries must be environment variable names (values are read from the host environment)",
			);
		}
	}
	const hits = findCredentialLeaks(request, credentials.names, credentials.values);
	if (hits.length > 0) {
		throw new Error(
			`launch request must not contain values for credential env ${hits.join(", ")}; use envNames so only variable names are recorded`,
		);
	}
	if (benchmark !== "harbor") return;
	const extra = request.extraArgs ?? [];
	const split = extra.indexOf("--");
	const head = split === -1 ? extra : extra.slice(0, split);
	const tail = split === -1 ? [] : extra.slice(split + 1);
	const bad =
		head.some(arg => arg === "-e" || arg === "--env" || arg.startsWith("--env=")) ||
		harborEnvAssignmentNames(tail).length > 0 ||
		tail.some(arg => HARBOR_ENV_FLAGS[arg.split("=", 1)[0]]);
	if (bad) {
		throw new Error("extraArgs must not set --env/-e; use envNames so only variable names are recorded");
	}
}

/** True when a dataset names a local Harbor task/dataset directory rather than a registry entry. */
export function isLocalDataset(dataset: string): boolean {
	return path.isAbsolute(dataset) || dataset.startsWith("./") || dataset.startsWith("../");
}

/** Resolve a local dataset path and require it to be an existing directory; throws a stable error. */
export function resolveLocalDataset(dataset: string): string {
	const resolved = path.resolve(dataset);
	let isDir = false;
	try {
		isDir = fs.statSync(resolved).isDirectory();
	} catch {
		/* reported below */
	}
	if (!isDir) throw new Error(`local dataset path is not an existing directory: ${resolved}`);
	return resolved;
}

/** Default `<model-slug>-<UTC stamp>` job name used when a launch does not name its job. */
export function defaultJobName(model: string): string {
	const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
	return `${model.replace(/[^a-zA-Z0-9]+/g, "-")}-${stamp}`;
}

/** Runner CLI flags (sans the `bun src/runner.ts` prefix) for a harbor launch. */
export function harborRunnerArgs(
	request: LaunchRequest,
	opts: { jobsDir: string; jobName: string; dataset: string },
): string[] {
	const datasetArgs = isLocalDataset(opts.dataset)
		? ["--path", resolveLocalDataset(opts.dataset)]
		: ["-d", opts.dataset];
	const argv = ["--model", request.model, ...datasetArgs, "--job-name", opts.jobName, "--jobs-dir", opts.jobsDir];
	// Prefer Apple Container when its CLI is present: native arm64 task
	// containers with no Docker daemon. The runner itself defaults to
	// docker, so the preference must be stated here.
	const environment = request.environment ?? (Bun.which("container") ? "apple-container" : "docker");
	argv.push("--environment", environment);
	if (request.platform) argv.push("--platform", request.platform);
	if (request.agent) argv.push("--agent", request.agent);
	// An explicit include list IS the sample — never let the runner's
	// default task cap truncate it.
	const tasks = request.tasks ?? (request.include && request.include.length > 0 ? request.include.length : undefined);
	if (tasks !== undefined) argv.push("--tasks", String(tasks));
	if (request.concurrency !== undefined) argv.push("--concurrency", String(request.concurrency));
	if (request.attempts !== undefined) argv.push("--attempts", String(request.attempts));
	if (request.timeoutMultiplier !== undefined) argv.push("--timeout-multiplier", String(request.timeoutMultiplier));
	if (request.webSearch) argv.push("--web-search");
	if (request.thinking) argv.push("--thinking", request.thinking);
	if (request.agentDir) argv.push("--agent-dir", request.agentDir);
	if (request.agentDirHash) argv.push("--agent-dir-hash", request.agentDirHash);
	if (request.sourceRoot) argv.push("--source-root", request.sourceRoot);
	if (request.sourceIdentity) argv.push("--source-identity", request.sourceIdentity);
	if (request.modelsYaml) argv.push("--models-yaml", request.modelsYaml);
	if (request.modelsYamlHash) argv.push("--models-yaml-hash", request.modelsYamlHash);
	if (request.stagedModelsHash) argv.push("--staged-models-hash", request.stagedModelsHash);
	if (request.noGateway) argv.push("--no-gateway");
	if (request.providerProxy) argv.push("--provider-proxy");
	for (const name of request.envNames ?? []) argv.push("--env", name);
	// JSON-encode so a string like "1" or "true" stays a string when the runner JSON-parses the value.
	for (const key of Object.keys(request.settings ?? {}).sort()) {
		argv.push("--setting", `${key}=${JSON.stringify(request.settings?.[key])}`);
	}
	if (request.keepSession) argv.push("--keep-session");
	for (const task of request.include ?? []) argv.push("--include", task);
	if (request.prewalk) {
		argv.push("--agent-arg", "--prewalk");
		if (request.prewalk.into) {
			argv.push("--agent-arg", "--prewalk-into", "--agent-arg", request.prewalk.into);
			const provider = request.prewalk.into.split("/", 1)[0];
			if (provider && request.prewalk.into.includes("/")) argv.push("--providers", provider);
		}
	}
	if (request.prebuiltBinaries) {
		for (const name of ["omp-linux-arm64", "omp-linux-x64"]) {
			const binary = path.join(REPO_ROOT, "packages", "coding-agent", "dist", name);
			if (fs.existsSync(binary)) argv.push("--binary", binary);
		}
	}
	argv.push(...(request.extraArgs ?? []));
	return argv;
}
