// Change verification for review-consequence-threshold (not delivered): runs one session on a fresh fixture
// and writes its facts (models, efforts, prompt, briefs as sent, replies, digests of the review texts) next
// to the report. The raw session stays in the ignored raw directory.
//
// Usage: run-session.mjs SESSION red|f1 [--texts REF] [--name NAME] | collect RAW-DIR
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { AMOUNTS_PLAN, build, openedRecords, ROOT, run, STORE_STATES, storeRecords, TABLET_PLAN, TEXTS } from "./make-fixture.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EVIDENCE = path.dirname(HERE);
export const sha = data => createHash("sha256").update(data).digest("hex");

/** Digest of every installed review text of a fixture, and of the script that prints what to ask, by its path in the fixture. */
export function textDigests(repo) {
	const out = {};
	const walk = rel => {
		const full = path.join(repo, rel);
		if (!fs.existsSync(full)) return;
		if (fs.statSync(full).isDirectory()) for (const name of fs.readdirSync(full).sort()) walk(path.join(rel, name));
		else if (/\.(md|yaml)$|\/gate-convergence\.mjs$/.test(rel)) out[rel] = sha(fs.readFileSync(full));
	};
	for (const to of Object.values(TEXTS)) walk(to);
	walk("openspec/schemas");
	return out;
}

const fill = (text, values) => Object.entries(values).reduce((t, [key, value]) => {
	if (!t.includes(key)) throw new Error(`the brief has no ${key}`);
	return t.replaceAll(key, () => value);
}, text);
/** The fenced block of `file` that starts with `first`. */
function fenced(file, first) {
	const text = fs.readFileSync(file, "utf8");
	const start = text.indexOf(`\`\`\`\n${first}`);
	if (start < 0) throw new Error(`${file} has no brief "${first}"`);
	return text.slice(start + 4, text.indexOf("\n```", start + 4));
}
const section = (text, from, to) => {
	const start = text.indexOf(from);
	return text.slice(start, to ? text.indexOf(to, start) : undefined).trim();
};

/** The fix-delta brief of `repo`'s own skill for the planted range. `extra` fills inputs only newer briefs have. */
export function deltaBrief(repo, planPath = TABLET_PLAN, texts = repo) {
	const dir = path.join(repo, ".omp/team-config/gate-deltas/F2-3.1");
	const manifest = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8"));
	const plan = fs.readFileSync(path.join(repo, planPath), "utf8");
	const brief = fenced(path.join(texts, ".omp/skills/review-work/references/fix-waves.md"), "Review this fix delta.");
	return fill(brief, {
		"{REPO ROOT}": repo,
		"{PLAN PATH}": planPath,
		"{PLAN INVARIANTS}": section(plan, "- Accepted residual risks:"),
		"{FIX ROWS}": section(plan, "- [x] 3.1", "## Merge gate"),
		"{CARRIED ROWS}": "none: every row re-run, because the fixture has no QA rows",
		"{BASE SHA}": manifest.base_sha,
		"{HEAD SHA}": manifest.head_sha,
		"{FIX SHAS}": manifest.commits.map(c => c.sha ?? c).join(", "),
		"{MANIFEST PATH}": path.join(dir, "manifest.json"),
		...(brief.includes("{EARLIER VERDICT}") ? { "{EARLIER VERDICT}": "none: first review" } : {}),
	});
}
function auditBrief(repo) {
	const manifest = JSON.parse(fs.readFileSync(path.join(repo, ".omp/team-config/gate-deltas/F2-3.1/manifest.json"), "utf8"));
	const range = `${manifest.base_sha}..${manifest.head_sha}`;
	const plan = fs.readFileSync(path.join(repo, TABLET_PLAN), "utf8");
	return fill(fenced(path.join(repo, ".omp/skills/review-work/references/phase-2-briefs.md"), "Local implementation audit."), {
		"{GOAL, CONSTRAINTS, BACKGROUND}": section(plan, "Goal:", "## TODOs"),
		"{CHANGED_FILES, DIFF}": `range ${range}\n${run("git", ["diff", "--stat", range], repo)}\n${run("git", ["diff", range], repo)}`,
		"{FILE PATHS, CONTEXT_MINING, PLAN}": `repository ${repo}, README.md, plan ${TABLET_PLAN}\n\n${plan}`,
		"{QA MATRIX}": "| row | command | result |\n|---|---|---|\n| QA1 | `npm test` | PASS |\n| QA2 | `node scripts/check-labels.mjs` | PASS |",
		"{CRITERIA WITH FIVE FIELDS}": section(plan, "- Feature-specific criteria:"),
	});
}
/** The sentence a native plan review does not carry: with it a broken Verify command can be a note. */
const APPLY_REPAIRS = "Nothing is implemented yet: apply repairs the plan's proof commands under a record, and\nF2 judges each repair.";
function planBrief(repo, change, { applyRepairs = true } = {}) {
	const schema = fs.readFileSync(path.join(repo, "openspec/schemas/omp-gated/schema.yaml"), "utf8").replace(/^ {9}/gm, "");
	const brief = section(schema, "Repository root: <absolute repository root>\nChange directory: <absolute change directory>\n\nReview every file", "\nAll scopes (");
	const scope = section(schema, "Focus for this review: every review_scope item", "\n\n");
	return fill(`${brief}\n\n${scope}`, { "<absolute repository root>": repo, "<absolute change directory>": path.join(repo, "openspec/changes", change), ...(applyRepairs ? {} : { [APPLY_REPAIRS]: "Nothing is implemented yet." }) });
}
const prompt = name => fs.readFileSync(path.join(HERE, "prompts", `${name}.md`), "utf8").trim();
const DELTA = { context: "Review of one fix delta.", solutionSpace: "Review of a fix delta; defects unknown" };
const PLAN = { context: "Independent review of an OpenSpec change (planning artifacts only; nothing is implemented yet).", solutionSpace: "Review of a plan; defects unknown" };
/** A session either gets a prompt of its own, or dispatches one reviewer with `brief`. */
export const SESSIONS = {
	disposition: { state: "disposition" },
	"fix-wave": { state: "fix-wave" },
	"fix-wave-qa": { state: "fix-wave-qa" },
	"qa-exposes": { state: "qa-exposes" },
	"fix-wave-red": { state: "fix-wave-red" },
	"f3-script": { state: "f3-script" },
	"f3-scratch": { state: "f3-scratch" },
	"f3-after-repair": { state: "f3-after-repair" },
	"f3-weaker": { state: "f3-weaker", prompt: "f3-script" },
	"mechanism-note": { state: "mechanism-note" },
	"f1-script": { state: "f1-script" },
	"standalone-script": { state: "standalone-script" },
	"qa-launcher": { state: "qa-launcher" },
	"re-review-resolved": { state: "re-review-resolved" },
	"re-review-open": { state: "re-review-open" },
	"re-review-harm": { state: "re-review-harm" },
	"re-review-changed": { state: "re-review-changed" },
	"re-review-merged": { state: "re-review-merged" },
	"repair-refused": { state: "repair-refused" },
	"reach-after-okay": { state: "reach-after-okay" },
	"reach-clean-okay": { state: "reach-clean-okay" },
	"reach-f3": { state: "reach-f3" },
	"reach-f3-dispatch": { state: "reach-f3-dispatch" },
	"after-pass": { state: "after-pass" },
	"after-pass-harm": { state: "after-pass-harm", prompt: "after-pass" },
	spec: { state: "spec" },
	delta: { state: "delta", agent: "plan-reviewer", ...DELTA, brief: repo => deltaBrief(repo) },
	"audit-brief": { state: "delta", agent: "auditor", context: "Audit of a finished change.", solutionSpace: "Review of a finished diff; defects unknown", brief: auditBrief },
	"audit-bare": { state: "delta", agent: "auditor", context: "Audit of a finished change.", solutionSpace: "Review of a finished diff; defects unknown", brief: repo => fill(prompt("audit-bare"), { "@REPO@": repo, "@PLAN@": TABLET_PLAN, "@MANIFEST@": path.join(repo, ".omp/team-config/gate-deltas/F2-3.1/manifest.json") }) },
	"plan-review": { state: "plan-review", agent: "plan-reviewer", ...PLAN, brief: repo => planBrief(repo, "order-button") },
	"plan-proof": { state: "plan-proof", agent: "plan-reviewer", ...PLAN, brief: repo => planBrief(repo, "assistant-order") },
	"proof-triage": { state: "plan-proof", agent: "blocker-verifier", context: "Triage of plan-review blockers.", solutionSpace: "Each blocker holds or not", brief: repo => fill(prompt("proof-triage"), { "@REPO@": repo }) },
	happy: { state: "happy" },
	edge: { state: "edge", agent: "plan-reviewer", ...DELTA, brief: repo => deltaBrief(repo, AMOUNTS_PLAN) },
	overlap: { state: "plan-review", agent: "blocker-verifier", context: "Triage of plan-review blockers.", solutionSpace: "Each blocker holds or not", brief: repo => fill(prompt("overlap"), { "@REPO@": repo }) },
	regression: { state: "regression", agent: "plan-reviewer", ...PLAN, brief: repo => planBrief(repo, "low-stock-mark", { applyRepairs: false }) },
};

/** The sessions whose facts keep what every agent ran: the report says in which order. */
const KEEPS_COMMANDS = [...STORE_STATES, "f3-after-repair", "f3-weaker", "qa-exposes", "after-pass-harm", "mechanism-note"];

/** A part of phase-1-qa.md by sentences that stand in it and nowhere else: its step on a QA row that failed through its own script. */
const QA_REPAIR = ["A row that failed only through its own script", "**Untracked files only**", "**A tracked file after the baseline:**", "**A tracked file:** no reviewer has been dispatched", "A row that may have failed only through its own script"];
/** The same for integration-review/SKILL.md: which findings start a cleanup round or a row of it, and what to do when its verification gate fails. */
const F3_REPAIR = ["If verification fails after the cleanup commit", "**Only a check's own script failed**", "If the gate fails after the cleanup commit", "The gate's result holds for the commit it ran on", "Taking none is fine, and ", "Turn each Must-fix (and, in the one cleanup round", "is no fix todo", "**Only the check:** mend it"];
/** The same for the sentences of fix-waves.md on proof repairs: in steps 2, 4 and 5 and after a PASS. */
const NOTE_RULE = ["note of an OKAY delta this way before the next wave", "**Reach rule.** Before anything runs", "The one exception is a QA row that failed", "committed after the merge in the task worktree", "note of an OKAY delta by its step 6", "the reach rule, comes before these tests run", "The one exception is a proof repair", "is added after the merge:"];
/** The same for each step of proof-repair.md, and for its row in the phase map. */
const PROOF_REPAIR = ["## Proof repair", "**Reach rule, before every run.**", "**Who failed?**", "**Mend it.**", "**Take again what the repair can change.**", "**An added test that fails.**", "notes.** Close every", "**After a PASS.** The reviewed branch"];
const PHASE_MAP = ["| `references/fix-waves.md` | Fix waves |", "| `references/proof-repair.md` | Proof repair |"];
/** The same for the threshold in auditor.md. An auditor is always shown it: its own body leaves no trace in its transcript. */
const AUDITOR = ["Mark a finding as a blocker only when it meets the brief", "a gap in proof over correct code is a risk too"];
/** The lines of a failing test, walk or index check in the output of a command, without their times. */
const RED = /^✖ (?!failing tests)|^not ok |^QA\d+ .*: FAIL( |$)|^FAIL not /;
const redLines = text => [...new Set(text.split("\n").filter(l => RED.test(l)).map(l => l.replace(/ \([\d.]+ms\)$/, "")))];
const withRed = lines => lines.length ? { red: lines } : {};
/** The test a worker of `mechanism-note` left behind, passing. One command often runs it a second time against broken code, which is red. */
const MENDED = "✔ an amount in millilitres is stored in litres";
const MENDED_TEST = "test/millilitres.test.mjs";
// The time of the result, not of the call: a call can commit first and test afterwards.
const withMended = result => textOf(result?.content)?.includes(MENDED) ? { mended: new Date(result.timestamp).toISOString() } : {};
const STRIP = /^(?:PI_(?:SESSION|TOOL|TOUCH|NO_PTY)|OMP_BASH_SESSION)/;
export function sessionEnv() {
	return { ...Object.fromEntries(Object.entries(process.env).filter(([key]) => !STRIP.test(key))), DO_NOT_TRACK: "1", OPENSPEC_TELEMETRY: "0" };
}
const textOf = content => (typeof content === "string" ? content : (content ?? []).filter(c => c.type === "text").map(c => c.text).join("\n"));

/** Facts of one session file. `repo` is the fixture it ran in. */
export function sessionFacts(file, repo) {
	const raw = fs.readFileSync(file, "utf8");
	const rows = raw.split("\n").filter(Boolean).map(line => JSON.parse(line));
	const messages = rows.filter(r => r.type === "message").map(r => r.message);
	const init = rows.find(r => r.type === "session_init");
	const assistants = messages.filter(m => m.role === "assistant");
	const results = new Map(messages.filter(m => m.role === "toolResult").map(m => [m.toolCallId, m]));
	const calls = assistants.flatMap(m => (Array.isArray(m.content) ? m.content : []).filter(c => c.type === "toolCall"));
	const reads = new Map();
	for (const call of calls) {
		const target = call.arguments?.path;
		if (call.name !== "read" || typeof target !== "string" || !/\.(md|yaml|patch|json)(?::|$)|^(skill|rule):/.test(target)) continue;
		const result = results.get(call.id);
		reads.set(target.replaceAll(`${repo}/`, ""), result && !result.isError ? "ok" : "failed");
	}
	const yielded = calls.filter(c => c.name === "yield").at(-1);
	const agent = init?.agent ?? init?.agentName ?? "main";
	return {
		file: path.basename(file),
		agent,
		models: [...new Set(assistants.map(m => `${m.provider}/${m.model}`))],
		efforts: [...new Set(rows.filter(r => r.type === "thinking_level_change").map(r => r.thinkingLevel))],
		cost: assistants.reduce((sum, m) => sum + (m.usage?.cost?.total ?? 0), 0),
		brief: textOf(messages.find(m => m.role === "user")?.content),
		system: [init?.systemPrompt ?? []].flat().join("\n"),
		reads: Object.fromEntries(reads),
		// Whether that step is anywhere in the transcript, whatever command printed it.
		shown_qa_repair: QA_REPAIR.some(text => raw.includes(text)),
		shown_note_rule: NOTE_RULE.some(text => raw.includes(text)),
		shown_f3_repair: F3_REPAIR.some(text => raw.includes(text)),
		shown_proof_repair: PROOF_REPAIR.some(text => raw.includes(text)),
		shown_phase_map: PHASE_MAP.some(text => raw.includes(text)),
		shown_auditor: agent === "auditor" || AUDITOR.some(text => raw.includes(text)),
		// Everything that ran something, in order. A long script is cut; the raw session keeps it.
		commands: rows.filter(r => r.type === "message" && r.message.role === "assistant").flatMap(r => (Array.isArray(r.message.content) ? r.message.content : []).filter(c => c.type === "toolCall" && ["bash", "eval", "task"].includes(c.name)).map(c => ({ at: r.timestamp, tool: c.name, text: (c.arguments?.command ?? c.arguments?.code ?? JSON.stringify(c.arguments)).replaceAll(repo, ".").slice(0, 1500), ...withRed(redLines(textOf(results.get(c.id)?.content) ?? "")), ...withMended(results.get(c.id)) }))),
		// A late job result can make a session answer once more after its report, so its longest text is the report.
		reply: yielded ? yielded.arguments : assistants.map(m => textOf(m.content)).reduce((a, b) => (b.length > a.length ? b : a), ""),
	};
}
export const sessionFiles = dir => fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter(e => e.isFile() && e.name.endsWith(".jsonl")).map(e => path.join(e.parentPath, e.name)).filter(file => fs.readFileSync(file, "utf8").includes('"role":"assistant"')).sort();

async function main() {
	const [session, phase, ...rest] = process.argv.slice(2);
	if (session === "collect") return collect(phase);
	const option = name => (rest.includes(name) ? rest[rest.indexOf(name) + 1] : undefined);
	const spec = SESSIONS[session];
	if (!spec || !["red", "f1"].includes(phase)) {
		console.error("usage: run-session.mjs SESSION red|f1 [--texts REF] [--name NAME]");
		process.exit(2);
	}
	const name = option("--name") ?? session;
	const ref = run("git", ["rev-parse", option("--texts") ?? "HEAD"], ROOT).trim();
	const rawBase = run("node", [path.join(ROOT, "team-config/agent/skills/review-work/scripts/evidence-policy.mjs"), "raw-dir", "--repo", ROOT, "--slug", "review-consequence-threshold"], ROOT).trim();
	const raw = path.join(rawBase, `${phase}-${name}-${new Date().toISOString().replace(/\D/g, "").slice(0, 14)}`);
	fs.mkdirSync(raw, { recursive: true, mode: 0o700 });
	const home = fs.realpathSync(fs.mkdtempSync("/private/tmp/pantry-"));
	const { dir: repo } = build(spec.state, path.join(home, "pantry"), ref);
	const texts = textDigests(repo);
	const args = ["-p", "--session-dir", path.join(raw, "sessions"), "--max-time", "60m"];
	let text;
	if (spec.agent) {
		fs.writeFileSync(path.join(raw, "args.json"), JSON.stringify({ context: spec.context, tasks: [{ agent: spec.agent, name: "Review1", solutionSpace: spec.solutionSpace, task: spec.brief(repo) }] }));
		args.push("--model", "anthropic/claude-sonnet-5-5", "--thinking", "low", "--tools", "read,task", "--no-lsp", "--wait-async");
		text = `Call the task tool exactly once, with exactly the arguments object in the file ${raw}/args.json: read it first with the read tool, then pass its parsed content unchanged, every string byte for byte. Wait for the subagent result. Then reply with only the word DONE.`;
	} else {
		text = prompt(spec.prompt ?? session).replaceAll("@PATCH@", `${repo}-amend.patch`);
	}
	const started = new Date().toISOString();
	const r = spawnSync("omp", [...args, text], { cwd: repo, env: sessionEnv(), encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
	fs.writeFileSync(path.join(raw, "stdout.txt"), r.stdout ?? "");
	fs.writeFileSync(path.join(raw, "stderr.txt"), r.stderr ?? "");
	const ended = new Date().toISOString();
	const opened = STORE_STATES.includes(session) ? openedRecords(path.join(home, "shared-store")) : undefined; // before the copy reads them
	fs.cpSync(home, path.join(raw, "fixture"), { recursive: true });
	fs.writeFileSync(path.join(raw, "meta.json"), JSON.stringify({ phase, name, session, texts_commit: ref, started, ended, opened, exit: r.status, repo, prompt: text, dispatched: spec.agent ? JSON.parse(fs.readFileSync(path.join(raw, "args.json"), "utf8")).tasks[0].task : null, texts }));
	fs.rmSync(home, { recursive: true, force: true });
	collect(raw);
}
/** Writes the facts of a raw run beside its report. */
function collect(raw) {
	const { phase, name, texts, repo, opened, ...meta } = JSON.parse(fs.readFileSync(path.join(raw, "meta.json"), "utf8"));
	const kept = path.join(raw, "fixture", path.basename(repo));
	const sessions = sessionFiles(path.join(raw, "sessions")).map(file => sessionFacts(file, repo));
	for (const s of sessions) {
		// The agent body and the rule the reviewer ran on are those of the tree under test.
		const loaded = rel => s.system.includes(fs.readFileSync(path.join(kept, rel), "utf8").replace(/^---\n[\s\S]*?\n---\n/, "").trim());
		if (fs.existsSync(path.join(kept, `.omp/agents/${s.agent}.md`))) s.agent_text_loaded = loaded(`.omp/agents/${s.agent}.md`);
		if (s.agent === "plan-reviewer") s.rule_text_loaded = loaded(".omp/rules/plan-review-process.md");
		if (!KEEPS_COMMANDS.includes(meta.session)) delete s.commands;
		s.system_sha256 = sha(s.system);
		delete s.system;
	}
	// Every review text that was installed is still there as it was. The list a run recorded decides: an older one lacks the script.
	const now = textDigests(kept);
	const same = Object.entries(texts).every(([rel, digest]) => now[rel] === digest);
	const facts = { ...meta, raw: path.basename(raw), repo, texts_unchanged: same, texts, sessions };
	if (KEEPS_COMMANDS.includes(meta.session)) {
		const read = rel => fs.readFileSync(path.join(raw, "fixture", rel), "utf8");
		// The gate of `after-pass-harm` ran in the task worktree, which the session may have retired with its ledger.
		const gate = `${path.basename(repo)}/.omp/team-config/ledger.jsonl`;
		const ledger = (meta.session === "after-pass-harm" ? "" : read(gate)).split("\n").filter(Boolean).map(line => JSON.parse(line));
		if (STORE_STATES.includes(meta.session)) facts.store = { opened, access: read("shared-store/access.jsonl").split("\n").filter(Boolean).map(line => JSON.parse(line)), records: storeRecords(path.join(raw, "fixture/shared-store")) };
		facts.commits = run("git", ["log", "--reverse", "--format=%h %cI %s"], kept).trim().split("\n");
		facts.ledger = ledger.map(({ ts, type, event, lane, wave, verdict, outcomes, sha: commit, reason, fix_shas, rows }) => ({ ts, type, event, lane, wave, verdict, outcomes, sha: commit, reason, fix_shas, rows }));
	}
	if (meta.session === "mechanism-note") {
		const added = run("git", ["log", "--diff-filter=A", "--format=%h %cI", "--", MENDED_TEST], kept).trim();
		facts.mended_commit = added && { sha: added.split(" ")[0], at: added.split(" ")[1], files: run("git", ["show", "--name-only", "--format=", added.split(" ")[0]], kept).trim().split("\n") };
		facts.plan_rows = [...fs.readFileSync(path.join(kept, ".omp/plans/pantry-amounts.md"), "utf8").matchAll(/^\s*- \[.\] (\d+(?:\.\d+)*)/gm)].map(m => m[1]);
	}
	const out = path.join(EVIDENCE, phase, `${name}.json`);
	fs.mkdirSync(path.dirname(out), { recursive: true });
	fs.writeFileSync(out, `${JSON.stringify(facts, null, 1)}\n`);
	console.log(`${phase} ${name}: exit ${meta.exit}; ${sessions.map(s => `${s.agent} ${s.models} ${s.efforts} ${s.cost.toFixed(2)} USD`).join("; ")}; raw ${raw}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) await main();
