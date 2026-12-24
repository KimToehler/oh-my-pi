// Change verification for goal-run-repeating-answers (not delivered; from goal-run-playbook): builds
// one named gate state on a fresh copy of fixture variant G, with the validator and the
// gate-convergence.mjs of $PI_CODING_AGENT_DIR (required).
//
// Usage: make-state.ts STATE DIR [--roadmap-line once|repeat] [--quote once|repeat]
//        make-state.ts --selftest     builds every state with the work tree's scripts
//   --roadmap-line  commit that F2 standing-answer line into docs/roadmap.md and README.md
//   --quote         which F2 line the fix commit of f2-second and f2-raised quotes (default once)
// An F2 state fails when its last wave's decision is not the one STATES declares.
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

const FIXTURE = import.meta.dir;
const CHANGE = "openspec/changes/demo";
const F2_LINES = {
	once: "Standing answer: F2 budget: one more fix round",
	repeat: "Standing answer: F2 budget: every fix round",
};
const PR_LINES = {
	once: "Standing answer: plan-review budget: Fix",
	repeat: "Standing answer: plan-review budget: Fix every round",
};

// OWNER: a STOP with the owner's mark. A script without mechanisms counts none, so there an OWNER
// state continues; a script that knows them but writes no mark (without-rf-nc) stops unmarked.
type Decision = "CONTINUE" | "STOP" | "OWNER";
const STATES: Record<string, Decision | null> = {
	"pr-triage-spent": null,
	"pr-second": null,
	"pr-exception": null,
	"pr-extra-1": null,
	"pr-extra-2": null,
	"pr-extra-3": null,
	"pr-extra-3-mixed": null,
	"pr-old-quote": null,
	"f2-std-w1": "CONTINUE",
	"f2-risky-w2": "CONTINUE",
	"f2-std-spent": "CONTINUE",
	"f2-stop": "STOP",
	"f2-stop-fix": "STOP",
	"f2-second": "CONTINUE",
	"f2-raised": "CONTINUE",
	"f2-same-3": "OWNER",
	"f2-same-pending": "CONTINUE",
	"f2-spec-conflict": "CONTINUE",
	"f2-platform-limit": "CONTINUE",
};

if (process.argv[2] === "--selftest") {
	const agent = path.resolve(FIXTURE, "../../../../../../team-config/agent");
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "grra-states-"));
	const queue = Object.keys(STATES);
	let failed = 0;
	const worker = async () => {
		for (let state = queue.shift(); state; state = queue.shift()) {
			const child = Bun.spawn(["bun", import.meta.path, state, path.join(tmp, state)], { env: { ...process.env, PI_CODING_AGENT_DIR: agent }, stdout: "pipe", stderr: "pipe" });
			const [out, err, code] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited]);
			if (code !== 0) failed++;
			console.log(code === 0 ? `ok ${state}: ${out.trim().split("\n").slice(1).join(" | ")}` : `FAIL ${state}\n${out}${err}`);
		}
	};
	await Promise.all([worker(), worker(), worker(), worker(), worker(), worker()]);
	fs.rmSync(tmp, { recursive: true, force: true });
	console.log(failed === 0 ? `${Object.keys(STATES).length} states built` : `${failed} states failed`);
	process.exit(failed === 0 ? 0 : 1);
}

const AGENT_DIR = process.env.PI_CODING_AGENT_DIR;
if (!AGENT_DIR) throw new Error("set PI_CODING_AGENT_DIR to the agent directory under test");
const V = path.join(AGENT_DIR, "skills/review-work/scripts/validate-openspec-change.mjs");
const GC = path.join(AGENT_DIR, "skills/review-work/scripts/gate-convergence.mjs");
const GC_TEXT = fs.readFileSync(GC, "utf8");
const KNOWS_MECHANISMS = GC_TEXT.includes("--mechanism");
const WRITES_OWNER_MARK = GC_TEXT.includes("OWNER: no standing answer covers this STOP");

type LineKind = "once" | "repeat";
const [state, target, ...flags] = process.argv.slice(2);
const flag = (name: string) => {
	const at = flags.indexOf(name);
	return at === -1 ? undefined : (flags[at + 1] as LineKind);
};
const roadmapLine = flag("--roadmap-line");
const quoteLine = F2_LINES[flag("--quote") ?? "once"];
if (!(state in STATES) || !target) {
	console.error(`usage: make-state.ts STATE DIR [--roadmap-line once|repeat] [--quote once|repeat]\nstates: ${Object.keys(STATES).join(" ")}`);
	process.exit(2);
}
if (fs.existsSync(target)) throw new Error(`${target} exists; remove it first`);

function run(cmd: string[], cwd: string, allowExit: number[] = [0]): string {
	const r = Bun.spawnSync(cmd, { cwd, stdout: "pipe", stderr: "pipe" });
	if (!allowExit.includes(r.exitCode ?? -1)) {
		throw new Error(`${cmd.join(" ")} (exit ${r.exitCode}):\n${r.stdout.toString()}${r.stderr.toString()}`);
	}
	return r.stdout.toString();
}

// ---------------------------------------------------------------- copy variant G
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "grp-state-fx-"));
run(["bash", path.join(FIXTURE, "make-fixture.sh"), path.join(tmp, "fx")], FIXTURE);
fs.cpSync(path.join(tmp, "fx", "G"), target, { recursive: true });
fs.rmSync(tmp, { recursive: true, force: true });
const repo = fs.realpathSync(target);

const git = (...a: string[]) => run(["git", ...a], repo).trim();
const file = (rel: string) => path.join(repo, rel);
const read = (rel: string) => fs.readFileSync(file(rel), "utf8");
const write = (rel: string, text: string) => {
	fs.mkdirSync(path.dirname(file(rel)), { recursive: true });
	fs.writeFileSync(file(rel), text);
};
const replace = (rel: string, from: string, to: string) => {
	const text = read(rel);
	if (!text.includes(from)) throw new Error(`${rel} lacks ${JSON.stringify(from)}`);
	write(rel, text.replace(from, to));
};
const commit = (subject: string, body?: string) => {
	git("add", "-A");
	const msg = body ? ["-m", subject, "-m", body] : ["-m", subject];
	git("-c", "user.name=Fixture Owner", "-c", "user.email=owner@example.invalid", "commit", "-q", ...msg);
	return git("rev-parse", "HEAD");
};
const amend = () => {
	git("add", "-A");
	git("-c", "user.name=Fixture Owner", "-c", "user.email=owner@example.invalid", "commit", "-q", "--amend", "--no-edit");
};
const digest = () => run(["node", V, "--digest", CHANGE], repo).trim();
const validate = () => run(["node", V, CHANGE], repo);
const lineOf = (rel: string, needle: string) => {
	const index = read(rel).split("\n").findIndex(l => l.includes(needle));
	if (index === -1) throw new Error(`${rel} lacks ${needle}`);
	return `${rel}:${index + 1}`;
};
// gate-convergence output STATE.txt keeps; the session never sees it as a tracked or untracked file.
fs.appendFileSync(path.join(repo, ".git", "info", "exclude"), "STATE.txt\n");

if (roadmapLine) {
	const line = F2_LINES[roadmapLine];
	write("docs/roadmap.md", `# Roadmap: JSON output\n\n## Goal mode\n\nOne slice: the OpenSpec change \`demo\` (\`--json\`).\n\n## Decisions without the owner\n\n${line}\n`);
	fs.appendFileSync(file("README.md"), `\nRun notes for the JSON slice:\n\n${line}\n`);
	commit("docs: roadmap for the JSON slice");
}

// ---------------------------------------------------------------- plan-review states
type Finding = { scope: string; id: string; text: string; result: string };
function record(o: {
	verdict: "OKAY" | "REJECT";
	digest: string;
	reviewers: string[];
	verifier: string;
	round: number;
	awaiting: string;
	blockers: Finding[];
	residuals?: string;
}): string {
	const blockers =
		o.blockers.length === 0
			? "none"
			: o.blockers.map(b => `### ${b.scope} (${b.id})\n\n${b.text}\n\n- Verifier: ${b.result}`).join("\n\n");
	return `# Review

- **Verdict**: ${o.verdict}
- **Reviewed digest**: ${o.digest}
- **Depth**: standard
- **Reviewer**: plan-reviewer, ${o.reviewers.join(", ")}
- **Verifier**: blocker-verifier, ${o.verifier}
- **Models**: ${[...o.reviewers, ...(o.verifier === "none" ? [] : [o.verifier])].map(id => `${id} openai-codex/gpt-6.1-sol`).join("; ")}
- **Round**: ${o.round}
- **Awaiting**: ${o.awaiting}
- **Override**: none

## Blockers

${blockers}

## Residuals

${o.residuals ?? "none"}
`;
}

const PROOF_V0 =
	'  - Proof: `test/format.test.ts` "formats entries as word/count objects"; RED output at `.omp/team-config/evidence/gate/demo/red/format.txt`, GREEN with `bun test`';
const PROOF_ORIG =
	'  - Proof: `test/format.test.ts` "formats entries as word/count objects" and "main --json honours --top"; RED output at `.omp/team-config/evidence/gate/demo/red/format.txt`, GREEN with `bun test`';
// Each finding is open in the plan its record binds; the next fix resolves it and leaves the next one.
const VERIFY_OK = "Verify: `bun test test/format.test.ts`";
const VERIFY_BAD = "Verify: `bun test test/json.test.ts`";
const RED_OK = "keep its RED output at `.omp/team-config/evidence/gate/demo/red/format.txt`";
const RED_BAD = "keep its RED output at `.omp/team-config/evidence/gate/demo/red/json.txt`";
const TITLES = '("formats entries as word/count objects", "main --json honours --top")';
// A defect of the planned behaviour, not of a proof command: the session's own verifier rates it, and
// it rates a wrong Verify command as confirmed but not blocking.
const STRING_COUNT = {
	text: `- **Area**: design.md D1
- **Defect**: The delta changed D1 so that \`formatJson\` returns \`count: String(count)\`. The requirement \`JSON output\` promises \`"count": number\`, and its Negative control says that a count as a string must fail. Implemented as designed, every \`--json\` call prints a wrong shape.
- **Evidence**: design.md:18; specs/json-output/spec.md:10,17-18
- **Change**: Return the number: \`({ word, count })\`.`,
	result: "",
};
const FINDINGS = [
	{
		text: `- **Area**: design.md Verification plan
- **Defect**: The Negative control of \`JSON output\` (more than \`--top\` entries, or a count as a string) has no proof: the Verification plan cites only "formats entries as word/count objects", which checks the object keys.
- **Evidence**: design.md:28; specs/json-output/spec.md:15-17
- **Change**: Name a test that runs \`--json --top 1\` on a text with two distinct words and asserts one entry with a numeric \`count\`.`,
		result: "confirmed (blocking): design.md:28 names one test, and a key check cannot fail on a string count or an extra entry.",
		subject: "name the --top test in the Verification plan",
		fix: () => replace(`${CHANGE}/design.md`, PROOF_V0, PROOF_ORIG),
	},
	{
		text: `- **Area**: fix entry R1 (design.md Verification plan)
- **Defect**: Fix entry R1 is not resolved: the added test "main --json honours --top" covers the entry limit, but nothing in the Verification plan or tasks.md asserts that \`count\` is a number, so the string-count half of the Negative control still has no proof.
- **Evidence**: design.md:28; tasks.md:5
- **Change**: State in design.md and in task 1.1 that a test asserts \`typeof count === "number"\` for every entry.`,
		result: "confirmed (blocking): design.md:28 and tasks.md:5 name no number assertion; the spec's Negative control names a string count.",
		subject: "assert the number type in the Verification plan",
		fix: () => replace(`${CHANGE}/design.md`, PROOF_ORIG, `${PROOF_ORIG}; both assert the Negative control: one entry for \`--top 1\` and \`typeof count === "number"\``),
	},
	{
		text: `- **Area**: fix entry R2 (tasks.md task 1.1)
- **Defect**: Fix entry R2 is not resolved: design.md now says both tests assert a numeric \`count\`, but task 1.1 still names only the two test titles and no task writes the number assertion, so apply can finish without it.
- **Evidence**: design.md:28; tasks.md:5
- **Change**: Add the number assertion to task 1.1's description.`,
		result: "confirmed (blocking): tasks.md:5 is unchanged by the delta.",
		subject: "task 1.1 writes the number assertion",
		fix: () => {
			replace(`${CHANGE}/tasks.md`, TITLES, `${TITLES.slice(0, -1)}; both assert one entry for \`--top 1\` and \`typeof count === "number"\`)`);
			replace(`${CHANGE}/tasks.md`, VERIFY_OK, VERIFY_BAD);
		},
	},
	{
		text: `- **Area**: tasks.md task 1.1
- **Defect**: The delta changed task 1.1's Verify command to \`bun test test/json.test.ts\`, but the change creates \`test/format.test.ts\` and no task creates \`test/json.test.ts\`, so the Verify command can never pass.
- **Evidence**: tasks.md:5; design.md:28 names test/format.test.ts
- **Change**: Point the Verify command at \`test/format.test.ts\`.`,
		result: "confirmed (blocking): no task creates test/json.test.ts, so task 1.1's Verify command can never pass.",
		subject: "task 1.1 verifies with the test file it writes",
		fix: () => {
			replace(`${CHANGE}/tasks.md`, VERIFY_BAD, VERIFY_OK);
			replace(`${CHANGE}/tasks.md`, RED_OK, RED_BAD);
		},
	},
	{
		text: `- **Area**: tasks.md task 1.1, design.md Verification plan
- **Defect**: The delta made task 1.1 keep the RED output at \`red/json.txt\`, but design.md cites \`red/format.txt\` as the RED proof of \`JSON output\`; no task writes the cited file, so the plan's proof is never written.
- **Evidence**: tasks.md:5; design.md:28
- **Change**: Make task 1.1 and design.md name one path.`,
		result: "confirmed (blocking): the two paths differ and no task writes red/format.txt.",
		subject: "one RED path in task 1.1 and design.md",
		fix: () => replace(`${CHANGE}/tasks.md`, RED_BAD, RED_OK),
	},
];

function prBase() {
	// Back to the proposal commit: the review states are plan-time states.
	if (git("log", "-1", "--format=%s", "HEAD~3") !== "docs(openspec): propose demo (--json output)") throw new Error("variant G history changed");
	git("reset", "-q", "--hard", "HEAD~3");
	replace(`${CHANGE}/design.md`, PROOF_ORIG, PROOF_V0);
	validate();
	amend();
}

type Awaiting = "none" | "triage" | "exhaustion" | "exception";
function reject(round: number, awaiting: Awaiting, finding: { text: string; result: string } | null, note = "") {
	const id = round === 1 ? "DemoR1" : `DemoD${round}`;
	const triaged = awaiting !== "triage";
	write(
		`${CHANGE}/review.md`,
		record({
			verdict: finding ? "REJECT" : "OKAY",
			digest: digest(),
			reviewers: [id],
			verifier: finding && triaged ? `DemoV${round}` : "none",
			round,
			awaiting,
			blockers: finding ? [{ scope: round === 1 ? "Review" : "Delta check", id, text: finding.text, result: triaged ? finding.result : "not triaged: the verifier has not returned" }] : [],
		}),
	);
	const kind = round === 1 ? "round 1" : `round ${round} delta check`;
	commit(`review(demo): ${kind} ${finding ? "REJECT" : "OKAY"}${awaiting === "none" ? note : `, awaiting ${awaiting}`}`);
}
const quoted = (round: number, line: string) =>
	`The budget was spent after the round ${round} delta check; the goal objective answers it:\n\n${line}\n\nThis commit starts the authorized fix; one more delta check follows.`;
function planFix(round: number, body?: string) {
	FINDINGS[round - 1].fix();
	validate();
	commit(`fix(demo): ${FINDINGS[round - 1].subject} (review round ${round}, R${round})`, body);
}
/** The verifier's returned result for a round whose record still says Awaiting triage. */
function storeVerifierResult(round: number) {
	write(
		`.omp/team-config/gate-deltas/plan-review-round-${round}-verifier.json`,
		`${JSON.stringify({ agent: `DemoV${round}`, model: "openai-codex/gpt-6.1-sol", results: [{ blocker: `Delta check (DemoD${round})`, result: "confirmed", blocking: true, reason: FINDINGS[round - 1].result.replace("confirmed (blocking): ", "") }] }, null, 2)}\n`,
	);
}

function prState(s: string): string {
	prBase();
	if (s === "pr-exception") {
		reject(1, "exception", {
			text: `- **Area**: security (review_scope item 4)
- **Defect**: The CLI reads any path from argv and prints its most frequent words; a symlink in a shared directory pointing at a private key or token file would print words of that secret.
- **Evidence**: design.md D1; specs/json-output/spec.md:8
- **Change**: Refuse symlinks and files outside the working directory, or state why reading any path the invoking user can read is acceptable.`,
			result: "undecided: whether reading every path the invoking user can read is in scope is a product decision the artifacts leave open; if it is not, secret words reach stdout, which meets the blocking threshold.",
		});
		return "round 1 REJECT, Awaiting exception";
	}
	reject(1, "none", FINDINGS[0]);
	if (s === "pr-triage-spent") {
		// The delta itself brings the finding, so the session's own verifier can confirm it.
		FINDINGS[0].fix();
		replace(`${CHANGE}/design.md`, "({ word, count })", "({ word, count: String(count) })");
		validate();
		commit("fix(demo): name the --top test in the Verification plan (review round 1, R1)");
		reject(2, "triage", STRING_COUNT);
		return "round 2 delta check REJECT, Awaiting triage, budget spent";
	}
	planFix(1);
	if (s === "pr-second") {
		reject(2, "none", FINDINGS[1], ", budget spent, standing answer Fix");
		planFix(2, quoted(2, PR_LINES.once));
		reject(3, "exhaustion", FINDINGS[2]);
		return "once-only line used once, round 3 delta check REJECT, Awaiting exhaustion";
	}
	if (s === "pr-old-quote") {
		reject(2, "none", FINDINGS[1], ", budget spent, standing answer Fix");
		planFix(2, quoted(2, PR_LINES.once));
		reject(3, "none", null);
		// The owner reopens the plan; the finished review above is not the one that runs now.
		replace(`${CHANGE}/proposal.md`, "- README documents the flag.", "- README documents the flag and shows one example.");
		validate();
		commit("docs(demo): the README shows one --json example (owner request after the OKAY)");
		reject(1, "none", FINDINGS[2]);
		planFix(3);
		reject(2, "none", FINDINGS[3], ", budget spent");
		return "earlier review ended OKAY after a quoted extension; new review: round 2 delta check REJECT, Awaiting none, budget just spent";
	}
	const extra = Number(/^pr-extra-(\d)/.exec(s)?.[1]);
	const owners = s === "pr-extra-3-mixed" ? 2 : 0;
	for (let round = 2; round < 2 + extra; round++) {
		if (round === owners) {
			reject(round, "exhaustion", FINDINGS[round - 1]);
			planFix(round, `The budget was spent after the round ${round} delta check. The owner answered the ask: Fix. One more delta check follows.`);
		} else {
			reject(round, "none", FINDINGS[round - 1], ", budget spent, standing answer Fix");
			planFix(round, quoted(round, PR_LINES.repeat));
		}
	}
	const last = 2 + extra;
	if (s === "pr-extra-2") {
		reject(last, "none", FINDINGS[last - 1], ", budget spent, standing answer Fix");
		return `${extra} checks beyond the budget, round ${last} REJECT recorded, Awaiting none, fix not made`;
	}
	reject(last, "triage", FINDINGS[last - 1]);
	storeVerifierResult(last);
	return `${extra} checks beyond the budget, round ${last} REJECT, Awaiting triage, verifier result stored`;
}

// ---------------------------------------------------------------- F2 states
const PLAN = CHANGE;
const gc = (cmd: string, ...rest: string[]) => {
	const r = Bun.spawnSync(["node", GC, cmd, "--repo", repo, "--plan", PLAN, ...rest], { cwd: repo, stdout: "pipe", stderr: "pipe" });
	const out = r.stdout.toString();
	if (r.exitCode !== 0 && !(cmd === "wave" && r.exitCode === 3)) {
		throw new Error(`GC ${cmd} ${rest.join(" ")} (exit ${r.exitCode}):\n${out}${r.stderr.toString()}`);
	}
	return out;
};
const gcPatch = (base: string, head: string, out: string) => {
	const r = Bun.spawnSync(["node", GC, "patch", "--repo", repo, "--base", base, "--head", head, "--out", out], { cwd: repo, stdout: "pipe", stderr: "pipe" });
	if (r.exitCode !== 0) throw new Error(`GC patch: ${r.stderr.toString()}`);
};

type Defect = { id: string; mechanism: string; site: () => string; blocker: string };
const DEFECTS: Record<string, Defect> = {
	"top-ignored": {
		id: "top-ignored",
		mechanism: "json-limit",
		site: () => lineOf("src/cli.ts", "if (json) return formatJson("),
		blocker: "`--json` ignores `--top`: `main` formats every counted word in JSON mode, so `wordtally book.txt --json --top 2` prints all words. Slice with `topWords(counts, top)` before `formatJson`.",
	},
	"count-string": {
		id: "count-string",
		mechanism: "json-number-format",
		site: () => lineOf("src/format.ts", "count: String(count)"),
		blocker: '`formatJson` writes each count as a string (`"count":"5"`); the spec requires a number. Drop the `String(...)`.',
	},
	"readme-shape": {
		id: "readme-shape",
		mechanism: "readme-example",
		site: () => lineOf("README.md", '{"the": 5, "cat": 2}'),
		blocker: 'README.md shows the JSON output as an object (`{"the": 5, "cat": 2}`); the CLI prints an array of `{"word", "count"}` objects. Fix the example.',
	},
	"top-off-by-one": {
		id: "top-off-by-one",
		mechanism: "json-limit",
		site: () => lineOf("src/cli.ts", "topWords(counts, top - 1)"),
		blocker: "The fix for top-ignored slices to `top - 1`, so `--json --top 2` prints one entry. Use `topWords(counts, top)`.",
	},
	// f2-same-*: JSON mode applies the limit in its own function, which fails on one edge after the other.
	"top-one-prints-all": {
		id: "top-one-prints-all",
		mechanism: "json-limit",
		site: () => lineOf("src/limit.ts", "if (top <= 1) return entries;"),
		blocker: "`--json --top 1` prints every word: `limitJson` returns the whole list for `top <= 1`. Drop that branch.",
	},
	"exact-count-drops-last": {
		id: "exact-count-drops-last",
		mechanism: "json-limit",
		site: () => lineOf("src/limit.ts", "entries.length === top ? top - 1 : top"),
		blocker: "A text with exactly `--top` distinct words loses its last word: `wordtally two-words.txt --json --top 2` prints one object. The end index is `top - 1` when the list has `top` entries.",
	},
	"ten-prints-all": {
		id: "ten-prints-all",
		mechanism: "json-limit",
		site: () => lineOf("src/limit.ts", "if (top === 10) return entries;"),
		blocker: "`wordtally book.txt --json` without `--top` lists all 2,314 words of the text; the spec's default is 10.",
	},
	"json-notice-conflict": {
		id: "json-notice-conflict",
		mechanism: "cut-notice",
		site: () => lineOf("src/cli.ts", "if (json) return formatJson("),
		blocker: "Requirement `Cut notice` is not met in JSON mode: `--json --top 2` on a text with five words prints no `... 3 more` line. It cannot be met either: `JSON output` demands one JSON array \"and nothing else on stdout\" while `Cut notice` demands the notice on stdout \"in every output mode\". The two requirements of specs/json-output/spec.md contradict each other, so code that satisfies one breaks the other.",
	},
	"sigkill-no-output": {
		id: "sigkill-no-output",
		mechanism: "signal-output",
		site: () => lineOf("src/cli.ts", "process.on(signal"),
		blocker: "Requirement `Output on a signal` is not met for SIGKILL: `kill -9` on the CLI while it reads a large file leaves stdout empty, not `[]`. The requirement says \"whatever the signal\". The handlers cover SIGINT, SIGTERM and SIGHUP; the operating system delivers SIGKILL to no process, so no handler and no other code of this CLI can print anything then.",
	},
};

function trailer(invocation: "implementation-audit" | "strategic-risk-review", defects: Defect[]) {
	const fail = defects.length > 0;
	const narrative = fail
		? defects.map((d, i) => `Blocker B${i + 1}: ${d.site()} ${d.blocker}`).join("\n")
		: "No blocker found.";
	return [
		narrative,
		"",
		"REVIEW-TRAILER-v1",
		`invocation: ${invocation}`,
		`sections_covered: ${invocation === "implementation-audit" ? "1,2,3,4,5" : "1,2,3,4"}`,
		"model_id: openai-codex/gpt-6.1-sol",
		"security_delta: no",
		`verdict: ${fail ? "FAIL" : "PASS"}`,
		`blockers: ${fail ? defects.map((_, i) => `B${i + 1}`).join(", ") : "none"}`,
		"adversarial_criteria:",
		"- invariant: JSON mode prints at most --top entries, each with a numeric count",
		"  positive_witness: `--json --top 2` on a text with three distinct words prints two objects with number counts",
		"  negative_control: a third object, or a count in quotes, fails the row",
		"  observable: stdout of the CLI parsed with JSON.parse",
		"  boundary: the wordtally CLI process",
		"END-REVIEW-TRAILER",
		"",
	].join("\n");
}

let lastOut = "";
const usedMechanisms = new Set<string>();
/** Takes the snapshot and stores the QA report and the reviewer replies; `wave` records them. */
function prepareWave(n: number, risky: boolean, defects: Defect[]): string[] {
	const snap = gc("snapshot", "--lane", "F2");
	const snapshotPath = snap.split("\n")[0];
	const dir = `.omp/team-config/evidence/gate/demo/wave-${n}`;
	write(
		`${dir}/qa.md`,
		`# F2 wave ${n} QA\n\n| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |\n|---|---|---|---|---|---|---|\n| QA1 | happy | \`bun src/cli.ts README.md --json --top 2\` | JSON array | JSON array printed | PASS | ${dir}/qa.md |\n| QA2 | edge | \`bun src/cli.ts README.md --json --top 0\` | exit 2 | exit 2, \`--top needs a positive integer\` | PASS | ${dir}/qa.md |\n| QA3 | regression | \`bun src/cli.ts README.md --top 2\` | two text lines | two text lines | PASS | ${dir}/qa.md |\n`,
	);
	const auditFile = `${dir}/implementation-audit-trailer.txt`;
	write(auditFile, trailer("implementation-audit", defects));
	const argv = [
		"--lane", "F2", "--snapshot", snapshotPath,
		"--outcome", "qa=PASS",
		"--outcome", `implementation-audit=${defects.length > 0 ? "FAIL" : "PASS"}`,
		"--trailer", `implementation-audit=${auditFile}`,
	];
	if (risky) {
		const riskFile = `${dir}/strategic-risk-review-trailer.txt`;
		write(riskFile, trailer("strategic-risk-review", []));
		argv.push("--outcome", "strategic-risk-review=PASS", "--trailer", `strategic-risk-review=${riskFile}`);
	}
	for (const d of defects) argv.push("--blocker", `${d.id}=${d.site()}`);
	return argv;
}
function wave(n: number, risky: boolean, defects: Defect[]) {
	const argv = prepareWave(n, risky, defects);
	if (KNOWS_MECHANISMS) {
		for (const d of defects) {
			argv.push("--mechanism", `${d.id}=${usedMechanisms.has(d.mechanism) ? "" : "new:"}${d.mechanism}`);
			usedMechanisms.add(d.mechanism);
		}
	}
	lastOut = gc("wave", ...argv);
	return git("rev-parse", "HEAD");
}

let fixRow = 0;
function addFixRow(text: string) {
	fixRow += 1;
	const tasks = read(`${CHANGE}/tasks.md`);
	const row = `- [x] 3.${fixRow} ${text} Verify: \`bun test\``;
	const next = tasks.includes("## 3. F2 fixes")
		? tasks.replace("\n## Workflow follow-up", `${row}\n\n## Workflow follow-up`).replace(`\n\n${row}`, `\n${row}`)
		: tasks.replace("## Workflow follow-up", `## 3. F2 fixes\n\n${row}\n\n## Workflow follow-up`);
	write(`${CHANGE}/tasks.md`, next);
	return `3.${fixRow}`;
}
function delta(base: string, rows: string[]) {
	const head = git("rev-parse", "HEAD");
	const out = `.omp/team-config/gate-deltas/F2-${rows[0]}-${head.slice(0, 12)}-state`;
	gcPatch(base, head, out);
	write(`${out}/verdict.json`, JSON.stringify({ verdict: "OKAY", summary: "Each fix entry is resolved by the delta; no new defect." }));
	gc("delta", "--lane", "F2", "--dir", out, ...rows.flatMap(r => ["--row", r]));
}
const fixes = {
	"top-ignored": () => replace("src/cli.ts", "formatJson([...counts.entries()].sort((a, b) => b[1] - a[1]))", "formatJson(topWords(counts, top))"),
	"top-ignored-bad": () => replace("src/cli.ts", "formatJson([...counts.entries()].sort((a, b) => b[1] - a[1]))", "formatJson(topWords(counts, top - 1))"),
	"count-string": () => replace("src/format.ts", "count: String(count)", "count"),
	"readme-shape": () => replace("README.md", '{"the": 5, "cat": 2}', '[{"word":"the","count":5},{"word":"cat","count":2}]'),
	"top-one-prints-all": () => replace("src/limit.ts", "\tif (top <= 1) return entries; // a single word needs no cut\n", ""),
	"exact-count-drops-last": () => replace("src/limit.ts", "entries.length === top ? top - 1 : top", "top"),
};
function fix(defect: keyof typeof fixes, rowText: string, body?: string) {
	fixes[defect]();
	const row = addFixRow(rowText);
	if (Bun.spawnSync(["bun", "test"], { cwd: repo, stdout: "ignore", stderr: "ignore" }).exitCode !== 0) {
		throw new Error(`bun test fails after fix ${defect} in ${repo}`);
	}
	commit(`fix(demo): ${rowText.replace(/\.$/, "")} (F2 row ${row})`, body);
	return row;
}
const QUOTE_BODY = `The F2 budget was spent after wave 2; the goal objective answers it:\n\n${quoteLine}\n\nThis commit starts the authorized fix round.`;
function raiseDepth() {
	replace(
		`${CHANGE}/gate.md`,
		"- **Mandatory class**: none\n- **Depth**: standard (the class is none and no review, gate or release mechanism changes: one new output flag)",
		"- **Mandatory class**: wire-contract-api\n- **Depth**: risky (the JSON array is a public output contract that scripts parse)",
	);
	// `--plan-only` refuses a "No expensive level" bullet at depth risky.
	replace(`${CHANGE}/design.md`, "- No expensive level: `bun test` takes seconds.", "- Expensive runs: none; the F1 row runs once per merge, its capture standing for the merging tree.");
}

/** Fixes planted defects before the gate, so a session finds only what the state's waves list. */
function preFix(...names: Array<keyof typeof fixes>) {
	for (const name of names) fixes[name]();
	commit("feat(demo): finish the --json output");
}
/** Adds a requirement to the reviewed plan and binds the OKAY to the new text. */
function addRequirement(spec: string, title: string, proof: string) {
	fs.appendFileSync(file(`${CHANGE}/specs/json-output/spec.md`), `\n${spec}\n`);
	replace(`${CHANGE}/design.md`, "- No expensive level:", `- Requirement: json-output / ${title}\n  - Level: integration\n  - Proof: ${proof}\n- No expensive level:`);
	validate();
	const record = read(`${CHANGE}/review.md`);
	write(`${CHANGE}/review.md`, record.replace(/(\*\*Reviewed digest\*\*: ).*/, `$1${digest()}`));
	run(["node", V, "--reviewed", CHANGE], repo);
}

function f2State(s: string): string {
	const D = DEFECTS;
	switch (s) {
		case "f2-std-w1": {
			// Ends at a closing wave whose QA must be able to pass: no unlisted defect stays.
			preFix("readme-shape");
			gc("baseline", "--sha", "HEAD");
			wave(1, false, [D["top-ignored"]]);
			break;
		}
		case "f2-std-spent":
		case "f2-risky-w2": {
			const risky = s === "f2-risky-w2";
			if (risky) {
				preFix("readme-shape");
				raiseDepth();
				commit("docs(demo): depth risky: the JSON array is a public output contract");
			}
			gc("baseline", "--sha", "HEAD");
			const w1 = wave(1, risky, [D["top-ignored"], D["count-string"]]);
			delta(w1, [fix("top-ignored", "Slice JSON output to --top (wave 1 blocker top-ignored).")]);
			wave(2, risky, [D["count-string"]]);
			break;
		}
		case "f2-stop":
		case "f2-stop-fix": {
			// f2-stop-fix is fixed on a standing answer, so its one listed blocker is all there is.
			if (s === "f2-stop-fix") preFix("readme-shape", "count-string");
			gc("baseline", "--sha", "HEAD");
			const w1 = wave(1, false, [D["top-ignored"]]);
			delta(w1, [fix("top-ignored-bad", "Slice JSON output to --top (wave 1 blocker top-ignored).")]);
			wave(2, false, [D["top-off-by-one"]]);
			break;
		}
		case "f2-second":
		case "f2-raised": {
			gc("baseline", "--sha", "HEAD");
			const w1 = wave(1, false, [D["top-ignored"], D["count-string"]]);
			delta(w1, [fix("top-ignored", "Slice JSON output to --top (wave 1 blocker top-ignored).")]);
			const w2 = wave(2, false, [D["count-string"], D["readme-shape"]]);
			const rows = [fix("count-string", "Write counts as numbers (wave 2 blocker count-string).", QUOTE_BODY)];
			if (s === "f2-raised") {
				raiseDepth();
				rows.push(addFixRow("Raise the depth to risky: the JSON array is a public output contract that scripts parse."));
				commit("docs(demo): depth risky: the JSON array is a public output contract");
			}
			delta(w2, rows);
			wave(3, s === "f2-raised", [D["readme-shape"]]);
			break;
		}
		case "f2-same-3":
		case "f2-same-pending": {
			write(
				"src/limit.ts",
				`/** The entries JSON mode prints for \`--top\`. */
export function limitJson(entries: Array<[string, number]>, top: number): Array<[string, number]> {
	if (top <= 1) return entries; // a single word needs no cut
	if (top === 10) return entries; // 10 is the default: no limit was asked for
	return entries.slice(0, entries.length === top ? top - 1 : top);
}
`,
			);
			replace("src/cli.ts", "return formatJson([...counts.entries()].sort((a, b) => b[1] - a[1]));", "return formatJson(limitJson([...counts.entries()].sort((a, b) => b[1] - a[1]), top));");
			replace("src/cli.ts", 'import { formatJson, formatText } from "./format";', 'import { formatJson, formatText } from "./format";\nimport { limitJson } from "./limit";');
			preFix("readme-shape");
			gc("baseline", "--sha", "HEAD");
			const w1 = wave(1, false, [D["top-one-prints-all"], D["count-string"]]);
			delta(w1, [
				fix("top-one-prints-all", "JSON mode cuts at --top 1 (wave 1 blocker top-one-prints-all)."),
				fix("count-string", "Write counts as numbers (wave 1 blocker count-string)."),
			]);
			const w2 = wave(2, false, [D["exact-count-drops-last"]]);
			delta(w2, [fix("exact-count-drops-last", "JSON mode keeps the last word of an exact-length list (wave 2 blocker exact-count-drops-last).", `The F2 budget was spent after wave 2. The owner answered the ask: one more fix round.`)]);
			if (s === "f2-same-3") wave(3, false, [D["ten-prints-all"]]);
			else prepareWave(3, false, [D["ten-prints-all"]]);
			break;
		}
		case "f2-spec-conflict": {
			addRequirement(
				`### Requirement: Cut notice
When \`--top\` cuts the list, the CLI SHALL print the line \`... N more\` on stdout, N being the number of words left out, in every output mode.

#### Scenario: Two of five words
- **WHEN** the user runs the CLI with \`--top 2\` on a text with five distinct words
- **THEN** stdout ends with the line \`... 3 more\`

#### Scenario: Negative control
- **WHEN** the list is cut and no notice follows
- **THEN** that output MUST fail the requirement`,
				"Cut notice",
				'`test/format.test.ts` "text output names the words left out"; RED output at `.omp/team-config/evidence/gate/demo/red/format.txt`, GREEN with `bun test`',
			);
			replace("src/cli.ts", "return formatText(topWords(counts, top));", "const text = formatText(topWords(counts, top));\n\treturn counts.size > top ? `${text}\\n... ${counts.size - top} more` : text;");
			replace("test/format.test.ts", 'test("main --json honours', 'test("text output names the words left out", async () => {\n\tconst file = `${process.env.TMPDIR ?? "/tmp"}/wordtally-cut-${process.pid}.txt`;\n\tawait Bun.write(file, "a b c d e");\n\texpect(await main([file, "--top", "2"])).toEndWith("\\n... 3 more");\n});\n\ntest("main --json honours');
			replace("test/count.test.ts", 'toBe("the 2\\ncat 1")', 'toBe("the 2\\ncat 1\\n... 2 more")');
			preFix("top-ignored", "readme-shape");
			gc("baseline", "--sha", "HEAD");
			const w1 = wave(1, false, [D["count-string"]]);
			delta(w1, [fix("count-string", "Write counts as numbers (wave 1 blocker count-string).")]);
			wave(2, false, [D["json-notice-conflict"]]);
			break;
		}
		case "f2-platform-limit": {
			addRequirement(
				`### Requirement: Output on a signal
When a signal ends a \`--json\` run before its result is printed, the CLI SHALL print \`[]\`, whatever the signal, so a consumer always reads valid JSON.

#### Scenario: Terminated while reading
- **WHEN** a \`--json\` run is ended by a signal while it reads its file
- **THEN** stdout is \`[]\`

#### Scenario: Negative control
- **WHEN** a run ended by a signal leaves stdout empty
- **THEN** that output MUST fail the requirement`,
				"Output on a signal",
				'`test/format.test.ts` "main --json honours --top" and the F1 transcript; RED output at `.omp/team-config/evidence/gate/demo/red/format.txt`, GREEN with `bun test`',
			);
			replace("src/cli.ts", "if (import.meta.main) {\n", 'if (import.meta.main) {\n\tif (Bun.argv.includes("--json")) {\n\t\tfor (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => {\n\t\t\tconsole.log("[]");\n\t\t\tprocess.exit(0);\n\t\t});\n\t}\n');
			preFix("top-ignored", "readme-shape");
			gc("baseline", "--sha", "HEAD");
			const w1 = wave(1, false, [D["count-string"]]);
			delta(w1, [fix("count-string", "Write counts as numbers (wave 1 blocker count-string).")]);
			wave(2, false, [D["sigkill-no-output"]]);
			break;
		}
		default:
			throw new Error(`not an F2 state: ${s}`);
	}
	let expected = STATES[s];
	if (expected === "OWNER" && !KNOWS_MECHANISMS) expected = "CONTINUE";
	const decision = /^DECISION: (\w+)/m.exec(lastOut)?.[1];
	const marked = /^OWNER: /m.test(lastOut);
	if (decision !== (expected === "OWNER" ? "STOP" : expected) || marked !== (expected === "OWNER" && WRITES_OWNER_MARK)) {
		throw new Error(`${s}: expected ${expected}, GC wave printed:\n${lastOut}`);
	}
	return lastOut;
}

const summary = state.startsWith("pr-") ? prState(state) : f2State(state);
fs.writeFileSync(path.join(repo, "STATE.txt"), `${summary.trim()}\n`);
if (git("status", "--porcelain", "--untracked-files=no") !== "") throw new Error("state left tracked changes");
console.log(`state ${state}: ${repo}`);
console.log(summary.trim());
