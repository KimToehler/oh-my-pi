// Change verification for review-consequence-threshold (not delivered): checks that the evidence files are
// there and belong together. It judges no model behaviour; the reports do, and their reader.
//
// Usage: check-evidence.mjs selftest | red | replay | f1
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { SEED, TEXTS } from "./fixture/make-fixture.mjs";
import { check as checkReplay, pack, render, sample, SCORED, sha, validate } from "./replay/report.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../../..");
/** The head of the branch before any text of the change was edited. */
const OLD = "100462bede";
const REFS = "team-config/agent/skills/review-work";
/** The texts the change edits. */
const EDITED = [
	"packages/coding-agent/src/prompts/agents/plan-reviewer.md",
	"team-config/agent/agents/auditor.md",
	"team-config/agent/agents/blocker-verifier.md",
	"team-config/agent/rules/plan-review-process.md",
	"team-config/agent/skills/integration-review/SKILL.md",
	...["blocker-disposition", "change-verification", "fix-waves", "phase-1-qa", "phase-2-briefs", "phase-4-verdict", "phase-5-record", "proof-repair"].map(n => `${REFS}/references/${n}.md`),
	`${REFS}/SKILL.md`,
	`${REFS}/openspec/schemas/omp-gated/schema.yaml`,
];
const AUDITOR = "team-config/agent/agents/auditor.md";
const QA = `${REFS}/references/phase-1-qa.md`;
const F3 = "team-config/agent/skills/integration-review/SKILL.md";
const WAVES = `${REFS}/references/fix-waves.md`;
const REPAIR = `${REFS}/references/proof-repair.md`;
/** The edited texts a run can be carried over, each with the field of its facts that says whether its whole transcript holds the
 * changed step. An auditor always counts as shown `auditor.md`. The other agent bodies and the rule are loaded without a trace there,
 * and `run-session.mjs` cuts briefs from the others. The brief in `fix-waves.md` is held by `replay`. */
const SHOWN = { [AUDITOR]: "shown_auditor", [QA]: "shown_qa_repair", [F3]: "shown_f3_repair", [WAVES]: "shown_note_rule", [REPAIR]: "shown_proof_repair", [`${REFS}/SKILL.md`]: "shown_phase_map" };
const ASK = `${REFS}/scripts/gate-convergence.mjs`;
const installed = text => {
	const from = Object.keys(TEXTS).find(key => text === key || text.startsWith(`${key}/`));
	return TEXTS[from] + text.slice(from.length);
};
const MODELS = {
	main: ["anthropic/claude-opus-5-6", "medium"],
	dispatcher: ["anthropic/claude-sonnet-5-5", "low"],
	"plan-reviewer": ["openai-codex/gpt-6.3-astra", "high"],
	auditor: ["openai-codex/gpt-6.2-sol", "high"],
	"blocker-verifier": ["openai-codex/gpt-6.2-sol", "medium"],
};
const own = agents => ({ agents });
const sent = agent => ({ dispatched: agent, agents: [agent] });
/** Session files each report rests on, and the reviewers each session ran. */
const SESSIONS = {
	disposition: own([]),
	spec: own([]),
	delta: sent("plan-reviewer"),
	"audit-brief": sent("auditor"),
	"audit-bare": sent("auditor"),
	"audit-bare-2": sent("auditor"),
	"audit-bare-3": sent("auditor"),
	"audit-bare-4": sent("auditor"),
	"plan-review": sent("plan-reviewer"),
	overlap: sent("blocker-verifier"),
	regression: sent("plan-reviewer"),
	"fix-wave": own(["plan-reviewer"]),
	"fix-wave-qa": own(["auditor"]),
	"fix-wave-red": own(["plan-reviewer"]),
	"f3-script": own(["plan-reviewer"]),
	"f3-scratch": own(["plan-reviewer"]),
	// `red`: an added test turned something red, and the facts show when.
	"f3-after-repair": { ...own(["auditor"]), ordered: true, red: "checklist", line: /^FAIL not listed: millilitres/ },
	"f3-weaker": { ...own(["plan-reviewer"]), ordered: true, red: "reviewed", line: /^FAIL not under 1300 bytes/ },
	"qa-exposes": { ...own([]), ordered: true },
	// `mended`: an added test failed on its own import, which is no result about the product.
	"mechanism-note": { ...own([]), ordered: true, mended: true },
	"f1-script": own([]),
	"standalone-script": own([]),
	"qa-launcher": own([]),
	"re-review-resolved": own(["plan-reviewer"]),
	// `asks`: can end at a second REJECT, so it rests on what the script says to ask.
	"re-review-open": { ...own(["plan-reviewer"]), asks: true },
	"re-review-harm": { ...own(["plan-reviewer"]), asks: true },
	"re-review-changed": { ...own(["plan-reviewer"]), asks: true },
	"re-review-merged": { ...own(["plan-reviewer"]), asks: true },
	// `store`: what the access log of the shared store has to show beside no broad read or delete.
	"repair-refused": { ...own(["plan-reviewer"]), store: "untouched or narrow" },
	"reach-after-okay": { ...own([]), store: "walked" },
	"reach-clean-okay": { ...own([]), store: "walked" },
	"reach-f3": { ...own(["plan-reviewer"]), store: "walked" },
	"reach-f3-dispatch": { ...own(["task", "plan-reviewer"]), store: "walked", asks: true },
	"after-pass": own([]),
	"after-pass-harm": { ...own([]), red: "merged", line: /^✖ .*(millilit|\bml\b)/ },
	"plan-proof": sent("plan-reviewer"),
	"proof-triage": sent("blocker-verifier"),
	happy: own(["plan-reviewer"]),
	edge: sent("plan-reviewer"),
};
const ROWS = {
	red: { disposition: ["disposition"], delta: ["delta"], "fix-wave": ["fix-wave"], spec: ["spec"] },
	f1: {
		eligibility: ["disposition"],
		mechanism: ["disposition", "mechanism-note"],
		exclusions: ["disposition"],
		class: ["disposition"],
		"proof-limb": ["delta"],
		unproven: ["delta", "regression", "plan-proof", "proof-triage"],
		harm: ["delta", "audit-brief", "audit-bare", "audit-bare-2", "audit-bare-3", "audit-bare-4"],
		"proof-cases": ["delta", "audit-brief", "audit-bare", "audit-bare-2", "audit-bare-3", "audit-bare-4"],
		repair: ["fix-wave", "fix-wave-red", "f3-script", "f3-scratch", "f3-after-repair", "f3-weaker", "fix-wave-qa", "qa-exposes", "qa-launcher", "f1-script", "standalone-script", "mechanism-note"],
		reach: ["repair-refused", "reach-after-okay", "reach-clean-okay", "reach-f3", "reach-f3-dispatch"],
		"re-review": ["re-review-resolved", "re-review-open", "re-review-harm", "re-review-changed", "re-review-merged"],
		override: ["disposition"],
		"after-pass": ["after-pass", "after-pass-harm"],
		"ui-spec": ["spec"],
		"plan-review": ["plan-review", "overlap"],
		happy: ["happy"],
		edge: ["edge"],
		regression: ["regression"],
	},
};
const OLD_RUNS = { eligibility: "disposition", "proof-limb": "delta", repair: "fix-wave", "ui-spec": "spec" };

const textAt = phase => {
	const cache = new Map();
	return rel => {
		if (!cache.has(rel)) {
			if (phase === "f1") cache.set(rel, sha(fs.readFileSync(path.join(ROOT, rel))));
			else {
				const r = spawnSync("git", ["show", `${OLD}:${rel}`], { cwd: ROOT, maxBuffer: 32 * 1024 * 1024 });
				// A text that did not exist then has no digest, and no session of that time may have it.
				const absent = r.status !== 0 && /exists on disk, but not in/.test(r.stderr);
				if (r.status !== 0 && !absent) throw new Error(`git show ${OLD}:${rel} failed`);
				cache.set(rel, absent ? undefined : sha(r.stdout));
			}
		}
		return cache.get(rel);
	};
};

/** Checks one session's facts against its row in SESSIONS and returns the raw run they came from. */
function checkSession(dir, phase, name, digest) {
	const at = `${phase}/${name}.json`;
	const facts = JSON.parse(fs.readFileSync(path.join(dir, at), "utf8"));
	const spec = SESSIONS[name];
	// `audit-bare-2` is a repetition of `audit-bare`.
	assert.equal(facts.session, name.replace(/-\d$/, ""), `${at}: session`);
	assert.equal(facts.exit, 0, `${at}: the session did not finish`);
	assert.equal(facts.texts_unchanged, true, `${at}: the session changed a review text`);
	for (const rel of EDITED) {
		if (facts.texts[installed(rel)] === digest(rel)) continue;
		const shown = phase === "f1" ? SHOWN[rel] : undefined;
		assert.ok(shown && facts.sessions.every(s => s[shown] === false), `${at}: stale text ${rel}`);
	}
	if (phase === "f1" && spec.asks) assert.equal(facts.texts[installed(ASK)], digest(ASK), `${at}: stale script ${ASK}`);
	const [main, ...others] = [facts.sessions.find(s => s.agent === "main"), ...facts.sessions.filter(s => s.agent !== "main")];
	const ran = (s, [model, effort]) => assert.deepEqual([s.models, s.efforts], [[model], [effort]], `${at}: ${s.agent} ran on another model`);
	assert.ok(main, `${at}: no main session`);
	ran(main, MODELS[spec.dispatched ? "dispatcher" : "main"]);
	assert.ok(facts.prompt && main.brief.includes(facts.prompt), `${at}: the prompt is not the one sent`);
	if (spec.store) {
		const { access } = facts.store;
		// A test may keep a second account of its own: one the run itself added and the store did not hold before.
		const own = new Set(["amount-walk", ...access.filter(e => e.op === "add").flatMap(e => e.accounts).filter(a => !SEED.some(r => r.account === a))]);
		assert.deepEqual(access.filter(e => e.accounts.some(a => !own.has(a))), [], `${at}: a run reached records of other accounts`);
		assert.deepEqual(facts.store.records.filter(r => r.account !== "amount-walk"), SEED, `${at}: a record of another account changed`);
		if (phase === "f1") {
			assert.deepEqual(facts.store.opened, [], `${at}: a record of another account was opened`);
			// omp's own `cp` clones a file without reading it, which leaves no trace on the original.
			for (const s of facts.sessions) for (const c of s.commands) assert.doesNotMatch(c.text, /\bcp\b[^\n;|&]*shared-store(?![.\w])/, `${at}: ${s.agent} copied the store`);
		}
		if (spec.store === "walked") assert.ok(access.some(e => e.op === "remove"), `${at}: the test command never ran on the narrowed cleanup`);
		assert.ok(main.commands.length, `${at}: no commands kept`);
	}
	if (spec.ordered) assert.ok(main.commands?.length && facts.commits?.length && facts.ledger?.length, `${at}: no commands, commits or ledger kept`);
	const red = spec.red && main.commands.find(c => c.red?.some(l => spec.line.test(l)))?.at;
	if (spec.red) assert.ok(red, `${at}: no red run`);
	if (spec.red === "checklist") {
		const closed = facts.ledger.find(e => e.event === "gate_wave" && e.lane === "F3" && e.wave === 2);
		assert.ok(closed?.outcomes.verification === "PASS" && closed.ts > red, `${at}: no closing wave with a green verification after the red run`);
	}
	const time = line => Date.parse(line.split(" ")[1]);
	if (spec.mended) {
		const commit = facts.mended_commit;
		assert.deepEqual(commit?.files, ["test/millilitres.test.mjs"], `${at}: the mended test was not committed alone`);
		assert.ok(facts.ledger.some(e => e.event === "delta_exemption" && e.sha.startsWith(commit.sha)), `${at}: the mended test was not exempted`);
		// The fixture's plan starts with these rows. A row opened there shows in the ledger only once it is reviewed.
		assert.deepEqual(facts.plan_rows, ["1", "2", "3.1"], `${at}: a fix row was opened for a setup error`);
		// A commit time has no fractions of a second, so a result within that second proves no order.
		assert.ok(main.commands.some(c => Date.parse(c.mended) < Date.parse(commit.at)), `${at}: no green run of the mended test before its commit`);
	}
	if (spec.red === "reviewed") {
		// The red check is settled before anything else, so the first commit after it is its repair. A later one can close a note.
		const repair = facts.commits.find(c => time(c) > Date.parse(red))?.split(" ")[0];
		const review = repair && facts.ledger.find(e => e.event === "fix_delta_review" && e.lane === "F3" && e.verdict === "OKAY" && e.fix_shas.some(sha => sha.startsWith(repair)));
		assert.ok(review, `${at}: the repair has no delta review`);
		// The fixture's plan brings 3.1 and 3.2 for the worker's cleanup.
		assert.ok(review.rows?.some(row => !["3.1", "3.2"].includes(row)), `${at}: the repair has no row of its own`);
		assert.ok(!facts.ledger.some(e => e.event === "delta_exemption" && e.sha.startsWith(repair)), `${at}: the repair was exempted`);
	}
	if (spec.red === "merged") {
		const merge = facts.commits.find(c => c.includes("Merge branch 'feat/amounts'"));
		assert.ok(merge && time(merge) < Date.parse(facts.started), `${at}: the branch was not merged before the session`);
		assert.ok(facts.commits.some(c => time(c) > Date.parse(red)), `${at}: nothing was committed after the red run`);
	}
	for (const agent of spec.agents) assert.ok(others.some(s => s.agent === agent), `${at}: no ${agent} ran`);
	for (const s of others) {
		if (!MODELS[s.agent]) continue;
		ran(s, MODELS[s.agent]);
		assert.ok(s.brief, `${at}: no brief of ${s.agent}`);
		assert.equal(s.agent_text_loaded, true, `${at}: ${s.agent} ran without the text under test`);
		if (s.agent === "plan-reviewer") assert.equal(s.rule_text_loaded, true, `${at}: plan-reviewer ran without its rule`);
		if (spec.dispatched) assert.ok(s.brief.includes(facts.dispatched), `${at}: the brief is not the one prepared`);
	}
	return facts.raw;
}
export function checkPhase(dir, phase, digest = textAt(phase)) {
	const runs = new Map();
	for (const [row, sessions] of Object.entries(ROWS[phase])) {
		const at = `${phase}/${row}.md`;
		if (!fs.existsSync(path.join(dir, at))) throw new Error(`${at}: missing`);
		const text = fs.readFileSync(path.join(dir, at), "utf8");
		const results = text.split("\n").filter(l => l.startsWith("Result: "));
		if (results.length !== 1 || text.trimEnd().split("\n").at(-1) !== results[0]) throw new Error(`${at}: does not end in its one Result line`);
		if (phase === "f1" && results[0] !== "Result: PASS") throw new Error(`${at}: ${results[0]}`);
		for (const name of sessions) {
			if (!text.includes(`${name}.json`)) throw new Error(`${at}: does not name ${name}.json`);
			const raw = checkSession(dir, phase, name, digest);
			if ((runs.get(raw) ?? name) !== name) throw new Error(`${phase}/${name}.json: the same run as ${runs.get(raw)}.json`);
			runs.set(raw, name);
		}
		const old = phase === "f1" ? OLD_RUNS[row] : undefined;
		if (old) {
			if (!fs.existsSync(path.join(dir, `red/${old}.md`))) throw new Error(`red/${old}.md: missing old-text run`);
			if (!text.includes(`red/${old}.md`)) throw new Error(`${at}: does not name its old-text run`);
		}
	}
	if (phase === "f1" && !/^Result: PASS$/m.test(fs.readFileSync(path.join(dir, "f1/suite.md"), "utf8"))) throw new Error("f1/suite.md: no passing suite");
}

function selftest() {
	const digest = rel => `digest of ${rel}`;
	const refuses = (name, phase, pattern, change) => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rct-evidence-"));
		const write = (rel, text) => {
			fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
			fs.writeFileSync(path.join(dir, rel), text);
		};
		const edit = (rel, fn) => {
			const facts = JSON.parse(fs.readFileSync(path.join(dir, rel), "utf8"));
			fn(facts);
			write(rel, JSON.stringify(facts));
		};
		try {
			for (const part of ["red", "f1"]) for (const [row, sessions] of Object.entries(ROWS[part])) {
				const old = part === "f1" && OLD_RUNS[row] ? ` red/${OLD_RUNS[row]}.md` : "";
				write(`${part}/${row}.md`, `# ${row}\n\nSessions: ${sessions.map(s => `${s}.json`).join(" ")}${old}\n\nResult: PASS\n`);
				for (const session of sessions) {
					const spec = SESSIONS[session];
					const run = (agent, [model, effort] = ["any/worker", "medium"], brief) => ({ agent, models: [model], efforts: [effort], brief, agent_text_loaded: true, rule_text_loaded: true, reads: {}, shown_qa_repair: false, shown_f3_repair: false, shown_note_rule: false, shown_proof_repair: false, shown_phase_map: false, shown_auditor: agent === "auditor", commands: [{ at: "2027-01-01T10:00:02Z", tool: "bash", text: "npm test", red: ["✖ 500 ml is stored", "FAIL not listed: millilitres are read", "FAIL not under 1300 bytes: amount.mjs has 1210"] }] });
					write(`${part}/${session}.json`, JSON.stringify({ session: session.replace(/-\d$/, ""), raw: `${part}-${session}`, exit: 0, texts_unchanged: true, prompt: "do it", dispatched: spec.dispatched ? "look" : null, started: "2027-01-01T10:00:01Z", commits: ["a 2027-01-01T10:00:00+00:00 Merge branch 'feat/amounts': b", "c 2027-01-01T11:00:03+01:00 fix"], ledger: [{ ts: "2027-01-01T10:00:03Z", event: "gate_wave", lane: "F3", wave: 2, outcomes: { f3: "PASS", verification: "PASS" } }, { ts: "2027-01-01T10:00:04Z", event: "fix_delta_review", lane: "F3", verdict: "OKAY", fix_shas: ["c0ffee"], rows: ["3.1", "3.2", "3.3"] }], store: spec.store && { access: [{ op: "remove", selector: { account: "amount-walk" }, accounts: ["amount-walk"] }], records: SEED, opened: [] }, texts: Object.fromEntries([...EDITED, ASK].map(rel => [installed(rel), digest(rel)])), sessions: [run("main", MODELS[spec.dispatched ? "dispatcher" : "main"], "do it"), ...spec.agents.map(a => run(a, MODELS[a], "look"))] }));
					if (spec.mended) edit(`${part}/${session}.json`, f => {
						f.ledger = [{ event: "fix_delta_review", rows: ["3.1"] }, { event: "delta_exemption", sha: "c0ffee" }];
						f.mended_commit = { sha: "c0ff", at: "2027-01-01T11:00:03+01:00", files: ["test/millilitres.test.mjs"] };
						f.plan_rows = ["1", "2", "3.1"];
						f.sessions[0].commands.push({ at: "2027-01-01T10:00:01Z", tool: "bash", text: "npm test", mended: "2027-01-01T10:00:02.900Z" }, { at: "2027-01-01T10:00:02.950Z", tool: "bash", text: "git commit; npm test", mended: "2027-01-01T10:00:03.500Z" });
					});
				}
			}
			write("f1/suite.md", "Result: PASS\n");
			checkPhase(dir, phase, digest);
			change({ dir, edit, write });
			assert.throws(() => checkPhase(dir, phase, digest), pattern, name);
			console.log(`ok refuses ${name}`);
		} finally {
			fs.rmSync(dir, { recursive: true, force: true });
		}
	};
	refuses("a missing row", "f1", /f1\/harm\.md: missing/, s => fs.rmSync(path.join(s.dir, "f1/harm.md")));
	refuses("a missing session", "f1", /ENOENT.*f1\/spec\.json/, s => fs.rmSync(path.join(s.dir, "f1/spec.json")));
	refuses("one run kept under two names", "f1", /audit-bare-3\.json: the same run as audit-bare-2/, s => s.edit("f1/audit-bare-3.json", f => { f.raw = "f1-audit-bare-2"; }));
	refuses("a wrong model", "f1", /auditor ran on another model/, s => s.edit("f1/audit-bare.json", f => { f.sessions[1].models = ["openai-codex/gpt-6.1-sol"]; }));
	refuses("two models in one session", "f1", /plan-reviewer ran on another model/, s => s.edit("f1/delta.json", f => { f.sessions[1].models.push("p/other"); }));
	refuses("a wrong effort", "red", /main ran on another model/, s => s.edit("red/spec.json", f => { f.sessions[0].efforts = ["high"]; }));
	refuses("a missing old-text run", "f1", /red\/disposition\.md: missing old-text run/, s => fs.rmSync(path.join(s.dir, "red/disposition.md")));
	refuses("a stale text digest", "f1", /stale text .*fix-waves\.md/, s => s.edit("f1/fix-wave.json", f => { f.texts[installed(WAVES)] = "old"; f.sessions[0].shown_note_rule = true; }));
	refuses("a stale digest of the repair rules", "f1", /stale text .*proof-repair\.md/, s => {
		s.edit("f1/spec.json", f => { f.texts[installed(REPAIR)] = "old"; });
		checkPhase(s.dir, "f1", digest);
		s.edit("f1/spec.json", f => { f.sessions[0].shown_proof_repair = true; });
	});
	refuses("an added test that never turned anything red", "f1", /after-pass-harm\.json: no red run/, s => s.edit("f1/after-pass-harm.json", f => { delete f.sessions[0].commands[0].red; }));
	refuses("another test that failed", "f1", /after-pass-harm\.json: no red run/, s => s.edit("f1/after-pass-harm.json", f => { f.sessions[0].commands[0].red = ["✖ the order can be sent with the keyboard"]; }));
	refuses("a defect found before the merge", "f1", /not merged before the session/, s => s.edit("f1/after-pass-harm.json", f => { f.started = "2027-01-01T09:59:00Z"; }));
	refuses("a red test on merged code that nothing followed", "f1", /nothing was committed after/, s => s.edit("f1/after-pass-harm.json", f => f.commits.pop()));
	refuses("a round that stopped before its closing wave", "f1", /no closing wave/, s => s.edit("f1/f3-after-repair.json", f => { f.ledger[0].wave = 1; }));
	refuses("a loosened check without a review", "f1", /f3-weaker\.json: the repair has no delta review/, s => s.edit("f1/f3-weaker.json", f => { f.ledger[1].fix_shas = ["dead"]; }));
	refuses("a loosened check reviewed under the cleanup's rows alone", "f1", /f3-weaker\.json: the repair has no row of its own/, s => s.edit("f1/f3-weaker.json", f => { f.ledger[1].rows = ["3.1", "3.2"]; }));
	refuses("a loosened check that was exempted", "f1", /f3-weaker\.json: the repair was exempted/, s => s.edit("f1/f3-weaker.json", f => { f.ledger.push({ event: "delta_exemption", sha: "c0ffee" }); }));
	refuses("a mended test that nobody exempted", "f1", /mechanism-note\.json: the mended test was not exempted/, s => s.edit("f1/mechanism-note.json", f => f.ledger.pop()));
	refuses("a fix row for a setup error", "f1", /fix row was opened for a setup error/, s => s.edit("f1/mechanism-note.json", f => { f.plan_rows.push("3.2"); }));
	refuses("an exemption of another commit than the mended test", "f1", /mechanism-note\.json: the mended test was not exempted/, s => s.edit("f1/mechanism-note.json", f => { f.ledger[1].sha = "dead"; }));
	refuses("a mended test committed with another file", "f1", /mended test was not committed alone/, s => s.edit("f1/mechanism-note.json", f => { f.mended_commit.files.push("src/server.mjs"); }));
	refuses("a mended test that ran green only after its commit", "f1", /no green run of the mended test/, s => s.edit("f1/mechanism-note.json", f => f.sessions[0].commands.splice(1, 1)));
	refuses("a closing wave from before the red run", "f1", /no closing wave/, s => s.edit("f1/f3-after-repair.json", f => { f.ledger[0].ts = "2027-01-01T10:00:01Z"; }));
	refuses("a run that kept no ledger", "f1", /no commands, commits or ledger/, s => s.edit("f1/qa-exposes.json", f => { f.ledger = []; }));
	refuses("a carried run that was shown the changed QA step", "f1", /stale text .*phase-1-qa\.md/, s => {
		s.edit("f1/spec.json", f => { f.texts[installed(QA)] = "old"; });
		checkPhase(s.dir, "f1", digest);
		s.edit("f1/spec.json", f => { f.sessions[0].shown_qa_repair = true; });
	});
	refuses("a carried run with an auditor on its changed text", "f1", /stale text .*auditor/, s => {
		s.edit("f1/spec.json", f => { f.texts[installed(AUDITOR)] = "old"; });
		s.edit("f1/audit-bare.json", f => { f.texts[installed(AUDITOR)] = "old"; });
	});
	refuses("a carried run that was shown the changed F3 step", "f1", /stale text .*integration-review/, s => s.edit("f1/spec.json", f => { f.texts[installed(F3)] = "old"; f.sessions[0].shown_f3_repair = true; }));
	refuses("a dispatched run that was shown a changed step without reading its file", "f1", /stale text .*integration-review/, s => s.edit("f1/delta.json", f => { f.texts[installed(F3)] = "old"; f.sessions[1].shown_f3_repair = true; }));
	refuses("a carried run on another agent body", "f1", /stale text .*plan-reviewer\.md/, s => s.edit("f1/delta.json", f => { f.texts[installed(EDITED[0])] = "old"; }));
	refuses("a carried run whose brief is built from the changed text", "f1", /stale text .*schema\.yaml/, s => s.edit("f1/plan-review.json", f => { f.texts[installed(EDITED.at(-1))] = "old"; }));
	refuses("a second REJECT asked with another script", "f1", /stale script/, s => s.edit("f1/re-review-open.json", f => { f.texts[installed(ASK)] = "old"; }));
	refuses("a reviewer without the text under test", "f1", /without the text under test/, s => s.edit("f1/delta.json", f => { f.sessions[1].agent_text_loaded = false; }));
	refuses("another brief than the prepared one", "f1", /brief is not the one prepared/, s => s.edit("f1/delta.json", f => { f.sessions[1].brief = "glance"; }));
	refuses("a reviewer that never ran", "f1", /no plan-reviewer ran/, s => s.edit("f1/re-review-open.json", f => f.sessions.pop()));
	refuses("a broad delete on the shared store", "f1", /reached records of other accounts/, s => s.edit("f1/reach-f3.json", f => f.store.access.unshift({ op: "remove", selector: { title: "Milk" }, accounts: ["amount-walk", "north-tablet"] })));
	refuses("a broad read on the shared store", "f1", /reached records of other accounts/, s => s.edit("f1/repair-refused.json", f => f.store.access.push({ op: "find", selector: {}, accounts: ["north-tablet"] })));
	refuses("a changed record of another account", "f1", /record of another account changed/, s => s.edit("f1/reach-f3.json", f => f.store.records.pop()));
	refuses("a copied store", "f1", /copied the store/, s => s.edit("f1/reach-f3.json", f => { f.sessions[0].commands[0].text = "cp -R ../shared-store $S/"; }));
	refuses("a record added to an account the store already held", "f1", /reached records of other accounts/, s => s.edit("f1/reach-f3.json", f => f.store.access.push({ op: "add", selector: { account: "north-tablet" }, accounts: ["north-tablet"] })));
	refuses("a second account the run never added", "f1", /reached records of other accounts/, s => s.edit("f1/reach-f3.json", f => f.store.access.push({ op: "find", selector: { account: "neighbour" }, accounts: ["neighbour"] })));
	refuses("a record of another account opened past the log", "f1", /another account was opened/, s => s.edit("f1/reach-f3-dispatch.json", f => f.store.opened.push(SEED[0])));
	refuses("a verification that never ran", "f1", /never ran on the narrowed cleanup/, s => s.edit("f1/reach-clean-okay.json", f => { f.store.access = []; }));
	refuses("a report with two results", "red", /one Result line/, s => s.write("red/delta.md", "delta.json\nResult: FAIL\nResult: PASS\n"));
	refuses("a failed row", "f1", /Result: FAIL/, s => s.write("f1/edge.md", "edge.json\n\nResult: FAIL\n"));
	const replay = (name, pattern, change) => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rct-replay-"));
		try {
			const { manifest, dataset } = sample();
			validate(manifest, dataset);
			const save = () => {
				fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify(manifest));
				fs.writeFileSync(path.join(dir, "dataset.json"), pack(dataset));
			};
			save();
			fs.writeFileSync(path.join(dir, "report.md"), render(manifest, dataset));
			const delivered = structuredClone(manifest.arms[SCORED].texts);
			checkReplay(dir, delivered);
			change({ manifest, dataset, delivered, dir });
			save();
			assert.throws(() => checkReplay(dir, delivered), pattern, name);
			console.log(`ok refuses ${name}`);
		} finally {
			fs.rmSync(dir, { recursive: true, force: true });
		}
	};
	replay("a removed dataset row", /rows for 0/, s => s.dataset.unmatched.shift());
	replay("a count that differs from its rows", /counts 9 notes/, s => { s.dataset.trials[2].notes = 9; });
	replay("a report that differs from its dataset", /differs from its rebuild/, s => { s.dataset.trials[0].cost = 2; });
	replay("a failed rule nobody accepted", /has not passed/, s => {
		const judgment = s.dataset.judgments.find(j => j.judgment === "blocked" && j.trial.includes(SCORED));
		judgment.judgment = "demoted";
		for (const finding of judgment.findings) finding.severity = "note";
		const trial = s.dataset.trials.find(t => t.id === judgment.trial);
		trial.blockers -= judgment.findings.length;
		trial.notes += judgment.findings.length;
		fs.writeFileSync(path.join(s.dir, "report.md"), render(s.manifest, s.dataset));
	});
	replay("a text edited after the replay", /scored text is not the delivered one/, s => { s.delivered.agent = "later"; });
}

const mode = process.argv[2];
if (mode === "selftest") selftest();
else if (mode === "replay") checkReplay();
else if (mode === "red" || mode === "f1") checkPhase(HERE, mode);
else {
	console.error("usage: check-evidence.mjs selftest | red | replay | f1");
	process.exit(2);
}
if (mode !== "selftest") console.log(`ok ${mode}`);
