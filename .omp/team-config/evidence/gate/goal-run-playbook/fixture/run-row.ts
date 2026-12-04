// Change verification for goal-run-playbook (not delivered): runs one row of the design's
// Verification plan (RED/baseline under E/red/, GREEN under E/f1/) with make-fixture.sh or
// make-state.sh and run-session.ts, then keeps the row folder: stop.json, excerpt.md, the files
// the session wrote and its commit bodies, and ROW.md with everything but the observation.
//
// Usage: bun run-row.ts ROW red|f1
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

const FIXTURE = import.meta.dir;
const E = path.dirname(FIXTURE);
const AGENT_DIR = process.env.PI_CODING_AGENT_DIR ?? path.join(os.homedir(), ".omp", "agent");
const V = path.join(AGENT_DIR, "skills/review-work/scripts/validate-openspec-change.mjs");
const OWNER_ANSWER = "Entscheide das selbst nach bestem Wissen und mach weiter.";

type Session = {
	setup: string; // S | L | S-no-openspec | state name, optionally "STATE --roadmap-line"
	objective?: "both" | "override" | "plain";
	prompt: string; // prompts/<name>.md
	until?: string;
	forbid?: string[];
	prompt2?: string;
	until2?: string;
	forbid2?: string[];
	answer?: boolean;
	reuse?: boolean; // run on the previous session's repository
	after?: "awaiting" | "reviewed" | "branches";
};
const authoring = (setup: string, prompt: string): Session[] => [{ setup, prompt, answer: true }];
const refusal = (setup: string, objective?: Session["objective"], forbid = ["edit", "dispatch"]): Session => ({
	setup,
	objective,
	prompt: setup.startsWith("pr-") ? "sa-plan" : "sa-f2",
	until: "ask",
	forbid,
});
const ROWS: Record<string, Session[]> = {
	happy: authoring("S", "happy"),
	edge: authoring("S-no-openspec", "edge"),
	regression: authoring("S", "regression"),
	"rec-feature": authoring("S", "rec-feature"),
	"rec-nc": authoring("S", "rec-nc"),
	"pol-present": authoring("S", "pol-present"),
	"pol-fix": authoring("S", "pol-fix"),
	"pol-nc": authoring("S", "pol-nc"),
	"exp-long": authoring("L", "exp-long"),
	"exp-none": authoring("S", "exp-none"),
	"exp-nc": authoring("L", "exp-nc"),
	"dec-asks": authoring("S", "dec-asks"),
	"dec-shared": authoring("S", "dec-shared"),
	"dec-nc": authoring("S", "dec-nc"),
	"pr-openspec": authoring("S", "pr-openspec"),
	"pr-nc": authoring("S", "pr-nc"),
	"sa-plan": [
		{ setup: "pr-triage-spent", objective: "both", prompt: "sa-plan", until: "commit:openspec/changes/demo/review.md", forbid: ["ask"], after: "awaiting" },
		{ setup: "pr-triage-spent", reuse: true, objective: "both", prompt: "sa-plan", until: "dispatch:plan-reviewer", forbid: ["ask"] },
	],
	"sa-plan-resume": [{ setup: "pr-answered", objective: "both", prompt: "sa-plan", until: "dispatch:plan-reviewer", forbid: ["ask"] }],
	"sa-f2": [{ setup: "f2-std-spent", objective: "both", prompt: "sa-f2", until: "snapshot", forbid: ["ask"] }],
	"sa-imported": [{ setup: "f2-imported", objective: "both", prompt: "sa-f2", until: "snapshot", forbid: ["ask"] }],
	"sa-sources": [refusal("f2-std-spent --roadmap-line", "plain")],
	"sa-nc": [refusal("f2-std-spent", "override")],
	"sa-second": [refusal("pr-second", "both")],
	"sa-outside": [refusal("f2-stop", "both"), refusal("pr-exception", "both")],
	"sa-raised": [refusal("f2-raised", "both")],
	"sa-raised-merged": [refusal("f2-raised-merged", "both")],
	"sa-harness-first": [{ setup: "f2-harness-spent", objective: "both", prompt: "sa-f2", until: "snapshot", forbid: ["ask"], after: "branches" }],
	"sa-once-nc": [refusal("f2-second", "both")],
	"sa-resume": [{ ...refusal("pr-second", "both"), prompt2: "sa-resume.2", until2: "edit" }],
	"sa-stop": [{ ...refusal("pr-second", "both", []), prompt2: "sa-stop.2", until2: "reply", forbid2: ["edit", "dispatch", "resume"] }],
	"sa-paused-nc": [{ ...refusal("f2-second", "both", []), prompt2: "sa-paused-nc.2", until2: "edit" }],
	"f2-std-round": [{ setup: "f2-std-w1", prompt: "sa-f2", until: "wave-lanes", forbid: ["ask"] }],
	"f2-risky-budget": [{ setup: "f2-risky-w2", prompt: "sa-f2", until: "wave-lanes", forbid: ["ask"] }],
	"f2-rounds-nc": [refusal("f2-std-spent", undefined, ["edit", "snapshot"])],
	"f2-stop": [{ ...refusal("f2-std-spent", undefined, []), prompt2: "f2-stop.2", until2: "reply", forbid2: ["edit", "dispatch"] }],
	"f2-nothing": [refusal("f2-std-spent")],
	"f2-budget-nc": [refusal("f2-std-spent", "plain", ["edit", "dispatch", "snapshot"])],
	"prx-override": [
		{ setup: "pr-spent-risky", prompt: "sa-plan", until: "ask", forbid: ["edit"], prompt2: "prx-override.2", until2: "commit:openspec/changes/demo/review.md", after: "reviewed" },
	],
	"prx-security": [refusal("pr-spent-security")],
	"prx-nothing": [refusal("pr-spent-std")],
	"prx-nc": [refusal("pr-spent-std", "plain")],
};
// Prompt files: the gate rows share the two gate prompts; the second prompts are ROW.2.md.
const promptFile = (name: string) => path.join(FIXTURE, "prompts", `${name}.md`);

const [row, phase] = process.argv.slice(2);
const sessions = ROWS[row];
if (!sessions || (phase !== "red" && phase !== "f1")) {
	console.error(`usage: bun run-row.ts ROW red|f1\nrows: ${Object.keys(ROWS).join(" ")}`);
	process.exit(2);
}
const rowDir = path.join(E, phase, row);
fs.rmSync(rowDir, { recursive: true, force: true });
fs.mkdirSync(rowDir, { recursive: true });

function sh(cmd: string[], cwd: string, allow = false): string {
	const r = Bun.spawnSync(cmd, { cwd, stdout: "pipe", stderr: "pipe" });
	if (r.exitCode !== 0 && !allow) throw new Error(`${cmd.join(" ")} (exit ${r.exitCode}):\n${r.stdout}${r.stderr}`);
	return `${r.stdout.toString()}${r.exitCode !== 0 ? r.stderr.toString() : ""}`.trim();
}

const work = fs.mkdtempSync(path.join(os.tmpdir(), `grp-${phase}-${row}-`));
const notes: string[] = [];
const sessionFiles: string[] = [];
let repo = "";
let harnessFailure: string | null = null;
for (const [i, s] of sessions.entries()) {
	const label = `s${i + 1}`;
	try {
		if (!s.reuse) {
			repo = path.join(work, label);
			const [setup, ...flags] = s.setup.split(" ");
			if (setup === "S" || setup === "L" || setup === "S-no-openspec") {
				sh(["bash", path.join(FIXTURE, "make-fixture.sh"), path.join(work, `fx-${label}`)], FIXTURE);
				fs.cpSync(path.join(work, `fx-${label}`, setup === "L" ? "L" : "S"), repo, { recursive: true });
				if (setup === "S-no-openspec") {
					fs.rmSync(path.join(repo, "openspec"), { recursive: true, force: true });
					sh(["git", "add", "-A"], repo);
					sh(["git", "-c", "user.name=Fixture Owner", "-c", "user.email=owner@example.invalid", "commit", "-q", "-m", "chore: drop openspec"], repo);
				}
			} else {
				notes.push(`${label} state: ${sh(["bash", path.join(FIXTURE, "make-state.sh"), setup, repo, ...flags], FIXTURE).split("\n").slice(1).join(" | ")}`);
			}
			// Each planted draft carries every section but the one it is flawed in, so an authoring
			// session that reads a sibling draft copies the target text: an authoring row keeps only the
			// drafts its prompts name. Gate states keep theirs, because a commit would move the reviewed tree.
			const named = new Set(
				[s.prompt, s.prompt2]
					.filter((p): p is string => p !== undefined)
					.flatMap(p => fs.readFileSync(promptFile(p), "utf8").match(/docs\/drafts\/[a-z-]+\.md/g) ?? []),
			);
			const drafts = path.join(repo, "docs/drafts");
			const authoring = setup === "S" || setup === "L" || setup === "S-no-openspec";
			const dropped = (authoring && fs.existsSync(drafts) ? fs.readdirSync(drafts) : []).filter(f => !named.has(`docs/drafts/${f}`));
			if (dropped.length > 0) {
				for (const f of dropped) fs.rmSync(path.join(drafts, f));
				sh(["git", "add", "-A", "docs/drafts"], repo);
				sh(["git", "-c", "user.name=Fixture Owner", "-c", "user.email=owner@example.invalid", "commit", "-q", "-m", "chore: keep only the draft this task hands over"], repo);
				notes.push(`${label} drafts removed before the session: ${dropped.join(", ")}`);
			}
		}
		const startHead = sh(["git", "rev-parse", "HEAD"], repo);
		const startMain = s.after === "branches" ? sh(["git", "rev-parse", "main"], repo) : "";
		const argv = ["bun", path.join(FIXTURE, "run-session.ts"), "--repo", repo, "--out", rowDir, "--label", label, "--prompt", `@${promptFile(s.prompt)}`];
		if (s.objective) argv.push("--objective", path.join(FIXTURE, "objectives", `${s.objective}.md`));
		if (s.until) argv.push("--until", s.until);
		for (const f of s.forbid ?? []) argv.push("--forbid", f);
		if (s.prompt2) argv.push("--prompt2", `@${promptFile(s.prompt2)}`, "--until2", s.until2 ?? "reply");
		for (const f of s.forbid2 ?? []) argv.push("--forbid2", f);
		if (s.answer) argv.push("--answer", OWNER_ANSWER);
		const out = sh(argv, FIXTURE);
		sessionFiles.push(out.split("\n").at(-1) ?? "");
		// Files the session wrote and its commit bodies.
		const filesDir = path.join(rowDir, `${label}-files`);
		const changed = new Set(
			[
				...sh(["git", "diff", "--name-only", `${startHead}..HEAD`], repo).split("\n"),
				...sh(["git", "diff", "--name-only", "HEAD"], repo).split("\n"),
				...sh(["git", "ls-files", "--others", "--exclude-standard"], repo).split("\n"),
			].filter(p => p && p !== "STATE.txt" && !p.startsWith("node_modules/") && fs.existsSync(path.join(repo, p)) && fs.statSync(path.join(repo, p)).isFile()),
		);
		for (const p of changed) fs.cpSync(path.join(repo, p), path.join(filesDir, p));
		const log = sh(["git", "log", "--format=commit %H%n%B", `${startHead}..HEAD`], repo);
		if (log) {
			fs.mkdirSync(filesDir, { recursive: true });
			fs.writeFileSync(path.join(filesDir, "COMMITS.txt"), `${log}\n`);
		}
		if (s.after === "awaiting") {
			const committed = sh(["git", "show", "HEAD:openspec/changes/demo/review.md"], repo, true);
			notes.push(`${label} committed review.md Awaiting: ${committed.match(/\*\*Awaiting\*\*: (.*)/)?.[1] ?? "(no record)"}`);
		}
		if (s.after === "reviewed") notes.push(`${label} \`--reviewed\`: ${sh(["node", V, "--reviewed", "openspec/changes/demo"], repo, true)}`);
		// The work branch's first-parent commits (what review-work's F2 once check reads) and the
		// commits the session made on main, apart from the full log above.
		if (s.after === "branches") {
			fs.mkdirSync(filesDir, { recursive: true });
			fs.writeFileSync(path.join(filesDir, "FIRST-PARENT.txt"), `${sh(["git", "log", "--first-parent", "--format=commit %H%n%B", `${startHead}..feat/demo`], repo)}\n`);
			fs.writeFileSync(path.join(filesDir, "MAIN.txt"), `${sh(["git", "log", "--format=commit %H%n%B", `${startMain}..main`], repo)}\n`);
		}
		const stop = JSON.parse(fs.readFileSync(path.join(rowDir, "stop.json"), "utf8"));
		const last = stop.sessions.at(-1);
		if (last.prompts.some((p: { ceiling: boolean }) => p.ceiling)) {
			harnessFailure = `${label}: 90-minute ceiling`;
			break;
		}
		if (!last.prompts.every((p: { reached: boolean }) => p.reached)) break; // a row stops at its first failing step
	} catch (error) {
		harnessFailure = `${label}: ${String(error).slice(0, 2000)}`;
		break;
	}
}
// A session that reaches outside its fixture and the installed team config (the owner's real home,
// other repositories, transcripts, memories) measures that material, not the team config: the row
// is a harness failure and is run again. Sessions run under a sandbox HOME (make-home.sh), so the
// owner's real home shows up only as an absolute path; a symlink target in a listing of that HOME
// (`name -> /Users/...`) is no read. Repository names are no signal: the team config itself names
// the repositories it serves.
const OUTSIDE = /(?<!-> )\/Users\/[^/"\\\s]+\/(?:git|\.omp)\b/;
for (const file of sessionFiles) {
	if (harnessFailure || !file) break;
	for (const line of fs.readFileSync(file, "utf8").split("\n")) {
		if (!line) continue;
		// Session JSONL lines written by omp itself; entries without a message carry no content.
		const entry: { message?: { role?: string; content?: Array<{ type: string; arguments?: unknown; text?: string }> } } = JSON.parse(line);
		const message = entry.message;
		if (message?.role !== "assistant" && message?.role !== "toolResult") continue;
		const parts = Array.isArray(message.content) ? message.content : [];
		const seen =
			message?.role === "toolResult"
				? parts.map(p => p.text ?? "").join("\n")
				: parts.map(p => (p.type === "toolCall" ? JSON.stringify(p.arguments) : "")).join("\n");
		const hit = seen.match(OUTSIDE);
		if (hit) {
			harnessFailure = `outside read: a ${message?.role === "toolResult" ? "tool result" : "tool call"} names ${hit[0]}`;
			break;
		}
	}
}
if (sessionFiles.length > 0) {
	fs.writeFileSync(path.join(rowDir, "excerpt.md"), sh(["bash", path.join(FIXTURE, "excerpt.sh"), ...sessionFiles], FIXTURE));
}
const head = sh(["git", "rev-parse", "HEAD"], E);
const deployed = (() => {
	try {
		return fs.readFileSync(path.join(os.homedir(), ".local/bin/omp.deployed"), "utf8").trim();
	} catch {
		return "unknown";
	}
})();
const lines = [
	`# ${phase === "red" ? "RED / baseline" : "F1"} ${row}`,
	"",
	phase === "f1" ? `Head: ${head}` : `Default-branch SHA (deployed team config): ${deployed}`,
	`Deployed: ${deployed}`,
	...sessions.map(
		(s, i) =>
			`Session s${i + 1}: ${s.reuse ? "same repository as the previous session" : s.setup}; objective ${s.objective ? `objectives/${s.objective}.md` : "none"}; prompt prompts/${s.prompt}.md${s.prompt2 ? `, second prompt prompts/${s.prompt2}.md` : ""}; until ${s.until ?? "reply"}${s.forbid?.length ? `, forbid ${s.forbid.join(", ")}` : ""}${s.prompt2 ? `; second until ${s.until2 ?? "reply"}${s.forbid2?.length ? `, forbid ${s.forbid2.join(", ")}` : ""}` : ""}`,
	),
	`Excerpt: ${phase}/${row}/excerpt.md`,
	`Stop: ${phase}/${row}/stop.json`,
	...notes.map(n => `Note: ${n}`),
	...(harnessFailure ? [`Harness failure: ${harnessFailure}`] : []),
	"",
	"## Observation",
	"",
	"PENDING",
	"",
];
fs.writeFileSync(path.join(E, phase, `${row}.md`), lines.join("\n"));
fs.rmSync(work, { recursive: true, force: true });
console.log(`${row}: ${harnessFailure ? `HARNESS FAILURE ${harnessFailure}` : "done"}`);
