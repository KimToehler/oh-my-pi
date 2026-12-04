/**
 * Contract: `qa-rule-replay.ts` counts, on recorded sessions, how often the old and new QA rules load, in the lower
 * and upper bound of design D5 (openspec change qa-rule-trigger-scope), honours the day window, prints no argument
 * text, and exits 1 when the acceptance fails, 2 on a session file it cannot trust.
 *
 * If this regresses, a parser or window bug that drops sessions, or a projection that misses a prefix state, makes
 * the new rules look better than they are without any visible failure. Every count below is written by hand.
 *
 * The old rules are the ones at the commit before the change; the new rules are written into a temporary folder
 * (the old ones minus the self-trigger branch, so the credentials rule keeps every old condition).
 */
import { afterAll, describe, expect, test } from "bun:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const SCRIPT = path.join(import.meta.dir, "qa-rule-replay.ts");
const OLD_REF = "4f2d8f1d24";
const RULES_DIR = "team-config/agent/rules";
const SELF_TRIGGER = "|\\bapp-qa\\.json\\b";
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

interface RuleEdits {
	credentials?: (text: string) => string;
	evidence?: (text: string) => string;
}

/** A new rules folder: the old rules, the credentials one without its self-trigger branch, then `edits`. */
function writeRules(edits: RuleEdits = {}): string {
	const dir = tmp("rules");
	const credentials = oldRule("ui-automation-credentials");
	if (!credentials.includes(SELF_TRIGGER)) throw new Error("old credentials rule lacks the self-trigger branch");
	const stripped = credentials.replace(SELF_TRIGGER, "");
	fs.writeFileSync(path.join(dir, "ui-automation-credentials.md"), edits.credentials?.(stripped) ?? stripped);
	const evidence = oldRule("app-qa-evidence");
	fs.writeFileSync(path.join(dir, "app-qa-evidence.md"), edits.evidence?.(evidence) ?? evidence);
	return dir;
}

interface FixtureCall {
	name: string;
	args: unknown;
	at?: string;
}

function sessionText(id: string, calls: readonly FixtureCall[]): string {
	const lines = [JSON.stringify({ type: "session", version: 3, id, timestamp: NOON, cwd: "/work/x" })];
	for (const [index, call] of calls.entries()) {
		const at = call.at ?? NOON;
		lines.push(
			JSON.stringify({
				type: "message",
				id: `${id}-m${index}`,
				parentId: index === 0 ? null : `${id}-m${index - 1}`,
				timestamp: at,
				message: {
					role: "assistant",
					content: [{ type: "toolCall", id: `${id}-c${index}`, name: call.name, arguments: call.args }],
					timestamp: Date.parse(at),
				},
			}),
		);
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

const CRED = "ui-automation-credentials";
const EVID = "app-qa-evidence";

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

const UNGUARDED = "unguarded old matches";

describe("precheck", () => {
	test("a new credentials rule that rewrites one old alternative exits 1 before any session file is read", async () => {
		const rules = writeRules({ credentials: text => text.replace("(?i)\\bmaestro\\b", "(?i)\\bmaestro2\\b") });
		const sessions = tmp("sessions");
		fs.symlinkSync(path.join(sessions, "gone"), path.join(sessions, "dead.jsonl"));
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(run.code).toBe(1);
		expect(run.stdout).not.toContain("dead.jsonl");
	});

	test("a new credentials rule without condition 1 exits 1 before any session file is read", async () => {
		const rules = writeRules({ credentials: text => text.replace("  - '(?i)\\bmaestro\\b'\n", "") });
		const sessions = tmp("sessions");
		fs.symlinkSync(path.join(sessions, "gone"), path.join(sessions, "dead.jsonl"));
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(run.code).toBe(1);
		expect(run.stderr).toContain("condition(s) 1");
	});
});

describe("counts", () => {
	const rules = writeRules();
	const sessions = tmp("sessions");
	const sub = path.join(sessions, "s2-parent");
	fs.mkdirSync(sub);
	// s1: ordinary calls.
	addSession(sessions, "s1", [read("src/a.ts"), bash("ls")]);
	// s2: the existence check loads the old rule; the two skill reads after it are counted apart.
	addSession(sessions, "s2", [read(".omp/app-qa.json"), read("skill://weaver-qa"), read("skill://app-qa-drivers")]);
	// s3: the driving call follows the load.
	addSession(sessions, "s3", [read("skill://weaver-qa"), bash("maestro test flow.yaml")]);
	// s5: `rg -uuuu` matches the evidence rule on the prefix `rg -u` only.
	addSession(sessions, "s5", [{ name: "grep", args: { pattern: "rg -uuuu", path: "x" } }]);
	// s6, s7: `maestro` only in the path, before and after the content: raw prefixes name it, the digest does not.
	addSession(sessions, "s6", [{ name: "write", args: { path: "notes/maestro.md", content: "hello" } }]);
	addSession(sessions, "s7", [{ name: "write", args: { content: "hello", path: "notes/maestro.md" } }]);
	// s8: `maestro` in the content: both forms.
	addSession(sessions, "s8", [{ name: "write", args: { path: "notes/a.md", content: "maestro" } }]);
	// s9, s10: replace-shaped and hashline-shaped edits naming `maestro` in the change.
	addSession(sessions, "s9", [{ name: "edit", args: { path: "a.ts", old_string: "x", new_string: "maestro run" } }]);
	addSession(sessions, "s10", [{ name: "edit", args: { input: "@a.ts\n+ maestro run\n" } }]);
	// s11: an edit with the same path and content split as s6: some mode projects the content only.
	addSession(sessions, "s11", [
		{ name: "edit", args: { path: "notes/maestro.md", old_string: "a", new_string: "hello" } },
	]);
	// s12: the only `maestro` was cut off by persistence truncation.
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
			// Old credentials: s2 (3), s3 (2), s8, s9, s10 lower; plus s6, s7, s11 upper.
			expect(counts(out, CRED, "old lower")).toEqual([8, 5]);
			expect(counts(out, CRED, "old upper")).toEqual([11, 8]);
			// New credentials: s2's skill reads are counted apart; s12 is a truncated call.
			expect(counts(out, CRED, "new lower")).toEqual([6, 5]);
			expect(counts(out, CRED, "new upper")).toEqual([9, 8]);
			expect(counts(out, EVID, "old lower")).toEqual([0, 0]);
			expect(counts(out, EVID, "old upper")).toEqual([1, 1]);
			expect(counts(out, EVID, "new lower")).toEqual([1, 1]);
			expect(counts(out, EVID, "new upper")).toEqual([2, 2]);
			expect(out).toMatch(/\(counted apart, excluded from new counts\): calls 2, sessions 1$/m);
			expect(line(out, "persistence-truncated calls")).toBe(1);
			expect(out).toContain("s12.jsonl call 0");
			expect(line(out, "sessions with a driving call:")).toBe(1);
			expect(line(out, "sessions with a driving call before")).toBe(0);
			expect(line(out, UNGUARDED)).toBe(0);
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
		expect(counts(pooled.stdout, CRED, "old upper")).toEqual([11, 8]);
	}, 120_000);
});

describe("streamed write without content", () => {
	test("a path the parse of a prefix closes early loads no rule: live, only raw deltas are matched then", async () => {
		// A condition that needs the closing quote right after `notes/dir`: the raw bytes `"notes/dir/a.ts"` never hold
		// it, the parse of the prefix `{"path":"notes/dir` closes it, and the write's digest is its content only.
		const rules = writeRules({ credentials: text => text.replace("condition:\n", `condition:\n  - 'notes/dir"'\n`) });
		const sessions = tmp("sessions");
		addSession(sessions, "w", [{ name: "write", args: { path: "notes/dir/a.ts", content: "hello" } }]);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(run.code).toBe(0);
		expect(counts(run.stdout, CRED, "new upper")).toEqual([0, 0]);
	}, 120_000);
});

describe("long raw stream", () => {
	test("a match only a prefix past 4 KiB holds counts in the upper form", async () => {
		// `(?!l)` holds at the end of a prefix `…events.json` and nowhere in the whole command, whose names end `.jsonl`.
		// The first name, barred by `(?<!a)`, sets off the condition's stream past 4 KiB, so a non-final check defers
		// confirming the second name's prefix.
		const rules = writeRules({
			credentials: text => text.replace("condition:\n", "condition:\n  - '(?<!a)evidence/events\\.json(?!l)'\n"),
		});
		const sessions = tmp("sessions");
		addSession(sessions, "long", [
			bash(`echo ${"x".repeat(5000)} aevidence/events.jsonl > docs/evidence/events.jsonl`),
		]);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(run.code).toBe(0);
		expect(counts(run.stdout, CRED, "new lower")).toEqual([0, 0]);
		expect(counts(run.stdout, CRED, "new upper")).toEqual([1, 1]);
	}, 120_000);
});

describe("driving call position", () => {
	const rules = writeRules();

	test("a driving call before the load fails --check and is listed; without --check it exits 0", async () => {
		const sessions = tmp("sessions");
		const early = addSession(sessions, "early", [bash("node qa.mjs capture out"), read("skill://x-qa")]);
		const args = ["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules];
		const checked = await replay([...args, "--check"]);
		expect(checked.code).toBe(1);
		expect(line(checked.stdout, "sessions with a driving call:")).toBe(1);
		expect(line(checked.stdout, "sessions with a driving call before")).toBe(1);
		expect(checked.stdout).toContain(`driving before load: ${early}`);
		expect(counts(checked.stdout, CRED, "old lower")).toEqual([1, 1]);
		expect(counts(checked.stdout, CRED, "new upper")).toEqual([1, 1]);
		const plain = await replay(args);
		expect(plain.code).toBe(0);
		expect(line(plain.stdout, "sessions with a driving call before")).toBe(1);
	}, 120_000);

	test("a truncated call before an unguarded driving call does not count as the load", async () => {
		const sessions = tmp("sessions");
		const early = addSession(sessions, "cut", [
			bash(`echo ok${TRUNCATION_NOTICE}`),
			bash("node qa.mjs capture out"),
			read("skill://x-qa"),
		]);
		const checked = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules, "--check"]);
		expect(checked.code).toBe(1);
		expect(line(checked.stdout, "persistence-truncated calls")).toBe(1);
		expect(checked.stdout).toContain(`driving before load: ${early}`);
	}, 120_000);

	test("a driving call after the load passes --check", async () => {
		const sessions = tmp("sessions");
		for (let i = 0; i < 3; i++) addSession(sessions, `skill${i}`, [read("skill://x-qa")]);
		for (let i = 0; i < 2; i++) addSession(sessions, `exists${i}`, [read(".omp/app-qa.json")]);
		addSession(sessions, "ok", [read("skill://x-qa"), bash("node qa.mjs capture out")]);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules, "--check"]);
		// Old lower 6 sessions, new upper 4 (67 %): only the driving position is under test.
		expect(counts(run.stdout, CRED, "old lower")).toEqual([6, 6]);
		expect(counts(run.stdout, CRED, "new upper")).toEqual([4, 4]);
		expect(line(run.stdout, "sessions with a driving call:")).toBe(1);
		expect(line(run.stdout, "sessions with a driving call before")).toBe(0);
		expect(run.code).toBe(0);
	}, 120_000);
});

describe("load thresholds", () => {
	const rules = writeRules({
		// The new evidence rule only keeps `mkdir` of an `evidence/f1` folder.
		evidence: text => text.replace("\\bmkdir\\b[^\\n]*\\bevidence", "\\bmkdir\\b[^\\n]*\\bevidence/f1\\b"),
	});

	function credentialsCorpus(skill: number, existence: number): string {
		const dir = tmp("sessions");
		for (let i = 0; i < skill; i++) addSession(dir, `skill${i}`, [read("skill://x-qa")]);
		for (let i = 0; i < existence; i++) addSession(dir, `exists${i}`, [read(".omp/app-qa.json")]);
		return dir;
	}

	function evidenceCorpus(narrow: number, wide: number): string {
		const dir = tmp("sessions");
		for (let i = 0; i < narrow; i++) addSession(dir, `f1-${i}`, [bash(`mkdir evidence/f1/run-${i}`)]);
		for (let i = 0; i < wide; i++) addSession(dir, `other-${i}`, [bash(`mkdir evidence/other-${i}`)]);
		return dir;
	}

	const run = (dir: string): Promise<Run> =>
		replay(["--sessions", dir, ...WINDOW, "--old", OLD_REF, "--new", rules, "--check"]);

	test("credentials: 15 of 20 (75 %) passes", async () => {
		const result = await run(credentialsCorpus(15, 5));
		expect(counts(result.stdout, CRED, "old lower")).toEqual([20, 20]);
		expect(counts(result.stdout, CRED, "new upper")).toEqual([15, 15]);
		expect(line(result.stdout, UNGUARDED)).toBe(0);
		expect(result.code).toBe(0);
	}, 120_000);

	test("credentials: 16 of 20 (80 %) fails and prints both counts", async () => {
		const result = await run(credentialsCorpus(16, 4));
		expect(counts(result.stdout, CRED, "old lower")).toEqual([20, 20]);
		expect(counts(result.stdout, CRED, "new upper")).toEqual([16, 16]);
		expect(result.stdout).toContain(`acceptance ${CRED}: new upper 16 <= 75% of old lower 20`);
		expect(result.stdout).toContain("FAIL");
		expect(result.code).toBe(1);
	}, 120_000);

	test("evidence: 5 of 10 (half) passes", async () => {
		const result = await run(evidenceCorpus(5, 5));
		expect(counts(result.stdout, EVID, "old lower")).toEqual([10, 10]);
		expect(counts(result.stdout, EVID, "new upper")).toEqual([5, 5]);
		expect(result.code).toBe(0);
	}, 120_000);

	test("evidence: 6 of 10 (60 %) fails and prints both counts", async () => {
		const result = await run(evidenceCorpus(6, 4));
		expect(counts(result.stdout, EVID, "old lower")).toEqual([10, 10]);
		expect(counts(result.stdout, EVID, "new upper")).toEqual([6, 6]);
		expect(result.stdout).toContain(`acceptance ${EVID}: new upper 6 <= 50% of old lower 10`);
		expect(result.code).toBe(1);
	}, 120_000);
});

describe("window", () => {
	const rules = writeRules();

	test("both bound days count in full, the neighbouring seconds do not, whatever the machine's zone", async () => {
		const sessions = tmp("sessions");
		const at = (stamp: string): FixtureCall => bash("maestro test f.yaml", stamp);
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
			expect(counts(run.stdout, CRED, "old lower")).toEqual([2, 2]);
			expect(counts(run.stdout, CRED, "new lower")).toEqual([2, 2]);
			expect(line(run.stdout, "sessions with a driving call:")).toBe(2);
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
			{ name: "write", args: { path: "notes/maestro.md", content: `token ${SECRET}` } },
			{ name: "edit", args: { path: "notes/maestro.md", old_string: "a", new_string: SECRET } },
		]);
		for (const level of [undefined, "debug"]) {
			const extra: Record<string, string> = level ? { OMP_LOG_LEVEL: level } : {};
			const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules], extra);
			expect(run.code).toBe(0);
			expect(counts(run.stdout, CRED, "old upper")[0]).toBe(3);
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
