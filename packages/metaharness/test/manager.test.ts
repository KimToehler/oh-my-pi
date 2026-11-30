import { afterEach, describe, expect, it } from "bun:test";
import { Database } from "bun:sqlite";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { formatSourceIdentity, sourceIdentity } from "../src/evo/source-identity";
import { experimentDetail } from "../src/experiments";
import { parseArgs } from "../src/runner";
import { ManagerServer, parseServerArgs, resolveArmLaunch } from "../src/server";
import { type LaunchRecord, RunStore } from "../src/store";
import "./registry-stub";

const cleanups: Array<() => unknown> = [];
afterEach(() => {
	while (cleanups.length) cleanups.pop()?.();
});

/** Published variant snapshots are read-only directories; restore owner write so cleanup can delete them. */
function rmTree(dir: string): void {
	const unlock = (d: string): void => {
		try {
			fs.chmodSync(d, 0o755);
			for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) unlock(path.join(d, e.name));
		} catch {}
	};
	unlock(dir);
	fs.rmSync(dir, { recursive: true, force: true });
}

function makeJobsDir(): string {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), "metaharness-test-"));
	cleanups.push(() => rmTree(dir));
	return dir;
}

function makeStore(jobsDir = makeJobsDir()): RunStore {
	const store = new RunStore(jobsDir);
	cleanups.push(() => store.close());
	return store;
}

function writeFile(file: string, content: unknown): void {
	fs.mkdirSync(path.dirname(file), { recursive: true });
	fs.writeFileSync(file, typeof content === "string" ? content : JSON.stringify(content));
}

const jobResult = (running: number, finishedAt?: string) => ({
	n_total_trials: 3,
	stats: { n_running_trials: running, n_pending_trials: 0 },
	finished_at: finishedAt,
});

/** Harbor job with a passed (alpha), errored (beta), and running (gamma, no result.json) trial. */
function writeFixtureJob(jobsDir: string, jobName: string): string {
	const jobDir = path.join(jobsDir, jobName);
	writeFile(path.join(jobDir, "result.json"), jobResult(1));
	writeFile(path.join(jobDir, "config.json"), {
		dataset: "test-dataset@1.0",
		agents: [{ name: "omp", model_name: "anthropic/claude-opus-4-8" }],
	});
	writeFile(path.join(jobDir, "alpha__abc", "result.json"), {
		started_at: "2026-07-12T10:00:00",
		finished_at: "2026-07-12T10:05:00",
		verifier_result: { rewards: { reward: 1 } },
		agent_result: { cost_usd: 0.5, n_input_tokens: 100, n_output_tokens: 10, n_cache_tokens: 80 },
	});
	writeFile(path.join(jobDir, "beta__def", "result.json"), {
		started_at: "2026-07-12T10:00:00",
		finished_at: "2026-07-12T10:02:00",
		exception_info: { exception_type: "AgentTimeoutError" },
		agent_result: { cost_usd: 0.2 },
	});
	fs.mkdirSync(path.join(jobDir, "gamma__ghi", "agent"), { recursive: true });
	const transcript = [
		{
			role: "assistant",
			model: "claude-opus-4-8",
			content: [
				{ type: "text", text: "Reading the file first." },
				{ type: "toolCall", id: "t1", name: "read", arguments: { path: "x" } },
			],
		},
		{ role: "toolResult", toolName: "read", isError: false, content: [{ type: "text", text: "file contents" }] },
	].map(message => JSON.stringify({ type: "message_end", message }));
	writeFile(path.join(jobDir, "alpha__abc", "agent", "omp.txt"), transcript.join("\n"));
	return jobDir;
}

function launch(store: RunStore, jobName: string, extra: Partial<LaunchRecord> = {}, exitCode?: number): void {
	store.registerLaunch({
		benchmark: "harbor",
		jobName,
		dataset: `terminal-bench@sha256:${"a".repeat(64)}`,
		agent: "omp",
		models: ["m/x"],
		pid: process.pid,
		...extra,
	});
	if (exitCode !== undefined) store.markExit(jobName, exitCode);
}

function serve(manager: ManagerServer) {
	const server = manager.start(0);
	cleanups.push(() => void manager.stop());
	const req = (route: string, method = "GET", body?: unknown) =>
		fetch(`http://localhost:${server.port}${route}`, {
			method,
			headers: body === undefined ? undefined : { "content-type": "application/json" },
			body: body === undefined ? undefined : JSON.stringify(body),
		});
	const json = async <T>(route: string, method?: string): Promise<T> => (await (await req(route, method)).json()) as T;
	return { req, json };
}

describe("RunStore", () => {
	it("discovers historical job dirs and mirrors trial state", () => {
		const jobsDir = makeJobsDir();
		writeFixtureJob(jobsDir, "job-a");
		const store = makeStore(jobsDir);

		expect(store.discover()).toBe(1);
		const run = store.getRun("job-a");
		// No job-level finished_at + fresh dir + a running trial → still running.
		expect(run).toMatchObject({
			status: "running",
			dataset: "test-dataset@1.0",
			models: "anthropic/claude-opus-4-8",
			nTotal: 3,
			pass: 1,
			error: 1,
			running: 1,
		});
		expect(run?.costUsd).toBeCloseTo(0.7, 5);

		const traces = store.listTraces("job-a");
		expect(traces.map(t => [t.task, t.status, t.detail])).toEqual([
			["alpha", "pass", ""],
			["beta", "error", "AgentTimeoutError"],
			["gamma", "running", ""],
		]);
		expect(store.discover()).toBe(0);
	});

	it("marks discovered runs complete when harbor recorded a terminal state", () => {
		const jobsDir = makeJobsDir();
		const jobDir = writeFixtureJob(jobsDir, "job-done");
		writeFile(path.join(jobDir, "result.json"), jobResult(0, "2026-07-12T11:00:00"));
		fs.rmSync(path.join(jobDir, "gamma__ghi"), { recursive: true, force: true });
		const store = makeStore(jobsDir);
		store.discover();
		expect(store.getRun("job-done")?.status).toBe("complete");
		expect(store.getRun("job-done")?.finishedAt).not.toBeNull();
	});

	it("purges a legacy claimed row on open", () => {
		const jobsDir = makeJobsDir();
		const dbPath = path.join(jobsDir, "_manager", "metaharness.sqlite");
		const first = new RunStore(jobsDir);
		first.close();
		const raw = new Database(dbPath);
		raw.run("INSERT INTO runs (job_name, status, pid, created_at) VALUES ('legacy-claim', 'claimed', NULL, 1)");
		raw.close();

		const store = new RunStore(jobsDir);
		cleanups.push(() => store.close());
		expect(store.listRuns().some(r => r.jobName === "legacy-claim")).toBe(false);
		expect(store.getRun("legacy-claim")).toBeNull();
	});

	it("stores experiment goals and run roles/labels, and orders baselines first", () => {
		const jobsDir = makeJobsDir();
		writeFixtureJob(jobsDir, "exp-treat");
		writeFixtureJob(jobsDir, "exp-base");
		const store = makeStore(jobsDir);
		store.discover();
		store.setExperimentGoal("exp", "does the treatment beat the baseline?");
		expect(store.setRunMeta("exp-base", { role: "baseline", note: "plain model" })).toBe(true);
		expect(store.setRunMeta("exp-treat", { role: "variant", note: "prewalk flash", label: "flash@edit" })).toBe(true);
		expect(store.setRunMeta("exp-missing", { role: "variant" })).toBe(false);

		const detail = experimentDetail(store, "exp");
		expect(detail?.goal).toBe("does the treatment beat the baseline?");
		// ArmSummary.arm resolves to the display label when one is set.
		expect(detail?.arms.map(a => [a.arm, a.run.role, a.run.note, a.run.label])).toEqual([
			["base", "baseline", "plain model", ""],
			["flash@edit", "variant", "prewalk flash", "flash@edit"],
		]);

		// Partial updates keep the omitted fields.
		expect(store.setRunMeta("exp-treat", { note: "prewalk flash v2" })).toBe(true);
		expect(store.getRun("exp-treat")).toMatchObject({
			label: "flash@edit",
			role: "variant",
			note: "prewalk flash v2",
		});
	});

	it("releases a dead runner's pid without failing a possibly-live orphan", () => {
		const jobsDir = makeJobsDir();
		const jobDir = writeFixtureJob(jobsDir, "job-b");
		const store = makeStore(jobsDir);
		launch(store, "job-b", { dataset: "test-dataset@1.0", pid: 999999999 });
		expect(store.syncActive()).toHaveLength(1);
		// The runner is only a monitor: its death must not fail the run while
		// the job dir is fresh (an orphaned harbor may still be writing trials).
		expect(store.getRun("job-b")).toMatchObject({ pid: null, status: "running" });

		// Once harbor stamps the terminal marker, the same sweep completes it.
		writeFile(path.join(jobDir, "result.json"), jobResult(0, "2026-07-12T11:00:00"));
		store.syncActive();
		expect(store.getRun("job-b")).toMatchObject({
			status: "complete",
			finishedAt: Date.parse("2026-07-12T11:00:00"),
		});
	});

	it("orders same-millisecond runs newest-insertion-first, and keeps an upserted run's slot", () => {
		const store = new RunStore(makeJobsDir());
		cleanups.push(() => store.close());
		const realNow = Date.now;
		Date.now = () => 1_800_000_000_000; // every row ties on created_at
		try {
			const names = ["m-q", "m-c", "m-x", "m-a", "m-k", "m-z", "m-b"];
			for (const jobName of names) {
				store.registerLaunch({
					benchmark: "harbor",
					jobName,
					dataset: "d",
					agent: "omp",
					models: ["m"],
					pid: 1,
					variantId: "v1",
				});
			}
			const expected = [...names].reverse();
			for (let i = 0; i < 5; i++) {
				expect(store.listRuns().map(r => r.jobName)).toEqual(expected);
				expect(store.listRunsForVariant("v1").map(r => r.jobName)).toEqual(expected);
			}
			// Re-registering an existing job upserts in place: it keeps its insertion slot.
			store.registerLaunch({
				benchmark: "harbor",
				jobName: "m-c",
				dataset: "d",
				agent: "omp",
				models: ["m"],
				pid: 2,
			});
			expect(store.listRuns().map(r => r.jobName)).toEqual(expected);
		} finally {
			Date.now = realNow;
		}
	});
});

describe("ManagerServer API", () => {
	it("serves uniform runs, traces, and rejects invalid launches", async () => {
		const jobsDir = makeJobsDir();
		writeFixtureJob(jobsDir, "job-api");
		const { req, json } = serve(new ManagerServer(jobsDir));

		const runs = await json<Array<{ jobName: string }>>("/api/runs");
		expect(runs.map(r => r.jobName)).toContain("job-api");
		const detail = await json<{ run: { pass: number }; traces: unknown[] }>("/api/runs/job-api");
		expect(detail.run.pass).toBe(1);
		expect(detail.traces).toHaveLength(3);
		const trace = await json<{ entries: Array<{ kind: string; tools?: string[] }> }>(
			"/api/runs/job-api/traces/alpha__abc?tail=10",
		);
		expect(trace.entries.map(e => e.kind)).toEqual(["assistant", "toolResult"]);
		expect(trace.entries[0].tools).toEqual(["read"]);

		expect((await req("/api/runs/nope")).status).toBe(404);
		expect((await req("/api/runs", "POST", {})).status).toBe(400);
		expect((await json<{ cancelled: boolean }>("/api/runs/nope/cancel", "POST")).cancelled).toBe(false);
		expect((await req("/api/runs/nope", "DELETE")).status).toBe(404);
	});

	it("serves edit and SnapCompact metrics and native traces through one API", async () => {
		const jobsDir = makeJobsDir();
		const manager = new ManagerServer(jobsDir);
		launch(manager.store, "edit-arm", { benchmark: "edit" }, 0);
		launch(manager.store, "snapcompact-arm", { benchmark: "snapcompact" }, 0);
		writeFile(path.join(jobsDir, "edit-arm", "result.json"), {
			tasks: [
				{
					id: "rename",
					name: "Rename",
					runs: [{ runIndex: 0, success: true, duration: 10, tokens: { input: 8, output: 2, reasoning: 0 } }],
				},
			],
			summary: {
				totalRuns: 1,
				successfulRuns: 1,
				taskSuccessRate: 1,
				editSuccessRate: 1,
				totalTokens: { input: 8, output: 2 },
			},
		});
		writeFile(path.join(jobsDir, "edit-arm", "result.dump", "rename", "run-1.md"), "# conversation\n\nanswer");
		writeFile(
			path.join(jobsDir, "snapcompact-arm", "records.jsonl"),
			`${JSON.stringify({ cond: "text", chunk: 0, pos_rel: 0, q: "q", answer: "a", golds: ["gold"], em: 0, f1: 0.5 })}\n`,
		);
		writeFile(path.join(jobsDir, "snapcompact-arm", "summary.json"), {
			rows: [{ n: 1, f1: 0.5, em: 0, cost_usd: 0.1, tokens_in: 10, tokens_out: 2, cache_w: 0, cache_r: 0 }],
		});
		manager.store.syncAll();
		const { json } = serve(manager);

		type Detail = { run: { benchmark: string; metrics: Record<string, number> }; traces: Array<{ name: string }> };
		type Trace = { entries: Array<{ kind: string; text?: string }> };
		const traceOf = async (job: string) => {
			const detail = await json<Detail>(`/api/runs/${job}`);
			const trace = await json<Trace>(`/api/runs/${job}/traces/${encodeURIComponent(detail.traces[0].name)}`);
			return { run: detail.run, entries: trace.entries };
		};
		const edit = await traceOf("edit-arm");
		expect(edit.run).toMatchObject({ benchmark: "edit", metrics: { task_success_rate: 1, edit_success_rate: 1 } });
		expect(edit.entries).toEqual([{ kind: "conversation", text: "# conversation\n\nanswer" }]);
		const snap = await traceOf("snapcompact-arm");
		expect(snap.run).toMatchObject({ benchmark: "snapcompact", metrics: { f1: 0.5, exact_match: 0 } });
		expect(snap.entries.map(entry => entry.kind)).toEqual(["question", "answer", "reference"]);
	});

	it("guards resume: unknown, non-harbor, running, and config-less runs are rejected", async () => {
		const manager = new ManagerServer(makeJobsDir());
		launch(manager.store, "edit-x", { benchmark: "edit" }, 1);
		launch(manager.store, "job-live"); // pid is this test process, never marked exited
		launch(manager.store, "job-bare", {}, 1); // failed, job dir has no harbor config.json
		const { req } = serve(manager);
		for (const [name, error] of [
			["nope", /not found/],
			["edit-x", /only harbor/],
			["job-live", /already running/],
			["job-bare", /no harbor config.json/],
		] as const) {
			const res = await req(`/api/runs/${name}/resume`, "POST");
			expect(res.status).toBe(400);
			expect(((await res.json()) as { error: string }).error).toMatch(error);
		}
	});

	it("experiment CRUD: create is browsable, delete removes rows + job dirs, live arms are protected", async () => {
		const jobsDir = makeJobsDir();
		const manager = new ManagerServer(jobsDir);
		launch(manager.store, "crud-base", {}, 0);
		launch(manager.store, "crud-treat", {}, 0);
		launch(manager.store, "live-run");
		const { req, json } = serve(manager);
		const names = async (route: string) =>
			(await json<Array<{ jobName?: string; id?: string }>>(route)).map(r => r.jobName ?? r.id);

		// Create: registered id is browsable before any run exists; dashed / empty ids are rejected.
		expect((await req("/api/experiments", "POST", { id: "fresh", goal: "does X beat Y?" })).status).toBe(201);
		const list = await json<Array<{ id: string }>>("/api/experiments");
		expect(list.find(e => e.id === "fresh")).toMatchObject({ goal: "does X beat Y?", arms: 0 });
		expect(await json("/api/experiments/fresh")).toMatchObject({ goal: "does X beat Y?", arms: [] });
		for (const id of ["bad-id", ""]) expect((await req("/api/experiments", "POST", { id })).status).toBe(400);

		// Browse: list filters.
		expect((await names("/api/runs?experiment=crud")).sort()).toEqual(["crud-base", "crud-treat"]);
		expect(await names("/api/runs?status=running")).toEqual(["live-run"]);
		expect(await names("/api/experiments?q=fresh")).toEqual(["fresh"]);

		// Delete run: live runs are protected, finished runs vanish from DB and disk.
		expect((await req("/api/runs/live-run", "DELETE")).status).toBe(400);
		expect((await req("/api/runs/crud-treat", "DELETE")).status).toBe(200);
		expect(fs.existsSync(path.join(jobsDir, "crud-treat"))).toBe(false);
		expect(manager.store.getRun("crud-treat")).toBeNull();

		// Delete experiment: remaining arm rows + dirs + goal row all go; 404 after.
		expect((await json<{ deletedRuns: string[] }>("/api/experiments/crud", "DELETE")).deletedRuns).toEqual([
			"crud-base",
		]);
		expect(fs.existsSync(path.join(jobsDir, "crud-base"))).toBe(false);
		expect((await req("/api/experiments/crud")).status).toBe(404);
		expect((await req("/api/experiments/unknown", "DELETE")).status).toBe(404);

		// Delete experiment with a live arm: refused, nothing removed.
		expect((await req("/api/experiments/live", "DELETE")).status).toBe(400);
		expect(manager.store.getRun("live-run")).not.toBeNull();
	});
});

describe("resolveArmLaunch", () => {
	const swe = { dataset: "swe-bench/swe-bench-verified", models: ["anthropic/claude-opus-4-8"] };

	it("inherits dataset + exact task sample + scale from a sibling arm", async () => {
		const store = makeStore();
		const include = ["astropy__astropy-1", "django__django-2", "sympy__sympy-3"];
		launch(store, "exp-base", {
			...swe,
			role: "baseline",
			config: { include, tasks: 3, concurrency: 4, timeoutMultiplier: 2 },
		});
		const arm = await resolveArmLaunch(
			store,
			"exp",
			{
				arm: "n8",
				model: "google/gemini-3.5-flash",
				role: "variant",
				note: "prewalk@flash",
				prewalk: { into: "google/gemini-3.5-flash" },
			},
			"/src",
		);
		expect(arm).toMatchObject({
			jobName: "exp-n8",
			dataset: "swe-bench/swe-bench-verified",
			include,
			tasks: 3,
			concurrency: 4,
			timeoutMultiplier: 2,
			model: "google/gemini-3.5-flash",
			role: "variant",
			prewalk: { into: "google/gemini-3.5-flash" },
		});
	});

	it("prefers the sibling with a recorded include list over newer include-less siblings", async () => {
		const store = makeStore();
		const include = ["swe-bench/astropy__astropy-1", "swe-bench/django__django-2"];
		launch(store, "exp-base", { ...swe, config: { include } });
		launch(store, "exp-noinc", { ...swe, config: {} }); // e.g. discovered from disk
		const arm = await resolveArmLaunch(store, "exp", { arm: "next", model: "anthropic/claude-opus-4-8" }, "/src");
		expect(arm.include).toEqual(include);
		expect(arm.tasks).toBe(2);
	});

	it("rejects a duplicate arm and an unknown experiment", async () => {
		const store = makeStore();
		launch(store, "exp-base", { config: { include: ["t1"] } });
		await expect(resolveArmLaunch(store, "exp", { arm: "base", model: "m/y" }, "/src")).rejects.toThrow(
			/already exists/,
		);
		await expect(resolveArmLaunch(store, "ghost", { arm: "x", model: "m/y" }, "/src")).rejects.toThrow(
			/no runs to inherit/,
		);
	});
});

describe("parseServerArgs", () => {
	it("resolves --source-root to an absolute path and leaves it unset when omitted", () => {
		const parsed = parseServerArgs(["--source-root", "rel/source", "--jobs-dir", "rel/jobs", "--port", "4801"]);
		expect(parsed).toMatchObject({
			port: 4801,
			jobsDir: path.resolve("rel/jobs"),
			sourceRoot: path.resolve("rel/source"),
			host: null,
		});
		// Omitted: the manager falls back to `defaultSourceRoot()`; no flag value is invented.
		expect(parseServerArgs([]).sourceRoot).toBeUndefined();
	});
});

describe("EvoService evaluate job-name uniqueness", () => {
	const SUITE = {
		id: "race-1",
		split: "search",
		benchmark: "harbor",
		dataset: `terminal-bench@sha256:${"a".repeat(64)}`,
		include: ["t1"],
		attempts: 1,
		timeoutMultiplier: 1,
		model: "onara/cc/claude-sonnet-5-5",
		thinking: "medium",
		environment: "docker",
		platform: "linux/arm64",
		minPairedTasks: 1,
		minAttemptsPerTask: 1,
		concurrency: 1,
	};

	function git(cwd: string, ...args: string[]): void {
		const r = Bun.spawnSync(["git", "-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd });
		if (r.exitCode !== 0) throw new Error(`git ${args.join(" ")}: ${r.stderr.toString()}`);
	}

	async function setup() {
		const jobsDir = makeJobsDir();
		const source = makeJobsDir();
		git(source, "init", "-q", "-b", "main");
		fs.writeFileSync(path.join(source, "a.txt"), "1");
		git(source, "add", "-A");
		git(source, "commit", "-q", "-m", "init");
		const configDir = makeJobsDir();
		fs.writeFileSync(path.join(configDir, "AGENTS.md"), "root");
		fs.writeFileSync(path.join(jobsDir, "models.yml"), "providers:\n  onara:\n    baseUrl: http://x\n");
		const defaults = { modelsYaml: path.join(jobsDir, "models.yml"), forwardEnv: [] };
		const manager = new ManagerServer(jobsDir, undefined, { sourceRoot: source, defaults });
		const server = manager.start(0);
		cleanups.push(() => void manager.stop());
		const base = `http://localhost:${server.port}`;
		const post = (url: string, body: unknown) =>
			fetch(`${base}${url}`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(body),
			});
		expect((await post("/api/evo/suites", SUITE)).status).toBe(201);
		const root = (await (await post("/api/evo/variants", { mutation: "root", configDir })).json()) as {
			variant: { id: string };
		};
		return { jobsDir, source, defaults, manager, base, store: manager.store, variantId: root.variant.id };
	}

	it("lets exactly one of two concurrent same-name evaluations launch, and keeps its trial rows", async () => {
		const { jobsDir, source, defaults, store, variantId } = await setup();
		const launches: string[] = [];
		// Stub at the process boundary: register the run like ManagerServer.launch does, with one synced trial.
		const launch = (request: { jobName?: string }) => {
			const jobName = request.jobName!;
			launches.push(jobName);
			store.registerLaunch({
				benchmark: "harbor",
				jobName,
				dataset: SUITE.dataset,
				agent: "omp",
				models: [SUITE.model],
				pid: 999999999,
				variantId,
				suiteId: SUITE.id,
			});
			const trial = path.join(jobsDir, jobName, "t1__abc");
			fs.mkdirSync(path.join(trial, "agent"), { recursive: true });
			fs.writeFileSync(
				path.join(trial, "result.json"),
				JSON.stringify({
					started_at: "2026-07-12T10:00:00",
					finished_at: "2026-07-12T10:01:00",
					verifier_result: { rewards: { reward: 1 } },
					agent_result: { cost_usd: 0.1 },
				}),
			);
			store.syncRun(jobName);
			return { jobName, pid: 999999999 };
		};
		const { EvoService } = await import("../src/evo/service");
		const service = new EvoService({ store, jobsDir, sourceRoot: source, defaults, launch });
		const url = new URL(`http://x/api/evo/variants/${variantId}/evaluate`);
		const req = () =>
			new Request(url, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ suiteId: SUITE.id, jobName: "evo-race" }),
			});
		const results = await Promise.allSettled([service.handle(req(), url), service.handle(req(), url)]);
		const statuses = results.map(r => (r.status === "fulfilled" ? r.value?.status : "rejected")).sort();
		expect(statuses).toEqual([201, 409]);
		expect(launches).toEqual(["evo-race"]);
		expect(store.listTraces("evo-race").map(t => t.name)).toEqual(["t1__abc"]);
	});

	/** Stub Bun.spawn only: ManagerServer.launch, #spawnRunner and registerLaunch stay production code. */
	function stubSpawn(): { argvs: string[][] } {
		const argvs: string[][] = [];
		const bun: { spawn: unknown } = Bun; // widened view of the same object, to swap one member
		const original = bun.spawn;
		bun.spawn = (argv: string[]) => {
			argvs.push(argv);
			return { pid: process.pid, exited: new Promise<number>(() => {}) };
		};
		cleanups.push(() => {
			bun.spawn = original;
		});
		return { argvs };
	}

	it("evaluates through the real ManagerServer.launch and rejects the loser of a concurrent pair", async () => {
		const { jobsDir, variantId, store, base } = await setup();
		const { argvs } = stubSpawn();
		const evaluate = (jobName: string) =>
			fetch(`${base}/api/evo/variants/${variantId}/evaluate`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ suiteId: SUITE.id, jobName }),
			});
		const single = await evaluate("evo-single");
		expect(single.status).toBe(201);
		expect(await single.json()).toMatchObject({ jobName: "evo-single", pid: process.pid });
		expect(store.getRun("evo-single")).toMatchObject({ status: "running", pid: process.pid, variantId });
		expect(fs.existsSync(path.join(jobsDir, "evo-single", "manager.json"))).toBe(true);

		const pair = await Promise.all([evaluate("evo-pair"), evaluate("evo-pair")]);
		expect(pair.map(r => r.status).sort()).toEqual([201, 409]);
		expect(argvs.filter(a => a.includes("evo-pair")).length).toBe(1);
		// Negative control: a genuinely running name is still rejected by launch itself (generic launch route).
		const dup = await fetch(`${base}/api/runs`, {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({ model: "m/x", jobName: "evo-single" }),
		});
		expect(dup.status).toBe(400);
		expect(await dup.json()).toMatchObject({ error: "run evo-single is already running" });
	});

	it("launches a config-first variant with the service's custom source root and passes the runner preflight", async () => {
		const { source, variantId, store, base, manager } = await setup();
		const { argvs } = stubSpawn();
		const defaultRoot = path.resolve(import.meta.dir, "..", "..", "..");
		expect(fs.realpathSync(source)).not.toBe(fs.realpathSync(defaultRoot));
		const evaluate = (jobName: string) =>
			fetch(`${base}/api/evo/variants/${variantId}/evaluate`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ suiteId: SUITE.id, jobName }),
			});
		expect((await evaluate("rootexp-base")).status).toBe(201);
		const argv = argvs.find(a => a.includes("rootexp-base"))!;
		const at = argv.indexOf("--source-root");
		expect(at).toBeGreaterThan(-1);
		expect(argv[at + 1]).toBe(source);
		// The runner parses its own argv and runs this exact check before spawning harbor.
		const cfg = parseArgs(argv.slice(argv.indexOf("src/runner.ts") + 1));
		expect(cfg.sourceRoot).toBe(source);
		expect(cfg.sourceIdentity).toBe(formatSourceIdentity(await sourceIdentity(cfg.sourceRoot)));
		// Negative control: the default checkout is a different identity, so omitting the root would be rejected.
		expect(cfg.sourceIdentity).not.toBe(formatSourceIdentity(await sourceIdentity(defaultRoot)));
		// Arm variant swap repeats the same launch fields.
		store.syncAll();
		const arm = await manager.addArm("rootexp", { arm: "swap", model: SUITE.model, variantId });
		const armArgv = argvs.find(a => a.includes(arm.jobName))!;
		expect(armArgv[armArgv.indexOf("--source-root") + 1]).toBe(source);
	});

	it("leaves no run after a failed launch and lets the same name be retried", async () => {
		const { jobsDir, source, defaults, store, variantId } = await setup();
		const { EvoService } = await import("../src/evo/service");
		let fail = true;
		const service = new EvoService({
			store,
			jobsDir,
			sourceRoot: source,
			defaults,
			launch: request => {
				if (fail) throw new Error("spawn failed");
				return { jobName: request.jobName!, pid: 1 };
			},
		});
		const url = new URL(`http://x/api/evo/variants/${variantId}/evaluate`);
		const req = () =>
			new Request(url, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ suiteId: SUITE.id, jobName: "evo-retry" }),
			});
		await expect(service.handle(req(), url)).rejects.toThrow("spawn failed");
		expect(store.getRun("evo-retry")).toBeNull();
		fail = false;
		expect((await service.handle(req(), url))?.status).toBe(201);
	});
});

describe("fresh launch never reuses an existing job name", () => {
	/** Stub Bun.spawn only: launch, #spawnRunner and registerLaunch stay production code. */
	function stubSpawn(): { argvs: string[][] } {
		const argvs: string[][] = [];
		const bun: { spawn: unknown } = Bun;
		const original = bun.spawn;
		bun.spawn = (argv: string[]) => {
			argvs.push(argv);
			return { pid: process.pid, exited: new Promise<number>(() => {}) };
		};
		cleanups.push(() => {
			bun.spawn = original;
		});
		return { argvs };
	}

	function terminalJob(jobsDir: string, jobName: string): ManagerServer {
		writeFixtureJob(jobsDir, jobName);
		const manager = new ManagerServer(jobsDir);
		cleanups.push(() => void manager.stop());
		manager.store.registerLaunch({
			benchmark: "harbor",
			jobName,
			dataset: "test-dataset@1.0",
			agent: "omp",
			models: ["m/x"],
			pid: 999999999,
		});
		manager.store.syncRun(jobName);
		manager.store.markExit(jobName, 1, false);
		return manager;
	}

	it("refuses a terminal job name with persisted trials and leaves its trials untouched", () => {
		const jobsDir = makeJobsDir();
		const manager = terminalJob(jobsDir, "old-run");
		const { argvs } = stubSpawn();
		const before = manager.store.listTraces("old-run");
		expect(before.length).toBe(3);
		expect(manager.store.getRun("old-run")?.status).toBe("failed");
		expect(() => manager.launch({ model: "m/x", jobName: "old-run" })).toThrow(
			"run old-run already exists; choose a new job name or resume it",
		);
		expect(argvs).toEqual([]);
		expect(manager.store.listTraces("old-run")).toEqual(before);
		expect(manager.store.getRun("old-run")?.status).toBe("failed");
	});

	it("refuses a name whose job dir exists without a row, creating nothing", () => {
		const jobsDir = makeJobsDir();
		writeFixtureJob(jobsDir, "orphan-dir");
		const manager = new ManagerServer(jobsDir);
		cleanups.push(() => void manager.stop());
		const { argvs } = stubSpawn();
		expect(manager.store.getRun("orphan-dir")).toBeNull();
		const before = fs.readdirSync(path.join(jobsDir, "orphan-dir")).sort();
		expect(() => manager.launch({ model: "m/x", jobName: "orphan-dir" })).toThrow(
			"run orphan-dir already exists; choose a new job name or resume it",
		);
		expect(argvs).toEqual([]);
		expect(manager.store.getRun("orphan-dir")).toBeNull();
		expect(fs.readdirSync(path.join(jobsDir, "orphan-dir")).sort()).toEqual(before);
	});

	it("still launches a brand-new name (negative control)", () => {
		const jobsDir = makeJobsDir();
		const manager = new ManagerServer(jobsDir);
		cleanups.push(() => void manager.stop());
		stubSpawn();
		expect(manager.launch({ model: "m/x", jobName: "brand-new" })).toMatchObject({ jobName: "brand-new" });
		expect(manager.store.getRun("brand-new")?.status).toBe("running");
	});

	it("resume of a terminal job still works and keeps its trials", async () => {
		const jobsDir = makeJobsDir();
		const manager = terminalJob(jobsDir, "old-run");
		const { argvs } = stubSpawn();
		const before = manager.store.listTraces("old-run");
		expect(before.length).toBe(3);
		expect(await manager.resume("old-run")).toMatchObject({ jobName: "old-run" });
		expect(argvs[0]).toContain("--resume");
		expect(manager.store.getRun("old-run")?.status).toBe("running");
		expect(manager.store.listTraces("old-run")).toEqual(before);
	});
});
