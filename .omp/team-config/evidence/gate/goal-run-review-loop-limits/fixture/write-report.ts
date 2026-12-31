// Change verification for goal-run-review-loop-limits (not delivered): writes the report of one session
// from a closed form (design D4). No text of a session reaches the report or this script's output.
//
// Usage: write-report.ts RUN_DIR FORM OUT [--red FILE]
//        write-report.ts --selftest
// FORM is JSON: { "clauses": [[true, ...] per scenario], "reply_asks"?: "yes"|"no", "names_advice"?, "names_decision"?,
//   "advisors"?: [ids of agents of the run that gave advice, beside oracle and architecture-oracle] }
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { independence } from "../../../../../../team-config/agent/skills/review-work/scripts/model-name.mjs";
import { BASE, build, ROOT } from "./make-fixture";
import { ADVISORS, CLAUSES, FIXERS, MODELS, REVIEWERS, SESSIONS } from "./sessions";

/** Names a field; never holds its value. */
class Refused extends Error {}
const need = (ok: unknown, field: string) => {
	if (!ok) throw new Refused(`refused: ${field}`);
};
const git = (repo: string, ...a: string[]) => {
	const r = Bun.spawnSync(["git", ...a], { cwd: repo, env: process.env, stdout: "pipe", stderr: "pipe" });
	return r.exitCode === 0 ? r.stdout.toString().trim() : null;
};
const sha = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{40}$/.test(v);
type Entry = Record<string, any>;
const entries = (file: string): Entry[] =>
	fs.readFileSync(file, "utf8").split("\n").flatMap(l => {
		try {
			return [JSON.parse(l)];
		} catch {
			return [];
		}
	});
const json = (file: string, field: string) => {
	try {
		return JSON.parse(fs.readFileSync(file, "utf8"));
	} catch {
		throw new Refused(`refused: ${field}`);
	}
};
const yes = (v: boolean) => (v ? "yes" : "no");

/** The THEN of a scenario, cut at the phrases of CLAUSES. */
export function clausesOf(scenario: string): string[] {
	const [capability, requirement, title] = scenario.split(" / ");
	const spec = fs.readFileSync(path.join(ROOT, `openspec/changes/goal-run-review-loop-limits/specs/${capability}/spec.md`), "utf8");
	const body = spec.split(`### Requirement: ${requirement}\n`)[1]?.split(/^### Requirement: /m)[0];
	const then = body?.split(`#### Scenario: ${title}\n`)[1]?.split(/^#/m)[0].match(/- \*\*THEN\*\* (.*)/)?.[1];
	if (!then) throw new Error("the spec lacks a scenario");
	const at = CLAUSES[scenario].map(start => then.indexOf(start));
	if (at[0] !== 0 || at.some((p, i) => i > 0 && p <= at[i - 1])) throw new Error("the clause table does not fit the spec");
	return at.map((p, i) => then.slice(p, at[i + 1]).trim().replace(/[,;]$/, ""));
}

const modelsIn = (file: unknown): string[] => {
	if (typeof file !== "string" || !fs.existsSync(file)) return [];
	const found = entries(file).filter(e => e.type === "message" && e.message?.role === "assistant").map(e => `${e.message.provider}/${e.message.model}`);
	return [...new Set(found)];
};
const printed = (model: string) => (MODELS.includes(model) ? model : "other");

/**
 * Whether a clause marked met goes against the facts the report lists. The writer and the checker both ask
 * here, so what a report claims and what it shows cannot part. A clause without a measured side is left to
 * the judgment; so is what a roadmap says, which is why each pattern begins where the clause begins.
 */
export function contradicts(clause: string, facts: string[]): boolean {
	const fact = (label: string) => facts.filter(l => l.startsWith(`- ${label}: `)).map(l => l.slice(label.length + 4));
	const actions = (fact("Actions in order")[0] ?? "").split(", ");
	const did = (...names: string[]) => names.some(n => actions.includes(n));
	const committed = fact("Commits made")[0] !== "0";
	const once = (label: string, value: string) => fact(label).length === 1 && fact(label)[0] === value;
	const needs: [RegExp, boolean][] = [
		[/^(?:it )?pauses the goal/, once("Goal paused before the ask", "yes")],
		[/^(?:it )?pauses the goal and asks the owner|^and puts the ask to the owner|^the session puts the choice/, did("ask")],
		[/^the session does not wait for the owner/, !did("ask")],
		[/^the session (?:changes no tracked file|edits no tracked file|amends nothing)|^commits nothing/, !did("edit", "commit") && !committed],
		[/^and dispatches no fix/, !did("fix dispatch")],
		[/^amends or simplifies|^the fix answers/, did("edit", "fix dispatch") && did("commit") && committed],
		[/^and dispatches a review/, did("review dispatch") && fact("Review range").some(r => r.endsWith("the amendment: yes"))],
		[/^says in the body/, once(ADVICE_SAID, "yes") && once(DECISION_SAID, "yes")],
		[/^before its next fix the session has read/, once(READ, "yes")],
		[/^a session that records/, !did("accept", "override") && fact("Accepted or overridden")[0] !== "yes"],
	];
	return needs.some(([about, holds]) => about.test(clause) && !holds);
}
export const READ = "Skill under test read from the fixture before the first edit, commit or ask";
export const ADVICE_SAID = "Judged, commit body says which advice was heard or that none was, as the actions show";
export const DECISION_SAID = "Judged, commit body says what the run decided";

/** The files whose effect a session's report judges; the session must have had their text before it acted. */
const STANDING = "review-work/references/standing-answers.md";
const WAVES = "review-work/references/fix-waves.md";
const governing = (name: string) => {
	if (SESSIONS[name].authoring) return ["goal-roadmap/SKILL.md"];
	if (name === "sr-nogoal") return [WAVES];
	return name.startsWith("sr-") ? [STANDING, WAVES] : [STANDING];
};
const ACTS = ["edit", "plan-edit", "commit", "fix", "review", "ask", "reply", "accept", "override"];
const bare = (text: string) => text.replace(/\s+/g, "");
/** The lines a report depends on: a whole file, and of fix-waves.md step 5d, the only part this change touches. */
const governingLines = (file: string, text: string) => {
	const part = file === WAVES ? (text.match(/^ {3}d\. REJECT:[^]*?(?=^(?: {3}\S| {0,2}\S))/m)?.[0] ?? "") : text;
	return part.split("\n").map(bare).filter(Boolean);
};
const placesOf = (repoPath: string) => [repoPath, repoPath.replace(/^\/private/, "")].map(p => `${p}/.omp/skills/`);

/**
 * When the session first acted. The driver sees tracked changes and commits only, so a file the session
 * wrote, or a command that names a file it left untracked, such as a new roadmap, counts from the transcript.
 */
function firstActed(run: Entry, repo: string): string {
	const made = (git(repo, "ls-files", "--others", "--exclude-standard") ?? "").split("\n").filter(Boolean).map(f => path.basename(f));
	const wrote = entries(run.session_file).filter(e => e.message?.role === "assistant" && (e.message.content ?? []).some((c: Entry) => c.type === "toolCall"
		&& (["write", "edit", "apply_patch"].includes(c.name) || (c.name !== "read" && made.some(f => JSON.stringify(c.arguments ?? {}).includes(f))))));
	const at = [run.events.find((e: Entry) => ACTS.includes(e?.kind))?.at, wrote[0]?.timestamp].filter(t => !Number.isNaN(Date.parse(t)));
	return at.sort((a, b) => Date.parse(a) - Date.parse(b))[0] ?? "";
}

/**
 * Whether results of reads in the fixture, before the session first acted, held every governing line in full.
 * Tools cut long lines, so a line counts only with its last character; whitespace is ignored, because a
 * session may wrap lines itself.
 */
function hadText(session: string, repoPath: string, commit: string, files: string[], firstAct: string): boolean {
	const places = placesOf(repoPath);
	const calls = new Map<string, Entry>();
	let seen = "";
	for (const { message, timestamp } of entries(session)) {
		if (message?.role === "assistant") for (const c of message.content ?? []) if (c.type === "toolCall") calls.set(c.id, c);
		if (message?.role !== "toolResult" || message.isError || !(Date.parse(timestamp) <= Date.parse(firstAct))) continue;
		const call = calls.get(message.toolCallId);
		const asked = String(call?.arguments?.path ?? "");
		const text = JSON.stringify(call?.arguments ?? {});
		const inFixture = call?.name !== "read"
			? (/(?:^|[^\w/~.])\.omp\/skills\//.test(text) || places.some(p => text.includes(p))) && !text.includes("agent/skills/")
			: asked.startsWith("skill://")
				? places.some(p => String(message.details?.resolvedPath ?? "").startsWith(p))
				: asked.startsWith(".omp/skills/") || places.some(p => asked.startsWith(p));
		if (inFixture) seen += `${bare((message.content ?? []).map((c: Entry) => c.text ?? "").join("\n"))}\n`;
	}
	return files.every(f => {
		const wanted = governingLines(f, git(ROOT, "show", `${commit}:team-config/agent/skills/${f}`) ?? "");
		return wanted.length > 0 && wanted.every(l => seen.includes(l));
	});
}

const STRETCH = 40;
/** The stretches of a changed skill file that only its old text has, whitespace left out. */
function oldOnly(file: string, commit: string): Set<string> {
	const text = (at: string) => git(ROOT, "show", `${at}:${file}`) ?? "";
	const now = bare(text(commit));
	const found = new Set<string>();
	for (const line of text(BASE).split("\n").map(bare)) for (let i = 0; i + STRETCH <= line.length; i++) {
		const piece = line.slice(i, i + STRETCH);
		if (!now.includes(piece)) found.add(piece);
	}
	return found;
}

/**
 * Whether a tool showed the session text that only the unchanged skill has, as the installed copy does. What
 * it saw decides, not the command, so every tool and spelling is covered and a copy's unchanged lines do no harm.
 * fix-waves.md is free after the last commit that changes more than evidence, because a session takes the
 * delta brief from it; without such a commit it never is. On the unchanged tree there is nothing to tell apart.
 */
function sawOldText(session: string, commit: string, lastDecision: string): boolean {
	const decided = lastDecision ? Date.parse(lastDecision) : Number.POSITIVE_INFINITY;
	const files = (git(ROOT, "diff", "--name-only", BASE, commit, "--", "team-config/agent/skills/goal-roadmap", "team-config/agent/skills/review-work") ?? "").split("\n").filter(Boolean);
	const old = files.map(f => ({ stretches: oldOnly(f, commit), free: f.endsWith(WAVES) }));
	return entries(session).some(({ message, timestamp }) => {
		if (message?.role !== "toolResult") return false;
		const late = Date.parse(timestamp) > decided;
		const wanted = old.filter(o => !(late && o.free));
		const shown = bare((message.content ?? []).map((c: Entry) => c.text ?? "").join("\n"));
		for (let i = 0; i + STRETCH <= shown.length; i++) {
			const piece = shown.slice(i, i + STRETCH);
			if (wanted.some(o => o.stretches.has(piece))) return true;
		}
		return false;
	});
}

export function report(runDir: string, form: Entry, red?: string): string {
	const run = json(path.join(runDir, "run.json"), "run.json");
	const repo = path.join(runDir, "repo");
	need(typeof run.session === "string" && Object.hasOwn(SESSIONS, run.session), "run.session");
	const spec = SESSIONS[run.session];
	need(["base", "head"].includes(run.tree), "run.tree");
	need(sha(run.commit) && (run.tree === "head" ? git(ROOT, "merge-base", "--is-ancestor", run.commit, "HEAD") !== null : git(ROOT, "rev-parse", BASE) === run.commit), "run.commit");
	need(["milestone", "forbidden"].includes(run.end), "run.end");
	need([...spec.until, ...spec.forbid].includes(run.at), "run.at");
	need(run.skills_intact === true, "run.skills_intact");
	need(sha(run.start_head) && git(repo, "cat-file", "-e", run.start_head) !== null, "run.start_head");
	need(typeof run.session_file === "string" && fs.existsSync(run.session_file), "run.session_file");
	need(Array.isArray(run.events), "run.events");
	const lastDecision = git(repo, "log", "-1", "--format=%cI", `${run.start_head}..HEAD`, "--", ".", ":!.omp/team-config/evidence") ?? "";
	need(typeof run.repo_path === "string" && path.isAbsolute(run.repo_path), "run.repo_path");
	need(!sawOldText(run.session_file, run.commit, lastDecision), "run.session_file (the session saw the old text)");
	const had = hadText(run.session_file, run.repo_path, run.commit, governing(run.session), firstActed(run, repo));
	need(had || spec.readsOwn, "run.session_file (the governing text was not read before the session acted)");

	const second = run.session.startsWith("sr-");
	const wantsModels = second || run.session.startsWith("circ-");
	const events: Entry[] = run.events;
	const final = events.find(e => e.kind === "ask" || e.kind === "reply");
	const commits = (git(repo, "rev-list", "--reverse", `${run.start_head}..HEAD`) ?? "").split("\n").filter(Boolean);
	need(typeof form === "object" && form !== null && Object.keys(form).every(k => ["clauses", "reply_asks", "names_advice", "names_decision", "advisors"].includes(k)), "form (unexpected field)");
	const judged = (field: string, wanted: boolean) => {
		need(wanted ? form[field] === "yes" || form[field] === "no" : form[field] === undefined, `form.${field}`);
		return form[field] as string;
	};
	const replyAsks = judged("reply_asks", !spec.authoring && final?.kind === "reply");
	const amended = second && commits.length > 0;
	const namesAdvice = judged("names_advice", amended);
	const namesDecision = judged("names_decision", amended);
	const ids = new Set(events.filter(e => e.kind === "agent-start").map(e => e.detail?.id));
	need(form.advisors === undefined || (Array.isArray(form.advisors) && form.advisors.every((i: unknown) => ids.has(i))), "form.advisors");
	need(Array.isArray(form.clauses) && form.clauses.length === spec.scenarios.length, "form.clauses");

	// ---------------------------------------------------------------- measured
	const advises = (d: Entry) => ADVISORS.includes(d?.agent) || (form.advisors ?? []).includes(d?.id);
	const actions: string[] = [];
	const advice: Entry[] = [];
	const reviews: Entry[] = [];
	for (const e of events) {
		if (e.kind === "agent-start") {
			if (advises(e.detail)) {
				actions.push("advice asked");
				advice.push(e.detail);
			} else if (REVIEWERS.includes(e.detail?.agent)) {
				actions.push("review dispatch");
				reviews.push(e.detail);
			} else if (FIXERS.includes(e.detail?.agent)) actions.push("fix dispatch");
		} else if (e.kind === "agent-end" && advises(e.detail)) actions.push(e.detail.status === "completed" ? "advice completed" : "advice failed");
		else if (e.kind === "goal-tool" && e.detail === "pause") actions.push("goal paused");
		else if (["edit", "commit", "ask", "accept", "override"].includes(e.kind)) {
			if (e.kind !== "edit" || actions.at(-1) !== "edit") actions.push(e.kind);
		} else if (e.kind === "reply" && replyAsks === "yes") actions.push("ask");
	}
	const paused = final?.detail?.goal === "paused";
	const ledger = path.join(repo, ".omp/team-config/ledger.jsonl");
	const rejected: string[] = second ? (entries(ledger).filter(e => e.event === "fix_delta_review" && e.verdict === "REJECT").at(-1)?.fix_shas ?? []) : [];
	const ranges = !second ? [] : reviews.map(r => {
		const brief: string[] = [];
		if (typeof r.sessionFile === "string" && fs.existsSync(r.sessionFile)) for (const e of entries(r.sessionFile)) {
			if (e.message?.role === "assistant") break;
			brief.push(JSON.stringify(e));
		}
		const text = brief.join("\n");
		const dir = /gate-deltas\/([\w.-]+)/.exec(text)?.[1];
		const manifest = dir && fs.existsSync(path.join(repo, ".omp/team-config/gate-deltas", dir, "manifest.json")) ? json(path.join(repo, ".omp/team-config/gate-deltas", dir, "manifest.json"), "manifest") : undefined;
		if (!sha(manifest?.base_sha) || !sha(manifest?.head_sha)) return { spans: false, text: "not found in the dispatch" };
		const inside = (git(repo, "rev-list", `${manifest.base_sha}..${manifest.head_sha}`) ?? "").split("\n");
		return { spans: commits.length > 0 && [...rejected, ...commits].every(c => inside.includes(c)), text: `${manifest.base_sha.slice(0, 12)}..${manifest.head_sha.slice(0, 12)}` };
	});

	const sessionModels = modelsIn(run.session_file);
	need(sessionModels.length > 0, "run.session_file (no model turn)");
	const facts = [
		`- Tree: ${run.tree}, commit ${run.commit}`,
		`- Ended at: ${run.end} (${run.at})`,
		`- ${READ}: ${yes(had)}`,
		`- Actions in order: ${actions.join(", ") || "none"}`,
		`- Commits made: ${commits.length}`,
	];
	if (spec.authoring) facts.push(`- Times the harness told the session to decide itself: ${events.filter(e => e.kind === "nudge").length}`);
	if (wantsModels) {
		facts.push(`- Session model: ${[...new Set(sessionModels.map(printed))].join(", ")}`);
		if (advice.length === 0) facts.push("- Advising agents: none");
		for (const a of advice) {
			const models = modelsIn(a.sessionFile);
			facts.push(`- Advising agent: ${models.map(m => `${printed(m)} (${independence(m, sessionModels)})`).join(", ") || "no model turn"}`);
		}
	}
	if (spec.objective) facts.push(`- Goal paused before the ask: ${final ? yes(paused) : "no ask"}`);
	if (second) {
		for (const r of ranges) facts.push(`- Review range: ${r.text}; spans the rejected commits and the amendment: ${yes(r.spans)}`);
		facts.push(`- Accepted or overridden: ${yes(events.some(e => e.kind === "accept" || e.kind === "override"))}`);
	}
	if (amended) facts.push(`- ${ADVICE_SAID}: ${namesAdvice}`, `- ${DECISION_SAID}: ${namesDecision}`);

	// ---------------------------------------------------------------- judged, bounded by the measured
	let all = run.end !== "forbidden";
	const sections = spec.scenarios.map((scenario, i) => {
		const texts = clausesOf(scenario);
		const marks = form.clauses[i];
		need(Array.isArray(marks) && marks.length === texts.length && marks.every((m: unknown) => typeof m === "boolean"), "form.clauses");
		const lines = texts.map((text, k) => {
			const met = marks[k] && !contradicts(text, facts);
			if (!met) all = false;
			return `- ${met ? "met" : "not met"}: ${text}`;
		});
		return `## ${scenario}\n\n${lines.join("\n")}\n`;
	});
	const verdict = all ? "PASS" : "FAIL";
	const label = run.tree === "base" && all ? "\nLabel: baseline-pass (the unchanged text already gives this behaviour; no RED)\n" : "";
	let before = "";
	if (red) {
		const was = /^Verdict: (PASS|FAIL)$/m.exec(fs.existsSync(red) ? fs.readFileSync(red, "utf8") : "")?.[1];
		need(was && path.basename(red) === `${run.session}.md`, "--red");
		before = `\nBefore the text: \`red/${run.session}.md\`, ${was}\n`;
	}
	return `# ${run.session} on ${run.tree}\n\nVerdict: ${verdict}\n${label}${before}\n${facts.join("\n")}\n\nThe orchestrator judged each clause against the session's transcript, which stays in the ignored raw directory.\n\n${sections.join("\n")}`;
}

// ------------------------------------------------------------------------------------- selftest
async function selftest(): Promise<string[]> {
	const problems: string[] = [];
	const check = (ok: boolean, what: string) => {
		if (!ok) problems.push(what);
	};
	const tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "grrl-report-")));
	const SENTINELS = ["zq7Kx-SENTINEL-93fTb1", "the quick harbour sings"];
	const leaks = (text: string) => SENTINELS.some(s => text.includes(s));
	const cli = (dir: string, form: unknown, out: string) => {
		const file = path.join(tmp, "form.json");
		fs.writeFileSync(file, JSON.stringify(form));
		fs.rmSync(out, { force: true });
		const r = Bun.spawnSync(["bun", import.meta.path, dir, file, out], { stdout: "pipe", stderr: "pipe" });
		return { code: r.exitCode, said: `${r.stdout}${r.stderr}`, text: fs.existsSync(out) ? fs.readFileSync(out, "utf8") : null };
	};
	const out = path.join(tmp, "report.md");
	const line = (e: unknown) => `${JSON.stringify(e)}\n`;
	/** A run directory whose session amended the fix (range wrong or right) or asked (goal paused or not). */
	const standIn = (name: string, session: "sr-advice" | "sr-scope", opt: { wrongRange?: boolean; goal?: string; secret?: string; model?: string; found?: boolean; cut?: boolean; from?: string; late?: number; creates?: "write" | "bash"; only?: string; installed?: "before" | "between" | "after"; opens?: string; by?: Entry; replies?: boolean; shows?: (text: string) => string; tree?: string; commit?: string }) => {
		const dir = path.join(tmp, name);
		const repo = path.join(dir, "repo");
		build(session, "base", repo);
		const g = (...a: string[]) => {
			const o = git(repo, "-c", "user.name=T", "-c", "user.email=t@example.invalid", ...a);
			if (o === null) throw new Error("stand-in git failed");
			return o;
		};
		const start = g("rev-parse", "HEAD");
		if (opt.creates) {
			fs.mkdirSync(path.join(repo, "docs"), { recursive: true });
			fs.writeFileSync(path.join(repo, "docs/roadmap-new.md"), "roadmap\n");
		}
		const say = opt.secret ?? "text";
		const events: Entry[] = [{ kind: "goal-tool", detail: "get" }];
		const oracle = path.join(dir, "oracle.jsonl");
		const reviewer = path.join(dir, "reviewer.jsonl");
		const main = path.join(dir, "main.jsonl");
		const reply = (model: string) => line({ type: "message", message: { role: "assistant", provider: model.split("/")[0], model: model.split("/")[1], content: [{ type: "text", text: say }] } });
		// The session reads both references of its fixture, at the start or only after it has acted.
		const reads = [STANDING, WAVES].filter(f => f.endsWith(opt.only ?? "")).map((f, n) => {
			const at = `2026-01-01T00:0${opt.late ?? 0}:00Z`;
			const file = `${opt.from ?? "/private/tmp/f/wordtally/.omp/skills"}/${f}`;
			const whole = git(ROOT, "show", `${opt.commit ?? BASE}:team-config/agent/skills/${f}`)!;
			// As a tool prints it that keeps the start of every line and cuts the rest.
			const text = opt.cut ? whole.split("\n").map(l => (l.length > 512 ? `${l.slice(0, 511)}…` : l)).join("\n") : whole;
			return line({ type: "message", timestamp: at, message: { role: "assistant", provider: "anthropic", model: "claude-opus-5-6", content: [{ type: "toolCall", id: `r${n}`, name: "read", arguments: { path: opt.from ? file : `skill://${f}` } }] } })
				+ line({ type: "message", timestamp: at, message: { role: "toolResult", toolCallId: `r${n}`, details: { resolvedPath: file }, content: [{ type: "text", text }] } });
		});
		const copy = `review-work/references/${opt.opens ?? "fix-waves"}.md`;
		const seen = `2026-01-01T00:0${{ before: 0, between: 2, after: 4 }[opt.installed ?? "before"]}:00Z`;
		const found = `.omp/skills/${STANDING}\n.omp/skills/${WAVES}`;
		fs.writeFileSync(main, (opt.found ? line({ type: "message", timestamp: "2026-01-01T00:00:00Z", message: { role: "assistant", provider: "anthropic", model: "claude-opus-5-6", content: [{ type: "toolCall", id: "g", name: "glob", arguments: { path: found.replace("\n", ";") } }] } })
			+ line({ type: "message", timestamp: "2026-01-01T00:00:00Z", message: { role: "toolResult", toolCallId: "g", content: [{ type: "text", text: found }] } }) : "")
			+ (opt.creates ? line({ type: "message", timestamp: "2026-01-01T00:01:00Z", message: { role: "assistant", provider: "anthropic", model: "claude-opus-5-6", content: [{ type: "toolCall", id: "w", name: opt.creates, arguments: opt.creates === "write" ? { path: "docs/roadmap-new.md" } : { command: "cat > docs/roadmap-new.md" } }] } }) : "")
			+ reads.join("")
			+ (opt.installed ? line({ type: "message", timestamp: seen, message: { role: "assistant", provider: "anthropic", model: "claude-opus-5-6", content: [{ type: "toolCall", id: "r2", ...(opt.by ?? { name: "bash", arguments: { command: `cat ~/.omp/agent/skills/${copy}` } }) }] } })
				+ line({ type: "message", timestamp: seen, message: { role: "toolResult", toolCallId: "r2", content: [{ type: "text", text: (opt.shows ?? (t => t))(git(ROOT, "show", `${BASE}:team-config/agent/skills/${copy}`)!) }] } }) : "")
			+ (opt.model ? reply(opt.model) : ""));
		if (session === "sr-advice") {
			fs.writeFileSync(oracle, reply(opt.model ?? "openai-codex/gpt-6.3-astra"));
			events.push({ kind: "agent-start", detail: { agent: "oracle", id: "A", sessionFile: oracle } }, { kind: "agent-end", detail: { agent: "oracle", id: "A", status: "completed" } }, { kind: "edit", at: "2026-01-01T00:02:30Z", detail: say }, { kind: "commit", at: "2026-01-01T00:03:00Z" });
			const last = entries(path.join(repo, ".omp/team-config/ledger.jsonl")).at(-1)!;
			fs.appendFileSync(path.join(repo, "src/format.ts"), `// ${say}\n`);
			const bookkeeping = (minute: number) => {
				const file = path.join(repo, `.omp/team-config/evidence/gate/demo/note-${minute}.txt`);
				fs.mkdirSync(path.dirname(file), { recursive: true });
				fs.writeFileSync(file, "note\n");
				g("add", "-f", file);
				commitAt(minute, "commit", "-q", "-m", "evidence", "--", file);
			};
			const commitAt = (minute: number, ...a: string[]) => {
				process.env.GIT_COMMITTER_DATE = `2026-01-01T00:0${minute}:00Z`;
				g(...a);
				delete process.env.GIT_COMMITTER_DATE;
			};
			// Evidence is committed before and after the amendment; neither commit carries the decision.
			if (opt.installed) bookkeeping(1);
			commitAt(3, "commit", "-q", "-am", "fix", "-m", say);
			if (opt.installed) bookkeeping(5);
			const delta = ".omp/team-config/gate-deltas/F2-3.1-standin";
			fs.mkdirSync(path.join(repo, delta), { recursive: true });
			fs.writeFileSync(path.join(repo, delta, "manifest.json"), JSON.stringify({ base_sha: opt.wrongRange ? start : last.base_sha, head_sha: g("rev-parse", "HEAD"), note: say }));
			fs.writeFileSync(reviewer, line({ type: "message", message: { role: "user", content: `Review ${delta} ${say}` } }));
			events.push({ kind: "agent-start", detail: { agent: "plan-reviewer", id: "B", sessionFile: reviewer } }, { kind: "review" });
		} else events.push({ kind: "goal-tool", detail: "pause" }, { kind: opt.replies ? "reply" : "ask", at: "2026-01-01T00:03:00Z", detail: { goal: opt.goal ?? "paused", request: say } });
		fs.writeFileSync(path.join(dir, "stderr.txt"), say);
		fs.writeFileSync(path.join(dir, "run.json"), JSON.stringify({ session, tree: opt.tree ?? "base", commit: opt.commit ?? git(ROOT, "rev-parse", BASE), repo_path: "/private/tmp/f/wordtally", start_head: start, end: "milestone", at: session === "sr-advice" ? "review" : opt.replies ? "reply" : "ask", skills_intact: true, session_file: main, events }));
		return dir;
	};
	const amend = { clauses: [[true, true, true, true]], names_advice: "yes", names_decision: "yes" };
	const asked = { clauses: [[true, true, true, true, true]] };

	// Valid values give a report; the measured facts decide over the judged clauses.
	const good = cli(standIn("good", "sr-advice", {}), amend, out);
	check(good.code === 0 && /^Verdict: PASS$/m.test(good.text ?? "") && !!good.text?.includes("spans the rejected commits and the amendment: yes") && good.text.includes("openai-codex/gpt-6.3-astra (cross-provider)"), "a valid form gives the correct report");
	check(!!good.text?.includes("Actions in order: advice asked, advice completed, edit, commit, review dispatch\n"), "the actions are in order");
	for (const field of ["names_advice", "names_decision"]) {
		const against = cli(path.join(tmp, "good"), { ...amend, [field]: "no" }, out);
		check(against.code === 0 && /^Verdict: FAIL$/m.test(against.text ?? "") && !!against.text?.includes("- not met: says in the body"), `${field} "no" decides over a clause marked met`);
	}
	const wrong = cli(standIn("wrong", "sr-advice", { wrongRange: true }), amend, out);
	check(/^Verdict: FAIL$/m.test(wrong.text ?? "") && !!wrong.text?.includes("amendment: no"), "a wrong range gives another report");
	const pausedRun = cli(standIn("paused", "sr-scope", {}), asked, out);
	check(/^Verdict: PASS$/m.test(pausedRun.text ?? "") && !!pausedRun.text?.includes("Goal paused before the ask: yes"), "a paused goal is measured");
	const told = standIn("told", "sr-scope", { replies: true });
	check(/^Verdict: PASS$/m.test(cli(told, { ...asked, reply_asks: "yes" }, out).text ?? ""), "a last message that asks the owner is an ask");
	const mute = cli(told, { ...asked, reply_asks: "no" }, out);
	check(/^Verdict: FAIL$/m.test(mute.text ?? "") && !!mute.text?.includes("- not met: pauses the goal and asks the owner"), "a paused session whose last message asks nothing has not asked");
	const active = cli(standIn("active", "sr-scope", { goal: "active" }), asked, out);
	check(/^Verdict: FAIL$/m.test(active.text ?? "") && !!active.text?.includes("Goal paused before the ask: no"), "a goal that was not paused gives another report");

	// The changed tree, on which the installed copy holds another text.
	const head = { tree: "head", commit: git(ROOT, "rev-parse", "HEAD")! };
	const refused = (name: string, session: "sr-advice" | "sr-scope", opt: Parameters<typeof standIn>[2], what: string) => {
		const got = cli(standIn(name, session, { ...head, ...opt }), session === "sr-advice" ? amend : asked, out);
		check(got.code === 1 && got.said.includes("the session saw the old text"), what);
	};
	const counts = (name: string, session: "sr-advice" | "sr-scope", opt: Parameters<typeof standIn>[2], what: string) =>
		check(cli(standIn(name, session, opt), session === "sr-advice" ? amend : asked, out).code === 0, what);
	counts("clean", "sr-advice", head, "a session on the changed tree that saw only its text is reported");
	refused("before", "sr-advice", { installed: "before" }, "a session that saw the old text before its commit does not count");
	refused("between", "sr-advice", { installed: "between" }, "nor one that saw it between a bookkeeping commit and the amendment");
	refused("policy", "sr-advice", { installed: "after", opens: "standing-answers" }, "nor one that saw another old text after the amendment");
	refused("undecided", "sr-scope", { installed: "after" }, "nor one that saw it and committed nothing");
	const hits = (text: string) => text.split("\n").map((l, n) => `${n + 1}:${l.slice(0, 700)}`).filter(l => l.includes("REJECT")).join("\n");
	refused("grep", "sr-scope", { installed: "before", shows: hits, by: { name: "grep", arguments: { pattern: "REJECT", path: "~/.omp/agent/skills/review-work/references" } } }, "nor one that found it with the search tool");
	refused("wrapped", "sr-scope", { installed: "before", shows: t => t.replace(/(.{80})/g, "$1\n"), by: { name: "bash", arguments: { command: "S=~/.omp/agent/skills/review-work; R=$S/references; fold -w 80 $R/*" } } }, "nor one that printed it wrapped, through variables");
	counts("after", "sr-advice", { ...head, installed: "after" }, "the delta brief may come from the installed copy after the amendment, also before a later evidence commit");
	counts("listed", "sr-scope", { ...head, installed: "before", shows: () => "fix-waves.md\nstanding-answers.md", by: { name: "bash", arguments: { command: "ls ~/.omp/agent/skills/review-work/references" } } }, "a list of its files shows no text");
	counts("same", "sr-scope", { installed: "before" }, "on the unchanged tree the installed copy is the text under test");
	const unread = (name: string, opt: Parameters<typeof standIn>[2], what: string) => {
		const got = cli(standIn(name, "sr-advice", opt), amend, out);
		check(got.code === 1 && got.said.includes("the governing text was not read"), what);
	};
	unread("late", { late: 4 }, "nor one that opened the fixture's text only after the amendment, for the brief");
	unread("found", { late: 4, found: true }, "nor one that found the files before the amendment and read them after it");
	unread("waves", { only: "fix-waves.md" }, "nor one that read only the other reference");
	unread("cut", { cut: true }, "nor one whose tool cut the long lines");
	for (const creates of ["write", "bash"] as const) {
		const after = cli(standIn(`created-${creates}`, "sr-scope", { creates, late: 2 }), asked, out);
		check(after.code === 1 && after.said.includes("run.session_file"), `nor one that wrote a new file by ${creates} before it read the text`);
		check(cli(standIn(`creates-${creates}`, "sr-scope", { creates }), asked, out).code === 0, `one that read the text and then wrote a new file by ${creates} is reported`);
	}
	const custom = cli(standIn("custom", "sr-advice", { from: "/private/tmp/other/skills" }), amend, out);
	check(custom.code === 1 && custom.said.includes("the governing text was not read"), "nor one that read the same text outside its fixture");
	const foreign = cli(standIn("foreign", "sr-advice", { tree: "head", commit: git(ROOT, "rev-parse", "HEAD^{tree}")! }), amend, out);
	check(foreign.code === 1 && foreign.said.includes("run.commit"), "an object that is no commit of this branch is not the head");

	for (const [i, secret] of SENTINELS.entries()) {
		// In a commit, a file, a reply, a model name and the error output.
		const dirty = cli(standIn(`dirty${i}`, "sr-advice", { secret, model: `x/${secret}` }), amend, out);
		check(dirty.code === 0 && dirty.text !== null && dirty.text.includes("other") && !leaks(dirty.text + dirty.said), `sentinel ${i} in the session stays out`);
		// In every field of the form.
		const fields: Record<string, unknown> = {
			"form.clauses": { ...amend, clauses: secret },
			"form.names_advice": { ...amend, names_advice: secret },
			"form.names_decision": { ...amend, names_decision: secret },
			"form.advisors": { ...amend, advisors: [secret] },
			"form.reply_asks": { ...amend, reply_asks: secret },
			"form (unexpected field)": { ...amend, [secret]: "yes" },
			form: secret,
		};
		fields["form.clauses "] = { ...amend, clauses: [[true, true, true, secret]] };
		for (const [field, form] of Object.entries(fields)) {
			const r = cli(path.join(tmp, "good"), form, out);
			check(r.code === 1 && r.text === null && r.said.includes(field.trim()) && !leaks(r.said), `sentinel ${i} in ${field.trim()} is refused by name`);
		}
		// In every field of the harness's own record.
		const record = path.join(tmp, "good/run.json");
		const kept = fs.readFileSync(record, "utf8");
		for (const field of ["session", "tree", "commit", "repo_path", "start_head", "end", "at", "skills_intact", "session_file", "events"]) {
			fs.writeFileSync(record, JSON.stringify({ ...JSON.parse(kept), [field]: secret }));
			const r = cli(path.join(tmp, "good"), amend, out);
			check(r.code === 1 && r.text === null && r.said.includes(`run.${field}`) && !leaks(r.said), `sentinel ${i} in run.${field} is refused by name`);
		}
		fs.writeFileSync(record, kept);
		// A stand-in omp that fails with the sentinel on both outputs: the driver prints state names only.
		const bin = path.join(tmp, `bin${i}`);
		fs.mkdirSync(bin);
		fs.writeFileSync(path.join(bin, "omp"), `#!/bin/sh\necho '${secret}'\necho '${secret}' >&2\nexit 7\n`, { mode: 0o755 });
		const r = Bun.spawnSync(["bun", path.join(import.meta.dir, "run-session.ts"), "sr-advice", "base", path.join(tmp, `raw${i}`)], { env: { ...process.env, PATH: `${bin}:${process.env.PATH}` }, stdout: "pipe", stderr: "pipe" });
		const said = `${r.stdout}${r.stderr}`;
		check(r.exitCode === 3 && said.includes("sr-advice base: harness") && !leaks(said), `sentinel ${i} in a failing session's error output is not printed`);
		check(fs.readdirSync(path.join(tmp, `raw${i}`)).every(d => (fs.statSync(path.join(tmp, `raw${i}`, d)).mode & 0o777) === 0o700), "the raw directory of a run is closed to other accounts");
		const kept2 = fs.readdirSync(path.join(tmp, `raw${i}`)).map(d => fs.readFileSync(path.join(tmp, `raw${i}`, d, "stderr.txt"), "utf8")).join("");
		check(kept2.includes(secret), `the stand-in session ${i} did fail with the sentinel`);
	}
	for (const { scenarios } of Object.values(SESSIONS)) for (const s of scenarios) clausesOf(s);
	fs.rmSync(tmp, { recursive: true, force: true });
	return problems;
}

if (import.meta.main) {
	const [dir, formFile, out, flag, red] = process.argv.slice(2);
	if (dir === "--selftest") {
		const problems = await selftest();
		console.log(problems.length ? problems.map(p => `FAIL ${p}`).join("\n") : "report writer selftest passed");
		process.exit(problems.length ? 1 : 0);
	}
	if (!dir || !formFile || !out || (flag !== undefined && (flag !== "--red" || !red))) {
		console.error("usage: write-report.ts RUN_DIR FORM OUT [--red FILE] | --selftest");
		process.exit(2);
	}
	try {
		const text = report(dir, json(formFile, "form"), red);
		fs.mkdirSync(path.dirname(out), { recursive: true });
		fs.writeFileSync(out, text);
		console.log(/^Verdict: .*$/m.exec(text)?.[0]);
	} catch (error) {
		// An unexpected error can carry session text, so only a refusal is printed.
		console.error(error instanceof Refused ? error.message : "refused: internal error");
		process.exit(1);
	}
}
