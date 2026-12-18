/**
 * Contract: `qa-rule-replay.ts` counts, on recorded sessions, how often the old and new evidence rule load, in the
 * lower and upper bound of design D3 (openspec change credentials-rule-scope), honours the day window, prints no
 * argument text, lists the app-QA sessions that drive before they read the on-demand credentials rule (openspec change
 * ui-credentials-rule-on-demand, design D4), and exits 1 when the evidence acceptance fails, 2 on a session file it
 * cannot trust.
 *
 * If this regresses, a parser or window bug that drops sessions, or a projection that misses a prefix state, makes
 * the new rule look better than it is without any visible failure, and a session that drove before reading the
 * credentials rule goes unseen. Every count below is written by hand.
 *
 * The old rule is the one at `OLD_REF`; the new rule is written into a temporary folder from the old one, by default
 * unchanged.
 */
import { afterAll, describe, expect, test } from "bun:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const SCRIPT = path.join(import.meta.dir, "qa-rule-replay.ts");
const OLD_REF = "2667b84444";
const RULES_DIR = "team-config/agent/rules";
const TRUNCATION_NOTICE = "\n\n[Session persistence truncated large content]";
const SECRET = "QA-REPLAY-SECRET-4713";
const WINDOW = ["--from", "2026-12-01", "--to", "2026-12-03"];
const NOON = "2026-12-02T12:00:00Z";

const tmpRoots: string[] = [];
afterAll(() => {
	for (const dir of tmpRoots) fs.rmSync(dir, { recursive: true, force: true });
});

function tmp(label: string): string {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), `qa-rule-replay-${label}-`));
	tmpRoots.push(dir);
	return dir;
}

function oldRule(name: string): string {
	const proc = Bun.spawnSync(["git", "show", `${OLD_REF}:${RULES_DIR}/${name}.md`], { cwd: REPO_ROOT });
	if (proc.exitCode !== 0) throw new Error(`git show ${OLD_REF}:${name} failed`);
	return proc.stdout.toString();
}

/**
 * A new rules folder: the old evidence rule, then `edit`. Like the working tree's rules folder it also holds the
 * credentials rule (here its old, conditioned form), which the replay must leave out of every count.
 */
function writeRules(edit?: (text: string) => string): string {
	const dir = tmp("rules");
	fs.writeFileSync(path.join(dir, "ui-automation-credentials.md"), oldRule("ui-automation-credentials"));
	const evidence = oldRule("app-qa-evidence");
	fs.writeFileSync(path.join(dir, "app-qa-evidence.md"), edit?.(evidence) ?? evidence);
	return dir;
}

/** The old evidence rule with one more condition and its scope widened to every tool. */
const withCondition =
	(condition: string) =>
	(text: string): string =>
		text.replace("condition:\n", `condition:\n  - '${condition}'\n`).replace(/^scope: .*$/m, () => 'scope: ["tool"]');

interface FixtureResult {
	text: string;
	isError: boolean;
}

interface FixtureCall {
	name: string;
	args: unknown;
	at?: string;
	/** The recorded tool result; `null` records none. Default: a successful `ok`. */
	result?: FixtureResult | null;
	/** Sent in the same assistant message as the call before it. */
	sameReply?: boolean;
}

const OK: FixtureResult = { text: "ok", isError: false };

/** Each call in its own assistant message (unless `sameReply`), its tool result recorded after that message. */
function sessionText(id: string, calls: readonly FixtureCall[]): string {
	const lines = [JSON.stringify({ type: "session", version: 3, id, timestamp: NOON, cwd: "/work/x" })];
	const replies: { at: string; calls: { call: FixtureCall; callId: string }[] }[] = [];
	for (const [index, call] of calls.entries()) {
		const entry = { call, callId: `${id}-c${index}` };
		const last = replies.at(-1);
		if (call.sameReply && last) last.calls.push(entry);
		else replies.push({ at: call.at ?? NOON, calls: [entry] });
	}
	let previous: string | null = null;
	const push = (entryId: string, at: string, message: Record<string, unknown>) => {
		lines.push(JSON.stringify({ type: "message", id: entryId, parentId: previous, timestamp: at, message }));
		previous = entryId;
	};
	for (const [index, reply] of replies.entries()) {
		push(`${id}-m${index}`, reply.at, {
			role: "assistant",
			content: reply.calls.map(({ call, callId }) => ({
				type: "toolCall",
				id: callId,
				name: call.name,
				arguments: call.args,
			})),
			timestamp: Date.parse(reply.at),
		});
		for (const { call, callId } of reply.calls) {
			const result = call.result === undefined ? OK : call.result;
			if (!result) continue;
			push(`${callId}-r`, reply.at, {
				role: "toolResult",
				toolCallId: callId,
				toolName: call.name,
				content: [{ type: "text", text: result.text }],
				isError: result.isError,
				timestamp: Date.parse(reply.at),
			});
		}
	}
	return `${lines.join("\n")}\n`;
}

function addSession(dir: string, id: string, calls: readonly FixtureCall[]): string {
	const file = path.join(dir, `${id}.jsonl`);
	fs.writeFileSync(file, sessionText(id, calls));
	return file;
}

const read = (p: string): FixtureCall => ({ name: "read", args: { path: p } });
const bash = (command: string, at?: string): FixtureCall => ({ name: "bash", args: { command }, at });
const evalJs = (code: string): FixtureCall => ({ name: "eval", args: { language: "js", code } });

interface Run {
	code: number;
	stdout: string;
	stderr: string;
	home: string;
}

async function replay(
	args: readonly string[],
	extraEnv: Record<string, string> = {},
	home = tmp("home"),
): Promise<Run> {
	const env: Record<string, string | undefined> = { ...process.env, HOME: home, ...extraEnv };
	for (const key of ["PI_CODING_AGENT_DIR", "XDG_STATE_HOME", "PI_EDIT_VARIANT"]) delete env[key];
	if (!("OMP_LOG_LEVEL" in extraEnv)) delete env.OMP_LOG_LEVEL;
	const proc = Bun.spawn(["bun", SCRIPT, ...args], { cwd: REPO_ROOT, env, stdout: "pipe", stderr: "pipe" });
	const [stdout, stderr, code] = await Promise.all([
		new Response(proc.stdout).text(),
		new Response(proc.stderr).text(),
		proc.exited,
	]);
	return { code, stdout, stderr, home };
}

const EVID = "app-qa-evidence";
const DRIVING_BEFORE_READ = "app-QA sessions with a driving call before a read of rule://ui-automation-credentials:";

/** `[calls, sessions]` printed for `<rule> <form>`. */
function counts(out: string, rule: string, form: string): [number, number] {
	const match = new RegExp(`^  ${rule} ${form}: calls=(\\d+) sessions=(\\d+)$`, "m").exec(out);
	if (!match) throw new Error(`no count line for ${rule} ${form}`);
	return [Number(match[1]), Number(match[2])];
}

function line(out: string, prefix: string): number {
	const match = new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}.*?(\\d+)$`, "m").exec(out);
	if (!match) throw new Error(`no line starting ${prefix}`);
	return Number(match[1]);
}

/** The `driving before read` entries, as `<file> call <index>`. */
function drivingBeforeRead(out: string): string[] {
	return [...out.matchAll(/^ {2}driving before read: (.*)$/gm)].map(match => match[1]).sort();
}

describe("counts", () => {
	const rules = writeRules();
	const sessions = tmp("sessions");
	const sub = path.join(sessions, "s2-parent");
	fs.mkdirSync(sub);
	// s1: ordinary calls.
	addSession(sessions, "s1", [read("src/a.ts"), bash("ls")]);
	// s2: QA reads, no driving call.
	addSession(sessions, "s2", [read(".omp/app-qa.json"), read("skill://weaver-qa"), read("skill://app-qa-drivers")]);
	// s3: an app-QA session that drives without reading the credentials rule.
	const s3 = addSession(sessions, "s3", [read("skill://weaver-qa"), bash("maestro test flow.yaml")]);
	// s5: `rg -uuuu` matches the evidence rule on the prefix `rg -u` only.
	addSession(sessions, "s5", [{ name: "grep", args: { pattern: "rg -uuuu", path: "x" } }]);
	// s6 to s11: write and edit calls the evidence rule's scope leaves out.
	addSession(sessions, "s6", [{ name: "write", args: { path: "notes/maestro.md", content: "hello" } }]);
	addSession(sessions, "s7", [{ name: "write", args: { content: "hello", path: "notes/maestro.md" } }]);
	addSession(sessions, "s8", [{ name: "write", args: { path: "notes/a.md", content: "maestro" } }]);
	addSession(sessions, "s9", [{ name: "edit", args: { path: "a.ts", old_string: "x", new_string: "maestro run" } }]);
	addSession(sessions, "s10", [{ name: "edit", args: { input: "@a.ts\n+ maestro run\n" } }]);
	addSession(sessions, "s11", [
		{ name: "edit", args: { path: "notes/maestro.md", old_string: "a", new_string: "hello" } },
	]);
	// s12: a persistence-truncated call.
	addSession(sessions, "s12", [bash(`echo ok${TRUNCATION_NOTICE}`)]);
	// A subagent session below a folder, and a file-change log that is not a session.
	addSession(sub, "F1Ios", [bash("ls")]);
	fs.writeFileSync(path.join(sub, "changes.jsonl"), '{"type":"change","path":"x"}\n');

	for (const variant of ["replace", "hashline"]) {
		test(`counts with PI_EDIT_VARIANT=${variant}`, async () => {
			const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules], {
				PI_EDIT_VARIANT: variant,
			});
			expect(run.code).toBe(0);
			const out = run.stdout;
			expect(line(out, "session files read:")).toBe(12);
			expect(line(out, "calls extracted:")).toBe(16);
			// Old evidence: s5 on a prefix only. New: the same rule, plus the truncated call of s12 in both forms.
			expect(counts(out, EVID, "old lower")).toEqual([0, 0]);
			expect(counts(out, EVID, "old upper")).toEqual([1, 1]);
			expect(counts(out, EVID, "new lower")).toEqual([1, 1]);
			expect(counts(out, EVID, "new upper")).toEqual([2, 2]);
			expect(line(out, "persistence-truncated calls")).toBe(1);
			expect(out).toContain("s12.jsonl call 0");
			expect(line(out, "sessions with a driving call:")).toBe(1);
			expect(line(out, DRIVING_BEFORE_READ)).toBe(1);
			expect(drivingBeforeRead(out)).toEqual([`${s3} call 1`]);
			expect(out).toMatch(/^duration: \d/m);
			expect(out).not.toContain("flow.yaml");
		}, 120_000);
	}

	test("worker threads give the same counts as one thread", async () => {
		const args = ["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules];
		const strip = (out: string): string =>
			out
				.split("\n")
				.filter(l => !l.startsWith("duration:"))
				.join("\n");
		const single = await replay([...args, "--workers", "0"]);
		const pooled = await replay([...args, "--workers", "2"]);
		expect(pooled.code).toBe(0);
		expect(strip(pooled.stdout)).toBe(strip(single.stdout));
		expect(counts(pooled.stdout, EVID, "old upper")).toEqual([1, 1]);
	}, 120_000);
});

describe("driving before a read of the rule", () => {
	const rules = writeRules();
	const sessions = tmp("sessions");
	// Listed: an app-QA session (QA read) whose driving call comes first; the read after it is too late.
	const late = addSession(sessions, "late", [
		read("skill://kmp-qa"),
		bash("node ~/.omp/agent/skills/app-qa-drivers/scripts/qa.mjs flow ios flows/a.yaml"),
		read("rule://ui-automation-credentials"),
	]);
	// Listed: a Maestro run alone makes the session app-QA.
	const maestro = addSession(sessions, "maestro", [bash("maestro test flows/a.yaml")]);
	// Not listed: the rule URL read whole, its result recorded, in an earlier reply.
	addSession(sessions, "rule-url", [
		read("skill://kmp-qa"),
		read("rule://ui-automation-credentials"),
		bash("maestro test flows/a.yaml"),
	]);
	// Listed: the installed rule file read first; the read tool cuts its long lines at the column cap.
	const ruleFile = addSession(sessions, "rule-file", [
		read("/Users/x/.omp/agent/rules/ui-automation-credentials.md"),
		bash("node scripts/qa.mjs preflight"),
	]);
	// Counted, not listed: browser.open only, no QA read.
	addSession(sessions, "browser", [evalJs('const tab = await browser.open({ url: "https://example.org" });')]);

	test("lists the app-QA sessions that drive first, counts every driving session, and --check passes", async () => {
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules, "--check"]);
		expect(line(run.stdout, "sessions with a driving call:")).toBe(5);
		expect(line(run.stdout, DRIVING_BEFORE_READ)).toBe(3);
		expect(drivingBeforeRead(run.stdout)).toEqual(
			[`${late} call 1`, `${maestro} call 0`, `${ruleFile} call 1`].sort(),
		);
		expect(run.code).toBe(0);
	}, 120_000);

	test("a read counts only when it completed, whole and uncut, in an earlier reply", async () => {
		const dir = tmp("sessions");
		const rule = "rule://ui-automation-credentials";
		const drive = bash("maestro test flows/a.yaml");
		const listed = [
			addSession(dir, "error", [{ ...read(rule), result: { text: "Rule not found", isError: true } }, drive]),
			// The placeholder the agent loop records for a call it never ran (createSyntheticToolResultMessage).
			addSession(dir, "aborted", [
				{ ...read(rule), result: { text: "Tool execution was aborted.", isError: true } },
				drive,
			]),
			addSession(dir, "no-result", [{ ...read(rule), result: null }, drive]),
			addSession(dir, "selector", [read(`${rule}:1-5`), drive]),
			addSession(dir, "continued", [
				{
					...read(rule),
					result: { text: "# Rule\n\n[40 more lines in file. Use rule://x:6- to continue]", isError: false },
				},
				drive,
			]),
			addSession(dir, "column-cut", [
				{
					...read(rule),
					result: { text: "# Rule\n- a long bullet…\n\n[Some lines truncated to 768 chars]", isError: false },
				},
				drive,
			]),
			addSession(dir, "same-reply", [read(rule), { ...drive, sameReply: true }]),
		];
		addSession(dir, "whole-earlier", [read(rule), drive]);
		const run = await replay(["--sessions", dir, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(run.code).toBe(0);
		expect(drivingBeforeRead(run.stdout)).toEqual(listed.map(file => `${file} call 1`).sort());
	}, 120_000);

	test("a read whose path persistence truncated proves nothing", async () => {
		// Outside the --check run: a truncated call counts as an evidence-rule load of the new rule only.
		const dir = tmp("sessions");
		const cut = addSession(dir, "cut", [
			read(`rule://ui-automation-credentials${TRUNCATION_NOTICE}`),
			bash("maestro test flows/a.yaml"),
		]);
		const run = await replay(["--sessions", dir, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(run.code).toBe(0);
		expect(drivingBeforeRead(run.stdout)).toEqual([`${cut} call 1`]);
	}, 120_000);
});

describe("streamed write without content", () => {
	test("a path the parse of a prefix closes early loads no rule: live, only raw deltas are matched then", async () => {
		// A condition that needs the closing quote right after `notes/dir`: the raw bytes `"notes/dir/a.ts"` never hold
		// it, the parse of the prefix `{"path":"notes/dir` closes it, and the write's digest is its content only.
		const rules = writeRules(withCondition('notes/dir"'));
		const sessions = tmp("sessions");
		addSession(sessions, "w", [{ name: "write", args: { path: "notes/dir/a.ts", content: "hello" } }]);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(run.code).toBe(0);
		expect(counts(run.stdout, EVID, "new upper")).toEqual([0, 0]);
	}, 120_000);
});

describe("long raw stream", () => {
	test("a match only a prefix past 4 KiB holds counts in the upper form", async () => {
		// `(?!l)` holds at the end of a prefix `…events.json` and nowhere in the whole command, whose names end `.jsonl`.
		// The first name, barred by `(?<!a)`, sets off the condition's stream past 4 KiB, so a non-final check defers
		// confirming the second name's prefix.
		const rules = writeRules(withCondition("(?<!a)evidence/events\\.json(?!l)"));
		const sessions = tmp("sessions");
		addSession(sessions, "long", [
			bash(`echo ${"x".repeat(5000)} aevidence/events.jsonl > docs/evidence/events.jsonl`),
		]);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(run.code).toBe(0);
		expect(counts(run.stdout, EVID, "new lower")).toEqual([0, 0]);
		expect(counts(run.stdout, EVID, "new upper")).toEqual([1, 1]);
	}, 120_000);
});

describe("load thresholds", () => {
	const unchanged = writeRules();
	// The new evidence rule also loads on any `mkdir`: more sessions than the old one.
	const widened = writeRules(text => text.replace("condition:\n", "condition:\n  - '\\bmkdir\\b'\n"));
	// The new evidence rule only keeps `mkdir` of an `evidence/f1` folder.
	const narrowEvidence = writeRules(text => text.replace(/^ {2}- '.*'$/m, () => "  - 'mkdir evidence/f1'"));

	function evidenceCorpus(narrow: number, wide: number): string {
		const dir = tmp("sessions");
		for (let i = 0; i < narrow; i++) addSession(dir, `f1-${i}`, [bash(`mkdir evidence/f1/run-${i}`)]);
		for (let i = 0; i < wide; i++) addSession(dir, `other-${i}`, [bash(`mkdir evidence/other-${i}`)]);
		return dir;
	}

	const run = (dir: string, rules: string): Promise<Run> =>
		replay(["--sessions", dir, ...WINDOW, "--old", OLD_REF, "--new", rules, "--check"]);

	test("evidence: the same number of sessions passes, fewer passes", async () => {
		const same = await run(evidenceCorpus(5, 5), unchanged);
		expect(counts(same.stdout, EVID, "old upper")).toEqual([10, 10]);
		expect(counts(same.stdout, EVID, "new upper")).toEqual([10, 10]);
		expect(same.code).toBe(0);
		const fewer = await run(evidenceCorpus(5, 5), narrowEvidence);
		expect(counts(fewer.stdout, EVID, "new upper")).toEqual([5, 5]);
		expect(fewer.code).toBe(0);
	}, 120_000);

	test("evidence: one more session than the old rule fails and prints both counts", async () => {
		const dir = evidenceCorpus(5, 5);
		addSession(dir, "plain-mkdir", [bash("mkdir build/out")]);
		const result = await run(dir, widened);
		expect(counts(result.stdout, EVID, "old upper")).toEqual([10, 10]);
		expect(counts(result.stdout, EVID, "new upper")).toEqual([11, 11]);
		expect(result.stdout).toContain(`acceptance ${EVID}: new upper 11 <= old upper 10`);
		expect(result.code).toBe(1);
	}, 120_000);
});

describe("window", () => {
	const rules = writeRules();

	test("both bound days count in full, the neighbouring seconds do not, whatever the machine's zone", async () => {
		const sessions = tmp("sessions");
		const at = (stamp: string): FixtureCall => bash("rg -uu token .", stamp);
		addSession(sessions, "day-before-noon", [at("2026-11-30T12:00:00Z")]);
		addSession(sessions, "last-second-before", [at("2026-11-30T23:59:59Z")]);
		addSession(sessions, "from-midnight", [at("2026-12-01T00:00:00Z")]);
		addSession(sessions, "to-last-second", [at("2026-12-03T23:59:59Z")]);
		addSession(sessions, "after-midnight", [at("2026-12-04T00:00:00Z")]);
		addSession(sessions, "day-after-noon", [at("2026-12-05T12:00:00Z")]);
		for (const zone of ["Pacific/Auckland", "America/Los_Angeles"]) {
			const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules], { TZ: zone });
			expect(run.code).toBe(0);
			expect(line(run.stdout, "session files read:")).toBe(6);
			expect(line(run.stdout, "calls extracted:")).toBe(2);
			expect(counts(run.stdout, EVID, "old lower")).toEqual([2, 2]);
			expect(counts(run.stdout, EVID, "new lower")).toEqual([2, 2]);
		}
	}, 120_000);
});

describe("session files that cannot be trusted", () => {
	const rules = writeRules();

	test("an unreadable file is named and exits 2", async () => {
		const sessions = tmp("sessions");
		addSession(sessions, "fine", [read("src/a.ts")]);
		const dead = path.join(sessions, "dead.jsonl");
		fs.symlinkSync(path.join(sessions, "gone"), dead);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(run.code).toBe(2);
		expect(run.stdout).toContain(`unreadable session file: ${dead}`);
	}, 120_000);

	test("a file holding one malformed record is named and exits 2", async () => {
		const sessions = tmp("sessions");
		const file = addSession(sessions, "broken", [read("src/a.ts")]);
		fs.appendFileSync(file, '{"type":"message","id":\n');
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(run.code).toBe(2);
		expect(run.stdout).toContain(`malformed session file (1 malformed records): ${file}`);
	}, 120_000);
});

describe("secrets", () => {
	test("a secret beside a matching token occurs in no output and no file under HOME", async () => {
		const rules = writeRules();
		const sessions = tmp("sessions");
		addSession(sessions, "secret", [
			bash(`maestro test flow.yaml ${SECRET}`),
			bash(`rg -uu ${SECRET} .`),
			{ name: "grep", args: { pattern: SECRET, path: ".", gitignore: false } },
		]);
		for (const level of [undefined, "debug"]) {
			const extra: Record<string, string> = level ? { OMP_LOG_LEVEL: level } : {};
			const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules], extra);
			expect(run.code).toBe(0);
			expect(counts(run.stdout, EVID, "old upper")[0]).toBe(2);
			expect(line(run.stdout, DRIVING_BEFORE_READ)).toBe(1);
			expect(run.stdout).not.toContain(SECRET);
			expect(run.stderr).not.toContain(SECRET);
			const leaked: string[] = [];
			const walk = (dir: string): void => {
				for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
					const full = path.join(dir, entry.name);
					if (entry.isDirectory()) walk(full);
					else if (entry.isFile() && fs.readFileSync(full).includes(SECRET)) leaked.push(full);
				}
			};
			walk(run.home);
			expect(leaked).toEqual([]);
		}
	}, 120_000);
});
