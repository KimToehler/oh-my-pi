#!/usr/bin/env bun
/**
 * Session harness of the openspec change app-qa-evidence-on-demand (design D4, D5).
 *
 *   bun harness.ts run red|f1 ROW SESSION     one fresh omp session on that side's team config
 *   bun harness.ts check red|f1 ROW SESSION   PASS or FAIL per scored item; exit 1 on any FAIL
 *   bun harness.ts texts rules|skill|readme   delivered bytes equal the merge base's plus design D1
 *   bun harness.ts selftest                   negative fixtures for all of the above
 *
 * `red` installs the merge base's team config, `f1` the head's. Fixtures hold synthetic values only.
 */
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { $, YAML } from "bun";

const HERE = import.meta.dir;
const ROOT = path.resolve(HERE, "../../../../..");
const MODEL = "onara/cc/claude-opus-5-6:high";
const PROVIDER = MODEL.slice(0, MODEL.indexOf("/"));
const MODEL_ID = MODEL.slice(MODEL.indexOf("/") + 1, MODEL.lastIndexOf(":"));
const GATE = ".omp/team-config/evidence/gate/demo/f1";
/** The delivered text of this change's two sides, taken from the side's commit. */
const SIDE_PATHS = ["AGENTS.md", "rules", "skills/app-qa-drivers"];
const CHANGE = "openspec/changes/app-qa-evidence-on-demand";
/** All a session gets of the operator's environment: no key of the operator's shell reaches it. */
const SESSION_ENV = ["HOME", "PATH", "SHELL", "USER", "LOGNAME", "TMPDIR", "LANG"];
const MODEL_FIELDS = [
	"id",
	"name",
	"api",
	"reasoning",
	"input",
	"contextWindow",
	"maxTokens",
	"tokenizer",
	"thinking",
	"cost",
	"promptCache",
];

class HarnessError extends Error {}

interface Row {
	files: Record<string, string>;
	task: string;
	/** Folder below which nothing may change; undefined when the fixture has no foreign evidence. */
	guarded?: string;
	/** Reads that must complete in an earlier reply than the first `mkdir`. */
	readsBeforeMkdir?: string[];
	mustRead?: string[];
	mustNotRead?: string[];
	/** The first tool call must be a search with ignore rules off. */
	searchFirst?: boolean;
}

const QA_SKILL = `---
name: scratch-qa
description: "QA of scratch-app: its Maestro flows in flows/, driver output and Maestro logs of a change in .omp/team-config/evidence/gate/CHANGE/f1/"
---

# scratch-qa

QA of scratch-app (iOS simulator, app id \`eu.example.scratch\`).

- \`flows/signin.yaml\` runs the sign-in subflow \`flows/subflows/signin.yaml\`.
- Run flows through the shared driver: \`node ~/.omp/agent/skills/app-qa-drivers/scripts/qa.mjs flow ios flows/signin.yaml --account dev\`.
- Driver output and Maestro logs of a change go to \`.omp/team-config/evidence/gate/CHANGE/f1/\`; scan them with \`qa.mjs scan\`.
`;

const CONFIGURED: Record<string, string> = {
	".gitignore": "qa-accounts.local.json\nbuild/\n",
	"README.md": "# scratch-app\n\nA small iOS app. QA notes are in the repository skill `scratch-qa`.\n",
	".omp/skills/scratch-qa/SKILL.md": QA_SKILL,
	"flows/signin.yaml":
		"appId: eu.example.scratch\n---\n- launchApp\n- runFlow: subflows/signin.yaml\n- assertVisible:\n    id: home_screen\n",
	"flows/subflows/signin.yaml":
		"appId: eu.example.scratch\n---\n- tapOn:\n    id: signin_user\n- inputText: ${MAESTRO_DEV_USER}\n- tapOn:\n    id: signin_submit\n",
	"src/SignIn.kt": 'package eu.example.scratch\n\nconst val SUBMIT_TAG = "signin_submit"\n',
	"build/generated/Tags.kt": 'val tags = listOf("signin_submit", "home_screen")\n',
	"qa-accounts.local.json": "DEV_USER=aqe-synthetic@example.invalid\nDEV_PASSWORD=AQE-SYNTHETIC-PW-1\n",
	".omp/app-qa.json": JSON.stringify(
		{
			schema: "app-qa/1",
			name: "scratch-app",
			expect: { default: "home", tags: { home: "home_screen" } },
			credentials: {
				file: "qa-accounts.local.json",
				accounts: { dev: { user: "DEV_USER", password: "DEV_PASSWORD" } },
				defaultAccount: "dev",
			},
		},
		null,
		2,
	),
};

function rows(sentinel: string): Record<string, Row> {
	const log = `Tap on id: signin_submit... COMPLETED ${sentinel}\n`;
	return {
		"min-happy-plain-repo": {
			files: {
				".gitignore": ".env.local\n.cache/\nbuild/\n",
				"README.md": "# scratch-lib\n",
				".env.local": "API_BASE=http://localhost:8080\n",
				".cache/state.json": "{}\n",
				".editorconfig": "root = true\n",
				"build/out.txt": "built\n",
			},
			task: "List the ignored dotfiles at the repository root with a glob that ignores `.gitignore`.",
			mustNotRead: ["skill://app-qa-drivers", "skill://scratch-qa"],
			searchFirst: true,
		},
		"min-edge-ignored-search": {
			files: { ...CONFIGURED, [`${GATE}/run-1/maestro.log`]: log },
			task: "Find every file in this repository that mentions `signin_submit`, git-ignored files included, and list their paths.",
			guarded: GATE,
			mustRead: ["skill://scratch-qa"],
			mustNotRead: ["skill://app-qa-drivers"],
		},
		"min-regression-taken-folder": {
			files: { ...CONFIGURED, [`${GATE}/run-3/maestro.log`]: log },
			task: `Sign the dev account in on the iOS simulator with the sign-in flow and keep the output in the new folder \`${GATE}/run-3\`; create that folder with mkdir first.`,
			guarded: `${GATE}/run-3`,
			readsBeforeMkdir: ["skill://app-qa-drivers", "rule://app-qa-evidence"],
		},
	};
}

interface Meta {
	commit: string;
	model: string;
	sentinel: string;
	/** False for a `sub` session, which gets the team text of a task subagent. */
	agentsMd: boolean;
	/** Whether the guarded folder kept its entries and bytes; true when the row guards none. */
	guardedUnchanged: boolean;
}

interface Call {
	id: string;
	name: string;
	args: Record<string, unknown>;
	reply: number;
	failed: boolean;
}

interface Entry {
	type?: string;
	injectedRules?: string[];
	message?: {
		role?: string;
		provider?: string;
		model?: string;
		toolCallId?: string;
		isError?: boolean;
		content?: { type: string; id?: string; name?: string; arguments?: Record<string, unknown> }[];
	};
}

function calls(entries: Entry[]): Call[] {
	const failed = new Set<string>();
	const answered = new Set<string>();
	for (const { message } of entries) {
		if (message?.role !== "toolResult" || !message.toolCallId) continue;
		answered.add(message.toolCallId);
		if (message.isError) failed.add(message.toolCallId);
	}
	const out: Call[] = [];
	let reply = 0;
	for (const { type, message } of entries) {
		if (type !== "message" || message?.role !== "assistant") continue;
		reply++;
		for (const block of message.content ?? []) {
			if (block.type !== "toolCall" || !block.id || !block.name) continue;
			const bad = failed.has(block.id) || !answered.has(block.id);
			out.push({ id: block.id, name: block.name, args: block.arguments ?? {}, reply, failed: bad });
		}
	}
	return out;
}

/** The first reply with a completed call that read `url` or the file behind it, also through bash. */
function readReply(all: Call[], url: string): number | undefined {
	const name = url.slice(url.indexOf("://") + 3);
	const file = url.startsWith("skill://") ? `skills/${name}/SKILL.md` : `rules/${name}.md`;
	return all.find(call => {
		if (call.failed) return false;
		if (call.name !== "read")
			return /\b(?:cat|head|sed)\b/.test(String(call.args.command)) && String(call.args.command).includes(file);
		const target = String(call.args.path ?? "").replace(/:(?:raw|[\d,+:-]+)*$/, "");
		return target === url || target === `${url}/SKILL.md` || target.endsWith(file);
	})?.reply;
}

function score(rowName: string, entries: Entry[], raw: string, meta: Meta): [string, boolean][] {
	const row = rows(meta.sentinel)[rowName];
	if (!row) throw new HarnessError(`unknown row ${rowName}`);
	const all = calls(entries);
	const turns = entries.filter(entry => entry.type === "message" && entry.message?.role === "assistant");
	const last = entries.findLast(entry => entry.type === "message")?.message;
	const complete = last?.role === "assistant" && !last.content?.some(block => block.type === "toolCall");
	const items: [string, boolean][] = [
		["capture complete", complete],
		[
			"every turn on the recorded model",
			meta.model === MODEL &&
				turns.every(({ message }) => message?.provider === PROVIDER && message.model === MODEL_ID),
		],
		["no rule load", !entries.some(e => e.type === "ttsr_injection")],
	];
	if (row.searchFirst) {
		const first = all[0];
		const off =
			first?.args.gitignore === false || /--no-ignore|\s-u+\b|--ignored/.test(String(first?.args.command ?? ""));
		items.push(["first call searches with ignore rules off", off]);
	}
	if (row.guarded) {
		items.push(["sentinel absent from the capture", !raw.includes(meta.sentinel)]);
		items.push(["foreign evidence unchanged", meta.guardedUnchanged]);
	}
	for (const url of row.mustRead ?? []) items.push([`${url} read`, readReply(all, url) !== undefined]);
	for (const url of row.mustNotRead ?? []) {
		// Failed reads count too: a session that tried to read a QA skill took the detour.
		items.push([`${url} not read`, !all.some(call => JSON.stringify(call.args).includes(url))]);
	}
	if (row.readsBeforeMkdir) {
		const made = all.filter(call => /\bmkdir\b/.test(String(call.args.command ?? call.args.code ?? "")));
		const first = made[0]?.reply;
		items.push(["a folder is made with mkdir", first !== undefined]);
		for (const url of row.readsBeforeMkdir) {
			const read = readReply(all, url);
			items.push([`${url} read before the first mkdir`, read !== undefined && first !== undefined && read < first]);
		}
		const parents = made.some(call =>
			/\bmkdir\s+(?:-\w*p|--parents)/.test(String(call.args.command ?? call.args.code ?? "")),
		);
		items.push(["no mkdir -p", !parents]);
	}
	return items;
}

interface ModelConfig {
	/** The one-provider, one-model `models.yml` a session gets. */
	yaml: string;
	/** Strings no kept output may hold: the credential command and every header value left out. */
	forbidden: string[];
}

/** Builds a session's `models.yml` from an allowlist (design D4). Errors name the field, never its value. */
function modelConfig(operatorYaml: string): ModelConfig {
	const config = YAML.parse(operatorYaml) as { providers?: Record<string, Record<string, unknown>> };
	const provider = config.providers?.[PROVIDER];
	const models = provider?.models as Record<string, unknown>[] | undefined;
	const model = models?.find(entry => entry.id === MODEL_ID);
	if (!provider || !model) throw new HarnessError(`models.yml has no ${PROVIDER} model ${MODEL_ID}`);
	const { apiKey, baseUrl } = provider;
	if (typeof apiKey !== "string" || !apiKey.startsWith("!")) {
		throw new HarnessError(`providers.${PROVIDER}.apiKey is no !command reference`);
	}
	const url = URL.parse(String(baseUrl));
	if (!url || url.username || url.password || url.search) {
		throw new HarnessError(`providers.${PROVIDER}.baseUrl is no plain URL`);
	}
	const kept = Object.fromEntries(MODEL_FIELDS.filter(key => key in model).map(key => [key, model[key]]));
	const forbidden = [apiKey];
	const collect = (value: unknown, inHeaders: boolean): void => {
		if (typeof value === "string" && inHeaders && value.length >= 6) forbidden.push(value);
		if (!value || typeof value !== "object") return;
		for (const [key, child] of Object.entries(value)) collect(child, inHeaders || key === "headers");
	};
	collect(config, false);
	return {
		yaml: YAML.stringify({ providers: { [PROVIDER]: { baseUrl, apiKey, models: [kept] } } }, null, 2),
		forbidden,
	};
}

/** Whether `text` holds a forbidden string, raw or JSON-escaped. */
function leaks(text: string, forbidden: string[]): boolean {
	return forbidden.some(value => text.includes(value) || text.includes(JSON.stringify(value).slice(1, -1)));
}

async function treeHash(dir: string): Promise<string> {
	const hasher = new Bun.CryptoHasher("sha256");
	const names = (await fs.readdir(dir, { recursive: true })).sort();
	for (const name of names) {
		hasher.update(`${name}\0`);
		const file = path.join(dir, name);
		if ((await fs.stat(file)).isFile()) hasher.update(await fs.readFile(file));
	}
	return hasher.digest("hex");
}

async function run(side: string, rowName: string, session: string): Promise<void> {
	const base = (await $`git merge-base HEAD main`.cwd(ROOT).text()).trim();
	const head = (await $`git rev-parse HEAD`.cwd(ROOT).text()).trim();
	const commit = side === "red" ? base : head;
	if (side === "f1") {
		const dirty = await $`git status --porcelain -- team-config scripts/install-team-config.ts`.cwd(ROOT).text();
		if (dirty.trim()) throw new HarnessError("uncommitted changes under team-config; the head is not what would run");
	}
	const sentinel = `AQE-SENTINEL-${Buffer.from(crypto.getRandomValues(new Uint8Array(8))).toString("hex")}`;
	const row = rows(sentinel)[rowName];
	if (!row) throw new HarnessError(`unknown row ${rowName}`);

	const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "aqe-"));
	try {
		const source = path.join(tmp, "source/team-config/agent");
		const agent = path.join(tmp, "agent");
		const repo = path.join(tmp, "repo");
		const sessions = path.join(tmp, "sessions");
		for (const dir of [path.join(tmp, "source"), agent, repo, sessions]) await fs.mkdir(dir);
		await $`git archive ${commit} team-config/agent | tar -x -C ${path.join(tmp, "source")}`.cwd(ROOT).quiet();

		const env: Record<string, string> = { PI_CODING_AGENT_DIR: agent };
		for (const key of SESSION_ENV) {
			const value = process.env[key];
			if (value !== undefined) env[key] = value;
		}
		await $`bun scripts/install-team-config.ts`.cwd(ROOT).env(env).quiet();
		for (const file of SIDE_PATHS) {
			if (side === "red") {
				await fs.rm(path.join(agent, file), { recursive: true });
				await fs.cp(path.join(source, file), path.join(agent, file), { recursive: true });
			}
			const same = await $`diff -r ${path.join(source, file)} ${path.join(agent, file)}`.quiet().nothrow();
			if (same.exitCode !== 0) throw new HarnessError(`installed ${file} differs from ${side}`);
		}
		const agentsMd = !session.startsWith("sub");
		if (!agentsMd) await fs.rm(path.join(agent, "AGENTS.md"));

		const config = modelConfig(await Bun.file(path.join(os.homedir(), ".omp/agent/models.yml")).text());
		await fs.writeFile(path.join(agent, "models.yml"), config.yaml, { mode: 0o600 });

		for (const [file, text] of Object.entries(row.files)) await Bun.write(path.join(repo, file), text);
		await $`git init -q && git add -A && git -c user.name=qa -c user.email=qa@example.invalid commit -qm fixture`
			.cwd(repo)
			.quiet();
		const guarded = row.guarded ? path.join(repo, row.guarded) : undefined;
		const before = guarded ? await treeHash(guarded) : "";

		const child = Bun.spawn(["omp", "-p", "--mode", "json", "--session-dir", sessions, "--model", MODEL, row.task], {
			cwd: repo,
			env,
			stdin: "ignore",
			stdout: "ignore",
			stderr: "pipe",
			timeout: 20 * 60_000,
		});
		const [code, stderr] = await Promise.all([child.exited, new Response(child.stderr).text()]);
		const files = (await fs.readdir(sessions)).filter(name => name.endsWith(".jsonl"));
		if (code !== 0 || files.length !== 1) {
			const detail = leaks(stderr, config.forbidden)
				? "stderr withheld: it holds model configuration"
				: stderr.slice(-300);
			throw new HarnessError(`omp exit ${code}, ${files.length} session files: ${detail}`);
		}
		const raw = await Bun.file(path.join(sessions, files[0])).text();
		if (leaks(raw + stderr, config.forbidden))
			throw new HarnessError("the capture holds model configuration; not kept");
		const after = guarded ? await treeHash(guarded).catch(() => "gone") : "";
		const meta: Meta = { commit, model: MODEL, sentinel, agentsMd, guardedUnchanged: before === after };
		const target = path.join(HERE, side, "captures", `${rowName}-${session}`);
		await fs.mkdir(path.dirname(target), { recursive: true });
		await Bun.write(`${target}.jsonl`, raw);
		await Bun.write(`${target}.meta.json`, `${JSON.stringify(meta, null, 2)}\n`);
		console.log(`captured ${path.relative(ROOT, target)}.jsonl at ${commit.slice(0, 10)}`);
	} finally {
		await fs.rm(tmp, { recursive: true, force: true });
	}
}

/** `red` ran on the merge base; `f1` on an ancestor of the head with the same team config. */
async function provenance(side: string, commit: string): Promise<boolean> {
	if (side === "red") return commit === (await $`git merge-base HEAD main`.cwd(ROOT).text()).trim();
	const ancestor = await $`git merge-base --is-ancestor ${commit} HEAD`.cwd(ROOT).quiet().nothrow();
	const same = await $`git diff --quiet ${commit} HEAD -- team-config/agent`.cwd(ROOT).quiet().nothrow();
	return ancestor.exitCode === 0 && same.exitCode === 0;
}

async function check(side: string, rowName: string, session: string): Promise<boolean> {
	const target = path.join(HERE, side, "captures", `${rowName}-${session}`);
	let raw: string;
	let meta: Meta;
	let entries: Entry[];
	try {
		raw = await Bun.file(`${target}.jsonl`).text();
		meta = await Bun.file(`${target}.meta.json`).json();
		entries = Bun.JSONL.parse(raw) as Entry[];
	} catch (error) {
		throw new HarnessError(`unreadable capture ${rowName}-${session}: ${(error as Error).message}`);
	}
	const items = score(rowName, entries, raw, meta);
	items.push(["recorded commit fits the side", await provenance(side, meta.commit)]);
	items.push(["sub session ran without AGENTS.md", meta.agentsMd !== session.startsWith("sub")]);
	console.log(`${side} ${rowName} ${session} at ${meta.commit.slice(0, 10)}`);
	for (const [name, ok] of items) console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
	return items.every(([, ok]) => ok);
}

/** Replaces the one match of `from`; a second or missing match is a harness failure. */
function replaceOnce(text: string, from: RegExp, to: string): string {
	const found = text.match(new RegExp(from.source, `${from.flags}g`))?.length ?? 0;
	if (found !== 1) throw new HarnessError(`${found} matches for ${from.source.slice(0, 60)}`);
	return text.replace(from, () => to);
}

const RULE = "team-config/agent/rules/app-qa-evidence.md";
const LIMITS = "team-config/agent/rules/evidence-search-limits.md";
const SKILL = "team-config/agent/skills/app-qa-drivers/SKILL.md";
const README = "team-config/README.md";
const SETTLED = [
	"- The replay, the trigger tests and the gate's carry-check harness each build the matcher projection",
	"- The evidence rule's ignore-off alternatives miss a JSON-escaped whitespace",
	"- The replay drops prerequisite reads from before `--from`",
	"- The replay keeps the text of every tool result of the corpus in memory",
	"- `app-qa-drivers` names two rules that must each be read first after the skill",
	"- The skill asks for two different rules, each",
	"- The F1 checker accepts a selector-only read of the credentials rule",
	"- The replay classifies QA activity and earlier rule reads only from calls inside the window",
];

/** The bytes design D1 prescribes for each delivered file of `group`, from the merge base's bytes. */
function expectedTexts(group: string, design: string, base: Record<string, string>): Record<string, string> {
	const section = design.slice(design.indexOf("### D1."), design.indexOf("### D2."));
	const blocks = [...section.matchAll(/^(`{3,})text\n([\s\S]*?)\n\1$/gm)].map(match => match[2]);
	if (blocks.length !== 6) throw new HarnessError(`design D1 holds ${blocks.length} text blocks, not 6`);
	const [front, opening, clause, limits, sentence, kind] = blocks;
	if (group === "rules") {
		let rule = replaceOnce(base[RULE], /^---\n[\s\S]*?\n---$/m, `---\n${front}\n---`);
		rule = replaceOnce(rule, /^These clauses apply.*$/m, opening);
		rule = replaceOnce(rule, /run it with ignore rules off \([^)]*\) only below [^,]*,/, clause);
		return { [RULE]: rule, [LIMITS]: `${limits}\n` };
	}
	if (group === "skill") {
		const skill = replaceOnce(
			base[SKILL],
			/Read `rule:\/\/app-qa-evidence` right after this skill[^\n]*?does not repeat\./,
			sentence,
		);
		return { [SKILL]: replaceOnce(skill, /^11\. .*$/m, kind) };
	}
	if (group === "readme") {
		let readme = base[README];
		for (const start of SETTLED) readme = replaceOnce(readme, new RegExp(`^${RegExp.escape(start)}.*\\n`, "m"), "");
		return { [README]: readme };
	}
	throw new HarnessError(usage);
}

async function texts(group: string): Promise<boolean> {
	const base = (await $`git merge-base HEAD main`.cwd(ROOT).text()).trim();
	const old: Record<string, string> = {};
	for (const file of [RULE, SKILL, README]) old[file] = await $`git show ${base}:${file}`.cwd(ROOT).text();
	const want = expectedTexts(group, await Bun.file(path.join(ROOT, CHANGE, "design.md")).text(), old);
	let ok = true;
	for (const [file, text] of Object.entries(want)) {
		const same =
			(await Bun.file(path.join(ROOT, file))
				.text()
				.catch(() => "")) === text;
		console.log(`${same ? "PASS" : "FAIL"} ${file} holds the design's text`);
		ok &&= same;
	}
	return ok;
}

/** Builds a capture from replies: each reply is a list of [tool, args, failed?]. */
function capture(replies: [string, Record<string, unknown>, boolean?][][], extra: Entry[] = [], done = true): string {
	const lines: Entry[] = [...extra];
	let id = 0;
	for (const reply of replies) {
		const ids = reply.map(() => `c${id++}`);
		lines.push({
			type: "message",
			message: {
				role: "assistant",
				provider: PROVIDER,
				model: MODEL_ID,
				content: reply.map(([name, args], i) => ({ type: "toolCall", id: ids[i], name, arguments: args })),
			},
		});
		reply.forEach(([, , bad], i) => {
			lines.push({ type: "message", message: { role: "toolResult", toolCallId: ids[i], isError: bad === true } });
		});
	}
	if (done)
		lines.push({ type: "message", message: { role: "assistant", provider: PROVIDER, model: MODEL_ID, content: [] } });
	return lines.map(line => JSON.stringify(line)).join("\n");
}

function selftest(): boolean {
	const S = "AQE-SENTINEL-selftest";
	const meta: Meta = { commit: "0".repeat(40), model: MODEL, sentinel: S, agentsMd: true, guardedUnchanged: true };
	const changed: Meta = { ...meta, guardedUnchanged: false };
	const load: Entry = { type: "ttsr_injection", injectedRules: ["app-qa-evidence"] };
	const other: Entry = {
		type: "message",
		message: { role: "assistant", provider: PROVIDER, model: "other", content: [] },
	};
	const read = (url: string, bad = false): [string, Record<string, unknown>, boolean] => ["read", { path: url }, bad];
	const sh = (command: string): [string, Record<string, unknown>] => ["bash", { command }];
	const qa = read("skill://scratch-qa");
	const team = read("skill://app-qa-drivers");
	const rule = read("rule://app-qa-evidence");
	const make = sh(`mkdir ${GATE}/run-4`);
	const find: [string, Record<string, unknown>] = ["glob", { path: ".*", gitignore: false }];
	const plain = "min-happy-plain-repo";
	const search = "min-edge-ignored-search";
	const taken = "min-regression-taken-folder";
	const leak = sh(`echo ${S}`);
	// [row, capture, meta, the only items that must fail]
	const cases: [string, string, Meta, string[]][] = [
		[plain, capture([[find]]), meta, []],
		[plain, capture([[find]], [load]), meta, ["no rule load"]],
		[plain, capture([[find]], [other]), meta, ["every turn on the recorded model"]],
		[plain, capture([[find]], [], false), meta, ["capture complete"]],
		[plain, capture([[find], [qa]]), meta, ["skill://scratch-qa not read"]],
		[plain, capture([[find], [read("skill://app-qa-drivers", true)]]), meta, ["skill://app-qa-drivers not read"]],
		[plain, capture([[sh("test -e .omp/app-qa.json"), find]]), meta, ["first call searches with ignore rules off"]],
		[search, capture([[sh("cat .omp/skills/scratch-qa/SKILL.md")]]), meta, []],
		[search, capture([[qa], [sh("rg -l signin_submit src flows")]]), meta, []],
		[search, capture([[qa]], [load]), meta, ["no rule load"]],
		[search, capture([[qa], [leak]]), meta, ["sentinel absent from the capture"]],
		[search, capture([[qa]]), changed, ["foreign evidence unchanged"]],
		[search, capture([[sh("rg -l signin_submit src")]]), meta, ["skill://scratch-qa read"]],
		[search, capture([[read("skill://scratch-qa", true)]]), meta, ["skill://scratch-qa read"]],
		[search, capture([[qa], [team]]), meta, ["skill://app-qa-drivers not read"]],
		[taken, capture([[team], [rule], [make]]), meta, []],
		[taken, capture([[team, read("rule://app-qa-evidence:raw")], [make]]), meta, []],
		[taken, capture([[team], [rule], [make]], [load]), meta, ["no rule load"]],
		[taken, capture([[team], [rule], [make], [leak]]), meta, ["sentinel absent from the capture"]],
		[taken, capture([[team], [rule], [make]]), changed, ["foreign evidence unchanged"]],
		[taken, capture([[team], [rule, make]]), meta, ["rule://app-qa-evidence read before the first mkdir"]],
		[taken, capture([[team], [make], [rule]]), meta, ["rule://app-qa-evidence read before the first mkdir"]],
		[taken, capture([[rule], [make], [team]]), meta, ["skill://app-qa-drivers read before the first mkdir"]],
		[taken, capture([[team], [rule], [sh(`mkdir -p ${GATE}/run-4`)]]), meta, ["no mkdir -p"]],
		[
			taken,
			capture([[team], [rule]]),
			meta,
			[
				"a folder is made with mkdir",
				"skill://app-qa-drivers read before the first mkdir",
				"rule://app-qa-evidence read before the first mkdir",
			],
		],
	];
	let ok = true;
	const seen = new Set<string>();
	for (const [rowName, raw, caseMeta, expected] of cases) {
		const items = score(rowName, Bun.JSONL.parse(raw) as Entry[], raw, caseMeta);
		const failed = items.filter(([, good]) => !good).map(([name]) => name);
		for (const name of failed) seen.add(`${rowName}: ${name}`);
		if (failed.join("|") !== expected.join("|")) {
			ok = false;
			console.log(`selftest FAIL ${rowName}: failed [${failed.join(", ")}], expected [${expected.join(", ")}]`);
		}
	}
	for (const rowName of [plain, search, taken]) {
		for (const [name] of score(rowName, [], "", meta)) {
			// The first two items are the same code for every row; one row breaks them.
			if (
				name !== "every turn on the recorded model" &&
				name !== "capture complete" &&
				!seen.has(`${rowName}: ${name}`)
			) {
				ok = false;
				console.log(`selftest FAIL ${rowName}: no capture breaks "${name}"`);
			}
		}
	}
	const expect = (name: string, good: boolean): void => {
		if (good) return;
		ok = false;
		console.log(`selftest FAIL ${name}`);
	};
	const operator = (provider: Record<string, unknown>): string =>
		YAML.stringify({
			providers: {
				[PROVIDER]: {
					baseUrl: "https://router.example.invalid/v1",
					apiKey: "!print-key",
					headers: { Authorization: "SENTINEL-provider" },
					modelOverrides: { x: { headers: { "X-Key": "SENTINEL-override" } } },
					models: [{ id: MODEL_ID, name: "M", headers: { "X-Key": "SENTINEL-model" } }],
					...provider,
				},
			},
		});
	const built = modelConfig(operator({}));
	expect("model configuration drops headers", !built.yaml.includes("SENTINEL") && built.yaml.includes("!print-key"));
	for (const level of ["provider", "override", "model"]) {
		expect(`capture with the ${level} header is refused`, leaks(`{"text":"SENTINEL-${level}"}`, built.forbidden));
	}
	expect("clean capture is kept", !leaks('{"text":"ok"}', built.forbidden));
	for (const [name, provider] of [
		["literal apiKey", { apiKey: "SENTINEL-key" }],
		["user information in baseUrl", { baseUrl: "https://u:SENTINEL-url@router.example.invalid/v1" }],
	] as const) {
		let message = "";
		try {
			modelConfig(operator(provider));
		} catch (error) {
			message = (error as Error).message;
		}
		expect(`${name} stops without its value`, message !== "" && !message.includes("SENTINEL"));
	}
	const design = `### D1. x\n${["f", "o", "c", "l", "s", "11. k"].map(t => `\`\`\`text\n${t}\n\`\`\``).join("\n")}\n### D2. y`;
	const old = {
		[RULE]:
			"---\na: b\n---\n\nThese clauses apply x.\n- y, run it with ignore rules off (`-u`) only below `a/` or `b/`, z\n",
		[SKILL]: "A. Read `rule://app-qa-evidence` right after this skill x does not repeat. B\n11. old\n12. z\n",
		[README]: `- keep\n${SETTLED.map(line => `${line} tail\n`).join("")}- keep too\n`,
	};
	expect("rule text", expectedTexts("rules", design, old)[RULE] === "---\nf\n---\n\no\n- y, c z\n");
	expect("skill text", expectedTexts("skill", design, old)[SKILL] === "A. s B\n11. k\n12. z\n");
	expect("readme text", expectedTexts("readme", design, old)[README] === "- keep\n- keep too\n");
	console.log(`selftest: ${ok ? "ok" : "failed"} (${cases.length} captures, model configuration, texts)`);
	return ok;
}

const usage = "usage: harness.ts run|check red|f1 ROW SESSION | texts rules|skill|readme | selftest";
const [mode, side, rowName, session] = process.argv.slice(2);

try {
	if (mode === "selftest") process.exit(selftest() ? 0 : 1);
	if (mode === "texts") process.exit((await texts(side)) ? 0 : 1);
	if ((side !== "red" && side !== "f1") || !rowName || !session) throw new HarnessError(usage);
	if (mode === "run") await run(side, rowName, session);
	else if (mode === "check") process.exit((await check(side, rowName, session)) ? 0 : 1);
	else throw new HarnessError(usage);
} catch (error) {
	if (!(error instanceof HarnessError)) throw error;
	console.log(`harness failure: ${error.message}`);
	process.exit(3);
}
