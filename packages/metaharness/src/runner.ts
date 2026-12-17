#!/usr/bin/env bun
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { type GeneratedProvider, getBundledModel } from "@oh-my-pi/pi-catalog/models";
/**
 * Harbor benchmark runner for the local `omp` build.
 *
 * Orchestrates Harbor (`harbor run`) against any Harbor dataset (default
 * terminal-bench-2) using a custom agent (`agent/omp_local.py`) that installs
 * the working tree at /work/pi and routes all model auth through the host pm2
 * auth-gateway (no provider keys ever enter the task containers).
 *
 * It owns the terminal: Harbor's own output is redirected to a log file and this
 * process renders a live dashboard (progress / success% / spend / tokens / ETA)
 * by polling each trial's `result.json`. On completion it writes a markdown report.
 *
 *   metaharness harbor --model anthropic/claude-sonnet-4-6 --tasks 20 --concurrency 4
 *   metaharness harbor --agent oracle --tasks 2        # cheap pipeline smoke
 *   metaharness harbor --help
 */
import type { Server } from "bun";
import { composeOverlayPath, writeComposeOverlayFile } from "./compose-overlay";
import { assertNoHostCredentialValues, readModelsEnvNames, readModelsEnvNamesSync } from "./evo/models-yaml";
import { assertProxyForwardsNoCredentials, PROXY_TOKEN_ENV } from "./evo/proxy-models";
import { modelsScanValues } from "./evo/credential-scan";
import { withDirLock } from "./evo/dir-lock";
import { stageAgentOverlay } from "./evo/overlay";
import { assertPlainPath } from "./evo/path-guard";
import { assertJobsDirOutsideSource } from "./evo/jobs-dir-guard";
import {
	formatSourceIdentity,
	parseRegisteredIdentity,
	SOURCE_IDENTITY_SCHEME,
	sourceIdentity,
} from "./evo/source-identity";
import {
	assertStagedMatchesRegistered,
	removeStagedSource,
	type StagedSource,
	stageSource,
	verifyStagedSource,
} from "./evo/source-stage";
import { probeProxyLiveness } from "./evo/provider-proxy";
import { classifyHarborPhase, type FailurePhase } from "./evo/failure-phase";
import { summarizeOmpTranscript, type TranscriptMetrics } from "./evo/transcript";
import {
	credentialValuesFromEnv,
	defaultJobName,
	findCredentialLeaks,
	harborRunnerArgs,
	type LaunchRequest,
	type TaskPlatform,
} from "./launch-args";
import { BENCH_SETTINGS } from "./bench-settings";
import { gatewayProviderIds, type ProviderForwarder, routingModelsYaml, startProviderForwarder } from "./tb/forwarder";
import type { ProviderRoutes } from "./tb/types";

// ────────────────────────────────────────────────────────────────────── config

const REPO_ROOT = path.resolve(import.meta.dir, "..", "..", "..");
const PKG_DIR = path.resolve(import.meta.dir, "..");
const AGENT_DIR = path.join(PKG_DIR, "agent");
/** Coding-agent package dir inside a source root. */
function codingAgentDir(sourceRoot: string): string {
	return path.join(sourceRoot, "packages", "coding-agent");
}
const AGENT_IMPORT_PATH = "omp_local:OmpLocal";
const PI_UPSTREAM_IMPORT_PATH = "pi_upstream:PiUpstream";
const ISOLATED_LOGS_ENV_IMPORT_PATH = "docker_isolated_logs:DockerIsolatedLogsEnvironment";
/** Upstream `@earendil-works/pi-coding-agent` version pinned for `--agent pi`. */
const PI_UPSTREAM_VERSION = "0.86.1";
/** Agents this runner installs itself (config + secrets travel via `OMP_BENCH_*`). */
const MANAGED_AGENTS: Record<string, true> = { omp: true, pi: true };

/** Container-side mount points for `--install source` (must match omp_local.py defaults). */
const SOURCE_SRC_MOUNT = "/opt/omp/src";
const SOURCE_BIN_MOUNT = "/opt/omp/bin";
/** Container-side mount of the staged agent overlay (must match omp_local.py's OMP_BENCH_AGENT_OVERLAY). */
const AGENT_OVERLAY_MOUNT = "/opt/omp/agent-overlay";

/** Host address containers see on Apple Container's vmnet (bridge) network. */
const VMNET_HOST_IP = "192.168.64.1";
const DOCKER_GATEWAY_URL = "http://host.docker.internal:4000";
const VMNET_GATEWAY_URL = `http://${VMNET_HOST_IP}:4000`;
/**
 * Resolver injected into Apple Container runs (OMP_BENCH_CONTAINER_DNS overrides).
 * The vmnet gateway resolver (192.168.64.1:53) is unreachable when VPN/DNS
 * agents on the host intercept port 53, so containers get an explicit one.
 */
const CONTAINER_DNS = process.env.OMP_BENCH_CONTAINER_DNS || "1.1.1.1";

export interface Config {
	models: string[];
	dataset: string;
	tasks: number;
	concurrency: number;
	attempts: number;
	include: string[];
	exclude: string[];
	thinking: string | null;
	/** Extra args forwarded verbatim to the in-container omp CLI invocation (repeatable). */
	agentArgs: string[];
	/** omp tool allowlist (`--tools`); `null` keeps omp's default tool set. */
	tools: string[] | null;
	/** Extra omp settings written into the container config (dotted key → JSON value). */
	settings: Record<string, unknown>;
	/** Keep omp session files under `<trial>/agent/sessions/` instead of `--no-session`. */
	keepSession: boolean;

	agent: string;
	install: "source" | "local" | "published";
	version: string | null;
	tarball: string | null;
	binaryArm64: string | null;
	binaryX64: string | null;
	build: boolean;
	jobsDir: string;
	jobName: string | null;
	gatewayUrl: string;
	gatewayToken: string;
	providers: string[];
	gateway: boolean;
	/** Enable omp's Spotlight experiment, ranked through the auth gateway's `/v1/spotlight`. */
	spotlight: boolean;
	webSearch: boolean;
	allowHosts: string[];
	timeoutMultiplier: number | null;
	yes: boolean;
	dryRun: boolean;
	cleanup: boolean;
	cleanupForce: boolean;
	hostNetwork: boolean;
	/** Job name (or job dir path) to resume via `harbor job resume` instead of starting a new run. */
	resume: string | null;
	/** With resume: evict+re-run completed trials that errored with these exception types. */
	filterErrorTypes: string[];
	/** Harbor environment backend running the task containers. */
	envType: "docker" | "apple-container";
	/** Task container platform (`--platform`); null runs the daemon's native arch. Decides the source deps/addon arch. */
	platform: TaskPlatform | null;
	/** Docker only: keep /logs/verifier inside the container (agent/docker_isolated_logs.py). */
	isolateVerifierLogs: "auto" | "on" | "off";
	passthrough: string[];
	env: Record<string, string>;
	/** `--env KEY` names whose values come from the host; values are never snapshotted. */
	hostEnvKeys: string[];
	/** Variant agent dir staged into a read-only overlay mounted at `~/.omp/agent`. */
	agentDir: string | null;
	/** Registered sha256 of `agentDir`; the overlay is staged only from bytes that still hash to it (`--agent-dir-hash`). */
	agentDirHash: string | null;
	/** Repo/worktree mounted as the omp source and used for dependency hashing. */
	sourceRoot: string;
	/** Expected `<ref>[+<dirtyHash>]` identity of `sourceRoot`; checked before spawn. */
	sourceIdentity: string | null;
	/**
	 * Identity of `sourceRoot` re-read after harbor returned; persisted to runner-config.json
	 * (`unknown` when recomputation failed). Differs from `sourceIdentity` when the bind-mounted
	 * source changed during the run, which makes the run non-comparable.
	 */
	postRunSourceIdentity?: string;
	/** Fixed container-safe models.yml used instead of generated gateway routing. */
	modelsYaml: string | null;
	/** Expected sha256 of the `modelsYaml` bytes; verified before the file is staged (`--models-yaml-hash`). */
	modelsYamlHash: string | null;
	/** Expected sha256 of the proxy-rewritten models.yml, endpoint canonicalized (`--staged-models-hash`). */
	stagedModelsHash: string | null;
	/** Provider traffic goes through the manager's host proxy; the agent gets a per-run token, never a provider key. */
	providerProxy: boolean;
}

/** Throw unless `cfg.modelsYaml` bytes hash to the recorded `--models-yaml-hash` (no-op without one). */
function assertModelsYamlHash(cfg: Config): void {
	if (!cfg.modelsYaml || !cfg.modelsYamlHash) return;
	const actual = new Bun.CryptoHasher("sha256").update(fs.readFileSync(cfg.modelsYaml)).digest("hex");
	if (actual !== cfg.modelsYamlHash) {
		throw new Error(
			`models.yml hash mismatch for ${cfg.modelsYaml}: expected ${cfg.modelsYamlHash}, actual ${actual}`,
		);
	}
}

function defaultConfig(): Config {
	return {
		models: [],
		dataset: "terminal-bench@2.0",
		tasks: 20,
		concurrency: 4,
		attempts: 1,
		include: [],
		exclude: [],
		thinking: null,
		agentArgs: [],
		tools: null,
		settings: {},
		keepSession: false,

		agent: "omp",
		install: "source",
		version: null,
		tarball: null,
		binaryArm64: null,
		binaryX64: null,
		build: true,
		jobsDir: path.join(REPO_ROOT, "runs", "harbor"),
		jobName: null,
		gatewayUrl: DOCKER_GATEWAY_URL,
		gatewayToken: "no-auth",
		providers: [],
		gateway: true,
		spotlight: false,
		webSearch: false,
		allowHosts: [],
		timeoutMultiplier: null,
		yes: true,
		dryRun: false,
		cleanup: false,
		cleanupForce: false,
		hostNetwork: false,
		resume: null,
		filterErrorTypes: [],
		envType: "docker",
		platform: null,
		isolateVerifierLogs: "auto",
		passthrough: [],
		env: {},
		hostEnvKeys: [],
		agentDir: null,
		agentDirHash: null,
		sourceRoot: REPO_ROOT,
		sourceIdentity: null,
		modelsYaml: null,
		modelsYamlHash: null,
		stagedModelsHash: null,
		providerProxy: false,
	};
}

const HELP = `metaharness runner (local omp)

Usage: metaharness harbor [options] [-- <extra harbor args>]

Commands:
  cleanup                        Force-remove ALL leftover Harbor containers + networks, then exit

Model / agent:
  -m, --model <provider/model>   Model (repeatable). Default anthropic/claude-sonnet-4-6
      --agent <name>             omp (default) | oracle | nop | any harbor agent
      --install <source|local|published> omp install mode (default: source).
                                 source = mount /work/pi read-only + prebuilt linux deps tree; TS changes
                                 apply per-trial with no rebuild. local = pack a tarball. published = npm.
      --version <v>              omp version for published install (default: latest)
      --thinking <level>         off|minimal|low|medium|high|xhigh|max|persistent

      --tarball <path>           Reuse a prebuilt omp tarball (implies --install local, --no-build)
      --no-build                 Skip packing; reuse newest tarball in bench dir (--install local)
      --agent-arg <arg>          Extra arg forwarded verbatim to the in-container omp CLI (repeatable)
      --tools <a,b,c>            omp tool allowlist; enables the find tool when listed
      --setting <key=value>      omp setting for the container config, e.g. edit.mode=sloppy (repeatable; JSON values)
      --env <KEY[=VALUE]>        Forward env into omp container (repeatable).
                                 KEY alone forwards the host value; nothing else from the host env is forwarded.
                                 Credentials named by --models-yaml apiKey must use the KEY form.
      --agent-dir <path>         Variant agent dir (AGENTS.md, config.yml, rules/, skills/, ...) staged into a
                                 read-only overlay; the fixed model owns routing/retry, --setting wins last
      --agent-dir-hash <hex>     Expected sha256 of --agent-dir content; mismatch aborts staging
      --source-root <path>       Git worktree mounted as the omp source (default: this repo)
      --source-identity <id>     Expected <HEAD>[+<dirty hash>] of --source-root; mismatch aborts the launch
      --models-yaml <path>       Fixed models.yml for the container (works with --no-gateway)
      --models-yaml-hash <hex>   Expected sha256 of --models-yaml; mismatch aborts the launch
      --staged-models-hash <hex> Expected sha256 of the proxy-rewritten models.yml (endpoint canonicalized)

Dataset / scale:
  -l, --tasks <N>                Max tasks (default 20)
  -n, --concurrency <N>          Concurrent trials (default 4)
  -k, --attempts <N>             Attempts per task (default 1)
  -i, --include <glob>           Include task name (repeatable)
  -x, --exclude <glob>           Exclude task name (repeatable)
  -d, --dataset <name@ver>       Default terminal-bench@2.0
      --path <dir>               Local Harbor task/dataset directory (harbor run --path); replaces -d

Gateway (auth, no keys in container; providers the gateway doesn't serve but
~/.omp/agent/models.yml defines go through a host-side credential forwarder):
      --gateway-url <url>        Default http://host.docker.internal:4000
      --gateway-token <tok>      Default "no-auth" (gateway runs --no-auth)
      --providers <csv>          Providers to route (default: model provider + anthropic,openai-codex)
      --provider-proxy           Route provider traffic through the manager's host proxy (env OMP_EVO_PROXY_PORT/TOKEN); no key enters the agent
      --keep-session             Keep omp session files (incl. advisor transcripts) in <trial>/agent/sessions/
      --no-gateway               Pass host provider API keys into containers instead
      --spotlight                Enable omp's Spotlight experiment, ranked through the gateway's
                                 /v1/spotlight with the host's stencil.so login (needs the gateway)
      --web-search               Enable omp web_search (off by default; can't auth via gateway)
      --allow-host <host>        harbor --allow-agent-host (repeatable)

Environment:
      --environment <type>       docker (default) | apple-container (Apple 'container' CLI;
                                 no Docker needed, gateway auto-forwarded via 192.168.64.1)
      --platform <os/arch>       linux/amd64 | linux/arm64 task containers (default: daemon native).
                                 linux/amd64 on an arm64 Docker Desktop runs under emulation
      --isolate-verifier-logs <auto|on|off>
                                 Keep /logs/verifier inside the container instead of bind-mounting
                                 it, so its permissions hold (default auto: on for VM-backed Docker
                                 hosts — macOS, OrbStack, Docker Desktop — which ignore bind-mount
                                 permissions)

Output / control:
  -o, --jobs-dir <path>          Default <repo>/runs/harbor
      --job-name <name>          Default <model>-<timestamp>
      --resume <name|path>       Resume that job dir: the original launch flags are recovered
                                 automatically (runner-config.json / manager.json), completed
                                 trials are kept and paid for once, the rest re-run
      --filter-error-type <T>    With --resume: also re-run completed trials whose exception
                                 type is <T> (repeatable; CancelledError is always evicted)
      --dry-run                  Print the harbor command + models.yml and exit
      --cleanup                  Clean up stale and exited Harbor Docker resources safely before starting (docker only)
      --cleanup-force            Force-stop and remove ALL previous Harbor Docker containers and networks (docker only)
      --host-network             Run Docker task containers using host networking (experimental)
  -h, --help                     This help
`;

// ───────────────────────────────────────────────────────────────── arg parsing

export function parseArgs(argv: string[]): Config {
	const cfg = defaultConfig();
	for (let i = 0; i < argv.length; i++) {
		let arg = argv[i];
		if (arg === "--") {
			cfg.passthrough.push(...argv.slice(i + 1));
			break;
		}
		let inlineValue: string | null = null;
		const eq = arg.startsWith("--") ? arg.indexOf("=") : -1;
		if (eq !== -1) {
			inlineValue = arg.slice(eq + 1);
			arg = arg.slice(0, eq);
		}
		const take = (flag: string): string => {
			if (inlineValue !== null) return inlineValue;
			const v = argv[i + 1];
			if (v === undefined) throw new Error(`missing value for ${flag}`);
			i++;
			return v;
		};
		switch (arg) {
			case "-m":
			case "--model":
				cfg.models.push(take(arg));
				break;
			case "--agent":
				cfg.agent = take(arg);
				break;
			case "--install": {
				const v = take(arg);
				if (v !== "source" && v !== "local" && v !== "published") {
					throw new Error("--install must be source|local|published");
				}
				cfg.install = v;
				break;
			}
			case "--version":
				cfg.version = take(arg);
				break;
			case "--thinking":
				cfg.thinking = take(arg);
				break;
			case "--tarball":
				cfg.tarball = path.resolve(take(arg));
				cfg.install = "local";
				cfg.build = false;
				break;
			case "--binary": {
				const p = path.resolve(take(arg));
				const base = path.basename(p);
				if (/arm64|aarch64/.test(base)) cfg.binaryArm64 = p;
				else if (/x64|x86[_-]?64|amd64/.test(base)) cfg.binaryX64 = p;
				else throw new Error(`--binary: cannot infer arch from ${base} (expect arm64/x64 in filename)`);
				cfg.build = false;
				break;
			}
			case "--no-build":
				cfg.build = false;
				break;
			case "--agent-arg":
				cfg.agentArgs.push(take(arg));
				break;
			case "--setting": {
				const spec = take(arg);
				const eq = spec.indexOf("=");
				if (eq <= 0) throw new Error("--setting expects key=value");
				const raw = spec.slice(eq + 1);
				let value: unknown = raw;
				try {
					value = JSON.parse(raw);
				} catch {
					// bare strings stay strings
				}
				cfg.settings[spec.slice(0, eq)] = value;
				break;
			}
			case "--keep-session":
				cfg.keepSession = true;
				break;
			case "--tools":
				cfg.tools = take(arg)
					.split(",")
					.map(tool => tool.trim())
					.filter(tool => tool.length > 0);
				if (cfg.tools.length === 0) throw new Error("--tools must name at least one tool");
				break;
			case "-l":
			case "--tasks":
			case "--n-tasks":
				cfg.tasks = Number(take(arg));
				break;
			case "-n":
			case "--concurrency":
			case "--n-concurrent":
				cfg.concurrency = Number(take(arg));
				break;
			case "-k":
			case "--attempts":
			case "--n-attempts":
				cfg.attempts = Number(take(arg));
				break;
			case "-i":
			case "--include":
				cfg.include.push(take(arg));
				break;
			case "-x":
			case "--exclude":
				cfg.exclude.push(take(arg));
				break;
			case "-d":
			case "--dataset":
				cfg.dataset = take(arg);
				break;
			case "--path":
				cfg.dataset = path.resolve(assertPlainPath("--path", take(arg)));
				break;

			case "--gateway-url":
				cfg.gatewayUrl = take(arg);
				break;
			case "--gateway-token":
				cfg.gatewayToken = take(arg);
				break;
			case "--providers":
				cfg.providers.push(
					...take(arg)
						.split(",")
						.map(s => s.trim())
						.filter(Boolean),
				);
				break;
			case "--agent-dir":
				cfg.agentDir = path.resolve(assertPlainPath("--agent-dir", take(arg)));
				break;
			case "--agent-dir-hash": {
				const value = take(arg);
				if (!/^[0-9a-f]{64}$/.test(value)) throw new Error("--agent-dir-hash must be 64 lowercase hex characters");
				cfg.agentDirHash = value;
				break;
			}
			case "--source-root":
				cfg.sourceRoot = path.resolve(assertPlainPath("--source-root", take(arg)));
				break;
			case "--source-identity":
				cfg.sourceIdentity = take(arg);
				break;
			case "--models-yaml":
				cfg.modelsYaml = path.resolve(assertPlainPath("--models-yaml", take(arg)));
				break;
			case "--models-yaml-hash": {
				const value = take(arg);
				if (!/^[0-9a-f]{64}$/.test(value))
					throw new Error("--models-yaml-hash must be 64 lowercase hex characters");
				cfg.modelsYamlHash = value;
				break;
			}
			case "--staged-models-hash": {
				const value = take(arg);
				if (!/^[0-9a-f]{64}$/.test(value))
					throw new Error("--staged-models-hash must be 64 lowercase hex characters");
				cfg.stagedModelsHash = value;
				break;
			}
			case "--no-gateway":
				cfg.gateway = false;
				break;
			case "--provider-proxy":
				cfg.providerProxy = true;
				break;
			case "--spotlight":
				cfg.spotlight = true;
				break;
			case "--web-search":
				cfg.webSearch = true;
				break;
			case "--allow-host":
				cfg.allowHosts.push(take(arg));
				break;
			case "-o":
			case "--jobs-dir":
				cfg.jobsDir = path.resolve(assertPlainPath("--jobs-dir", take(arg)));
				break;
			case "--job-name":
				cfg.jobName = take(arg);
				break;
			case "--resume":
				cfg.resume = take(arg);
				break;
			case "--filter-error-type":
				cfg.filterErrorTypes.push(take(arg));
				break;
			case "--timeout-multiplier":
				cfg.timeoutMultiplier = Number(take(arg));
				break;
			case "--dry-run":
				cfg.dryRun = true;
				break;
			case "--cleanup":
				cfg.cleanup = true;
				break;
			case "--cleanup-force":
				cfg.cleanupForce = true;
				break;
			case "--host-network":
				cfg.hostNetwork = true;
				break;
			case "-y":
			case "--yes":
				cfg.yes = true;
				break;
			case "-h":
			case "--help":
				process.stdout.write(HELP);
				process.exit(0);
				break;
			case "-e":
			case "--env": {
				const spec = take(arg);
				const eq2 = spec.indexOf("=");
				if (eq2 === -1) {
					const hostVal = process.env[spec];
					if (hostVal !== undefined) {
						cfg.env[spec] = hostVal;
						if (!cfg.hostEnvKeys.includes(spec)) cfg.hostEnvKeys.push(spec);
					}
				} else {
					cfg.env[spec.slice(0, eq2)] = spec.slice(eq2 + 1);
					cfg.hostEnvKeys = cfg.hostEnvKeys.filter(key => key !== spec.slice(0, eq2));
				}
				break;
			}
			case "--environment": {
				const v = take(arg);
				if (v !== "docker" && v !== "apple-container") {
					throw new Error("--environment must be docker|apple-container");
				}
				cfg.envType = v;
				break;
			}
			case "--platform": {
				const v = take(arg);
				if (v !== "linux/amd64" && v !== "linux/arm64")
					throw new Error("--platform must be linux/amd64|linux/arm64");
				cfg.platform = v;
				break;
			}
			case "--isolate-verifier-logs": {
				const v = take(arg);
				if (v !== "auto" && v !== "on" && v !== "off") {
					throw new Error("--isolate-verifier-logs must be auto|on|off");
				}
				cfg.isolateVerifierLogs = v;
				break;
			}
			default:
				throw new Error(`unknown flag: ${arg} (see --help)`);
		}
	}
	if (cfg.models.length === 0) cfg.models = ["anthropic/claude-sonnet-4-6"];
	if (cfg.spotlight) {
		if (!cfg.gateway) throw new Error("--spotlight needs the auth gateway (drop --no-gateway)");
		if (cfg.agent !== "omp") throw new Error("--spotlight needs --agent omp");
	}
	if (cfg.envType === "apple-container") {
		if (cfg.hostNetwork) throw new Error("--host-network is docker-only (compose overlay)");
		// host.docker.internal doesn't exist on vmnet; containers reach the host at the bridge address.
		if (cfg.gatewayUrl === DOCKER_GATEWAY_URL) cfg.gatewayUrl = VMNET_GATEWAY_URL;
		if (cfg.platform === "linux/amd64") throw new Error("--platform: apple-container runs linux/arm64 only");
	}
	return cfg;
}

// ─────────────────────────────────────────────────────────────────── resume

/** manager.json launch record written by RunStore.registerLaunch. */
interface ManagerRecord {
	benchmark?: string;
	dataset?: string;
	config?: LaunchRequest;
}

/**
 * Recover the original launch Config for `--resume <job>` — nothing needs
 * re-specifying. Prefers the exact Config snapshot recorded at launch
 * (`_bench/<job>/runner-config.json`), falling back to rebuilding runner argv
 * from the manager.json launch record of API-launched runs. The job dir's own
 * harbor config.json decides the container backend: harbor rejects a resume
 * whose reconstructed config differs from the recorded one.
 */
export function resolveResumeConfig(cli: Config): Config {
	const spec = cli.resume as string;
	const jobsDir = spec.includes(path.sep) ? path.dirname(path.resolve(spec)) : cli.jobsDir;
	const jobName = path.basename(spec);
	const jobDir = path.join(jobsDir, jobName);
	const jobConfig = readJson(path.join(jobDir, "config.json")) as { environment?: { type?: string } } | null;
	if (!jobConfig) throw new Error(`--resume: ${jobDir} has no harbor config.json (not a harbor job dir)`);

	let cfg: Config | null = null;
	const saved = readJson(path.join(jobsDir, "_bench", jobName, "runner-config.json"));
	if (saved && typeof saved === "object") {
		cfg = { ...defaultConfig(), ...(saved as Partial<Config>) };
	} else {
		const manager = readJson(path.join(jobDir, "manager.json")) as ManagerRecord | null;
		if (manager?.config) {
			if (manager.benchmark && manager.benchmark !== "harbor") {
				throw new Error(`--resume supports only harbor runs (${jobName} is ${manager.benchmark})`);
			}
			const dataset = manager.config.dataset ?? manager.dataset ?? "terminal-bench@2.0";
			cfg = parseArgs(harborRunnerArgs(manager.config, { jobsDir, jobName, dataset }));
		}
	}
	if (!cfg) {
		throw new Error(
			`--resume: no recorded launch config for ${jobName} ` +
				`(missing both _bench/${jobName}/runner-config.json and ${jobName}/manager.json)`,
		);
	}
	// Host-sourced env values are never snapshotted; re-read them from this shell.
	for (const key of cfg.hostEnvKeys ?? []) {
		const value = process.env[key];
		if (value !== undefined) cfg.env[key] = value;
	}
	cfg.jobsDir = jobsDir;
	cfg.jobName = jobName;
	cfg.resume = spec;
	// The recorded backend wins over any reconstruction-time preference
	// (e.g. apple-container auto-detection added after the original run).
	const recorded = jobConfig.environment?.type;
	if ((recorded === "docker" || recorded === "apple-container") && cfg.envType !== recorded) {
		if (recorded === "apple-container" && cfg.gatewayUrl === DOCKER_GATEWAY_URL) cfg.gatewayUrl = VMNET_GATEWAY_URL;
		else if (recorded === "docker" && cfg.gatewayUrl === VMNET_GATEWAY_URL) cfg.gatewayUrl = DOCKER_GATEWAY_URL;
		cfg.envType = recorded;
	}
	// Knobs owned by the resume invocation, not the original launch.
	cfg.filterErrorTypes = cli.filterErrorTypes;
	cfg.passthrough = cli.passthrough;
	cfg.dryRun = cli.dryRun;
	cfg.cleanup = cli.cleanup;
	cfg.cleanupForce = cli.cleanupForce;
	return cfg;
}
// ──────────────────────────────────────────────────────────────────── helpers

const isTTY = Boolean(process.stdout.isTTY);
const useColor = isTTY && !process.env.NO_COLOR;
const ESC = "\x1b[";
function c(code: string, s: string): string {
	return useColor ? `${ESC}${code}m${s}${ESC}0m` : s;
}
const dim = (s: string): string => c("2", s);
const bold = (s: string): string => c("1", s);
const green = (s: string): string => c("32", s);
const red = (s: string): string => c("31", s);
const yellow = (s: string): string => c("33", s);
const cyan = (s: string): string => c("36", s);
const gray = (s: string): string => c("90", s);

function fmtUsd(n: number): string {
	if (n >= 100) return `$${n.toFixed(0)}`;
	if (n >= 1) return `$${n.toFixed(2)}`;
	return `$${n.toFixed(3)}`;
}
function fmtNum(n: number): string {
	if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
	if (n >= 1e3) return `${(n / 1e3).toFixed(1)}k`;
	return `${n}`;
}
function fmtDur(ms: number): string {
	if (!Number.isFinite(ms) || ms < 0) return "—";
	const s = Math.floor(ms / 1000);
	const h = Math.floor(s / 3600);
	const m = Math.floor((s % 3600) / 60);
	const sec = s % 60;
	if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
	return `${m}:${String(sec).padStart(2, "0")}`;
}
function bar(frac: number, width: number): string {
	const f = Math.max(0, Math.min(1, frac));
	const filled = Math.round(f * width);
	return "█".repeat(filled) + "░".repeat(width - filled);
}
function pad(s: string, w: number): string {
	return s.length >= w ? s.slice(0, w) : s + " ".repeat(w - s.length);
}

function agentArgsLabel(cfg: Config): string | null {
	return cfg.agentArgs.length > 0 ? cfg.agentArgs.join(" ") : null;
}

// ───────────────────────────────────────────────────────────── result parsing

export type TrialStatus = "pass" | "fail" | "error" | "running";

export interface Trial {
	name: string;
	status: TrialStatus;
	reward: number | null;
	costUsd: number;
	tokIn: number;
	tokOut: number;
	tokCache: number;
	durationMs: number;
	detail: string;
	/** Failure provenance; null while running. */
	phase: FailurePhase | null;
	/** Terminal-trial transcript metrics; null while running. */
	transcript: TranscriptMetrics | null;
}

interface AgentCtxLike {
	n_input_tokens?: unknown;
	n_cache_tokens?: unknown;
	n_output_tokens?: unknown;
	cost_usd?: unknown;
}

function num(v: unknown): number {
	return typeof v === "number" && Number.isFinite(v) ? v : 0;
}

function resolveReward(rewards: Record<string, number> | null): number | null {
	if (!rewards) return null;
	const vals = Object.values(rewards).filter(v => typeof v === "number");
	if (vals.length === 0) return null;
	if (typeof rewards.reward === "number") return rewards.reward;
	return Math.max(...vals);
}

function readJson(file: string): unknown {
	try {
		return JSON.parse(fs.readFileSync(file, "utf8"));
	} catch {
		return null;
	}
}

/** Running usage totals for one live trial's transcript, plus the parse cursor. */
interface CostProbe {
	/** Bytes of the transcript already consumed. */
	offset: number;
	/** Trailing partial line carried to the next read (bytes, so multi-byte chars survive chunking). */
	remainder: Buffer;
	/** True while discarding an oversized line (resync at the next newline). */
	discarding: boolean;
	costUsd: number;
	tokIn: number;
	tokOut: number;
	tokCache: number;
}

/** Incremental parse state per live transcript path. Entries are dropped once the trial finishes. */
const costProbes = new Map<string, CostProbe>();

/** First sight of an already-huge transcript: parse only its tail (undercounts cost, never OOMs). */
const COST_PROBE_FIRST_SCAN_BYTES = 16 * 1024 * 1024;
/** A single line longer than this is bloat/corruption, never a usage event: skip it. */
const COST_PROBE_MAX_LINE_BYTES = 4 * 1024 * 1024;
const COST_PROBE_CHUNK_BYTES = 1024 * 1024;

/** Accumulate assistant `message_end` usage from one complete transcript line. */
function probeLine(line: string, probe: CostProbe): void {
	const trimmed = line.trim();
	if (!trimmed) return;
	try {
		const event = JSON.parse(trimmed);
		if (event?.type !== "message_end") return;
		const message = event.message;
		if (!message || typeof message !== "object" || message.role !== "assistant") return;
		const usage = message.usage;
		if (!usage || typeof usage !== "object") return;
		probe.tokIn += num(usage.input) + num(usage.cacheRead);
		probe.tokOut += num(usage.output);
		probe.tokCache += num(usage.cacheRead);
		const cost = usage.cost;
		if (cost && typeof cost === "object") probe.costUsd += num(cost.total);
	} catch {
		/* Ignore malformed lines from incomplete writes */
	}
}

/**
 * Realtime usage for a still-running trial, read incrementally from its
 * `agent/omp.txt` JSONL. Only bytes appended since the previous call are read
 * and parsed — both this runner's render loop and the manager's 2s sync tick
 * call this for every live trial, and a full-file reread used to block the
 * event loop for seconds (and OOM outright on runaway multi-GB transcripts).
 */
function probeTrialCost(ompLogPath: string): CostProbe | null {
	let size: number;
	try {
		size = fs.statSync(ompLogPath).size;
	} catch {
		return costProbes.get(ompLogPath) ?? null;
	}
	let probe = costProbes.get(ompLogPath);
	if (!probe || size < probe.offset) {
		// New (or truncated/rotated) transcript. Skip a pre-existing giant head.
		probe = {
			offset: Math.max(0, size - COST_PROBE_FIRST_SCAN_BYTES),
			remainder: Buffer.alloc(0),
			discarding: size > COST_PROBE_FIRST_SCAN_BYTES, // resync to the next full line
			costUsd: 0,
			tokIn: 0,
			tokOut: 0,
			tokCache: 0,
		};
		costProbes.set(ompLogPath, probe);
	}
	if (size === probe.offset) return probe;
	let fd: number;
	try {
		fd = fs.openSync(ompLogPath, "r");
	} catch {
		return probe;
	}
	try {
		const chunk = Buffer.allocUnsafe(COST_PROBE_CHUNK_BYTES);
		for (;;) {
			const read = fs.readSync(fd, chunk, 0, chunk.length, probe.offset);
			if (read <= 0) break;
			probe.offset += read;
			const data = Buffer.concat([probe.remainder, chunk.subarray(0, read)]);
			let start = 0;
			for (;;) {
				const nl = data.indexOf(0x0a, start);
				if (nl === -1) break;
				if (probe.discarding) probe.discarding = false;
				else probeLine(data.subarray(start, nl).toString("utf8"), probe);
				start = nl + 1;
			}
			probe.remainder = data.subarray(start);
			if (probe.remainder.length > COST_PROBE_MAX_LINE_BYTES) {
				probe.remainder = Buffer.alloc(0);
				probe.discarding = true;
			}
		}
	} catch {
		/* keep whatever was accumulated; retry next tick */
	} finally {
		fs.closeSync(fd);
	}
	return probe;
}

/** Parse one trial directory into a Trial, or null if it isn't a trial dir yet. */
function parseTrial(dir: string, name: string, providerRouteLost: boolean): Trial | null {
	const resultPath = path.join(dir, "result.json");
	if (!fs.existsSync(resultPath)) {
		// running: dir exists, no result yet. Use dir mtime as start proxy.
		let started = Date.now();
		try {
			started = fs.statSync(dir).mtimeMs;
		} catch {
			/* ignore */
		}

		// Realtime cost from the live agent omp.txt log, parsed incrementally.
		const probe = probeTrialCost(path.join(dir, "agent", "omp.txt"));
		const costUsd = probe?.costUsd ?? 0;
		const tokIn = probe?.tokIn ?? 0;
		const tokOut = probe?.tokOut ?? 0;
		const tokCache = probe?.tokCache ?? 0;

		return {
			name,
			status: "running",
			reward: null,
			costUsd,
			tokIn,
			tokOut,
			tokCache,
			durationMs: Date.now() - started,
			detail: "",
			phase: null,
			transcript: null,
		};
	}
	// Trial finished: usage now comes from result.json; drop the live-parse state.
	costProbes.delete(path.join(dir, "agent", "omp.txt"));
	const raw = readJson(resultPath);
	if (!raw || typeof raw !== "object") return null;
	const r = raw as Record<string, unknown>;

	// token/cost: prefer top-level agent_result, fall back to step_results[].agent_result
	const ctxs: AgentCtxLike[] = [];
	if (r.agent_result && typeof r.agent_result === "object") ctxs.push(r.agent_result as AgentCtxLike);
	if (Array.isArray(r.step_results)) {
		for (const st of r.step_results) {
			if (st && typeof st === "object") {
				const ar = (st as Record<string, unknown>).agent_result;
				if (ar && typeof ar === "object") ctxs.push(ar as AgentCtxLike);
			}
		}
	}
	let costUsd = 0,
		tokIn = 0,
		tokOut = 0,
		tokCache = 0;
	for (const ctx of ctxs) {
		costUsd += num(ctx.cost_usd);
		tokIn += num(ctx.n_input_tokens);
		tokOut += num(ctx.n_output_tokens);
		tokCache += num(ctx.n_cache_tokens);
	}

	// rewards: top-level verifier_result, else step_results last verifier
	let rewards: Record<string, number> | null = null;
	const collectRewards = (vr: unknown): void => {
		if (vr && typeof vr === "object") {
			const rw = (vr as Record<string, unknown>).rewards;
			if (rw && typeof rw === "object") rewards = rw as Record<string, number>;
		}
	};
	collectRewards(r.verifier_result);
	if (!rewards && Array.isArray(r.step_results)) {
		for (const st of r.step_results) {
			if (st && typeof st === "object") collectRewards((st as Record<string, unknown>).verifier_result);
		}
	}
	const reward = resolveReward(rewards);

	// exception
	const exc =
		r.exception_info && typeof r.exception_info === "object" ? (r.exception_info as Record<string, unknown>) : null;

	// duration
	let durationMs = 0;
	const start = typeof r.started_at === "string" ? Date.parse(r.started_at) : NaN;
	const end = typeof r.finished_at === "string" ? Date.parse(r.finished_at) : NaN;
	if (Number.isFinite(start) && Number.isFinite(end)) durationMs = end - start;

	let status: TrialStatus;
	let detail = "";
	if (exc) {
		status = "error";
		detail = typeof exc.exception_type === "string" ? exc.exception_type : "error";
	} else if (reward !== null && reward >= 1 - 1e-9) {
		status = "pass";
	} else {
		status = "fail";
	}
	const transcript = summarizeOmpTranscript(path.join(dir, "agent", "omp.txt"));
	return {
		name,
		status,
		reward,
		costUsd,
		tokIn,
		tokOut,
		tokCache,
		durationMs,
		detail,
		phase: classifyHarborPhase({
			exception: exc ? (typeof exc.exception_type === "string" ? exc.exception_type : "error") : null,
			reward,
			transcript,
			providerRouteLost,
		}),
		transcript,
	};
}

/** Marker the runner writes into the job dir when the provider proxy was dead after harbor returned. Sticky. */
export const PROVIDER_ROUTE_LOST_MARKER = ".provider-route-lost";

export function readTrials(jobDir: string): Trial[] {
	const providerRouteLost = fs.existsSync(path.join(jobDir, PROVIDER_ROUTE_LOST_MARKER));
	let entries: fs.Dirent[] = [];
	try {
		entries = fs.readdirSync(jobDir, { withFileTypes: true });
	} catch {
		return [];
	}
	const trials: Trial[] = [];
	for (const e of entries) {
		if (!e.isDirectory()) continue;
		const t = parseTrial(path.join(jobDir, e.name), e.name, providerRouteLost);
		if (t) trials.push(t);
	}
	return trials;
}

/** Authoritative job-level totals from <jobDir>/result.json (written incrementally). */
export interface JobInfo {
	nTotal: number;
	running: number | null;
	pending: number | null;
	/** Harbor sets this only when the job reached a terminal state. */
	finishedAt: number | null;
}

export function readJobResult(jobDir: string): JobInfo | null {
	const raw = readJson(path.join(jobDir, "result.json"));
	if (!raw || typeof raw !== "object") return null;
	const r = raw as Record<string, unknown>;
	const nTotal = typeof r.n_total_trials === "number" ? r.n_total_trials : 0;
	let running: number | null = null;
	let pending: number | null = null;
	if (r.stats && typeof r.stats === "object") {
		const s = r.stats as Record<string, unknown>;
		if (typeof s.n_running_trials === "number") running = s.n_running_trials;
		if (typeof s.n_pending_trials === "number") pending = s.n_pending_trials;
	}
	const finishedRaw = typeof r.finished_at === "string" ? Date.parse(r.finished_at) : NaN;
	const finishedAt = Number.isFinite(finishedRaw) ? finishedRaw : null;
	return nTotal > 0 ? { nTotal, running, pending, finishedAt } : null;
}

// ──────────────────────────────────────────────────────────────────── totals

export interface Totals {
	total: number;
	done: number;
	pass: number;
	fail: number;
	error: number;
	running: number;
	pending: number;
	costUsd: number;
	tokIn: number;
	tokOut: number;
	tokCache: number;
	durationMs: number;
}

export function aggregate(trials: Trial[], job: JobInfo | null, fallbackExpected: number): Totals {
	const t: Totals = {
		total: fallbackExpected,
		done: 0,
		pass: 0,
		fail: 0,
		error: 0,
		running: 0,
		pending: 0,
		costUsd: 0,
		tokIn: 0,
		tokOut: 0,
		tokCache: 0,
		durationMs: 0,
	};
	for (const tr of trials) {
		t.costUsd += tr.costUsd;
		t.tokIn += tr.tokIn;
		t.tokOut += tr.tokOut;
		t.tokCache += tr.tokCache;
		if (tr.status === "running") {
			t.running++;
			continue;
		}
		t.durationMs += tr.durationMs;

		t.done++;
		if (tr.status === "pass") t.pass++;
		else if (tr.status === "error") t.error++;
		else t.fail++;
	}
	// Prefer harbor's authoritative job-level totals; fall back to disk scan.
	t.total = job ? job.nTotal : Math.max(fallbackExpected, trials.length);
	if (job && job.running !== null) t.running = job.running;
	t.pending = Math.max(0, t.total - t.done - t.running);
	return t;
}

// ──────────────────────────────────────────────────────────────── dashboard IO

const SPINNER = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

function statusIcon(s: TrialStatus, tick: number): string {
	switch (s) {
		case "pass":
			return green("✓");
		case "fail":
			return red("✗");
		case "error":
			return yellow("!");
		case "running":
			return cyan(SPINNER[tick % SPINNER.length]);
	}
}

function tailFile(file: string, maxLines: number): string[] {
	try {
		const buf = fs.readFileSync(file, "utf8");
		const lines = buf.split("\n").filter(l => l.trim().length > 0);
		return lines.slice(-maxLines);
	} catch {
		return [];
	}
}

interface RenderState {
	cfg: Config;
	jobDir: string;
	logPath: string;
	startMs: number;
	expected: number;
	tick: number;
}

function render(st: RenderState): void {
	const trials = readTrials(st.jobDir);
	const tot = aggregate(trials, readJobResult(st.jobDir), st.expected);
	const elapsed = Date.now() - st.startMs;
	const rate = tot.done > 0 ? elapsed / tot.done : 0;
	const eta = rate > 0 && tot.done < tot.total ? rate * (tot.total - tot.done) : 0;
	const successPct = tot.done > 0 ? (tot.pass / tot.done) * 100 : 0;

	const rows: string[] = [];
	const argsLabel = agentArgsLabel(st.cfg);
	const argsTag = argsLabel ? `${dim(" · args ")}${argsLabel}` : "";
	const header = `${bold(st.cfg.dataset)} ${dim("·")} ${cyan(st.cfg.agent)} ${dim("·")} ${st.cfg.models.join(",")}${argsTag} ${dim(`· conc=${st.cfg.concurrency} k=${st.cfg.attempts}`)}`;
	rows.push(header);
	const width = 28;
	rows.push(
		`${bar(tot.total > 0 ? tot.done / tot.total : 0, width)} ${bold(`${tot.done}/${tot.total}`)}  ${dim("elapsed")} ${fmtDur(elapsed)}  ${dim("eta")} ${eta > 0 ? `~${fmtDur(eta)}` : "—"}`,
	);
	rows.push(
		`${green(`pass ${tot.pass}`)} ${dim(`(${successPct.toFixed(0)}%)`)}   ${red(`fail ${tot.fail}`)}   ${yellow(`err ${tot.error}`)}   ${cyan(`run ${tot.running}`)}   ${gray(`pend ${tot.pending}`)}`,
	);
	rows.push(
		`${bold("spend")} ${fmtUsd(tot.costUsd)}   ${dim("in")} ${fmtNum(tot.tokIn)}  ${dim("out")} ${fmtNum(tot.tokOut)}  ${dim("cache")} ${fmtNum(tot.tokCache)}`,
	);
	rows.push(dim("─".repeat(54)));

	// table: running first, then errors/fails, then passes; recent first within
	const order: Record<TrialStatus, number> = { running: 0, error: 1, fail: 2, pass: 3 };
	const sorted = [...trials].sort((a, b) => order[a.status] - order[b.status] || a.name.localeCompare(b.name));
	const maxRows = isTTY ? Math.max(6, (process.stdout.rows ?? 40) - rows.length - 4) : sorted.length;
	for (const tr of sorted.slice(0, maxRows)) {
		const rw = tr.reward !== null ? `r${tr.reward.toFixed(2)}` : tr.status === "running" ? "·" : "—";
		const right = `${pad(rw, 6)} ${pad(fmtUsd(tr.costUsd), 7)} ${pad(fmtDur(tr.durationMs), 7)}`;
		const detail = tr.detail ? ` ${yellow(tr.detail)}` : "";
		rows.push(` ${statusIcon(tr.status, st.tick)} ${pad(tr.name, 28)} ${dim(right)}${detail}`);
	}
	if (sorted.length > maxRows) rows.push(dim(`  … ${sorted.length - maxRows} more`));
	rows.push(dim("─".repeat(54)));
	const lastLog = tailFile(st.logPath, 1)[0] ?? "";
	rows.push(gray(`harbor: ${lastLog.slice(0, 70)}`));

	if (isTTY) {
		// home + clear to end of screen, then write frame
		let out = `${ESC}H${ESC}J`;
		out += rows.join(`${ESC}K\n`);
		process.stdout.write(out);
	} else {
		process.stdout.write(
			`[harbor] ${tot.done}/${tot.total} pass=${tot.pass}(${successPct.toFixed(0)}%) fail=${tot.fail} err=${tot.error} run=${tot.running} spend=${fmtUsd(tot.costUsd)} elapsed=${fmtDur(elapsed)}\n`,
		);
	}
}

// ────────────────────────────────────────────────────────────────────── report

function writeReport(st: RenderState, benchDir: string, exitCode: number): string {
	const trials = readTrials(st.jobDir).sort((a, b) => a.name.localeCompare(b.name));
	const tot = aggregate(trials, readJobResult(st.jobDir), st.expected);
	const successPct = tot.done > 0 ? (tot.pass / tot.done) * 100 : 0;
	const lines: string[] = [];
	const isOmp = st.cfg.agent === "omp";
	const argsLabel = agentArgsLabel(st.cfg);
	const baseModelLine = st.cfg.models.join(", ");
	const modelLine = argsLabel ? `${baseModelLine} (${argsLabel})` : baseModelLine;
	lines.push(`# ${st.cfg.dataset} — ${st.cfg.agent} — ${modelLine}`);
	lines.push("");
	lines.push(`- dataset: \`${st.cfg.dataset}\``);
	lines.push(`- tasks: ${st.cfg.tasks} · attempts: ${st.cfg.attempts} · concurrency: ${st.cfg.concurrency}`);
	if (isOmp) {
		lines.push(
			`- install: ${st.cfg.install} · auth: ${st.cfg.gateway ? "host gateway (no keys in container)" : "direct provider keys"}`,
		);
		lines.push(`- tools: web_search=${st.cfg.webSearch ? "on" : "off"}`);
		if (argsLabel) lines.push(`- agent args: ${argsLabel}`);
	}
	lines.push(`- elapsed: ${fmtDur(Date.now() - st.startMs)} · harbor exit: ${exitCode}`);
	lines.push("");
	lines.push(
		`**${tot.pass}/${tot.done} passed (${successPct.toFixed(1)}%)** · fail ${tot.fail} · error ${tot.error} · spend ${fmtUsd(tot.costUsd)}`,
	);
	lines.push(`tokens: in ${fmtNum(tot.tokIn)} · out ${fmtNum(tot.tokOut)} · cache ${fmtNum(tot.tokCache)}`);
	lines.push("");
	lines.push("| task | result | reward | cost | duration | detail |");
	lines.push("|---|---|---|---|---|---|");
	for (const t of trials) {
		const res =
			t.status === "pass"
				? "✅ pass"
				: t.status === "fail"
					? "❌ fail"
					: t.status === "error"
						? "⚠️ error"
						: "⏳ running";
		lines.push(
			`| ${t.name} | ${res} | ${t.reward !== null ? t.reward.toFixed(2) : "—"} | ${fmtUsd(t.costUsd)} | ${fmtDur(t.durationMs)} | ${t.detail} |`,
		);
	}
	lines.push("");
	const reportPath = path.join(benchDir, "report.md");
	fs.writeFileSync(reportPath, lines.join("\n"));
	return reportPath;
}

// ──────────────────────────────────────────────────────────────────── setup

function readPkgVersion(cfg: Config): string {
	const raw = readJson(path.join(codingAgentDir(cfg.sourceRoot), "package.json"));
	if (raw && typeof raw === "object") {
		const v = (raw as Record<string, unknown>).version;
		if (typeof v === "string") return v;
	}
	return "latest";
}

function buildTarball(benchDir: string, cfg: Config): string {
	process.stdout.write(dim("packing local omp (bun pm pack)…\n"));
	const r = spawnSync("bun", ["pm", "pack", "--destination", benchDir], {
		cwd: codingAgentDir(cfg.sourceRoot),
		encoding: "utf8",
		stdio: ["ignore", "pipe", "pipe"],
	});
	if (r.status !== 0) {
		process.stderr.write((r.stdout ?? "") + (r.stderr ?? ""));
		throw new Error("bun pm pack failed");
	}
	const tgz = fs
		.readdirSync(benchDir)
		.filter(f => f.endsWith(".tgz"))
		.map(f => ({ f, m: fs.statSync(path.join(benchDir, f)).mtimeMs }))
		.sort((a, b) => b.m - a.m)[0];
	if (!tgz) throw new Error("no .tgz produced by bun pm pack");
	return path.join(benchDir, tgz.f);
}

function newestTarball(benchDir: string): string | null {
	try {
		const tgz = fs
			.readdirSync(benchDir)
			.filter(f => f.endsWith(".tgz"))
			.map(f => ({ f, m: fs.statSync(path.join(benchDir, f)).mtimeMs }))
			.sort((a, b) => b.m - a.m)[0];
		return tgz ? path.join(benchDir, tgz.f) : null;
	} catch {
		return null;
	}
}

// ─────────────────────────────────────────────────────── source mount (--install source)

/** Linux deps tree + mount plan for running omp straight from the mounted repo. */
export interface SourceMount {
	arch: "arm64" | "x64";
	/** Host dir holding the linux `bin/bun` + skeleton `node_modules` trees. */
	depsDir: string;
	/** Repo-relative node_modules dirs to shadow-mount over the darwin ones. */
	nodeModules: string[];
	/** Run-owned read-only staged source tree (`_bench/<job>/source`); the only source the container sees. */
	stagedDir: string;
}

/** Deps plan before the source tree is staged; every `nodeModules` dir becomes a mount point in the staged tree. */
export type SourcePlan = Omit<SourceMount, "stagedDir">;

/**
 * Concrete bun version for the `oven/bun:<version>` image tag. An exact `packageManager`
 * pin is used as-is; a semver range (e.g. `bun@>=1.4`) resolves to the host bun version
 * when it satisfies the range, otherwise throws.
 */
export function resolveBunImageVersion(packageManager: unknown, hostBunVersion: string): string {
	if (typeof packageManager !== "string" || !packageManager.startsWith("bun@")) return "1.4.0";
	const spec = packageManager.slice("bun@".length);
	if (/^\d+\.\d+\.\d+$/.test(spec)) return spec;
	if (Bun.semver.satisfies(hostBunVersion, spec)) return hostBunVersion;
	throw new Error(
		`packageManager ${packageManager} does not pin an exact bun version and host bun ${hostBunVersion} does not satisfy it; pin an exact version`,
	);
}

/** Bun version for the repo's `packageManager` field, resolved to a concrete image tag. */
function repoBunVersion(sourceRoot: string): string {
	const raw = readJson(path.join(sourceRoot, "package.json"));
	const pm = raw && typeof raw === "object" ? (raw as Record<string, unknown>).packageManager : undefined;
	return resolveBunImageVersion(pm, Bun.version);
}

/**
 * Arch task containers run as: `DOCKER_DEFAULT_PLATFORM` (`linux/amd64` runs emulated
 * x64 containers on an arm64 daemon) wins over the daemon's native arch. Source mode
 * mounts a Bun + deps tree for this arch, so a mismatch breaks every trial.
 */
export function dockerTaskArch(
	defaultPlatform: string | undefined = process.env.DOCKER_DEFAULT_PLATFORM,
): "arm64" | "x64" {
	const platformArch = defaultPlatform?.trim().split("/")[1];
	if (platformArch === "amd64") return "x64";
	if (platformArch === "arm64") return "arm64";
	if (platformArch)
		throw new Error(`DOCKER_DEFAULT_PLATFORM=${defaultPlatform}: only linux/amd64 and linux/arm64 are supported`);
	const r = spawnSync("docker", ["version", "--format", "{{.Server.Arch}}"], { encoding: "utf8" });
	const a = (r.stdout ?? "").trim();
	if (a === "arm64" || a === "aarch64") return "arm64";
	if (a === "amd64" || a === "x86_64") return "x64";
	throw new Error(`cannot detect docker server arch (got ${a || "nothing"}); is docker running?`);
}

/** Arch the task containers run as: an explicit `--platform` wins over {@link dockerTaskArch}. */
function taskContainerArch(cfg: Config): "arm64" | "x64" {
	if (cfg.platform) return cfg.platform === "linux/amd64" ? "x64" : "arm64";
	return cfg.envType === "apple-container" ? "arm64" : dockerTaskArch();
}

/** Workspace member dirs (repo-relative), expanded from root package.json `workspaces.packages`. */
function workspacePackageDirs(sourceRoot: string): string[] {
	const raw = readJson(path.join(sourceRoot, "package.json")) as {
		workspaces?: { packages?: string[] };
	} | null;
	const dirs = new Set<string>();
	for (const pattern of raw?.workspaces?.packages ?? []) {
		for (const match of new Bun.Glob(`${pattern}/package.json`).scanSync({ cwd: sourceRoot })) {
			dirs.add(path.dirname(match));
		}
	}
	return [...dirs].sort();
}

/** Manifest files (repo-relative) that fully determine a `bun install` result. */
function sourceManifestFiles(sourceRoot: string, pkgDirs: string[]): string[] {
	const files = ["package.json", "bun.lock"];
	if (fs.existsSync(path.join(sourceRoot, "bunfig.toml"))) files.push("bunfig.toml");
	const patchesDir = path.join(sourceRoot, "patches");
	if (fs.existsSync(patchesDir)) {
		for (const f of fs.readdirSync(patchesDir).sort()) files.push(path.join("patches", f));
	}
	for (const dir of pkgDirs) files.push(path.join(dir, "package.json"));
	return files;
}

function sourceDepsStamp(sourceRoot: string, manifests: string[], bunVersion: string): string {
	const h = new Bun.CryptoHasher("sha256");
	h.update(`bun@${bunVersion}\0source-deps-v1\0`);
	for (const rel of manifests) {
		h.update(rel);
		h.update("\0");
		h.update(fs.readFileSync(path.join(sourceRoot, rel)));
		h.update("\0");
	}
	return h.digest("hex");
}

/** Longest a runner waits for another runner's cold deps install before giving up. */
const SOURCE_DEPS_LOCK_WAIT_MS = 15 * 60_000;
const SOURCE_DEPS_LOCK_POLL_MS = 250;

/**
 * Ensure the cached linux deps tree for source mode: a manifest-only skeleton of the
 * workspace with `bun install --production` run inside `oven/bun:<ver>` (matching the
 * daemon's native arch), plus the image's linux `bun` under `bin/`. Rebuilt only when
 * a manifest/lockfile or the pinned bun version changes; TS edits never invalidate it.
 * The tree is shared by every run in the jobs dir, so the stamp check, rebuild and stamp
 * write happen under a per-architecture lock: a second runner waits, then sees the first
 * runner's finished stamp instead of deleting the tree mid-install.
 */
export async function prepareSourceDeps(cfg: Config): Promise<SourcePlan> {
	const arch = taskContainerArch(cfg);
	const sourceRoot = cfg.sourceRoot;
	const bunVersion = repoBunVersion(sourceRoot);
	const depsDir = path.join(cfg.jobsDir, "_bench", "_deps", `linux-${arch}`);
	const pkgDirs = workspacePackageDirs(sourceRoot);
	const manifests = sourceManifestFiles(sourceRoot, pkgDirs);
	const stamp = sourceDepsStamp(sourceRoot, manifests, bunVersion);
	const stampFile = path.join(depsDir, ".stamp");
	const lockDir = path.join(cfg.jobsDir, "_bench", "locks", `deps-linux-${arch}`);
	await withDirLock(
		lockDir,
		async () => {
			let current: string | null = null;
			try {
				current = fs.readFileSync(stampFile, "utf8").trim();
			} catch {
				/* no stamp yet */
			}
			if (current !== stamp) {
				process.stdout.write(
					dim(`building linux-${arch} deps tree for source mount (one-time per lockfile change)…\n`),
				);
				fs.rmSync(depsDir, { recursive: true, force: true });
				fs.mkdirSync(depsDir, { recursive: true });
				for (const rel of manifests) {
					const dst = path.join(depsDir, rel);
					fs.mkdirSync(path.dirname(dst), { recursive: true });
					fs.copyFileSync(path.join(sourceRoot, rel), dst);
				}
				// --ignore-scripts: the skeleton has manifests only, so lifecycle scripts
				// (root `prepare` → gen:export-viewer) would fail; patchedDependencies still apply.
				const script =
					'mkdir -p /deps/bin && cp "$(command -v bun)" /deps/bin/bun && cd /deps && bun install --production --omit=optional --ignore-scripts';
				const image = `oven/bun:${bunVersion}`;
				const runArgv =
					cfg.envType === "apple-container"
						? [
								"container",
								"run",
								"--rm",
								"--dns",
								CONTAINER_DNS,
								"-e",
								"HOME=/tmp",
								"-v",
								`${depsDir}:/deps`,
								image,
								"sh",
								"-c",
								script,
							]
						: [
								"docker",
								"run",
								"--rm",
								"--platform",
								`linux/${arch === "x64" ? "amd64" : "arm64"}`,
								"-e",
								"HOME=/tmp",
								"-v",
								`${depsDir}:/deps`,
								image,
								"sh",
								"-c",
								script,
							];
				// Async so the lock heartbeat keeps the lock fresh through a long cold install.
				const proc = Bun.spawn(runArgv, { stdin: "ignore", stdout: "inherit", stderr: "inherit" });
				const status = await proc.exited;
				if (status !== 0) {
					fs.rmSync(stampFile, { force: true });
					throw new Error(`source deps install failed (${runArgv[0]} exit ${status})`);
				}
				// Stamp last: a crash mid-install leaves no stamp, so the next runner rebuilds.
				fs.writeFileSync(stampFile, `${stamp}\n`);
			}
			if (!fs.existsSync(path.join(depsDir, "node_modules"))) {
				throw new Error(`source deps tree has no node_modules (${depsDir}); delete it and retry`);
			}
		},
		{
			waitMs: SOURCE_DEPS_LOCK_WAIT_MS,
			pollMs: SOURCE_DEPS_LOCK_POLL_MS,
			onWait: () =>
				process.stdout.write(dim(`waiting for linux-${arch} deps lock (another run is preparing it)…\n`)),
		},
	);
	// Shadow-mount every node_modules that exists on either side with the skeleton's linux one. The staged
	// tree never copies host node_modules (ignored), so each shadowed dir is created there as a mount point.
	const nodeModules = ["node_modules"];
	for (const dir of pkgDirs) {
		const rel = path.join(dir, "node_modules");
		const inHost = fs.existsSync(path.join(sourceRoot, rel));
		const inDeps = fs.existsSync(path.join(depsDir, rel));
		if (!inHost && !inDeps) continue;
		if (!inDeps) fs.mkdirSync(path.join(depsDir, rel), { recursive: true });
		nodeModules.push(rel);
	}
	return { arch, depsDir, nodeModules };
}

/**
 * Compose overlay applied to every trial's `main` service: host networking, the
 * read-only staged source + linux-deps mounts, the agent overlay, and for omp an
 * OOM-exempt container (see {@link ComposeMountPlan.oomExempt}). Returns null when
 * nothing needs overlaying.
 *
 * A resumed job keeps the overlay it started with: harbor's job lock pins its
 * digest, and on a mismatch harbor refuses the resume only after deleting the
 * trials `--filter-error-type` selected.
 */
function writeComposeOverlay(
	benchDir: string,
	cfg: Config,
	source: SourceMount | null,
	agentOverlay: string | null,
): string | null {
	const file = composeOverlayPath(benchDir);
	if (cfg.resume && fs.existsSync(file)) return file;
	return writeComposeOverlayFile(benchDir, {
		hostNetwork: cfg.hostNetwork,
		oomExempt: cfg.agent === "omp",
		source: source
			? {
					root: source.stagedDir,
					target: SOURCE_SRC_MOUNT,
					depsDir: source.depsDir,
					nodeModules: source.nodeModules,
					binTarget: SOURCE_BIN_MOUNT,
				}
			: null,
		agentOverlay: agentOverlay ? { host: agentOverlay, target: AGENT_OVERLAY_MOUNT } : null,
	});
}

/**
 * `harbor run --mounts` JSON (compose service-volume format) for non-compose
 * environments (apple-container): source repo + linux deps tree. Apple
 * Container currently mounts binds read-write regardless of `read_only`.
 */
export function buildMountsJson(source: SourceMount | null, agentOverlay: string | null = null): string | null {
	if (!source && !agentOverlay) return null;
	const mounts: Array<{ type: "bind"; source: string; target: string; read_only: true }> = [];
	if (source) {
		mounts.push({
			type: "bind",
			source: assertPlainPath("staged source", source.stagedDir),
			target: SOURCE_SRC_MOUNT,
			read_only: true,
		});
		for (const rel of source.nodeModules) {
			mounts.push({
				type: "bind",
				source: path.join(source.depsDir, rel),
				target: `${SOURCE_SRC_MOUNT}/${rel}`,
				read_only: true,
			});
		}
		mounts.push({
			type: "bind",
			source: path.join(source.depsDir, "bin"),
			target: SOURCE_BIN_MOUNT,
			read_only: true,
		});
	}
	if (agentOverlay) mounts.push({ type: "bind", source: agentOverlay, target: AGENT_OVERLAY_MOUNT, read_only: true });
	return JSON.stringify(mounts);
}

/** Neutralized upstream system prompt template uploaded into `pi` trials (see pi_upstream.py). */
const PI_UPSTREAM_SYSTEM_PROMPT = path.join(AGENT_DIR, "pi-upstream-system.md");

/**
 * Catalog facts for each `provider/model` the upstream agent needs in its
 * `models.json`: wire api, limits, modalities and cost, so its usage accounting
 * matches omp's for the same model.
 */
function upstreamModelSpecs(cfg: Config): Array<Record<string, unknown>> {
	return cfg.models.map(spec => {
		const slash = spec.indexOf("/");
		const provider = spec.slice(0, slash) as GeneratedProvider;
		const id = spec.slice(slash + 1);
		const model = getBundledModel(provider, id);
		return {
			provider,
			id,
			api: model.api,
			reasoning: model.reasoning,
			input: model.input,
			contextWindow: model.contextWindow,
			maxTokens: model.maxTokens,
			cost: model.cost,
		};
	});
}

function deriveProviders(cfg: Config): string[] {
	// Explicit --providers is authoritative: it's the escape hatch for routing
	// only SOME providers through the gateway (e.g. oauth-only openai-codex)
	// while the model's own provider authenticates directly via a forwarded
	// env key. The model-provider + anthropic/openai-codex additions are the
	// DEFAULT for when the flag is absent.
	if (cfg.providers.length > 0) return [...new Set(cfg.providers)];
	const set = new Set<string>();
	for (const m of cfg.models) {
		const slash = m.indexOf("/");
		if (slash > 0) set.add(m.slice(0, slash));
	}
	if (set.size === 0) {
		set.add("anthropic");
		set.add("openai-codex");
	}
	return [...set];
}

function writeModelsYaml(benchDir: string, routes: ProviderRoutes): string {
	const file = path.join(benchDir, "models.yml");
	fs.writeFileSync(file, routingModelsYaml(routes));
	return file;
}

/** Container-facing address of the host service at loopback `url`: the gateway URL's host with `url`'s port. */
function containerUrl(cfg: Config, url: string): string {
	const container = new URL(cfg.gatewayUrl);
	container.port = new URL(url).port;
	return container.origin;
}

/**
 * HTTP forwards from the vmnet host address to the loopback-bound auth gateway
 * and provider forwarder. Apple Container has no host.docker.internal:
 * containers reach the host at 192.168.64.1, but both services bind 127.0.0.1 only.
 */
function startVmnetForward(cfg: Config, forwarder: ProviderForwarder | null): { stop(): void } | null {
	if (cfg.envType !== "apple-container" || !cfg.gateway) return null;
	const url = new URL(cfg.gatewayUrl);
	if (url.hostname !== VMNET_HOST_IP) return null;
	const ports = [Number(url.port || "80")];
	if (forwarder) ports.push(Number(new URL(forwarder.config.url).port));
	const forwards = ports.map(forwardVmnetPort);
	return {
		stop(): void {
			for (const forward of forwards) forward.stop();
		},
	};
}

/**
 * Forward `VMNET_HOST_IP:port` to `127.0.0.1:port`. The bridge interface only
 * exists while a container is running, so binding retries until it appears.
 */
function forwardVmnetPort(port: number): { stop(): void } {
	let server: Server<undefined> | null = null;
	let timer: Timer | undefined;
	let stopped = false;
	const bind = (): void => {
		if (stopped) return;
		try {
			server = Bun.serve({
				hostname: VMNET_HOST_IP,
				port,
				idleTimeout: 0,
				fetch(req) {
					const target = new URL(req.url);
					target.hostname = "127.0.0.1";
					return fetch(target, { method: req.method, headers: req.headers, body: req.body, redirect: "manual" });
				},
			});
			process.stdout.write(dim(`vmnet forward: ${VMNET_HOST_IP}:${port} → 127.0.0.1:${port}\n`));
		} catch {
			timer = setTimeout(bind, 2000);
		}
	};
	bind();
	return {
		stop(): void {
			stopped = true;
			clearTimeout(timer);
			server?.stop(true);
		},
	};
}

/**
 * Whether docker trials run in agent/docker_isolated_logs.py, which keeps
 * /logs/verifier inside the container. VM-backed Docker hosts share host files
 * without enforcing Unix permissions for unprivileged container users, so a
 * verifier's `chmod 0700` of a bind-mounted /logs/verifier stops nothing and
 * permission-hardening tests fail regardless of the submission.
 */
function isolatesVerifierLogs(cfg: Config): boolean {
	if (cfg.isolateVerifierLogs !== "auto") return cfg.isolateVerifierLogs === "on";
	if (process.platform === "darwin" || process.platform === "win32") return true;
	const r = spawnSync("docker", ["info", "--format", "{{.OperatingSystem}}"], { encoding: "utf8" });
	return /OrbStack|Docker Desktop/i.test(r.stdout ?? "");
}

function buildHarborArgs(
	cfg: Config,
	jobName: string,
	modelsYaml: string,
	tarball: string | null,
	composeOverlayPath: string | null,
	mountsJson: string | null,
): string[] {
	const datasetFlag = fs.existsSync(cfg.dataset) ? "-p" : "-d";
	const a: string[] = ["run", datasetFlag, cfg.dataset, "-o", cfg.jobsDir, "--job-name", jobName];
	a.push("-n", String(cfg.concurrency), "-k", String(cfg.attempts), "-l", String(cfg.tasks));
	for (const m of cfg.models) a.push("-m", m);
	for (const inc of cfg.include) a.push("-i", inc);
	for (const exc of cfg.exclude) a.push("-x", exc);
	for (const h of cfg.allowHosts) a.push("--allow-agent-host", h);
	if (cfg.timeoutMultiplier !== null) a.push("--timeout-multiplier", String(cfg.timeoutMultiplier));
	if (cfg.yes) a.push("-y");
	if (composeOverlayPath) {
		a.push("--extra-docker-compose", composeOverlayPath);
	}
	if (cfg.envType !== "docker") a.push("-e", cfg.envType);
	else if (isolatesVerifierLogs(cfg)) a.push("--environment-import-path", ISOLATED_LOGS_ENV_IMPORT_PATH);
	if (mountsJson) a.push("--mounts", mountsJson);

	if (MANAGED_AGENTS[cfg.agent]) {
		// Config + secrets travel via env (OMP_BENCH_*); the agent reads os.environ.
		a.push("--agent-import-path", cfg.agent === "pi" ? PI_UPSTREAM_IMPORT_PATH : AGENT_IMPORT_PATH);
		void modelsYaml;
		void tarball;
	} else {
		a.push("-a", cfg.agent);
	}
	a.push(...cfg.passthrough);
	return a;
}
/**
 * `harbor job resume` argv for an existing job dir: trial dirs with a
 * result.json are kept (their spend is reused), the rest re-run. Explicit
 * `-f` values REPLACE harbor's CancelledError default, so it is always
 * re-added alongside the caller's filters.
 */
export function buildResumeArgs(cfg: Config, jobDir: string): string[] {
	const a: string[] = ["job", "resume", "-p", jobDir];
	if (cfg.filterErrorTypes.length > 0) {
		for (const t of new Set(["CancelledError", ...cfg.filterErrorTypes])) a.push("-f", t);
	}
	a.push(...cfg.passthrough);
	return a;
}

export { modelsScanValues };

/** Container-facing Spotlight endpoint: the auth gateway's `/v1/spotlight` route. */
function gatewaySpotlightUrl(cfg: Config): string {
	return `${cfg.gatewayUrl.replace(/\/+$/, "")}/v1/spotlight`;
}

/** omp settings `--spotlight` adds to the container config: the experiment on, ranked through the gateway. */
function spotlightSettings(cfg: Config): Record<string, unknown> {
	return cfg.spotlight ? { "spotlight.experiment.enabled": true, "spotlight.url": gatewaySpotlightUrl(cfg) } : {};
}

/**
 * Env vars injected into the in-container omp run: the explicit `--env` entries
 * only (host env, including omp's `.env`-loaded `PI_*` values, never leaks in).
 * `--spotlight` adds the gateway token as `STENCIL_API_KEY` so the gateway's
 * Spotlight route accepts the container; an explicit `--env` still wins.
 */
export function collectForwardEnv(cfg: Config): Record<string, string> {
	return cfg.spotlight ? { STENCIL_API_KEY: cfg.gatewayToken, ...cfg.env } : { ...cfg.env };
}

export function buildHarborEnv(
	cfg: Config,
	modelsYaml: string,
	tarball: string | null,
	version: string,
	source: SourceMount | null = null,
	agentOverlay: string | null = null,
): Record<string, string> {
	const env: Record<string, string> = { ...(process.env as Record<string, string>) };
	// Drop any stale OMP_BENCH_FORWARD_ENV inherited from the caller's shell before
	// the agent-type early return, so it never leaks (incl. into the dry-run dump).
	delete env.OMP_BENCH_FORWARD_ENV;
	// Compose pulls and task builds honor this, so a multi-arch task image resolves to the arch the deps tree targets.
	if (cfg.platform) env.DOCKER_DEFAULT_PLATFORM = cfg.platform;
	// Harbor sends each job's model names, dataset names, cost and commands to
	// PostHog unless HARBOR_TELEMETRY turns it off. Default it off for every
	// harbor process this runner starts; a non-blank value the caller set is kept.
	if (!env.HARBOR_TELEMETRY?.trim()) env.HARBOR_TELEMETRY = "0";
	const prepend = (k: string, v: string): void => {
		env[k] = env[k] ? `${v}:${env[k]}` : v;
	};
	// Managed agents and the docker_isolated_logs environment (any agent, and
	// resumed jobs whose config.json names it) import from here.
	prepend("PYTHONPATH", AGENT_DIR);
	if (!MANAGED_AGENTS[cfg.agent]) return env;
	if (cfg.agent === "pi") {
		env.OMP_BENCH_PI_VERSION = cfg.version ?? PI_UPSTREAM_VERSION;
		env.OMP_BENCH_PI_MODELS = JSON.stringify(upstreamModelSpecs(cfg));
		env.OMP_BENCH_PI_SYSTEM_PROMPT = PI_UPSTREAM_SYSTEM_PROMPT;
	}
	env.OMP_BENCH_INSTALL = cfg.install;
	env.OMP_BENCH_VERSION = cfg.version ?? version;
	env.OMP_BENCH_BUN_VERSION = repoBunVersion(cfg.sourceRoot);
	if (tarball) env.OMP_BENCH_TARBALL = tarball;
	if (source) {
		env.OMP_BENCH_SOURCE_DIR = SOURCE_SRC_MOUNT;
		env.OMP_BENCH_SOURCE_BUN = `${SOURCE_BIN_MOUNT}/bun`;
		env.OMP_BENCH_SOURCE_ARCH = source.arch;
	}
	if (cfg.binaryArm64) env.OMP_BENCH_BINARY_ARM64 = cfg.binaryArm64;
	if (cfg.binaryX64) env.OMP_BENCH_BINARY_X64 = cfg.binaryX64;
	if (cfg.thinking) env.OMP_BENCH_THINKING = cfg.thinking;
	if (cfg.agentArgs.length > 0) env.OMP_BENCH_AGENT_ARGS = JSON.stringify(cfg.agentArgs);
	if (cfg.tools) env.OMP_BENCH_TOOLS = cfg.tools.join(",");
	env.OMP_BENCH_SETTINGS = JSON.stringify({ ...BENCH_SETTINGS, ...spotlightSettings(cfg), ...cfg.settings });
	delete env.OMP_BENCH_KEEP_SESSION;
	if (cfg.keepSession) env.OMP_BENCH_KEEP_SESSION = "1";
	if (cfg.webSearch) env.OMP_BENCH_WEB_SEARCH = "1";
	env.OMP_BENCH_GATEWAY = cfg.gateway ? "1" : "0";
	env.OMP_BENCH_PROVIDER_PROXY = cfg.providerProxy ? "1" : "0";
	delete env.OMP_BENCH_AGENT_OVERLAY;
	if (agentOverlay) env.OMP_BENCH_AGENT_OVERLAY = AGENT_OVERLAY_MOUNT;
	if (modelsYaml) env.OMP_BENCH_MODELS_YAML = modelsYaml;
	if (cfg.gateway) {
		env.OMP_BENCH_GATEWAY_URL = cfg.gatewayUrl;
		env.OMP_BENCH_GATEWAY_TOKEN = cfg.gatewayToken;
		env.OMP_BENCH_GATEWAY_PROVIDERS = deriveProviders(cfg).join(",");
	}
	if (cfg.envType === "apple-container") env.OMP_BENCH_CONTAINER_DNS = CONTAINER_DNS;
	const forward = collectForwardEnv(cfg);
	if (Object.keys(forward).length > 0) env.OMP_BENCH_FORWARD_ENV = JSON.stringify(forward);
	return env;
}

// ──────────────────────────────────────────────────────────────── docker cleanup

/** Harbor names each trial's compose project `<task>__<7-char-suffix>`. */
const HARBOR_PROJECT_RE = /^[a-z0-9_.-]+__[a-zA-Z0-9]{7}$/;

interface DockerContainer {
	id: string;
	state: string;
	project: string;
	workingDir: string;
}

/** All containers belonging to a Harbor trial (by compose project or task working_dir). */
function listHarborContainers(): DockerContainer[] {
	const res = spawnSync(
		"docker",
		[
			"ps",
			"-a",
			"--format",
			'{{.ID}}\t{{.State}}\t{{.Label "com.docker.compose.project"}}\t{{.Label "com.docker.compose.project.working_dir"}}',
		],
		{ encoding: "utf8" },
	);
	if (res.status !== 0 || !res.stdout) return [];
	const out: DockerContainer[] = [];
	for (const line of res.stdout.trim().split("\n")) {
		if (!line.trim()) continue;
		const [id, state, project, workingDir] = line.split("\t");
		if (!id) continue;
		const harbor = HARBOR_PROJECT_RE.test(project ?? "") || (workingDir ?? "").includes(".cache/harbor/tasks");
		if (harbor) out.push({ id, state: state ?? "", project: project ?? "", workingDir: workingDir ?? "" });
	}
	return out;
}

/**
 * Remove leftover Harbor trial Docker resources: containers in a Harbor compose
 * trial project (or staged under `.cache/harbor/tasks`) plus the trial networks
 * crashed runs leave behind. With `force`, running containers are killed too and
 * every idle trial network is dropped; otherwise only exited/created/dead
 * containers and networks with no running container are removed.
 */
function runDockerCleanup(force: boolean): void {
	try {
		process.stdout.write(dim("Running harbor-targeted Docker cleanup...\n"));
		const containers = listHarborContainers();
		const removable = force ? containers : containers.filter(c => ["exited", "created", "dead"].includes(c.state));
		if (removable.length > 0) {
			const ids = removable.map(c => c.id);
			process.stdout.write(
				dim(`${force ? "Force-removing" : "Removing"} ${ids.length} leftover Harbor container(s)...\n`),
			);
			const rm = spawnSync("docker", force ? ["rm", "-f", ...ids] : ["rm", ...ids], { encoding: "utf8" });
			if (rm.status !== 0) {
				process.stdout.write(yellow(`  docker rm failed: ${(rm.stderr ?? "").trim() || `exit ${rm.status}`}\n`));
			}
		}

		// Networks of projects that still have a running container are kept (non-force).
		const activeProjects = new Set<string>();
		if (!force) {
			for (const c of containers) {
				if (c.state === "running" && c.project) activeProjects.add(c.project);
			}
		}

		const netInspect = spawnSync("docker", ["network", "ls", "--format", "{{.ID}}\t{{.Labels}}"], {
			encoding: "utf8",
		});
		if (netInspect.status === 0 && netInspect.stdout) {
			const netIdsToRemove: string[] = [];
			for (const netLine of netInspect.stdout.trim().split("\n")) {
				const [netId, labels] = netLine.split("\t");
				if (!netId) continue;
				const projMatch = (labels ?? "").match(/com\.docker\.compose\.project=([^,]+)/);
				if (!projMatch) continue;
				if (HARBOR_PROJECT_RE.test(projMatch[1]) && !activeProjects.has(projMatch[1])) {
					netIdsToRemove.push(netId);
				}
			}
			if (netIdsToRemove.length > 0) {
				process.stdout.write(dim(`Removing ${netIdsToRemove.length} stale trial Docker network(s)...\n`));
				for (const netId of netIdsToRemove) {
					const rmNet = spawnSync("docker", ["network", "rm", netId], { encoding: "utf8" });
					if (rmNet.status !== 0) {
						process.stdout.write(
							yellow(
								`  docker network rm ${netId} failed: ${(rmNet.stderr ?? "").trim() || `exit ${rmNet.status}`}\n`,
							),
						);
					}
				}
			}
		}
		process.stdout.write("Docker cleanup completed.\n");
	} catch (err: unknown) {
		process.stdout.write(
			`\nwarning: failed to run docker cleanup: ${err instanceof Error ? err.message : String(err)}\n`,
		);
	}
}

// ──────────────────────────────────────────────────────────────────────── main

interface BenchmarkRun {
	exitCode: number;
	jobName: string;
	jobDir: string;
	benchDir: string;
	tarball: string | null;
	elapsedMs: number;
	totals: Totals | null;
	reportPath: string | null;
}

/**
 * Provider-proxy launches: the per-run token (the only secret the agent receives) comes from the runner's own host
 * environment and travels as a host-sourced `--env` value, so it is never persisted. Returns the URL the containers
 * reach the proxy at. Refuses a config that would also hand the agent a real provider credential.
 */
function adoptProviderProxy(cfg: Config): { url: string; probe: () => Promise<boolean> } {
	const token = process.env[PROXY_TOKEN_ENV];
	const port = process.env.OMP_EVO_PROXY_PORT;
	if (!token || !port) {
		throw new Error(
			`--provider-proxy requires ${PROXY_TOKEN_ENV} and OMP_EVO_PROXY_PORT from the manager environment`,
		);
	}
	if (cfg.agent !== "omp" || !cfg.agentDir || !cfg.modelsYaml) {
		throw new Error(
			"--provider-proxy requires --agent omp with --agent-dir and --models-yaml (the proxy rewrite is applied to the overlay)",
		);
	}
	const credentialNames = readModelsEnvNamesSync(cfg.modelsYaml);
	assertProxyForwardsNoCredentials(Object.keys(cfg.env), credentialNames);
	cfg.env[PROXY_TOKEN_ENV] = token;
	if (!cfg.hostEnvKeys.includes(PROXY_TOKEN_ENV)) cfg.hostEnvKeys.push(PROXY_TOKEN_ENV);
	const host = cfg.envType === "apple-container" ? VMNET_HOST_IP : "host.docker.internal";
	return { url: `http://${host}:${port}`, probe: () => probeProxyLiveness(port, token) };
}

/**
 * The staged source tree is transient: once the run (and its postflight verification) is over, or on any failure
 * path, it is removed so no copy of the worktree (untracked files included) persists in the job dir. A resume
 * restages from the live root and re-checks the launch identity, so it never needs the old tree. The provider
 * forwarder lives exactly as long: every exit path, a failed launch check included, stops it.
 */
async function runBenchmark(cfg: Config): Promise<BenchmarkRun> {
	const transient: TransientRunState = { stagedDir: null, forwarder: null };
	try {
		return await runBenchmarkWith(cfg, transient);
	} finally {
		transient.forwarder?.stop();
		if (transient.stagedDir) await removeStagedSource(transient.stagedDir);
	}
}

interface TransientRunState {
	stagedDir: string | null;
	forwarder: ProviderForwarder | null;
}

async function runBenchmarkWith(cfg: Config, transient: TransientRunState): Promise<BenchmarkRun> {
	if (!Bun.which("harbor")) {
		throw new Error("harbor not found on PATH. Install with: uv tool install harbor");
	}
	if (cfg.agent === "omp" && cfg.envType === "docker" && !Bun.which("docker")) {
		throw new Error("docker not found on PATH (required to run task containers).");
	}
	if (cfg.envType === "apple-container" && !Bun.which("container")) {
		throw new Error(
			"Apple 'container' CLI not found. Install with: brew install container && container system start",
		);
	}

	const proxy = cfg.providerProxy ? adoptProviderProxy(cfg) : null;
	const proxyUrl = proxy?.url ?? null;
	const jobName = cfg.jobName ?? defaultJobName(cfg.models[0] ?? "model");
	// Host-sourced `--env KEY` values are secrets: persist the names only (resume re-reads them).
	const sourceRun = cfg.agent === "omp" && cfg.install === "source" && !cfg.binaryArm64 && !cfg.binaryX64;
	// Source runs are stamped with the identity scheme so reports can refuse runs from older schemes.
	const persisted = {
		...cfg,
		jobName,
		env: { ...cfg.env },
		...(sourceRun ? { sourceIdentityScheme: SOURCE_IDENTITY_SCHEME } : {}),
	};
	for (const key of cfg.hostEnvKeys) delete persisted.env[key];
	// Reject literal/command apiKeys before anything is persisted or printed.
	if (cfg.modelsYaml) {
		assertModelsYamlHash(cfg);
		const credentialNames = await readModelsEnvNames(cfg.modelsYaml);
		assertNoHostCredentialValues(
			await Bun.file(cfg.modelsYaml).text(),
			modelsScanValues(credentialNames, cfg.env, process.env),
		);
		const explicit = credentialNames.filter(name => name in cfg.env && !cfg.hostEnvKeys.includes(name));
		// Scan the complete persisted launch object, path-bearing fields (jobName, modelsYaml, agentDir, ...) included.
		const leaked = findCredentialLeaks(
			persisted,
			credentialNames,
			credentialValuesFromEnv(credentialNames, process.env),
		);
		const offenders = [...new Set([...explicit, ...leaked])].sort();
		const named = offenders.filter(name => name !== "<host value>");
		if (offenders.length > 0) {
			throw new Error(
				`credential env ${offenders.join(", ")} referenced by --models-yaml must not be passed as KEY=VALUE; ` +
					(named.length > 0
						? `use ${named.map(name => `--env ${name}`).join(" ")} so the value is read from the host environment`
						: "forward credentials only with --env NAME"),
			);
		}
	}

	// Before any job output exists: a jobs dir inside the source root would be inventoried and staged as source.
	if (sourceRun) assertJobsDirOutsideSource(cfg.jobsDir, cfg.sourceRoot);
	const jobDir = path.join(cfg.jobsDir, jobName);
	// A fresh run never re-enters a job that Harbor already wrote to: its result.json and trial dirs would be read back
	// as this run's results. The manager pre-creates the dir with only manager.json, so that alone is not prior output.
	if (!cfg.resume && !cfg.dryRun) {
		const prior = fs.existsSync(jobDir) ? fs.readdirSync(jobDir).filter(name => name !== "manager.json") : [];
		if (prior.length > 0) {
			throw new Error(
				`job ${jobName} already has harbor output (${prior.slice(0, 3).join(", ")}${prior.length > 3 ? ", …" : ""}); choose a new --job-name or use --resume ${jobName}`,
			);
		}
	}
	const benchDir = path.join(cfg.jobsDir, "_bench", jobName);
	fs.mkdirSync(benchDir, { recursive: true });
	if (!cfg.resume && !cfg.dryRun) {
		// Snapshot the resolved launch config so a later `--resume <job>` can
		// rebuild the exact same invocation without re-specifying flags.
		fs.writeFileSync(path.join(benchDir, "runner-config.json"), JSON.stringify(persisted, null, "\t"));
	}

	const version = readPkgVersion(cfg);

	// tarball (local install only)
	let tarball: string | null = cfg.tarball;
	if (cfg.agent === "omp" && cfg.install === "local" && !cfg.binaryArm64 && !cfg.binaryX64) {
		if (tarball) {
			process.stdout.write(dim(`using tarball ${tarball}\n`));
		} else if (cfg.build) {
			tarball = buildTarball(path.join(cfg.jobsDir, "_bench"), cfg);
		} else {
			tarball = newestTarball(path.join(cfg.jobsDir, "_bench"));
			if (!tarball) throw new Error("--no-build but no tarball found; pass --tarball or drop --no-build");
		}
	}

	const assertLaunchIdentity = async (): Promise<void> => {
		if (!(cfg.agent === "omp" && cfg.sourceIdentity)) return;
		parseRegisteredIdentity(cfg.sourceIdentity);
		const actual = formatSourceIdentity(await sourceIdentity(cfg.sourceRoot));
		if (actual !== cfg.sourceIdentity) {
			throw new Error(
				`source identity drift for ${cfg.sourceRoot}: expected ${cfg.sourceIdentity}, actual ${actual}`,
			);
		}
	};
	await assertLaunchIdentity();

	// source mount (default): run-owned read-only staged tree + cached linux deps tree
	let source: SourceMount | null = null;
	let stagedSource: StagedSource | null = null;
	if (cfg.agent === "omp" && cfg.install === "source" && !cfg.binaryArm64 && !cfg.binaryX64) {
		const plan = await prepareSourceDeps(cfg);
		transient.stagedDir = path.join(benchDir, "source");
		stagedSource = await stageSource({
			root: cfg.sourceRoot,
			dest: path.join(benchDir, "source"),
			arch: plan.arch,
			mountDirs: plan.nodeModules,
			secrets: cfg.modelsYaml
				? modelsScanValues(await readModelsEnvNames(cfg.modelsYaml), cfg.env, process.env)
				: [],
		});
		// Bind the staged bytes directly to the registered identity (manifest hash and HEAD). A mutate-and-restore
		// during the copy staged bytes the registration never saw, so its hash differs.
		if (cfg.sourceIdentity) await assertStagedMatchesRegistered(stagedSource, cfg.sourceIdentity, cfg.sourceRoot);
		source = { arch: plan.arch, depsDir: plan.depsDir, nodeModules: plan.nodeModules, stagedDir: stagedSource.dir };
	}

	// models.yml: gateway-served providers route through the auth gateway; providers
	// only the host models.yml defines go through a loopback credential forwarder.
	let modelsYaml = "";
	let forwarder: ProviderForwarder | null = null;
	if (cfg.agent === "omp" && cfg.modelsYaml) {
		if (!fs.existsSync(cfg.modelsYaml)) throw new Error(`--models-yaml not found: ${cfg.modelsYaml}`);
		modelsYaml = cfg.modelsYaml;
	} else if (cfg.agent === "omp" && cfg.gateway) {
		const providers = deriveProviders(cfg);
		// Containers reach the gateway via host.docker.internal or the vmnet bridge; this host via loopback.
		const hostGatewayUrl = cfg.gatewayUrl
			.replace("host.docker.internal", "127.0.0.1")
			.replace(VMNET_HOST_IP, "127.0.0.1");
		const served = await gatewayProviderIds(hostGatewayUrl, cfg.gatewayToken);
		const forwarded = providers.filter(provider => !served.has(provider));
		if (forwarded.length > 0) {
			forwarder = await startProviderForwarder(forwarded);
			transient.forwarder = forwarder;
			process.stdout.write(dim(`forwarding host models.yml providers: ${forwarded.join(", ")}\n`));
		}
		modelsYaml = writeModelsYaml(benchDir, {
			url: cfg.gatewayUrl,
			token: cfg.gatewayToken,
			providers: providers.filter(provider => served.has(provider)),
			forwarder: forwarder && { ...forwarder.config, url: containerUrl(cfg, forwarder.config.url) },
		});
	}
	let agentOverlay: string | null = null;
	if (cfg.agent === "omp" && cfg.agentDir) {
		if (!cfg.modelsYaml)
			throw new Error("--agent-dir requires --models-yaml (the overlay carries the fixed models.yml)");
		if (!cfg.thinking) throw new Error("--agent-dir requires --thinking (the fixed executor level)");
		if (!cfg.modelsYamlHash)
			throw new Error("--agent-dir requires --models-yaml-hash (the recorded identity of the fixed models.yml)");
		assertModelsYamlHash(cfg);
		agentOverlay = (
			await stageAgentOverlay({
				variantConfigDir: cfg.agentDir,
				expectedConfigHash: cfg.agentDirHash ?? undefined,
				dest: path.join(benchDir, "agent-overlay"),
				spec: {
					model: cfg.models[0],
					thinking: cfg.thinking,
					webSearch: cfg.webSearch,
					findTool: cfg.tools?.includes("find") ?? false,
					settings: cfg.settings,
				},
				modelsYaml: cfg.modelsYaml,
				expectedModelsYamlHash: cfg.modelsYamlHash,
				secretValues: Object.values(cfg.env),
				providerProxyUrl: proxyUrl ?? undefined,
				expectedStagedModelsHash: cfg.stagedModelsHash ?? undefined,
			})
		).dir;
	}
	const composeOverlayPath =
		cfg.envType === "docker" ? writeComposeOverlay(benchDir, cfg, source, agentOverlay) : null;
	const mountsJson = cfg.envType === "docker" ? null : buildMountsJson(source, agentOverlay);

	const harborArgs = cfg.resume
		? buildResumeArgs(cfg, jobDir)
		: buildHarborArgs(cfg, jobName, modelsYaml, tarball, composeOverlayPath, mountsJson);
	const harborEnv = buildHarborEnv(cfg, modelsYaml, tarball, version, source, agentOverlay);
	const logPath = path.join(benchDir, "harbor.log");
	if (cfg.dryRun) {
		process.stdout.write(bold("\nharbor command:\n"));
		process.stdout.write(`HARBOR_TELEMETRY=${harborEnv.HARBOR_TELEMETRY} harbor ${harborArgs.join(" ")}\n\n`);
		if (modelsYaml) {
			const digest = new Bun.CryptoHasher("sha256").update(fs.readFileSync(modelsYaml)).digest("hex");
			process.stdout.write(`${bold("models.yml:")} ${modelsYaml} (sha256 ${digest})\n`);
		}
		process.stdout.write(bold("omp env:\n"));
		for (const key in harborEnv) {
			if (key === "OMP_BENCH_FORWARD_ENV") continue;
			if (key.startsWith("OMP_BENCH_") || key === "PYTHONPATH") process.stdout.write(`  ${key}=${harborEnv[key]}\n`);
		}
		if (harborEnv.OMP_BENCH_FORWARD_ENV) {
			const parsedForwardEnv: unknown = JSON.parse(harborEnv.OMP_BENCH_FORWARD_ENV);
			if (parsedForwardEnv !== null && typeof parsedForwardEnv === "object" && !Array.isArray(parsedForwardEnv)) {
				const keys: string[] = [];
				for (const key in parsedForwardEnv) keys.push(key);
				process.stdout.write(`  OMP_BENCH_FORWARD_ENV=${keys.join(",")} (values hidden)\n`);
			}
		}
		process.stdout.write(`\njob dir: ${jobDir}\nbench dir: ${benchDir}\n`);
		return { exitCode: 0, jobName, jobDir, benchDir, tarball, elapsedMs: 0, totals: null, reportPath: null };
	}

	// Pre-run cleanup of leftover Harbor resources, if requested.
	if ((cfg.cleanup || cfg.cleanupForce) && cfg.envType === "docker" && Bun.which("docker")) {
		runDockerCleanup(cfg.cleanupForce);
	}

	// Fail closed: a dead proxy or revoked token would make every LLM call fail with no executor exception.
	if (proxy && !(await proxy.probe())) {
		throw new Error(
			"provider proxy liveness probe failed before launch (dead port or revoked token); refusing to start",
		);
	}
	// Last check before the container can see the tree. A write after this point (including container writes through
	// read-write mounts) is only caught by the post-run verification (`staged-tree-modified`).
	if (stagedSource) {
		const changed = await verifyStagedSource(stagedSource);
		if (changed.length > 0) throw new Error(`staged source changed before container start: ${changed.join(", ")}`);
	}
	const vmnetForward = startVmnetForward(cfg, forwarder);
	process.stdout.write(dim(`launching harbor → ${logPath}\n`));
	const logFd = fs.openSync(logPath, "a");
	const proc = Bun.spawn(["harbor", ...harborArgs], {
		env: harborEnv,
		stdout: logFd,
		stderr: logFd,
		stdin: "ignore",
	});

	const expected = cfg.resume
		? (readJobResult(jobDir)?.nTotal ?? Math.max(1, cfg.tasks * cfg.attempts * cfg.models.length))
		: Math.max(1, cfg.tasks * cfg.attempts * cfg.models.length);
	const st: RenderState = { cfg, jobDir, logPath, startMs: Date.now(), expected, tick: 0 };

	if (isTTY) process.stdout.write(`${ESC}?1049h${ESC}?25l`); // alt screen, hide cursor
	let exitCode = 0;
	let finished = false;
	proc.exited.then((code: number) => {
		exitCode = code;
		finished = true;
	});

	const onSig = (): void => {
		try {
			proc.kill("SIGINT");
		} catch {
			/* ignore */
		}
	};
	process.on("SIGINT", onSig);
	process.on("SIGTERM", onSig);

	try {
		while (!finished) {
			render(st);
			st.tick++;
			await Bun.sleep(isTTY ? 700 : 10000);
		}
		render(st); // final frame
	} finally {
		vmnetForward?.stop();
		if (isTTY) process.stdout.write(`${ESC}?25h${ESC}?1049l`); // restore cursor + screen
		try {
			fs.closeSync(logFd);
		} catch {
			/* ignore */
		}
		process.off("SIGINT", onSig);
		process.off("SIGTERM", onSig);
	}

	if (cfg.agent === "omp" && cfg.sourceIdentity) {
		await recordPostRunSourceIdentity(cfg, jobName, benchDir, cfg.sourceIdentity, stagedSource);
	}

	// Connectivity lost during the run: no trial of it is evidence about the model (see PROVIDER_ROUTE_LOST_MARKER).
	if (proxy && !(await proxy.probe())) {
		fs.mkdirSync(jobDir, { recursive: true });
		fs.writeFileSync(path.join(jobDir, PROVIDER_ROUTE_LOST_MARKER), "");
		process.stderr.write(
			yellow("provider proxy unreachable after harbor returned; trials marked executor_infra_failure\n"),
		);
	}

	// final summary (printed to the normal screen)
	const trials = readTrials(jobDir);
	const totals = aggregate(trials, readJobResult(jobDir), expected);
	const successPct = totals.done > 0 ? (totals.pass / totals.done) * 100 : 0;
	const elapsedMs = Date.now() - st.startMs;
	const reportPath = writeReport(st, benchDir, exitCode);
	process.stdout.write("\n");
	process.stdout.write(
		`${bold(`${st.cfg.dataset} complete`)} — ${green(`${totals.pass}/${totals.done} passed (${successPct.toFixed(1)}%)`)}\n`,
	);
	process.stdout.write(
		`fail ${totals.fail} · error ${totals.error} · spend ${fmtUsd(totals.costUsd)} · elapsed ${fmtDur(elapsedMs)}\n`,
	);
	process.stdout.write(
		`tokens: in ${fmtNum(totals.tokIn)} · out ${fmtNum(totals.tokOut)} · cache ${fmtNum(totals.tokCache)}\n`,
	);
	process.stdout.write(`${dim("report:")} ${reportPath}\n`);
	process.stdout.write(`${dim("logs:  ")} ${logPath}\n`);
	process.stdout.write(`${dim("trials:")} ${jobDir}\n`);
	if (exitCode !== 0) process.stdout.write(yellow(`harbor exited ${exitCode}; see harbor.log\n`));
	return { exitCode, jobName, jobDir, benchDir, tarball, elapsedMs, totals, reportPath };
}

/**
 * Re-verify the sources after the run and persist what was observed; drift is warned, never fatal.
 * Both the live source root (a host edit during the run) and the staged tree the container ran
 * (a write through the mount) must still match the launch identity.
 */
async function recordPostRunSourceIdentity(
	cfg: Config,
	jobName: string,
	benchDir: string,
	launchIdentity: string,
	staged: StagedSource | null,
): Promise<void> {
	let observed: string;
	try {
		observed = formatSourceIdentity(await sourceIdentity(cfg.sourceRoot));
		if (staged && (await verifyStagedSource(staged)).length > 0) observed = "staged-tree-modified";
	} catch {
		observed = "unknown";
	}
	const file = path.join(benchDir, "runner-config.json");
	let record: Record<string, unknown> = { jobName, sourceIdentity: launchIdentity };
	try {
		const existing: unknown = JSON.parse(fs.readFileSync(file, "utf8"));
		if (existing && typeof existing === "object" && !Array.isArray(existing)) {
			record = existing as Record<string, unknown>;
		}
	} catch {
		/* no readable snapshot (resume path): start from the minimal record */
	}
	// Drift is sticky for the job's lifetime: a later run (resume) must not overwrite a recorded
	// mismatch with a matching value, since retained trials ran against the changed source.
	const recorded = record.postRunSourceIdentity;
	const stickyDrift = typeof recorded === "string" && recorded !== launchIdentity;
	if (!stickyDrift) {
		record.postRunSourceIdentity = observed;
		fs.mkdirSync(benchDir, { recursive: true });
		fs.writeFileSync(file, JSON.stringify(record, null, "\t"));
	}
	if (stickyDrift || observed !== launchIdentity) {
		const shown = stickyDrift ? (recorded as string) : observed;
		process.stdout.write(
			yellow(
				`warning: source identity drift after run for ${cfg.sourceRoot}: launched ${launchIdentity}, now ${shown}; run is not comparable\n`,
			),
		);
	}
}

async function main(): Promise<void> {
	const argv = process.argv.slice(2);
	if (argv[0] === "cleanup") {
		if (!Bun.which("docker")) throw new Error("docker not found on PATH (required for cleanup).");
		runDockerCleanup(true);
		return;
	}
	let cfg = parseArgs(argv);
	if (cfg.resume) cfg = resolveResumeConfig(cfg);
	const exitCode = (await runBenchmark(cfg)).exitCode;
	process.exit(exitCode);
}

if (import.meta.main) {
	main().catch((err: unknown) => {
		if (isTTY) process.stdout.write(`${ESC}?25h${ESC}?1049l`);
		process.stderr.write(red(`\nerror: ${err instanceof Error ? err.message : String(err)}\n`));
		process.exit(1);
	});
}
