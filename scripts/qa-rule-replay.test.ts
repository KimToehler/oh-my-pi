/**
 * Contract: `qa-rule-replay.ts` counts, on recorded sessions, how often the old and new QA rules load, in the lower
 * and upper bound of design D3 (openspec change credentials-rule-scope), honours the day window, prints no argument
 * text, classifies every old credentials-rule match the new rule lost (QA-skill mention, source-file path value, or
 * unguarded), and exits 1 when the acceptance fails, 2 on a session file it cannot trust.
 *
 * If this regresses, a parser or window bug that drops sessions, or a projection that misses a prefix state, makes
 * the new rules look better than they are without any visible failure, and a lost match nobody classified hides a
 * rule that stopped loading where it must. Every count below is written by hand.
 *
 * The old rules are the ones at the commit before the change (`OLD_REF`); the new rules are written into a temporary
 * folder from the old ones, by default unchanged, or narrowed by the shipped rule's conditions 1, 5 and 16 (read from
 * the working tree), which a fixture may replace on purpose by a condition 1 or 5 of its own.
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
const ENV_SECRET = "MAESTRO_DEV_PW=crs-replay-secret";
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

/** A new rules folder: the old rules, then `edits`. */
function writeRules(edits: RuleEdits = {}): string {
	const dir = tmp("rules");
	const credentials = oldRule("ui-automation-credentials");
	fs.writeFileSync(path.join(dir, "ui-automation-credentials.md"), edits.credentials?.(credentials) ?? credentials);
	const evidence = oldRule("app-qa-evidence");
	fs.writeFileSync(path.join(dir, "app-qa-evidence.md"), edits.evidence?.(evidence) ?? evidence);
	return dir;
}

/** The text of the old conditions 1, 5 and 7 (the declared narrowed set) as the rule file holds them. */
const OLD_COND1 = "  - '(?i)\\bmaestro\\b'\n";
const OLD_COND5 = "  - '(?i)\\bapp-qa-drivers\\b'\n";
const OLD_COND7 = "  - '(?i)skill://[\\w.-]*-qa(?![\\w-])|[\\w.-]*-qa/SKILL\\.md'\n";
/** The text from a `path`, `paths` or `glob` key up to a position inside one of its string values. */
const pathValue = (keys: string): string =>
	String.raw`[{,]\s*"(?:${keys})"\s*:\s*(?:\[\s*(?:"(?:[^"\\]|\\.)*"\s*,\s*)*)?"(?:[^"\\]|\\.)*`;
/** The `SRC` of design D1 after F2 fix round 2: the exemption of a source file entry, which fix round 3 replaced by a single-entry check. */
const SRC = String.raw`(?![^"\\;,\s{}]*\.(?:ya?ml|sh|patch|diff|kts?|[cm]?[jt]s|md|py|swift)(?::[^"\\;\s{}]*)?[";,\s])`;

/** The `SRC` of design D1 before F2 wave 1: it reads past a comma or whitespace into the next entry of a path list. */
const EARLIER_SRC = String.raw`(?![^"\\;]*\.(?:ya?ml|sh|patch|diff|kts?|[cm]?[jt]s|md|py|swift)(?::[^"\\;]*)?[";])`;

/** The `SRC` of design D1 after F2 fix round 1: it reads into brace alternatives after the word. */
const ROUND1_SRC = String.raw`(?![^"\\;,\s]*\.(?:ya?ml|sh|patch|diff|kts?|[cm]?[jt]s|md|py|swift)(?::[^"\\;\s]*)?[";,\s])`;

/** Start of a path value: the `path`, `paths` or `glob` key and its colon. */
const KEY = String.raw`[{,]\s*"(?:paths?|glob)"\s*:\s*`;
/** One character of a single path entry: none of `;`, `,`, whitespace, backslash, quote, or a brace group whole. */
const ENTRY = String.raw`(?:[^"\\;,\s{}]|\{[^"\\{}]*\})`;
/** Round 3: what may follow the word of an exempt entry: the folder `word` itself, or the end of a source file with a read selector. */
const tailRound3 = (word: string): string =>
	String.raw`(?:(?<=[/"]${word})\/?"|[^"\\;,\s{}]*\.(?:ya?ml|sh|patch|diff|kts?|[cm]?[jt]s|md|py|swift)(?::[^"\\;\s{}]*)?")`;

/**
 * `pathAware` as of F2 fix round 3 (before the selector grammar): `word` everywhere except inside a complete path value that is a single entry (the whole string value of its key or
 * the first and only element of its array) ending in a source file or in the folder `word` itself.
 */
function pathAwareRound3(word: string, keys = "paths?|glob"): string {
	const pv = pathValue(keys);
	return String.raw`(?:(?<!${pv})${word}|(?<=${pv})(?=(?:[^"\\]|\\.)*")${word}(?:(?<!${KEY}(?:\[\s*)?"${ENTRY}*${word})|(?!${tailRound3(word)})|(?<=${KEY}\[\s*"${ENTRY}*${word})(?=(?:[^"\\]|\\.)*"\s*,)))`;
}

/** `pathAware` as of F2 fix round 2: any source file or folder entry exempts the whole path value, also a list. */
function pathAwareRound2(word: string, keys = "paths?|glob", src = SRC): string {
	const pv = pathValue(keys);
	return String.raw`(?:(?<!${pv})${word}|(?<=${pv})(?=(?:[^"\\]|\\.)*")(?:(?<![/";])${word}|${word}(?!\/?[";]))${src})`;
}

/** `word` everywhere except inside any path value. */
const outsidePaths = (word: string): string => String.raw`(?<!${pathValue("paths?|glob")})${word}`;

interface Narrowing {
	cond1?: string;
	cond5?: string;
}

/** The condition lines of a rule's frontmatter, each as the file holds it (`  - '…'`). */
function conditionLines(text: string): string[] {
	const start = text.indexOf("condition:\n");
	const end = text.indexOf("\nscope:");
	if (start < 0 || end < start) throw new Error("rule frontmatter has no condition list before scope");
	return text.slice(start + "condition:\n".length, end).split("\n");
}

/**
 * The narrowed conditions 1, 5 and 16 of design D1 as the shipped rule in the working tree holds them: its first
 * condition, its fifth and its last (old condition 7 is gone, so the added one is last).
 */
function shippedConditions(): { cond1: string; cond5: string; cond16: string } {
	const lines = conditionLines(
		fs.readFileSync(path.join(REPO_ROOT, RULES_DIR, "ui-automation-credentials.md"), "utf8"),
	);
	const [cond1, cond5, cond16] = [lines[0], lines[4], lines[lines.length - 1]];
	if (!cond1.includes("maestro") || !cond5.includes("app-qa-drivers") || !cond16.includes(String.raw`qa\.mjs`)) {
		throw new Error(
			"shipped credentials rule: conditions 1, 5 and 16 are not the maestro, app-qa-drivers and qa.mjs ones",
		);
	}
	return { cond1: `${cond1}\n`, cond5: `${cond5}\n`, cond16: `${cond16}\n` };
}

/**
 * The old credentials rule with conditions 1 and 5 replaced, condition 7 removed and condition 16 added, each taken
 * from the shipped rule unless `narrowing` varies condition 1 or 5 on purpose.
 */
function narrowed(text: string, narrowing: Narrowing = {}): string {
	for (const piece of [OLD_COND1, OLD_COND5, OLD_COND7]) {
		if (!text.includes(piece)) throw new Error(`old credentials rule lacks ${piece.trim()}`);
	}
	const shipped = shippedConditions();
	const cond1 = narrowing.cond1 === undefined ? shipped.cond1 : `  - '${narrowing.cond1}'\n`;
	const cond5 = narrowing.cond5 === undefined ? shipped.cond5 : `  - '${narrowing.cond5}'\n`;
	return text
		.replace(OLD_COND1, () => cond1)
		.replace(OLD_COND5, () => cond5)
		.replace(OLD_COND7, () => "")
		.replace("scope:", () => `${shipped.cond16}scope:`);
}

/** The old credentials rule without its `n`-th condition. */
function dropCondition(text: string, n: number): string {
	const start = text.indexOf("condition:\n") + "condition:\n".length;
	const end = text.indexOf("\nscope:");
	const lines = text.slice(start, end).split("\n");
	lines.splice(n - 1, 1);
	return `${text.slice(0, start)}${lines.join("\n")}${text.slice(end)}`;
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

/** `[calls, sessions]` printed for lost-match class `a` or `b`. */
function lost(out: string, cls: string): [number, number] {
	const match = new RegExp(`^  lost class ${cls} [^:]*: calls=(\\d+) sessions=(\\d+)$`, "m").exec(out);
	if (!match) throw new Error(`no count line for lost class ${cls}`);
	return [Number(match[1]), Number(match[2])];
}

const UNGUARDED = "unguarded lost matches";

describe("precheck", () => {
	test("a new credentials rule that rewrites one old alternative exits 1 before any session file is read", async () => {
		const rules = writeRules({ credentials: text => text.replace("\\bscreencapture\\b", "\\bscreencapture2\\b") });
		const sessions = tmp("sessions");
		fs.symlinkSync(path.join(sessions, "gone"), path.join(sessions, "dead.jsonl"));
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(run.code).toBe(1);
		expect(run.stdout).not.toContain("dead.jsonl");
		expect(run.stderr).toContain("condition(s) 4");
	});

	test("a new credentials rule that drops a condition outside the narrowed set exits 1 before any session file is read", async () => {
		const rules = writeRules({ credentials: text => dropCondition(narrowed(text), 2) });
		const sessions = tmp("sessions");
		fs.symlinkSync(path.join(sessions, "gone"), path.join(sessions, "dead.jsonl"));
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(run.code).toBe(1);
		expect(run.stdout).not.toContain("dead.jsonl");
		expect(run.stderr).toContain("condition(s) 2");
	});

	test("a new credentials rule without the narrowed conditions 1, 5 and 7 passes the precheck", async () => {
		const rules = writeRules({
			credentials: text => text.replace(OLD_COND1, "").replace(OLD_COND5, "").replace(OLD_COND7, ""),
		});
		const sessions = tmp("sessions");
		addSession(sessions, "s1", [read("src/a.ts")]);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(run.code).toBe(0);
		expect(run.stdout).toMatch(/narrowed old conditions .*: 1, 5, 7/);
	});
});

describe("counts", () => {
	const rules = writeRules();
	const sessions = tmp("sessions");
	const sub = path.join(sessions, "s2-parent");
	fs.mkdirSync(sub);
	// s1: ordinary calls.
	addSession(sessions, "s1", [read("src/a.ts"), bash("ls")]);
	// s2: the existence check loads no rule; the old rule loads on the QA-skill read, and the team-skill read after
	// that load is information only: it counts in the new tallies too.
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
			// Old credentials: s2 (2), s3 (2), s8, s9, s10 lower; plus s6, s7, s11 upper.
			expect(counts(out, CRED, "old lower")).toEqual([7, 5]);
			expect(counts(out, CRED, "old upper")).toEqual([10, 8]);
			// New credentials: the same rule, every call counted (s2's second read too); s12 is a truncated call.
			expect(counts(out, CRED, "new lower")).toEqual([8, 6]);
			expect(counts(out, CRED, "new upper")).toEqual([11, 9]);
			expect(counts(out, EVID, "old lower")).toEqual([0, 0]);
			expect(counts(out, EVID, "old upper")).toEqual([1, 1]);
			expect(counts(out, EVID, "new lower")).toEqual([1, 1]);
			expect(counts(out, EVID, "new upper")).toEqual([2, 2]);
			expect(out).toMatch(/\(information only, counted in the new tallies\): calls 1, sessions 1$/m);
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
		expect(counts(pooled.stdout, CRED, "old upper")).toEqual([10, 8]);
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
		const narrowedRules = writeRules({ credentials: text => narrowed(text) });
		const sessions = tmp("sessions");
		for (let i = 0; i < 3; i++) addSession(sessions, `skill${i}`, [read("skill://x-qa")]);
		addSession(sessions, "ok", [read("skill://app-qa-drivers"), bash("node qa.mjs capture out")]);
		const run = await replay([
			"--sessions",
			sessions,
			...WINDOW,
			"--old",
			OLD_REF,
			"--new",
			narrowedRules,
			"--check",
		]);
		// Old lower 4 sessions, new upper 1: only the driving position is under test.
		expect(counts(run.stdout, CRED, "old lower")).toEqual([4, 4]);
		expect(counts(run.stdout, CRED, "new upper")).toEqual([1, 1]);
		expect(line(run.stdout, "sessions with a driving call:")).toBe(1);
		expect(line(run.stdout, "sessions with a driving call before")).toBe(0);
		expect(run.code).toBe(0);
	}, 120_000);

	test("a qa.mjs preflight is a driving call, listed when the load comes after it", async () => {
		const sessions = tmp("sessions");
		const early = addSession(sessions, "pre", [bash("node qa.mjs preflight android"), read("skill://x-qa")]);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules, "--check"]);
		expect(line(run.stdout, "sessions with a driving call:")).toBe(1);
		expect(line(run.stdout, "sessions with a driving call before")).toBe(1);
		expect(run.stdout).toContain(`driving before load: ${early}`);
		expect(run.code).toBe(1);
	}, 120_000);
});

describe("load thresholds", () => {
	const unchanged = writeRules();
	const narrowedRules = writeRules({ credentials: text => narrowed(text) });
	// The new evidence rule also loads on any `mkdir`: more sessions than the old one.
	const widened = writeRules({ evidence: text => text.replace("condition:\n", "condition:\n  - '\\bmkdir\\b'\n") });
	// The new evidence rule only keeps `mkdir` of an `evidence/f1` folder.
	const narrowEvidence = writeRules({
		evidence: text => text.replace(/^  - '.*'$/m, () => "  - 'mkdir evidence/f1'"),
	});

	/** `both` sessions the old and new rule load on, `qaSkill` ones only the old one (a repository QA-skill read). */
	function credentialsCorpus(both: number, qaSkill: number): string {
		const dir = tmp("sessions");
		for (let i = 0; i < both; i++) addSession(dir, `cmd${i}`, [bash("maestro test flows/a.yaml")]);
		for (let i = 0; i < qaSkill; i++) addSession(dir, `skill${i}`, [read("skill://x-qa")]);
		return dir;
	}

	function evidenceCorpus(narrow: number, wide: number): string {
		const dir = tmp("sessions");
		for (let i = 0; i < narrow; i++) addSession(dir, `f1-${i}`, [bash(`mkdir evidence/f1/run-${i}`)]);
		for (let i = 0; i < wide; i++) addSession(dir, `other-${i}`, [bash(`mkdir evidence/other-${i}`)]);
		return dir;
	}

	const run = (dir: string, rules: string): Promise<Run> =>
		replay(["--sessions", dir, ...WINDOW, "--old", OLD_REF, "--new", rules, "--check"]);

	test("credentials: 12 of 18 (exactly two thirds) passes", async () => {
		const result = await run(credentialsCorpus(12, 6), narrowedRules);
		expect(counts(result.stdout, CRED, "old lower")).toEqual([18, 18]);
		expect(counts(result.stdout, CRED, "new upper")).toEqual([12, 12]);
		expect(line(result.stdout, UNGUARDED)).toBe(0);
		expect(result.code).toBe(0);
	}, 120_000);

	test("credentials: 13 of 18 (72 %) fails and prints both counts", async () => {
		const result = await run(credentialsCorpus(13, 5), narrowedRules);
		expect(counts(result.stdout, CRED, "old lower")).toEqual([18, 18]);
		expect(counts(result.stdout, CRED, "new upper")).toEqual([13, 13]);
		expect(result.stdout).toContain(`acceptance ${CRED}: new upper 13 <= 2/3 of old lower 18`);
		expect(result.stdout).toContain("FAIL");
		expect(result.code).toBe(1);
	}, 120_000);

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
		const result = await run(
			(() => {
				const dir = evidenceCorpus(5, 5);
				addSession(dir, "plain-mkdir", [bash("mkdir build/out")]);
				return dir;
			})(),
			widened,
		);
		expect(counts(result.stdout, EVID, "old upper")).toEqual([10, 10]);
		expect(counts(result.stdout, EVID, "new upper")).toEqual([11, 11]);
		expect(result.stdout).toContain(`acceptance ${EVID}: new upper 11 <= old upper 10`);
		expect(result.code).toBe(1);
	}, 120_000);
});

describe("narrowed credentials rule: loads and lost matches", () => {
	const rules = writeRules({ credentials: text => narrowed(text) });
	const sessions = tmp("sessions");
	// Class a: a repository QA skill only. Class b: a flow file read by its path.
	addSession(sessions, "qa-skill", [read("skill://kmp-qa")]);
	addSession(sessions, "flow-file", [read("app_kmp/maestro/meal-plan.yaml")]);
	// Both rules load.
	addSession(sessions, "maestro-cmd", [bash("maestro test flows/a.yaml")]);
	addSession(sessions, "team-skill", [read("skill://app-qa-drivers")]);
	addSession(sessions, "out-maestro", [read("/tmp/maestro-output/home.json")]);
	addSession(sessions, "out-driver", [read("/tmp/app-qa-drivers-output/home.json")]);
	// Only the new rule loads.
	addSession(sessions, "qa-mjs", [bash('node "$D/qa.mjs" flow')]);
	addSession(sessions, "wrapper", [bash("bash scripts/run_maestro.sh")]);

	test("every projected load is counted, both classes of lost match are allowed", async () => {
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules, "--check"]);
		const out = run.stdout;
		// Old: qa-skill, flow-file, maestro-cmd, team-skill, out-maestro, out-driver. New: all but those two, plus qa-mjs, wrapper.
		expect(counts(out, CRED, "old lower")).toEqual([6, 6]);
		expect(counts(out, CRED, "old upper")).toEqual([6, 6]);
		expect(counts(out, CRED, "new lower")).toEqual([6, 6]);
		expect(counts(out, CRED, "new upper")).toEqual([6, 6]);
		expect(lost(out, "a")).toEqual([1, 1]);
		expect(lost(out, "b")).toEqual([1, 1]);
		expect(line(out, UNGUARDED)).toBe(0);
		expect(line(out, "sessions with a driving call:")).toBe(2);
		expect(line(out, "sessions with a driving call before")).toBe(0);
		expect(out).not.toContain("home.json");
		expect(out).not.toContain("meal-plan");
		// The ratio of 6 to 6 sessions is the only failing check of this corpus.
		expect(out).toContain(`acceptance ${CRED}: new upper 6 <= 2/3 of old lower 6`);
		expect(run.code).toBe(1);
	}, 120_000);

	test("a read of the installed team skill by its path loads the old and the shipped narrowed rule", async () => {
		const dir = tmp("sessions");
		addSession(dir, "installed-drivers", [read("/Users/u/.omp/agent/skills/app-qa-drivers/SKILL.md")]);
		const run = await replay(["--sessions", dir, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		const out = run.stdout;
		expect(run.code).toBe(0);
		expect(counts(out, CRED, "old lower")).toEqual([1, 1]);
		expect(counts(out, CRED, "new lower")).toEqual([1, 1]);
		expect(counts(out, CRED, "new upper")).toEqual([1, 1]);
	}, 120_000);

	test("the old rule loads on the QA-skill read and the team-skill read after it loads the new one", async () => {
		const dir = tmp("sessions");
		addSession(dir, "kmp-then-drivers", [read("skill://kmp-qa"), read("skill://app-qa-drivers")]);
		const run = await replay(["--sessions", dir, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		const out = run.stdout;
		expect(run.code).toBe(0);
		expect(counts(out, CRED, "old lower")).toEqual([2, 1]);
		expect(counts(out, CRED, "new lower")).toEqual([1, 1]);
		expect(counts(out, CRED, "new upper")).toEqual([1, 1]);
		expect(out).toMatch(/\(information only, counted in the new tallies\): calls 1, sessions 1$/m);
		expect(lost(out, "a")).toEqual([1, 1]);
	}, 120_000);

	test("a new rule that exempts every path value reports both output reads as unguarded", async () => {
		const exempt = writeRules({
			credentials: text =>
				narrowed(text, {
					cond1: `(?i)${outsidePaths("maestro")}`,
					cond5: `(?i)${outsidePaths("app-qa-drivers")}`,
				}),
		});
		const dir = tmp("sessions");
		const outMaestro = addSession(dir, "out-maestro", [read("/tmp/maestro-output/home.json")]);
		const outDriver = addSession(dir, "out-driver", [read("/tmp/app-qa-drivers-output/home.json")]);
		const result = await replay(["--sessions", dir, ...WINDOW, "--old", OLD_REF, "--new", exempt, "--check"]);
		const out = result.stdout;
		expect(line(out, UNGUARDED)).toBe(2);
		expect(out).toContain(`  unguarded: ${outMaestro} call 0 tool read old conditions 1`);
		expect(out).toContain(`  unguarded: ${outDriver} call 0 tool read old conditions 5`);
		expect(out).not.toContain("home.json");
		expect(result.code).toBe(1);
	}, 120_000);

	test("a new rule whose condition 1 drops maestro in a command reports one unguarded output and no secret", async () => {
		const dropping = writeRules({
			credentials: text => narrowed(text, { cond1: `(?i)(?<!${pathValue("paths?|glob|command")})maestro` }),
		});
		const dir = tmp("sessions");
		const file = addSession(dir, "cmd", [bash(`${ENV_SECRET} maestro test flow.yaml`)]);
		for (const level of [undefined, "debug"]) {
			const extra: Record<string, string> = level ? { OMP_LOG_LEVEL: level } : {};
			const result = await replay(
				["--sessions", dir, ...WINDOW, "--old", OLD_REF, "--new", dropping, "--check"],
				extra,
			);
			expect(line(result.stdout, UNGUARDED)).toBe(1);
			expect(result.stdout).toContain(`  unguarded: ${file} call 0 tool bash old conditions 1`);
			expect(result.code).toBe(1);
			for (const text of [result.stdout, result.stderr]) {
				expect(text).not.toContain("crs-replay-secret");
				expect(text).not.toContain("MAESTRO_DEV_PW");
			}
			const leaked: string[] = [];
			const walk = (folder: string): void => {
				for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
					const full = path.join(folder, entry.name);
					if (entry.isDirectory()) walk(full);
					else if (entry.isFile() && fs.readFileSync(full).includes("crs-replay-secret")) leaked.push(full);
				}
			};
			walk(result.home);
			expect(leaked).toEqual([]);
		}
	}, 120_000);
});

describe("narrowed credentials rule: written flow file", () => {
	test("a write of a Maestro flow whose content names no driver is class b, not unguarded", async () => {
		// The old rule matches the streamed prefix `{"path":"app_kmp/maestro/meal-plan.yaml"`; the new rule exempts a
		// complete path value naming a source file, and the write's final projection is its content digest only.
		const rules = writeRules({ credentials: text => narrowed(text) });
		const sessions = tmp("sessions");
		addSession(sessions, "flow-write", [
			{
				name: "write",
				args: { path: "app_kmp/maestro/meal-plan.yaml", content: "appId: x\n---\n- tapOn: home_tab\n" },
			},
		]);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules, "--check"]);
		expect(lost(run.stdout, "b")).toEqual([1, 1]);
		expect(line(run.stdout, UNGUARDED)).toBe(0);
		expect(run.code).toBe(0);
	}, 120_000);
});

describe("narrowed credentials rule: search path lists", () => {
	// Search tools split a path value at semicolons, commas and whitespace (`packages/coding-agent/src/tools/path-utils.ts`).
	const capture: FixtureCall = {
		name: "grep",
		args: { pattern: "text", path: "/tmp/maestro-output/home.json,src/version.ts" },
	};

	test("a capture lost because another entry names a source file is unguarded", async () => {
		const rules = writeRules({
			credentials: text => narrowed(text, { cond1: `(?i)${pathAwareRound2("maestro", undefined, EARLIER_SRC)}` }),
		});
		const sessions = tmp("sessions");
		addSession(sessions, "path-list", [capture]);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules, "--check"]);
		expect(lost(run.stdout, "b")).toEqual([0, 0]);
		expect(line(run.stdout, UNGUARDED)).toBe(1);
		expect(run.code).toBe(1);
	}, 120_000);

	test("the narrowed rule still loads on that capture", async () => {
		const rules = writeRules({ credentials: text => narrowed(text) });
		const sessions = tmp("sessions");
		addSession(sessions, "path-list", [capture]);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(counts(run.stdout, CRED, "new lower")).toEqual([1, 1]);
		expect(lost(run.stdout, "b")).toEqual([0, 0]);
		expect(line(run.stdout, UNGUARDED)).toBe(0);
	}, 120_000);
});

describe("narrowed credentials rule: lists with a source file entry", () => {
	// A list is never exempt: the entry `/tmp/mobile-run/home.json` is driver output that the word in the first entry
	// guards on main.
	const capture: FixtureCall = {
		name: "grep",
		args: { pattern: "text", path: "app_kmp/maestro/a.yaml;/tmp/mobile-run/home.json" },
	};

	test("a capture lost because another entry names a source file is unguarded", async () => {
		const rules = writeRules({
			credentials: text => narrowed(text, { cond1: `(?i)${pathAwareRound2("maestro")}` }),
		});
		const sessions = tmp("sessions");
		addSession(sessions, "source-list", [capture]);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules, "--check"]);
		expect(lost(run.stdout, "b")).toEqual([0, 0]);
		expect(line(run.stdout, UNGUARDED)).toBe(1);
		expect(run.code).toBe(1);
	}, 120_000);

	test("the narrowed rule still loads on that capture", async () => {
		const rules = writeRules({ credentials: text => narrowed(text) });
		const sessions = tmp("sessions");
		addSession(sessions, "source-list", [capture]);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(counts(run.stdout, CRED, "new lower")).toEqual([1, 1]);
		expect(lost(run.stdout, "b")).toEqual([0, 0]);
		expect(line(run.stdout, UNGUARDED)).toBe(0);
	}, 120_000);
});

describe("narrowed credentials rule: read selector then another entry", () => {
	// Search tools split a comma list, so text after a selector that is not selector grammar is another entry.
	const capture: FixtureCall = {
		name: "grep",
		args: { pattern: "text", path: "app_kmp/maestro/a.yaml:1-20,/tmp/mobile-run/home.json" },
	};

	test("a capture lost because the selector suffix swallowed another entry is unguarded", async () => {
		const rules = writeRules({
			credentials: text => narrowed(text, { cond1: `(?i)${pathAwareRound3("maestro")}` }),
		});
		const sessions = tmp("sessions");
		addSession(sessions, "selector-list", [capture]);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules, "--check"]);
		expect(lost(run.stdout, "b")).toEqual([0, 0]);
		expect(line(run.stdout, UNGUARDED)).toBe(1);
		expect(run.code).toBe(1);
	}, 120_000);

	test("the narrowed rule still loads on that capture", async () => {
		const rules = writeRules({ credentials: text => narrowed(text) });
		const sessions = tmp("sessions");
		addSession(sessions, "selector-list", [capture]);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(counts(run.stdout, CRED, "new lower")).toEqual([1, 1]);
		expect(lost(run.stdout, "b")).toEqual([0, 0]);
		expect(line(run.stdout, UNGUARDED)).toBe(0);
	}, 120_000);
});

describe("narrowed credentials rule: brace alternatives", () => {
	// Brace alternatives keep their commas (`packages/coding-agent/src/utils/render-utils.ts`), so `{*.md,*.json}`
	// also selects the JSON capture.
	const capture: FixtureCall = { name: "grep", args: { pattern: "text", path: "/tmp/maestro-output/{*.md,*.json}" } };

	test("a capture lost because a brace alternative names a source extension is unguarded", async () => {
		const rules = writeRules({
			credentials: text => narrowed(text, { cond1: `(?i)${pathAwareRound2("maestro", undefined, ROUND1_SRC)}` }),
		});
		const sessions = tmp("sessions");
		addSession(sessions, "brace", [capture]);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules, "--check"]);
		expect(lost(run.stdout, "b")).toEqual([0, 0]);
		expect(line(run.stdout, UNGUARDED)).toBe(1);
		expect(run.code).toBe(1);
	}, 120_000);

	test("the narrowed rule still loads on that capture", async () => {
		const rules = writeRules({ credentials: text => narrowed(text) });
		const sessions = tmp("sessions");
		addSession(sessions, "brace", [capture]);
		const run = await replay(["--sessions", sessions, ...WINDOW, "--old", OLD_REF, "--new", rules]);
		expect(counts(run.stdout, CRED, "new lower")).toEqual([1, 1]);
		expect(lost(run.stdout, "b")).toEqual([0, 0]);
		expect(line(run.stdout, UNGUARDED)).toBe(0);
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
