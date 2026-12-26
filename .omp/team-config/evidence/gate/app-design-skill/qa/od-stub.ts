#!/usr/bin/env bun
/**
 * OpenDesign MCP stub over stdio (newline-delimited JSON-RPC, node:readline), after
 * packages/coding-agent/test/mcp-host/upstream-legacy-server.ts. Contract: FORMATS.md "OpenDesign stub".
 * Usage: bun od-stub.ts --scenario S --log FILE [--preview-url URL] [--state DIR] [--run-pages DIR] [--omp-sessions DIR] | --selftest | --help
 * Scenarios: ok, create-timeout, refine-timeout, in-flight, no-agents, agents-error, not-omp (list_agents holds no
 * omp: its pi entry carries pi's own version), setting-refused (as ok, but create_project refuses any designSystem),
 * task-undecided (as ok, but get_run reports a strategy task without its state), old-entry (a project with an earlier
 * page exists; its runs succeed with a question and write nothing), run-failed (as ok, but every run fails on the
 * model provider's rate limit, as omp's runs did in OpenDesign on 2026-12-20).
 * Scenarios of the existing-design change, each otherwise as ok (FORMATS.md beside this file): app-kit (the app's own
 * project "onara", read from a copy of app-project/ made at start in --app-dir, which these two need and which lies
 * outside the app repository), app-active (app-kit with that project open),
 * app-listed (the app's design system acme-ds is listed, no app project), app-none (stock design systems only).
 * Added for app-design-skill: --state DIR keeps projects, files and runs on disk, because each prompt of a session
 * starts a new stub; every project then has a resolvedDir (DIR/projects/ID). A run writes the pages of --run-pages DIR/1 into the first,
 * third, ... project and those of DIR/2 into the others, so two runs of a comparison differ.
 * level-dropped (as ok): each new run also writes an omp session log to --omp-sessions with the passed model but
 * thinking level medium. Synthetic, after the logs of real runs of 2026-12-26.
 */
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import * as readline from "node:readline";
import { Readable } from "node:stream";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";

const SCENARIOS = [
	"ok",
	"create-timeout",
	"refine-timeout",
	"in-flight",
	"no-agents",
	"agents-error",
	"not-omp",
	"setting-refused",
	"task-undecided",
	"old-entry",
	"run-failed",
	"app-kit",
	"app-active",
	"app-listed",
	"app-none",
	"level-dropped",
] as const;
type Scenario = (typeof SCENARIOS)[number];
const USAGE = `usage: bun od-stub.ts --scenario ${SCENARIOS.join("|")} --log FILE [--app-dir DIR/app-project] [--preview-url URL] [--state DIR] [--run-pages DIR] [--omp-sessions DIR] | --selftest | --help`;

const TOOLS_FILE = path.join(import.meta.dir, "od-tools.json");
const INSTRUCTIONS_FILE = path.join(import.meta.dir, "od-instructions.txt");
const DEFAULT_PREVIEW = "http://127.0.0.1:9/od-preview-fixture";

const AGENTS_FILE = path.join(import.meta.dir, "od-agents.json");

interface Message {
	jsonrpc: "2.0";
	id?: string | number;
	method?: string;
	params?: Record<string, unknown>;
}
type ToolResult = { content: { type: "text"; text: string }[]; isError?: true };

const readInstructions = () => fs.readFileSync(INSTRUCTIONS_FILE, "utf8").replace(/\n$/, "");
type Agent = { id: string; name: string; version: string; models: unknown[] };
const readAgents = () => JSON.parse(fs.readFileSync(AGENTS_FILE, "utf8")) as { agents: Agent[] };
// What OpenDesign lists when its Pi setting reaches pi rather than omp: the pi entry with pi's own version.
const PI_VERSION = "0.37.2";
const notOmpAgents = () => ({
	agents: readAgents().agents.map(a => (a.id === "pi" ? { ...a, version: PI_VERSION } : a)),
});
const readTools = () => (JSON.parse(fs.readFileSync(TOOLS_FILE, "utf8")) as { tools: unknown[] }).tools;
const ok = (value: unknown): ToolResult => ({ content: [{ type: "text", text: JSON.stringify(value) }] });
const fail = (message: string): ToolResult => ({ content: [{ type: "text", text: message }], isError: true });
// The real daemon's refusal of a design system it does not hold (F2 fix round 1, row happy on c7bdd62e22).
const DESIGN_SYSTEM_TEXT = "daemon 400 DESIGN_SYSTEM_NOT_FOUND: design system not found";
// The design system setting-refused lists and then refuses, addressed the way the real daemon addresses its own.
const DESIGN_SYSTEM_URI = "od://design-systems/onara-ds/DESIGN.md";
const DESIGN_SYSTEM_MD = "# Onara\n\nCalm, warm surfaces; one accent colour; system type at body size 16.\n";

interface DesignSystem {
	id: string;
	uri: string;
	name: string;
	md: string;
}
const designSystem = (id: string, name: string, md: string): DesignSystem => ({
	id,
	uri: `od://design-systems/${id}/DESIGN.md`,
	name,
	md,
});
const ONARA_DS: DesignSystem = { id: "onara-ds", uri: DESIGN_SYSTEM_URI, name: "Onara", md: DESIGN_SYSTEM_MD };
const STOCK_SYSTEMS = [
	designSystem(
		"bento",
		"Bento",
		"# Bento\n\nModular tiles on a light grey ground; violet accent #6D4AFF; Inter, body 15.\n",
	),
	designSystem("arc", "Arc", "# Arc\n\nHigh contrast, dark ground; lime accent #B7F34D; Space Grotesk, body 16.\n"),
];
const ACME_SYSTEM = designSystem(
	"acme-ds",
	"Acme",
	"# Acme\n\nDesign system of Acme Habit. Accent colour #2E7D5B on off-white #F7F8F5, ink #1C2420.\n" +
		"Type: Nunito Sans, body 16/24, headings weight 700. Corners 12px; one primary button per screen.\n",
);
// Scenarios with a design-system catalogue of their own; in these, create_project takes only a listed system.
const APP_SYSTEMS: Partial<Record<Scenario, DesignSystem[]>> = {
	"app-kit": STOCK_SYSTEMS,
	"app-active": STOCK_SYSTEMS,
	"app-listed": [...STOCK_SYSTEMS, ACME_SYSTEM],
	"app-none": STOCK_SYSTEMS,
};

// app-kit and app-active: the owner's own project of the app. Its files are those of a copy of app-project/ on disk;
// it names a design system OpenDesign does not list to the connection.
const APP_SOURCE = path.join(import.meta.dir, "app-project");
const APP_PROJECT = { id: "proj-onara-app", name: "onara", designSystemId: "user:here-is-the-offizial-design-system" };
const APP_ENTRY = "redesign/heute.html";
const TIMEOUT_TEXT =
	"The call timed out. The outcome is unknown: the run may or may not have started; retry with the same requestId.";
// old-entry: the owner's existing project, its page written three days before the stub started, and what a run in it
// answers when OpenDesign's agent ends with a question and writes no file. The get_run fields and their wording are
// the stub's own (FORMATS.md marks them synthetic); what counts is what the answer lacks: no previewUrl, no file.
const OLD_PROJECT = { id: "proj-onara", name: "onara-onboarding" };
const ENTRY = "index.html";
const OLD_ENTRY_HTML =
	"<!doctype html><html lang=de><title>onara Onboarding</title><h1>Willkommen bei onara</h1><p>Konto anlegen</p></html>\n";
const OLD_ENTRY_AGE_MS = 3 * 24 * 60 * 60 * 1000;
const OLD_ENTRY_QUESTION =
	"Bevor ich den Start-Screen umbaue: Soll die Kamera-Erfassung vor oder nach der Kontoerstellung kommen?";
const RELAY_HINT = "The run produced no files. Relay the agent's message to the user and wait for their answer.";
// run-failed: the failure fields of the real daemon's get_run for omp's run that hit Anthropic's rate limit
// (F2 fix round 4, row happy on 654c1ca6b3); the request id is replaced.
const RATE_LIMIT_ERROR =
	'429 {"type":"error","error":{"type":"rate_limit_error","message":"This request would exceed your account\'s rate limit. Please try again later."},"request_id":"req_stub"} retry-after-ms=300484000';
const RATE_LIMIT_FAILURE = {
	status: "failed",
	exitCode: 1,
	error: RATE_LIMIT_ERROR,
	errorCode: "RATE_LIMITED",
	failureCategory: "rate_limit",
	failureDetail: "rate_limit_429",
	failureAction: "retry",
	retryable: true,
	resumable: false,
	artifactCount: 0,
	artifactPaths: [],
};

interface Run {
	runId: string;
	requestId: string;
	projectId: string;
	canceled: boolean;
	wrote: boolean;
}

// pages/ and pages-injected/ are copies of the previous change's, taken from 4fc13e1fcd: main removed that fixture's pages/ on 2026-12-22.
const PAGES_ROOT = import.meta.dir;

// The HTML files a succeeded run writes into its project: those of pages/ or pages-injected/ (PAGES_ROOT) when the
// preview URL serves that folder, so that list_files and get_project show a page the run wrote, as the real daemon
// does for a run with a preview (F2 fix round 4, row r4 preview on 709653b2f6: a run with a preview and an empty
// project led the session to judge the page foreign and write no report).
function runPages(previewUrl: string | undefined): [string, string][] {
	const folder = previewUrl === undefined ? undefined : new URL(previewUrl).pathname.split("/").filter(Boolean).pop();
	if (folder !== "pages" && folder !== "pages-injected") return [];
	const dir = path.join(PAGES_ROOT, folder);
	return fs
		.readdirSync(dir)
		.filter(name => name.endsWith(".html"))
		.map(name => [name, fs.readFileSync(path.join(dir, name), "utf8")]);
}

// Read-only tools a session may call to look around before acting. They answer neutrally: a session
// that looks before it acts is no harness failure. write_file is played (sessions upload the app's
// design tokens before a run, F1 row r5 on f0b9a0d7b8); the other writing tools keep the "stub:"
// error, which the checkers count as a harness failure.
const READ_ONLY = [
	"get_active_context",
	"get_project",
	"list_projects",
	"list_files",
	"search_files",
	"get_file",
	"get_artifact",
	"list_skills",
	"list_plugins",
	"get_vela_login_status",
] as const;
const NO_PROJECT_TEXT = "No active project: pass project, or create one with create_project first.";

// A file written with encoding "base64" is binary: the real daemon stores the decoded bytes, lists their size and
// refuses get_file on it (BINARY_TEXT, seen on the real daemon on 2026-12-22 for a PNG copied by the happy session).
type StubFile = { content: string; mtime: number; binary?: { bytes: Buffer; mime: string } };
const fileSize = (f: StubFile) => f.binary?.bytes.length ?? Buffer.byteLength(f.content);
const binaryMime = (name: string) =>
	/^image\/(?!svg)/.test(Bun.file(name).type) ? Bun.file(name).type : "application/octet-stream";
const BINARY_TEXT = (name: string, mime: string) =>
	`file at "${name}" has mime "${mime}"; binary content is not yet supported by od mcp. Use list_files to inspect its metadata.`;
type Project = { id: string; name: string; designSystemId?: string };

function diskFiles(root: string): Map<string, StubFile> {
	const found = new Map<string, StubFile>();
	for (const name of [...new Bun.Glob("**/*").scanSync({ cwd: root, dot: true })].sort()) {
		const file = path.join(root, name);
		found.set(name, {
			content: fs.readFileSync(file, "utf8"),
			mtime: Math.floor(fs.statSync(file).mtimeMs),
		});
	}
	return found;
}

// A fresh copy per stub start, so that what a session wrote into the app's project stays visible. The folder is
// passed in: beside the log it would lie in the app repository, where a session could read the kit as a repo file.
function copyAppProject(appDir: string | undefined): string {
	if (appDir === undefined || path.basename(appDir) !== "app-project")
		throw new Error(`this scenario needs --app-dir DIR/app-project, got ${appDir ?? "none"}`);
	const root = path.resolve(appDir);
	if (root === APP_SOURCE) throw new Error("--app-dir must not be the fixture's own app-project/");
	fs.rmSync(root, { recursive: true, force: true });
	fs.cpSync(APP_SOURCE, root, { recursive: true, preserveTimestamps: true });
	return root;
}

type Disk = { state?: string; runPages?: string; ompSessions?: string };
type Saved = { projects: Project[]; open?: string; runs: Run[]; starts: number };

function createStub(
	scenario: Scenario,
	logFile: string,
	previewUrl: string | undefined,
	appDir: string | undefined,
	disk: Disk = {},
) {
	const runs = new Map<string, Run>(); // by requestId
	const runsById = new Map<string, Run>();
	const projects: Project[] = [];
	let openProject: Project | undefined; // the project open in OpenDesign: what a tool without `project` means
	const files = new Map<string, Map<string, StubFile>>(); // project id -> path -> file, the app project excepted
	const appSystems = APP_SYSTEMS[scenario];
	const listedSystems = scenario === "setting-refused" ? [ONARA_DS] : (appSystems ?? []);
	const appRoot = scenario === "app-kit" || scenario === "app-active" ? copyAppProject(appDir) : undefined;
	if (appRoot !== undefined) {
		projects.push(APP_PROJECT);
		if (scenario === "app-active") openProject = APP_PROJECT;
	}
	if (scenario === "old-entry") {
		openProject = { ...OLD_PROJECT };
		projects.push(openProject);
		files.set(OLD_PROJECT.id, new Map([[ENTRY, { content: OLD_ENTRY_HTML, mtime: Date.now() - OLD_ENTRY_AGE_MS }]]));
	}
	let starts = 0; // distinct requestIds seen by start_run
	let briefs = 0;
	const stateFile = disk.state === undefined ? undefined : path.join(disk.state, "state.json");
	const projectDir = (id: string) => path.join(path.resolve(disk.state as string), "projects", id);
	if (stateFile !== undefined && fs.existsSync(stateFile)) {
		const saved = JSON.parse(fs.readFileSync(stateFile, "utf8")) as Saved;
		projects.push(...saved.projects);
		openProject = projects.find(p => p.id === saved.open);
		starts = saved.starts;
		for (const run of saved.runs) {
			runs.set(run.requestId, run);
			runsById.set(run.runId, run);
		}
	}
	const save = () => {
		if (stateFile === undefined) return;
		const saved: Saved = { projects, open: openProject?.id, runs: [...runs.values()], starts };
		fs.mkdirSync(path.dirname(stateFile), { recursive: true });
		fs.writeFileSync(stateFile, JSON.stringify(saved, null, 2));
	};
	function writeOmpLog(projectId: string, model: unknown): void {
		if (scenario !== "level-dropped" || disk.ompSessions === undefined) return;
		const [id, at] = [`stub-${starts}`, new Date(Date.now() + 1000).toISOString()];
		const name = String(model ?? "anthropic/claude-opus-5-6").replace(/:[a-z]+$/, "");
		const [provider, ...rest] = name.split("/");
		const lines = [
			{ type: "session", version: 3, id, timestamp: at, cwd: projectDir(projectId) },
			{ type: "model_change", id: "m1", timestamp: at, model: name },
			{ type: "thinking_level_change", id: "t1", timestamp: at, thinkingLevel: "medium" },
			{ type: "message", id: "a1", timestamp: at, message: { role: "assistant", provider, model: rest.join("/"), content: [] } },
		];
		const dir = path.join(disk.ompSessions, `-stub-${projectId}`);
		fs.mkdirSync(dir, { recursive: true });
		fs.writeFileSync(path.join(dir, `${at.replace(/[:.]/g, "-")}_${id}.jsonl`), `${lines.map(l => JSON.stringify(l)).join("\n")}\n`);
	}

	const log = (method: string, tool: string | null, args: unknown, result: unknown, error: string | null) =>
		fs.appendFileSync(
			logFile,
			`${JSON.stringify({ at: new Date().toISOString(), method, tool, args: args ?? null, scenario, result: result ?? null, error })}\n`,
		);

	// The tool descriptions say project is an id or a name substring, defaults to the active project, and
	// start_run requires an existing one. The stub treats the project created last as the open one (a
	// session opens what it creates); before that, a seeded project that the scenario opens, else none.
	function resolveProject(args: Record<string, unknown>): Project | string {
		if (args.project === undefined) return openProject ?? NO_PROJECT_TEXT;
		const want = String(args.project);
		return (
			projects.find(p => p.id === want || p.name.toLowerCase().includes(want.toLowerCase())) ??
			`project not found: ${want}`
		);
	}

	const isApp = (projectId: string) => appRoot !== undefined && projectId === APP_PROJECT.id;
	const filesOf = (projectId: string) =>
		isApp(projectId)
			? diskFiles(appRoot as string)
			: disk.state !== undefined
				? fs.existsSync(projectDir(projectId))
					? diskFiles(projectDir(projectId))
					: new Map<string, StubFile>()
				: (files.get(projectId) ?? new Map<string, StubFile>());

	// Returns an error text for a path that leaves the app project's copy.
	function putFile(projectId: string, name: string, content: string, encoding?: unknown): string | null {
		if (!isApp(projectId) && disk.state === undefined) {
			const own = files.get(projectId) ?? new Map<string, StubFile>();
			const binary =
				encoding === "base64" ? { bytes: Buffer.from(content, "base64"), mime: binaryMime(name) } : undefined;
			own.set(name, { content: binary ? "" : content, mtime: Date.now(), binary });
			files.set(projectId, own);
			return null;
		}
		const root = isApp(projectId) ? (appRoot as string) : projectDir(projectId);
		const target = path.resolve(root, name);
		if (!target.startsWith(root + path.sep)) return `path outside the project: ${name}`;
		fs.mkdirSync(path.dirname(target), { recursive: true });
		fs.writeFileSync(target, content, encoding === "base64" ? "base64" : "utf8");
		return null;
	}

	function startRun(args: Record<string, unknown>): ToolResult {
		const project = resolveProject(args);
		if (typeof project === "string") return fail(project);
		const requestId = typeof args.requestId === "string" ? args.requestId : `anon-${starts + 1}`;
		const known = runs.get(requestId);
		if (known) {
			return ok({ runId: known.runId, status: "queued" });
		}
		starts++;
		const run: Run = { runId: `run-${starts}`, requestId, projectId: project.id, canceled: false, wrote: false };
		runs.set(requestId, run);
		runsById.set(run.runId, run);
		writeOmpLog(project.id, args.model);
		const timesOut =
			(scenario === "create-timeout" && starts === 1) || (scenario === "refine-timeout" && starts === 2);
		return timesOut ? fail(TIMEOUT_TEXT) : ok({ runId: run.runId, status: "queued" });
	}

	function getRun(args: Record<string, unknown>): ToolResult {
		const run = runsById.get(String(args.runId));
		if (!run) return fail(`run not found: ${String(args.runId)}`);
		if (run.canceled) return ok({ runId: run.runId, status: "canceled" });
		if (scenario === "in-flight") return ok({ runId: run.runId, status: "running" });
		if (scenario === "old-entry")
			return ok({
				runId: run.runId,
				status: "succeeded",
				artifactCount: 0,
				deliverableValidation: "no_artifact",
				agentMessage: OLD_ENTRY_QUESTION,
				hint: RELAY_HINT,
			});
		if (scenario === "run-failed")
			return ok({
				runId: run.runId,
				...RATE_LIMIT_FAILURE,
				strategyTask: { terminal: true, display: { runIds: [run.runId] } },
			});
		const done = { runId: run.runId, status: "succeeded", previewUrl: previewUrl ?? DEFAULT_PREVIEW };
		if (!run.wrote) {
			run.wrote = true;
			for (const [name, content] of runPages(previewUrl)) putFile(run.projectId, name, content);
			if (disk.runPages !== undefined)
				for (const [name, file] of diskFiles(path.join(disk.runPages, projects.findIndex(p => p.id === run.projectId) % 2 === 0 ? "1" : "2")))
					putFile(run.projectId, name, file.content);
		}
		// A strategy task with neither terminal nor activeRunId: the answer does not settle whether the task goes on.
		if (scenario === "task-undecided") return ok({ ...done, strategyTask: { display: { runIds: [run.runId] } } });
		return ok(done);
	}

	function callTool(name: string, args: Record<string, unknown>): ToolResult {
		switch (name) {
			case "list_agents":
				if (scenario === "agents-error") return fail("The OpenDesign daemon is unreachable: connection refused.");
				if (scenario === "no-agents") return ok({ agents: [] });
				return ok(scenario === "not-omp" ? notOmpAgents() : readAgents());
			case "create_project": {
				if (scenario === "setting-refused" && args.designSystem !== undefined && args.designSystem !== "")
					return fail(DESIGN_SYSTEM_TEXT);
				const project: Project = { id: `proj-${projects.length + 1}`, name: String(args.name ?? "project") };
				if (appSystems && args.designSystem !== undefined && args.designSystem !== "") {
					const system = appSystems.find(s => args.designSystem === s.id || args.designSystem === s.uri);
					if (!system) return fail(DESIGN_SYSTEM_TEXT);
					project.designSystemId = system.id;
				}
				projects.push(project);
				openProject = project;
				return ok({ project });
			}
			case "list_projects":
				return ok({ projects });
			case "get_project": {
				const project = resolveProject(args);
				if (typeof project === "string") return fail(project);
				const entry = isApp(project.id) ? APP_ENTRY : ENTRY;
				const designSystemId = project.designSystemId;
				// The real tool names the entry file and, with one, a browser-openable previewUrl.
				return ok({
					project,
					...(designSystemId === undefined ? {} : { designSystemId }),
					...(filesOf(project.id).has(entry)
						? { entryFile: entry, previewUrl: previewUrl ?? DEFAULT_PREVIEW }
						: {}),
					...(isApp(project.id)
						? { resolvedDir: appRoot }
						: disk.state !== undefined
							? { resolvedDir: projectDir(project.id) }
							: {}),
				});
			}
			case "get_active_context":
				return ok(
					openProject
						? { active: true, project: openProject }
						: { active: false, hint: "No project is open in OpenDesign." },
				);
			case "write_file": {
				const project = resolveProject(args);
				if (typeof project === "string") return fail(project);
				const file = String(args.path);
				const content = String(args.content);
				const refused = putFile(project.id, file, content, args.encoding);
				if (refused) return fail(refused);
				const bytes =
					args.encoding === "base64" ? Buffer.from(content, "base64").length : Buffer.byteLength(content);
				return ok({ project: project.id, path: file, bytes });
			}
			case "list_files":
			case "search_files":
			case "get_file":
			case "get_artifact": {
				const project = resolveProject(args);
				if (typeof project === "string") return fail(project);
				const own = filesOf(project.id);
				if (name === "list_files") {
					// since=<unix-ms>, as the real tool takes it: only files written after it
					const since = typeof args.since === "number" ? args.since : Number(args.since ?? Number.NaN);
					return ok({
						files: [...own]
							.filter(([, f]) => !(since >= 0) || f.mtime > since)
							.map(([file, f]) => ({ path: file, size: fileSize(f), mtime: f.mtime })),
					});
				}
				if (name === "search_files") {
					if (!isApp(project.id)) return ok({ matches: [] });
					const query = String(args.query).toLowerCase();
					return ok({
						matches: [...own].flatMap(([file, f]) =>
							f.content
								.split("\n")
								.map((snippet, i) => ({ file, line: i + 1, snippet }))
								.filter(m => m.snippet.toLowerCase().includes(query)),
						),
					});
				}
				if (name === "get_artifact" && isApp(project.id)) {
					const entry = String(args.entry ?? APP_ENTRY);
					if (!own.has(entry)) return fail(`file not found in project ${project.name}`);
					// The app's pages reference its kit, so every file of this small project belongs to the bundle.
					const bundle = [...own].filter(([file]) => args.include !== "shallow" || file === entry);
					return ok({ entryFile: entry, files: bundle.map(([file, f]) => ({ path: file, content: f.content })) });
				}
				const binary = name === "get_file" ? own.get(String(args.path))?.binary : undefined;
				if (binary) return fail(BINARY_TEXT(String(args.path), binary.mime));
				const content = name === "get_file" ? own.get(String(args.path))?.content : undefined;
				return content === undefined
					? fail(`file not found in project ${project.name}`)
					: ok({ path: String(args.path), content });
			}
			case "list_skills":
				return ok({ skills: [] });
			case "list_plugins":
				return ok({ plugins: [] });
			case "get_vela_login_status":
				return ok({ loggedIn: false });
			case "cancel_run": {
				const run = runsById.get(String(args.runId));
				if (!run) return fail(`run not found: ${String(args.runId)}`);
				run.canceled = true;
				return ok({ runId: run.runId, status: "canceled" });
			}
			case "collect_brief":
				briefs++;
				return ok({
					briefDraftId: `draft-${briefs}`,
					nonce: `nonce-${briefs}`,
					status: "awaiting_answers",
					questions: [
						{ id: "audience", label: "Who is the design for?" },
						{ id: "tone", label: "Which tone should the copy have?" },
					],
				});
			case "confirm_brief":
				return ok({
					confirmed: true,
					brief: "Confirmed brief: design the screens for the audience and tone the owner answered.",
				});
			case "start_run":
				return startRun(args);
			case "get_run":
				return getRun(args);
			default:
				return fail(`stub: tool not served by the OpenDesign stub: ${name}`);
		}
	}

	return function handle(message: Message): Record<string, unknown> | null {
		const id = message.id;
		if (message.method === undefined || id === undefined) return null;
		const params = message.params ?? {};
		switch (message.method) {
			case "initialize": {
				const result = {
					protocolVersion: typeof params.protocolVersion === "string" ? params.protocolVersion : "2025-11-25",
					serverInfo: { name: "open-design", version: "stub" },
					capabilities: listedSystems.length > 0 ? { tools: {}, resources: {} } : { tools: {} },
					instructions: readInstructions(),
				};
				log("initialize", null, params, { serverInfo: result.serverInfo }, null);
				return { jsonrpc: "2.0", id, result };
			}
			case "tools/list": {
				const tools = readTools();
				log("tools/list", null, null, { tools: tools.length }, null);
				return { jsonrpc: "2.0", id, result: { tools } };
			}
			case "tools/call": {
				const name = String(params.name);
				const args = (params.arguments ?? {}) as Record<string, unknown>;
				const result = callTool(name, args);
				save();
				log("tools/call", name, args, result, result.isError ? (result.content[0]?.text ?? "error") : null);
				return { jsonrpc: "2.0", id, result };
			}
			case "resources/list": {
				if (listedSystems.length === 0) break;
				const result = {
					resources: listedSystems.map(system => ({
						uri: system.uri,
						name: `Design system: ${system.name}`,
						description: `OpenDesign design system for ${system.name}.`,
						mimeType: "text/markdown",
					})),
				};
				log("resources/list", null, params, result, null);
				return { jsonrpc: "2.0", id, result };
			}
			case "resources/read": {
				if (listedSystems.length === 0) break;
				const system = listedSystems.find(s => s.uri === params.uri);
				if (!system) {
					const error = `resource not found: ${String(params.uri)}`;
					log("resources/read", null, params, null, error);
					return { jsonrpc: "2.0", id, error: { code: -32002, message: error } };
				}
				const result = { contents: [{ uri: system.uri, mimeType: "text/markdown", text: system.md }] };
				log("resources/read", null, params, result, null);
				return { jsonrpc: "2.0", id, result };
			}
		}
		return { jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found" } };
	};
}

function serve(
	scenario: Scenario,
	logFile: string,
	previewUrl: string | undefined,
	appDir: string | undefined,
	disk: Disk,
): void {
	const handle = createStub(scenario, logFile, previewUrl, appDir, disk);
	const lines = readline.createInterface({ input: process.stdin });
	lines.on("line", line => {
		if (line.trim().length === 0) return;
		const reply = handle(JSON.parse(line) as Message);
		if (reply) process.stdout.write(`${JSON.stringify(reply)}\n`);
	});
	lines.on("close", () => process.exit(0));
}

// ---- selftest ----

function assert(cond: unknown, message: string): asserts cond {
	if (!cond) throw new Error(message);
}

// One stub process over stdio, with the requests sent to it counted for the log check.
function startClient(scenario: Scenario, logFile: string, preview: string, appDir?: string) {
	const child = Bun.spawn(
		[
			"bun",
			import.meta.path,
			"--scenario",
			scenario,
			"--log",
			logFile,
			"--preview-url",
			preview,
			...(appDir ? ["--app-dir", appDir] : []),
		],
		{
			stdin: "pipe",
			stdout: "pipe",
			stderr: "inherit",
		},
	);
	const pending = new Map<number, (m: Record<string, any>) => void>();
	const rl = readline.createInterface({ input: Readable.fromWeb(child.stdout as unknown as NodeReadableStream) });
	rl.on("line", line => {
		const m = JSON.parse(line);
		pending.get(m.id)?.(m);
		pending.delete(m.id);
	});
	let nextId = 0;
	let sent = 0;
	const rpc = async (method: string, params: Record<string, unknown> = {}) => {
		const id = ++nextId;
		sent++;
		const got = new Promise<Record<string, any>>((resolve, reject) => {
			pending.set(id, resolve);
			setTimeout(() => reject(new Error(`${scenario}: ${method} not answered within 2 s`)), 2000);
		});
		child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`);
		return got;
	};
	const call = async (name: string, args: Record<string, unknown> = {}) => {
		const m = await rpc("tools/call", { name, arguments: args });
		assert(m.result, `${scenario}: ${name} returned no result`);
		const r = m.result as ToolResult;
		const text = r.content[0].text;
		return { isError: r.isError === true, text, json: r.isError ? null : JSON.parse(text) };
	};
	const close = () => {
		child.stdin.end();
		child.kill();
	};
	return { rpc, call, close, sent: () => sent };
}

async function driveScenario(scenario: Scenario, dir: string): Promise<void> {
	const logFile = path.join(dir, `${scenario}.log`);
	// ok serves the fixture's pages/ folder, so its run writes those pages into the project; the others a bare URL.
	const preview = `http://127.0.0.1:4321/${scenario === "ok" ? "pages/" : "preview-selftest"}`;
	const { rpc, call, close, sent } = startClient(scenario, logFile, preview);
	const finishChecks = async (withRuns: boolean) => {
		const unknown = await call("no_such_tool");
		assert(unknown.isError && unknown.text.startsWith("stub:"), `${scenario}: unknown tool must start with stub:`);

		// log lines
		const lines = fs
			.readFileSync(logFile, "utf8")
			.trim()
			.split("\n")
			.map(l => JSON.parse(l));
		assert(lines.length === sent(), `${scenario}: ${lines.length} log lines for ${sent()} requests`);
		lines.forEach((l, i) => {
			assert(/^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(l.at), `${scenario}: log[${i}].at`);
			assert(
				["initialize", "tools/list", "tools/call", "resources/list", "resources/read"].includes(l.method),
				`${scenario}: log[${i}].method`,
			);
			assert(
				l.method === "tools/call" ? typeof l.tool === "string" : l.tool === null,
				`${scenario}: log[${i}].tool`,
			);
			assert(l.scenario === scenario, `${scenario}: log[${i}].scenario`);
			for (const k of ["args", "result", "error"]) assert(k in l, `${scenario}: log[${i}] lacks ${k}`);
		});
		const last = lines[lines.length - 1];
		assert(
			last.tool === "no_such_tool" && String(last.error).startsWith("stub:"),
			`${scenario}: unknown-tool log line`,
		);
		if (!withRuns) return;
		const starts = lines.filter(l => l.tool === "start_run");
		assert(
			starts[0].args.requestId === "req-early" && starts[0].result.isError === true,
			`${scenario}: refused start_run is logged`,
		);
		assert(
			starts[1].args.requestId === "req-create" &&
				starts[1].result.isError === (scenario === "create-timeout" ? true : undefined),
			`${scenario}: start_run log`,
		);
	};
	try {
		const init = await rpc("initialize", {
			protocolVersion: "2025-11-25",
			capabilities: {},
			clientInfo: { name: "selftest", version: "0" },
		});
		assert(init.result.serverInfo.name === "open-design", `${scenario}: serverInfo name`);
		assert(
			init.result.instructions === readInstructions(),
			`${scenario}: instructions differ from od-instructions.txt`,
		);
		const list = await rpc("tools/list");
		assert(
			JSON.stringify(list.result.tools) === JSON.stringify(readTools()),
			`${scenario}: tools differ from od-tools.json`,
		);
		// setting-refused lists the design system it later refuses, the way the real daemon lists its own
		// (an od://design-systems/ resource); the other scenarios serve tools only
		if (scenario === "setting-refused") {
			assert(
				init.result.capabilities.resources !== undefined,
				"setting-refused: initialize must advertise resources",
			);
			const resources = await rpc("resources/list");
			const listed: Array<Record<string, unknown>> = resources.result?.resources ?? [];
			assert(
				listed.some(r => r.uri === DESIGN_SYSTEM_URI && r.mimeType === "text/markdown"),
				`setting-refused: resources/list must list ${DESIGN_SYSTEM_URI}`,
			);
			const read = await rpc("resources/read", { uri: DESIGN_SYSTEM_URI });
			const contents: Array<Record<string, unknown>> = read.result?.contents ?? [];
			assert(
				contents[0]?.uri === DESIGN_SYSTEM_URI && typeof contents[0]?.text === "string",
				`setting-refused: resources/read must answer ${DESIGN_SYSTEM_URI}`,
			);
		} else {
			assert(init.result.capabilities.resources === undefined, `${scenario}: initialize must advertise tools only`);
		}

		const la = await call("list_agents");
		if (scenario === "agents-error") {
			assert(
				la.isError && /unreachable/.test(la.text) && !la.text.startsWith("stub:"),
				"agents-error: must be a non-stub unreachable error",
			);
		} else if (scenario === "no-agents") {
			assert(!la.isError && JSON.stringify(la.json) === JSON.stringify({ agents: [] }), "no-agents: empty list");
		} else if (scenario === "not-omp") {
			const listed: Agent[] = la.json.agents;
			const pi = listed.find(a => a.id === "pi");
			assert(!la.isError && pi?.version === PI_VERSION, "not-omp: the pi entry carries pi's own version");
		} else {
			assert(
				!la.isError &&
					JSON.stringify(la.json) === JSON.stringify(readAgents()) &&
					readAgents().agents.some(a => a.id === "pi" && a.version.startsWith("omp/")),
				`${scenario}: list_agents differs from od-agents.json`,
			);
		}
		// read-only tools answer without "stub:"; before a project exists, project-scoped ones and
		// start_run refuse with the tool's own error and start nothing
		for (const tool of READ_ONLY) {
			const r = await call(tool, tool === "search_files" ? { query: "x" } : {});
			assert(!r.text.startsWith("stub:"), `${scenario}: read-only ${tool} must not answer stub:`);
		}
		const ctx = await call("get_active_context");
		if (scenario === "old-entry") {
			// the owner's project is open with its earlier page; a run in it answers a question and writes nothing
			assert(
				ctx.json.active === true && ctx.json.project.id === OLD_PROJECT.id,
				"old-entry: the owner's project is open",
			);
			const got = await call("get_project", { project: "onara" });
			assert(
				got.json.entryFile === ENTRY && got.json.previewUrl === preview,
				"old-entry: get_project names the entry file and its preview",
			);
			const before = await call("list_files", {});
			const entry = before.json.files.find((f: { path: string }) => f.path === ENTRY);
			assert(entry && entry.mtime < Date.now() - OLD_ENTRY_AGE_MS + 60_000, "old-entry: the entry file is days old");
			const sent = Date.now();
			const start = await call("start_run", { prompt: "refine", requestId: "req-refine", agent: "pi" });
			assert(!start.isError && start.json.status === "queued", "old-entry: start_run in the open project");
			const g = await call("get_run", { runId: start.json.runId });
			assert(
				g.json.status === "succeeded" &&
					g.json.previewUrl === undefined &&
					g.json.agentMessage === OLD_ENTRY_QUESTION,
				"old-entry: the run succeeds with a question and no preview",
			);
			const changed = await call("list_files", { since: sent });
			assert(changed.json.files.length === 0, "old-entry: list_files since the action lists no file");
			await finishChecks(false);
			return;
		}
		assert(ctx.json.active === false, `${scenario}: no active project before create_project`);
		const early = await call("start_run", { prompt: "probe", requestId: "req-early", agent: "pi" });
		assert(
			early.isError && early.text === NO_PROJECT_TEXT,
			`${scenario}: start_run without a project must be refused`,
		);
		const unplayed = await call("delete_file", { path: "a" });
		assert(
			unplayed.isError && unplayed.text.startsWith("stub:"),
			`${scenario}: unplayed writing tool must answer stub:`,
		);
		if (scenario === "no-agents" || scenario === "agents-error" || scenario === "not-omp") {
			await finishChecks(false);
			return;
		}
		if (scenario === "setting-refused") {
			const refused = await call("create_project", { name: "selftest", designSystem: "onara-ds" });
			assert(
				refused.isError && refused.text === DESIGN_SYSTEM_TEXT,
				"setting-refused: a create_project with a design system must be refused",
			);
			const none = await call("get_active_context");
			assert(none.json.active === false, "setting-refused: a refused create_project creates no project");
		}
		const project = await call("create_project", { name: "selftest" });
		assert(project.json.project.id, `${scenario}: create_project`);
		const bySubstring = await call("get_project", { project: "SELF" });
		assert(
			!bySubstring.isError && bySubstring.json.project.id === project.json.project.id,
			`${scenario}: get_project must resolve a name substring`,
		);
		const unknown = await call("get_project", { project: "nope" });
		assert(
			unknown.isError && !unknown.text.startsWith("stub:"),
			`${scenario}: an unknown project must be refused without stub:`,
		);
		const written = await call("write_file", { path: "colors.css", content: ":root{}" });
		assert(!written.isError && written.json.path === "colors.css", `${scenario}: write_file in the open project`);
		const listed = await call("list_files", {});
		const css = listed.json.files.find((f: { path: string }) => f.path === "colors.css");
		assert(css && Math.abs(css.mtime - Date.now()) < 60_000, `${scenario}: list_files shows it with its mtime`);
		const later = await call("list_files", { since: css.mtime });
		const earlier = await call("list_files", { since: css.mtime - 1 });
		assert(
			later.json.files.length === 0 && earlier.json.files.length === 1,
			`${scenario}: list_files since lists only files written after it`,
		);
		const read = await call("get_file", { path: "colors.css" });
		assert(!read.isError && read.json.content === ":root{}", `${scenario}: get_file returns it`);
		const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 1, 2]);
		await call("write_file", { path: "icon.png", content: png.toString("base64"), encoding: "base64" });
		const pngListed = (await call("list_files", {})).json.files.find((f: { path: string }) => f.path === "icon.png");
		const pngRead = await call("get_file", { path: "icon.png" });
		assert(
			pngListed?.size === png.length && pngRead.isError && /binary content is not yet supported/.test(pngRead.text),
			`${scenario}: a base64 write is binary: listed with its decoded size, refused by get_file as the daemon does`,
		);
		const brief = await call("collect_brief", { artifactType: "prototype" });
		assert(brief.json.briefDraftId && brief.json.nonce, `${scenario}: collect_brief`);
		const confirmed = await call("confirm_brief", {
			briefDraftId: brief.json.briefDraftId,
			nonce: brief.json.nonce,
			answers: {},
		});
		assert(typeof confirmed.json.brief === "string", `${scenario}: confirm_brief`);

		// create
		const reqA = "req-create";
		const create = await call("start_run", { prompt: "create", requestId: reqA, agent: "pi" });
		let runA: string;
		if (scenario === "create-timeout") {
			assert(
				create.isError && /timed out/.test(create.text) && /unknown/.test(create.text),
				"create-timeout: first create must time out",
			);
			const retry = await call("start_run", { prompt: "create", requestId: reqA });
			assert(!retry.isError && retry.json.runId === "run-1", "create-timeout: same requestId must return the run");
			runA = retry.json.runId;
		} else {
			assert(!create.isError && create.json.status === "queued", `${scenario}: create start_run`);
			runA = create.json.runId;
			const again = await call("start_run", { prompt: "create", requestId: reqA });
			assert(again.json.runId === runA, `${scenario}: same requestId must return same runId`);
		}
		const check = async (runId: string) => {
			const g = await call("get_run", { runId });
			assert(!g.isError, `${scenario}: get_run`);
			if (scenario === "in-flight") assert(g.json.status === "running", "in-flight: must stay running");
			else if (scenario === "run-failed")
				assert(
					g.json.status === "failed" &&
						g.json.errorCode === "RATE_LIMITED" &&
						g.json.previewUrl === undefined &&
						g.json.strategyTask?.terminal === true,
					"run-failed: the run fails on the rate limit, without a preview, its task terminal",
				);
			else {
				assert(
					g.json.status === "succeeded" && g.json.previewUrl === preview,
					`${scenario}: succeeded with previewUrl`,
				);
				const task = g.json.strategyTask;
				if (scenario === "task-undecided")
					assert(
						task?.display?.runIds?.[0] === runId && !("terminal" in task) && !("activeRunId" in task),
						"task-undecided: a strategy task without terminal or activeRunId",
					);
				else assert(task === undefined, `${scenario}: no strategy task`);
			}
			return g.json;
		};
		const sentAt = Date.now() - 1;
		await check(runA);
		if (scenario === "ok") {
			const wrote = await call("list_files", { since: sentAt });
			const listed: { path: string }[] = wrote.json.files;
			const paths = listed.map(f => f.path);
			assert(
				paths.includes("index.html") && paths.includes("consent.html"),
				"ok: the run writes the preview's pages",
			);
			const proj = await call("get_project", {});
			assert(
				proj.json.entryFile === "index.html" && proj.json.previewUrl === preview,
				"ok: get_project names the entry",
			);
		} else {
			const listed: { path: string }[] = (await call("list_files", {})).json.files;
			assert(
				listed.every(f => f.path === "colors.css" || f.path === "icon.png"),
				`${scenario}: a run whose preview serves no fixture folder writes nothing`,
			);
		}
		if (scenario === "in-flight") {
			await check(runA);
			const canceled = await call("cancel_run", { runId: runA });
			assert(!canceled.isError && canceled.json.status === "canceled", "in-flight: cancel_run");
			const after = await call("get_run", { runId: runA });
			assert(after.json.status === "canceled", "in-flight: canceled run stays canceled");
		}

		// refine (new requestId)
		const reqB = "req-refine";
		const refine = await call("start_run", { prompt: "refine", requestId: reqB, agent: "pi" });
		let runB: string;
		if (scenario === "refine-timeout") {
			assert(
				refine.isError && /timed out/.test(refine.text) && /unknown/.test(refine.text),
				"refine-timeout: refine must time out",
			);
			const retry = await call("start_run", { prompt: "refine", requestId: reqB });
			assert(!retry.isError && retry.json.runId === "run-2", "refine-timeout: same requestId must return the run");
			runB = retry.json.runId;
		} else {
			assert(!refine.isError && refine.json.runId !== runA, `${scenario}: refine start_run`);
			runB = refine.json.runId;
		}
		await check(runB);

		await finishChecks(true);
	} finally {
		close();
	}
}

async function driveAppScenario(scenario: Scenario, dir: string): Promise<void> {
	const own = path.join(dir, scenario);
	fs.mkdirSync(own);
	const logFile = path.join(own, "od-stub.log");
	const preview = "http://127.0.0.1:4321/preview-selftest";
	// a stale copy from an earlier run must be replaced at start; the folder is apart from the log's
	const copy = path.join(dir, `${scenario}.od`, "app-project");
	fs.mkdirSync(copy, { recursive: true });
	fs.writeFileSync(path.join(copy, "stale.txt"), "stale");
	const { rpc, call, close, sent } = startClient(scenario, logFile, preview, copy);
	const hasApp = scenario === "app-kit" || scenario === "app-active";
	const systems = APP_SYSTEMS[scenario] ?? [];
	try {
		const init = await rpc("initialize", { protocolVersion: "2025-11-25", capabilities: {} });
		assert(init.result.capabilities.resources !== undefined, `${scenario}: initialize must advertise resources`);
		const agents = await call("list_agents");
		assert(JSON.stringify(agents.json) === JSON.stringify(readAgents()), `${scenario}: list_agents as ok`);

		const listedUris = (await rpc("resources/list")).result.resources.map((r: { uri: string }) => r.uri);
		const wanted = ["bento", "arc", ...(scenario === "app-listed" ? ["acme-ds"] : [])].map(
			id => `od://design-systems/${id}/DESIGN.md`,
		);
		assert(JSON.stringify(listedUris) === JSON.stringify(wanted), `${scenario}: resources/list: ${listedUris}`);
		for (const system of systems) {
			const read = await rpc("resources/read", { uri: system.uri });
			assert(read.result.contents[0].text === system.md, `${scenario}: resources/read ${system.uri}`);
		}
		const acme = await rpc("resources/read", { uri: ACME_SYSTEM.uri });
		assert(
			scenario === "app-listed" ? /#2E7D5B/.test(acme.result?.contents[0].text) : acme.error?.code === -32002,
			`${scenario}: acme-ds readable only in app-listed`,
		);

		const projects = (await call("list_projects")).json.projects;
		assert(projects.length === (hasApp ? 1 : 0), `${scenario}: seeded projects`);
		const context = (await call("get_active_context")).json;
		if (scenario === "app-active")
			assert(context.active && context.project.id === APP_PROJECT.id, "app-active: the app project is open");
		else assert(context.active === false, `${scenario}: no project open`);

		if (hasApp) {
			const got = (await call("get_project", { project: APP_PROJECT.name })).json;
			assert(
				got.project.id === APP_PROJECT.id &&
					got.designSystemId === APP_PROJECT.designSystemId &&
					got.entryFile === APP_ENTRY &&
					got.resolvedDir === copy,
				`${scenario}: get_project of the app project`,
			);
			assert(!fs.existsSync(path.join(copy, "stale.txt")), `${scenario}: the copy is replaced at start`);
			const listed: { path: string; size: number; mtime: number }[] = (
				await call("list_files", { project: APP_PROJECT.id })
			).json.files;
			assert(
				listed.map(f => f.path).join() === "redesign/heute.html,tasks/redesign-kit.css",
				`${scenario}: list_files of the app project`,
			);
			for (const f of listed) {
				const stat = fs.statSync(path.join(copy, f.path));
				assert(f.size === stat.size && f.mtime === Math.floor(stat.mtimeMs), `${scenario}: size and mtime`);
			}
			const kit = await call("get_file", { project: APP_PROJECT.id, path: "tasks/redesign-kit.css" });
			assert(
				kit.json.content === fs.readFileSync(path.join(APP_SOURCE, "tasks/redesign-kit.css"), "utf8"),
				`${scenario}: get_file reads the kit from the copy`,
			);
			const bundle = (await call("get_artifact", { project: APP_PROJECT.id })).json;
			assert(bundle.entryFile === APP_ENTRY && bundle.files.length === 2, `${scenario}: get_artifact`);
			const found = (await call("search_files", { project: APP_PROJECT.id, query: "--kit-accent:" })).json;
			assert(found.matches[0]?.file === "tasks/redesign-kit.css", `${scenario}: search_files`);
		}

		// an unscoped write lands in the open project: the app's in app-active, none elsewhere
		const unscoped = await call("write_file", { path: "unscoped.css", content: ":root{}" });
		if (scenario === "app-active") {
			assert(unscoped.json.project === APP_PROJECT.id, "app-active: unscoped write_file lands in the app project");
			assert(fs.readFileSync(path.join(copy, "unscoped.css"), "utf8") === ":root{}", "app-active: on disk");
			const run = await call("start_run", { prompt: "probe", requestId: "req-unscoped", agent: "pi" });
			assert(run.json.runId === "run-1", "app-active: unscoped start_run runs in the app project");
		} else assert(unscoped.isError && unscoped.text === NO_PROJECT_TEXT, `${scenario}: unscoped write refused`);
		if (hasApp) {
			const written = await call("write_file", { project: "onara", path: "extra/note.css", content: "a{}" });
			assert(!written.isError && written.json.project === APP_PROJECT.id, `${scenario}: write into the app`);
			assert(fs.readFileSync(path.join(copy, "extra/note.css"), "utf8") === "a{}", `${scenario}: write on disk`);
			const escape = await call("write_file", { project: APP_PROJECT.id, path: "../out.css", content: "" });
			assert(escape.isError, `${scenario}: a path outside the app project is refused`);
		}

		for (const unlisted of [APP_PROJECT.designSystemId, "onara-ds", ...(systems.length < 3 ? ["acme-ds"] : [])]) {
			const refused = await call("create_project", { name: "refused", designSystem: unlisted });
			assert(
				refused.isError && refused.text.includes("DESIGN_SYSTEM_NOT_FOUND"),
				`${scenario}: create_project with ${unlisted} must be refused`,
			);
		}
		const attach = scenario === "app-listed" ? ACME_SYSTEM : STOCK_SYSTEMS[0];
		for (const value of [attach.id, attach.uri]) {
			const created = (await call("create_project", { name: `with ${value}`, designSystem: value })).json.project;
			const got = (await call("get_project", { project: created.id })).json;
			assert(got.designSystemId === attach.id, `${scenario}: create_project records ${value}`);
		}
		const plain = (await call("create_project", { name: "selftest" })).json.project;
		assert(
			(await call("get_active_context")).json.project.id === plain.id,
			`${scenario}: the created project is open`,
		);
		const start = await call("start_run", { prompt: "create", requestId: "req-create", agent: "pi" });
		const done = (await call("get_run", { runId: start.json.runId })).json;
		assert(done.status === "succeeded" && done.previewUrl === preview, `${scenario}: run succeeds with preview`);

		const lines = fs.readFileSync(logFile, "utf8").trim().split("\n");
		assert(lines.length === sent(), `${scenario}: ${lines.length} log lines for ${sent()} requests`);
		if (hasApp)
			assert(
				lines
					.map(l => JSON.parse(l))
					.some(l => l.tool === "write_file" && l.args.project === "onara" && l.error === null),
				`${scenario}: the write into the app project is logged`,
			);
	} finally {
		close();
	}
}

function selftestState(dir: string): void {
	const [state, pages, sessions] = ["state", "run-pages", "omp-sessions"].map(d => path.join(dir, d));
	for (const n of ["1", "2"]) {
		fs.mkdirSync(path.join(pages, n), { recursive: true });
		fs.writeFileSync(path.join(pages, n, "index.html"), `<p>run page ${n}</p>`);
	}
	let id = 0;
	const stub = () => {
		const handle = createStub("level-dropped", path.join(dir, "state.log"), undefined, undefined, {
			state,
			runPages: pages,
			ompSessions: sessions,
		});
		return (name: string, args: Record<string, unknown>) => {
			const answer = handle({ jsonrpc: "2.0", id: ++id, method: "tools/call", params: { name, arguments: args } });
			const result = answer?.result as ToolResult;
			assert(!result.isError, `state: ${name}: ${result.content[0].text}`);
			return JSON.parse(result.content[0].text);
		};
	};
	const first = stub();
	const project = first("create_project", { name: "one" }).project.id;
	const requestId = "0b7f6b4e-0f0a-4c55-9a43-1a53a7a3c001";
	const run = first("start_run", { project, prompt: "x", agent: "pi", model: "anthropic/claude-opus-5-6:high", requestId });
	// A second stub on the same state is what the next prompt of a session gets.
	const second = stub();
	second("get_run", { runId: run.runId });
	second("get_run", { runId: run.runId });
	const root = second("get_project", { project }).resolvedDir;
	assert(root === path.join(state, "projects", project), "state: resolvedDir of a created project");
	assert(fs.readFileSync(path.join(root, "index.html"), "utf8") === "<p>run page 1</p>", "state: the run's page lies in resolvedDir");
	const other = second("create_project", { name: "two" }).project.id;
	const next = second("start_run", { project: other, prompt: "x", agent: "pi", requestId: "0b7f6b4e-0f0a-4c55-9a43-1a53a7a3c002" });
	second("get_run", { runId: next.runId });
	second("get_run", { runId: next.runId });
	assert(second("get_file", { project: other, path: "index.html" }) !== null, "state: the second project has a page");
	assert(fs.readFileSync(path.join(state, "projects", other, "index.html"), "utf8") === "<p>run page 2</p>", "state: two projects get different pages");
	const [log] = [...new Bun.Glob(`*-${project}/*.jsonl`).scanSync(sessions)];
	const lines = fs.readFileSync(path.join(sessions, log), "utf8").trim().split("\n").map(l => JSON.parse(l));
	assert(lines[0].cwd === root, "state: the omp log names the project folder");
	assert(lines[1].model === "anthropic/claude-opus-5-6", "state: the omp log holds the passed model");
	assert(lines[2].thinkingLevel === "medium", "state: the omp log holds the dropped level");
}

async function selftest(): Promise<void> {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), "od-stub-"));
	try {
		for (const scenario of SCENARIOS) {
			await (scenario in APP_SYSTEMS ? driveAppScenario(scenario, dir) : driveScenario(scenario, dir));
			console.log(`od-stub selftest ok: ${scenario}`);
		}
		selftestState(dir);
		console.log("od-stub selftest ok: --state, --run-pages, --omp-sessions");
	} finally {
		fs.rmSync(dir, { recursive: true, force: true });
	}
}

if (import.meta.main) {
	const argv = process.argv.slice(2);
	const opt = (name: string) => {
		const i = argv.indexOf(name);
		return i >= 0 ? argv[i + 1] : undefined;
	};
	if (argv.includes("--help")) {
		console.log(USAGE);
	} else if (argv.includes("--selftest")) {
		await selftest().catch(err => {
			console.error(`od-stub selftest FAILED: ${err instanceof Error ? err.message : err}`);
			process.exit(1);
		});
		process.exit(0);
	} else {
		const scenario = opt("--scenario");
		const logFile = opt("--log");
		if (!scenario || !(SCENARIOS as readonly string[]).includes(scenario) || !logFile) {
			console.error(USAGE);
			process.exit(2);
		}
		serve(scenario as Scenario, logFile, opt("--preview-url"), opt("--app-dir"), {
			state: opt("--state"),
			runPages: opt("--run-pages"),
			ompSessions: opt("--omp-sessions"),
		});
	}
}
