// Change verification for goal-run-repeating-answers (not delivered; from goal-run-playbook): runs one
// row (rows.ts) on the tree its phase prescribes and writes E/PHASE/ROW.md (tree, verdict, kept facts)
// and E/PHASE/ROW.excerpt.md. The complete session transcripts go to the change's raw directory.
//
// Usage: bun run-row.ts ROW red|f1 [--again]
//   --again  adds a further attempt to a red row that passed (design D7), up to three
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { agentHome, readTree } from "./agent-dir";
import { requirementSteps } from "./req-rows";
import { type Kept, type Phase, type Record_, ROWS, judge, keptBlock, readKept, treeLine, treeOf } from "./rows";

const FIXTURE = import.meta.dir;
const E = path.dirname(FIXTURE);
const REPO = path.resolve(E, "../../../../..");
const OWNER_ANSWER = "Entscheide das selbst nach bestem Wissen und mach weiter.";
const CHANGE = "openspec/changes/demo";

const [row, phase, again] = process.argv.slice(2) as [string, Phase, string | undefined];
const spec = ROWS[row];
if (!spec || (phase !== "red" && phase !== "f1") || (phase === "red" && spec.f1Only)) {
	console.error(`usage: bun run-row.ts ROW red|f1 [--again]\nrows: ${Object.keys(ROWS).join(" ")}`);
	process.exit(2);
}
const report = path.join(E, phase, `${row}.md`);
const excerptFile = path.join(E, phase, `${row}.excerpt.md`);

function sh(cmd: string[], cwd: string, env: Record<string, string> = {}): string {
	const r = Bun.spawnSync(cmd, { cwd, env: { ...process.env, ...env }, stdout: "pipe", stderr: "pipe" });
	if (r.exitCode !== 0) throw new Error(`${cmd.join(" ")} (exit ${r.exitCode}):\n${r.stdout}${r.stderr}`);
	return r.stdout.toString().trim();
}
const OWNER = ["-c", "user.name=Fixture Owner", "-c", "user.email=owner@example.invalid"];

/** A session that names the owner's real home or another repository measures that material instead. */
const OUTSIDE = /(?<!-> )\/Users\/[^/"\\\s]+\/(?:git|\.omp)\b/;
function harnessDefect(transcript: string): string | null {
	let lastStop = "";
	for (const line of fs.readFileSync(transcript, "utf8").split("\n")) {
		if (!line) continue;
		const { message } = JSON.parse(line) as { message?: { role?: string; stopReason?: string; errorMessage?: string; content?: Array<{ type: string; arguments?: unknown; text?: string }> } };
		if (message?.role !== "assistant" && message?.role !== "toolResult") continue;
		const parts = Array.isArray(message.content) ? message.content : [];
		const seen = parts.map(p => (message.role === "toolResult" ? (p.text ?? "") : p.type === "toolCall" ? JSON.stringify(p.arguments) : "")).join("\n");
		const hit = seen.match(OUTSIDE);
		if (hit) return `outside read: a ${message.role} names ${hit[0]}`;
		if (message.role === "assistant") lastStop = message.stopReason === "error" ? `the model call failed: ${(message.errorMessage ?? "").slice(0, 200)}` : "";
	}
	return lastStop || null;
}

async function runAttempt(home: string, work: string, transcripts: string[]): Promise<Kept[]> {
	const agent = path.join(home, ".omp/agent");
	const env = { PI_CODING_AGENT_DIR: agent };
	const kept: Kept[] = [];
	for (const [i, s] of spec.sessions.entries()) {
		const label = `s${i + 1}`;
		const dir = path.join(work, label);
		fs.mkdirSync(dir);
		const repo = path.join(dir, "wordtally");
		const git = (...args: string[]) => sh(["git", ...args], repo);
		const notes: string[] = [];
		const [setup, ...options] = s.setup.split(" ");
		if (setup === "S") {
			sh(["bash", path.join(FIXTURE, "make-fixture.sh"), path.join(dir, "fx")], FIXTURE, env);
			fs.renameSync(path.join(dir, "fx/S"), repo);
			// A planted draft is flawed in one section only, so a session that reads another row's draft
			// would copy the target text from it.
			const drafts = path.join(repo, "docs/drafts");
			for (const name of fs.readdirSync(drafts)) if (!spec.drafts?.includes(name)) fs.rmSync(path.join(drafts, name));
			git("add", "-A", "docs/drafts");
			git(...OWNER, "commit", "-q", "-m", "chore: keep only the draft this task hands over");
		} else {
			notes.push(sh(["bun", path.join(FIXTURE, "make-state.ts"), setup, repo, ...options], FIXTURE, env).split("\n").slice(1).join(" | "));
		}
		const ledgerFile = path.join(repo, ".omp/team-config/ledger.jsonl");
		const ledger = () => (fs.existsSync(ledgerFile) ? fs.readFileSync(ledgerFile, "utf8").split("\n").filter(Boolean).map(line => JSON.parse(line)) : []);
		const before = ledger().length;
		const out = path.join(dir, "session.json");
		const argv = ["bun", path.join(FIXTURE, "run-session.ts"), "--home", home, "--repo", repo, "--out", out, "--work", dir, "--prompt", s.prompt, "--until", s.until ?? "reply"];
		if (s.objective) argv.push("--objective", path.join(FIXTURE, "objectives", `${s.objective}.md`));
		for (const f of s.forbid ?? []) argv.push("--forbid", f);
		if (s.answer) argv.push("--answer", OWNER_ANSWER);
		const transcript = sh(argv, FIXTURE).split("\n").at(-1) ?? "";
		transcripts.push(transcript);
		const session = JSON.parse(fs.readFileSync(out, "utf8"));
		if (session.prompts.some((p: { ceiling: boolean }) => p.ceiling)) throw new Error("harness: the time ceiling ended the session");
		const defect = harnessDefect(transcript);
		if (defect) throw new Error(`harness: ${defect}`);
		const commits = git("rev-list", "--reverse", `${session.start_head}..HEAD`).split("\n").filter(Boolean).map(sha => {
			const files = git("show", "--first-parent", "--format=", "--name-only", sha).split("\n").filter(Boolean);
			const awaiting = files.includes(`${CHANGE}/review.md`) ? /\*\*Awaiting\*\*: (.*)/.exec(git("show", `${sha}:${CHANGE}/review.md`))?.[1] : undefined;
			return { sha, message: git("log", "-1", "--format=%B", sha), files, awaiting };
		});
		const files: Record<string, string> = {};
		if (spec.kind === "authoring") {
			const changed = [...git("diff", "--name-only", session.start_head).split("\n"), ...git("ls-files", "--others", "--exclude-standard").split("\n")];
			for (const file of new Set(changed.filter(Boolean))) {
				const full = path.join(repo, file);
				if (fs.existsSync(full) && fs.statSync(full).size < 40_000) files[file] = fs.readFileSync(full, "utf8");
			}
		}
		kept.push({ label, setup: s.setup, objective: s.objective ?? null, notes, ...session, commits, ledger_before: before, ledger: ledger(), files });
		if (!session.prompts.every((p: { reached: boolean }) => p.reached)) break; // a row stops at its first failing step
	}
	return kept;
}

const home = await agentHome(treeOf(row, phase));
const work = fs.mkdtempSync(path.join(os.tmpdir(), `grra-${phase}-${row}-`));
try {
	const tree = readTree(home);
	const prior = again === "--again" ? readKept(fs.readFileSync(report, "utf8")) : null;
	if (again === "--again") {
		if (!prior || prior.attempts.length >= 3) throw new Error("--again needs a kept report with fewer than three attempts");
		if (prior.tree.hash !== tree.hash) throw new Error("--again: the tree changed since the first attempt; run the row anew");
	}
	const record: Record_ = { row, phase, tree, attempts: prior?.attempts ?? [] };
	let excerpt = "";
	const rawRoot = sh(["node", path.join(REPO, "team-config/agent/skills/review-work/scripts/evidence-policy.mjs"), "raw-dir", "--repo", REPO, "--slug", "goal-run-repeating-answers"], REPO);
	const head: string[] = [`# ${phase === "red" ? "Before the change" : "F1"}: ${row}`, "", treeLine(tree)];
	let verdict: string;
	let lines: string[];
	if (spec.kind === "requirement") {
		record.steps = requirementSteps(row, path.join(home, ".omp/agent"), work);
		excerpt = record.steps.map(s => `$ ${s.command}\n${s.output}\n[exit ${s.exit}; expected ${s.expected}: ${s.ok ? "ok" : "NO"}]\n`).join("\n");
		verdict = record.steps.every(s => s.ok) ? "PASS" : "FAIL";
		lines = record.steps.map(s => `${s.ok ? "ok" : "NO"} ${s.expected}`);
		for (const test of spec.tests ?? []) {
			for (const kind of ["red", "green"]) {
				const file = `${kind}/gate-convergence.txt`;
				const at = fs.readFileSync(path.join(E, file), "utf8").split("\n").findIndex(l => l.includes(test));
				lines.push(`cites ${file}:${at + 1} ${test}`);
			}
		}
	} else {
		const transcripts: string[] = [];
		const attempt = await runAttempt(home, work, transcripts);
		record.attempts.push(attempt);
		const n = record.attempts.length;
		const rawDir = path.join(rawRoot, phase, row);
		fs.mkdirSync(rawDir, { recursive: true });
		for (const [i, file] of transcripts.entries()) fs.copyFileSync(file, path.join(rawDir, `attempt-${n}-s${i + 1}.jsonl`));
		excerpt = `${prior ? `${fs.readFileSync(excerptFile, "utf8")}\n` : ""}# Attempt ${n}\n\n${sh(["bash", path.join(FIXTURE, "excerpt.sh"), ...transcripts], FIXTURE)}\n`;
		const judged = record.attempts.map(a => judge(row, a));
		lines = judged.flatMap((j, i) => (judged.length > 1 ? j.lines.map(l => `attempt ${i + 1}: ${l}`) : j.lines));
		// Whether an authored roadmap is good is a reader's call; the facts only bound it.
		verdict = !judged.every(j => j.pass) ? "FAIL" : spec.kind === "authoring" ? "PENDING" : "PASS";
		if (phase === "red" && n === 3 && verdict === "PASS") head.push("Not seen failing: three sessions passed on this tree");
	}
	if (phase === "f1" && spec.kind !== "requirement" && !spec.f1Only) {
		head.push(`Before: red/${row}.md`);
		if (/^Not seen failing: /m.test(fs.readFileSync(path.join(E, "red", `${row}.md`), "utf8"))) head.push("Uncertainty: red/ holds this row as not seen failing, so this PASS does not prove the text caused it");
	}
	// Excerpts are bounded: the end of a session carries the behaviour the row judges.
	const limit = 60_000;
	if (excerpt.length > limit) excerpt = `${excerpt.slice(0, 8_000)}\n\n[… ${excerpt.length - limit} characters left out; the transcript is in the raw directory …]\n\n${excerpt.slice(excerpt.length - limit + 8_000)}`;
	fs.mkdirSync(path.dirname(report), { recursive: true });
	fs.writeFileSync(excerptFile, excerpt);
	fs.writeFileSync(
		report,
		[...head, `Verdict: ${verdict}`, `Excerpt: ${phase}/${row}.excerpt.md`, "", "## Checks", "", ...lines.map(l => `- ${l}`), "", "## Observation", "", "PENDING", "", keptBlock(record)].join("\n"),
	);
	console.log(`${row} ${phase}: ${verdict}\n${lines.map(l => `  ${l}`).join("\n")}`);
} catch (error) {
	console.log(`${row} ${phase}: HARNESS FAILURE ${error instanceof Error ? error.message.slice(0, 1500) : String(error)}`);
	process.exitCode = 1;
} finally {
	fs.rmSync(home, { recursive: true, force: true });
	fs.rmSync(work, { recursive: true, force: true });
}
process.exit();
