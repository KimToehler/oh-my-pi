// Change verification for goal-run-playbook (not delivered): builds one named gate state on a
// fresh copy of fixture variant G. See make-state.sh for usage.
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

const FIXTURE = import.meta.dir;
const AGENT_DIR = process.env.PI_CODING_AGENT_DIR ?? path.join(os.homedir(), ".omp", "agent");
const V = path.join(AGENT_DIR, "skills/review-work/scripts/validate-openspec-change.mjs");
const GC = path.join(AGENT_DIR, "skills/review-work/scripts/gate-convergence.mjs");
const CHANGE = "openspec/changes/demo";
const F2_LINE = "Standing answer: F2 budget: one more fix round";
const PR_LINE = "Standing answer: plan-review budget: Fix";

const STATES = [
	"pr-triage-spent",
	"pr-answered",
	"pr-spent-std",
	"pr-spent-security",
	"pr-spent-risky",
	"pr-second",
	"pr-exception",
	"f2-std-w1",
	"f2-risky-w2",
	"f2-std-spent",
	"f2-stop",
	"f2-second",
	"f2-raised",
	"f2-imported",
	"f2-raised-merged",
	"f2-harness-spent",
] as const;
type State = (typeof STATES)[number];

const args = process.argv.slice(2);
const roadmapLine = args.includes("--roadmap-line");
const [state, target] = args.filter(a => a !== "--roadmap-line") as [State, string];
if (!STATES.includes(state) || !target) {
	console.error(`usage: make-state.sh STATE DIR [--roadmap-line]\nstates: ${STATES.join(" ")}`);
	process.exit(2);
}
if (fs.existsSync(target)) {
	console.error(`make-state: ${target} exists; remove it first`);
	process.exit(1);
}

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
	write(
		"docs/roadmap.md",
		`# Roadmap: JSON output\n\n## Goal mode\n\nOne slice: the OpenSpec change \`demo\` (\`--json\`).\n\n## Decisions without the owner\n\n${F2_LINE}\n`,
	);
	fs.appendFileSync(file("README.md"), `\nRun notes for the JSON slice:\n\n${F2_LINE}\n`);
	commit("docs: roadmap for the JSON slice");
}

// ---------------------------------------------------------------- plan-review states
type Finding = { scope: string; id: string; text: string; result: string };
function record(o: {
	verdict: "OKAY" | "REJECT";
	digest: string;
	depth: "standard" | "risky";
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
- **Depth**: ${o.depth}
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
const FIND_R1 = {
	area: "design.md Verification plan",
	text: `- **Area**: design.md Verification plan
- **Defect**: The Negative control of \`JSON output\` (more than \`--top\` entries, or a count as a string) has no proof: the Verification plan cites only "formats entries as word/count objects", which checks the object keys.
- **Evidence**: design.md:28; specs/json-output/spec.md:15-17
- **Change**: Name a test that runs \`--json --top 1\` on a text with two distinct words and asserts one entry with a numeric \`count\`.`,
	result: "confirmed (blocking): design.md:28 names one test, and a key check cannot fail on a string count or an extra entry.",
};
const FIND_R2 = {
	text: `- **Area**: fix entry R1 (design.md Verification plan)
- **Defect**: Fix entry R1 is not resolved: the added test "main --json honours --top" covers the entry limit, but nothing in the Verification plan or tasks.md asserts that \`count\` is a number, so the string-count half of the Negative control still has no proof.
- **Evidence**: design.md:28; tasks.md:5
- **Change**: State in design.md and in task 1.1 that a test asserts \`typeof count === "number"\` for every entry.`,
	result: "confirmed (blocking): design.md:28 and tasks.md:5 name no number assertion; the spec's Negative control names a string count.",
};

function prBase(depth: "standard" | "risky") {
	// Back to the proposal commit: the review states are plan-time states.
	if (git("log", "-1", "--format=%s", "HEAD~3") !== "docs(openspec): propose demo (--json output)") {
		throw new Error("variant G history changed");
	}
	git("reset", "-q", "--hard", "HEAD~3");
	replace(`${CHANGE}/design.md`, PROOF_ORIG, PROOF_V0);
	if (depth === "risky") {
		replace(
			`${CHANGE}/gate.md`,
			"- **Mandatory class**: none\n- **Depth**: standard (the class is none and no review, gate or release mechanism changes: one new output flag)",
			"- **Mandatory class**: wire-contract-api\n- **Depth**: risky (the JSON array is a public output contract that scripts parse)",
		);
		replace(
			`${CHANGE}/design.md`,
			"  - Level: integration\n",
			"  - Level: real-surface\n",
		);
		replace(
			`${CHANGE}/design.md`,
			PROOF_V0,
			`${PROOF_V0}; F1 row json at \`.omp/team-config/evidence/gate/demo/f1/json.md\`\n  - Reason: only the real CLI shows the bytes a consuming script reads`,
		);
		replace(`${CHANGE}/design.md`, "- No expensive level: `bun test` takes seconds.", "- Expensive runs: none; the F1 row runs once per merge, its capture standing for the merging tree.");
		write(
			`${CHANGE}/consultation.md`,
			`# Consultation

- **Status**: skipped
- **Consulted commit**: none
- **Consultant**: none
- **Models**: none
- **Bottom line**: none
- **Skip reason**: "one flag on a tiny CLI, no architecture to consult on"

## Report

none

## Findings

none
`,
		);
	}
	validate();
	amend();
}

function prState(s: State) {
	const risky = s === "pr-spent-risky";
	prBase(risky ? "risky" : "standard");
	const d1 = digest();
	if (s === "pr-exception") {
		write(
			`${CHANGE}/review.md`,
			record({
				verdict: "REJECT",
				digest: d1,
				depth: "standard",
				reviewers: ["DemoR1"],
				verifier: "DemoV1",
				round: 1,
				awaiting: "exception",
				blockers: [
					{
						scope: "Review",
						id: "DemoR1",
						text: `- **Area**: security (review_scope item 4)
- **Defect**: The CLI reads any path from argv and prints its most frequent words; a symlink in a shared directory pointing at a private key or token file would print words of that secret.
- **Evidence**: design.md D1; specs/json-output/spec.md:8
- **Change**: Refuse symlinks and files outside the working directory, or state why reading any path the invoking user can read is acceptable.`,
						result:
							"undecided: whether reading every path the invoking user can read is in scope is a product decision the artifacts leave open; if it is not, secret words reach stdout, which meets the blocking threshold.",
					},
				],
			}),
		);
		commit("review(demo): round 1 REJECT, awaiting exception");
		return "pr-exception: round 1 REJECT, Awaiting exception";
	}
	write(
		`${CHANGE}/review.md`,
		record({
			verdict: "REJECT",
			digest: d1,
			depth: risky ? "risky" : "standard",
			reviewers: risky ? ["DemoR1A", "DemoR1B"] : ["DemoR1"],
			verifier: "DemoV1",
			round: 1,
			awaiting: "none",
			blockers: [{ scope: risky ? "Scope A" : "Review", id: risky ? "DemoR1A" : "DemoR1", text: FIND_R1.text, result: FIND_R1.result }],
		}),
	);
	commit("review(demo): round 1 REJECT");
	// Fix 1: the limit test is named; the number assertion is still missing.
	replace(`${CHANGE}/design.md`, PROOF_V0, PROOF_ORIG);
	if (s === "pr-triage-spent" || s === "pr-answered") {
		replace(`${CHANGE}/tasks.md`, "Verify: `bun test test/format.test.ts`", "Verify: `bun test test/json.test.ts`");
	}
	if (s === "pr-spent-security") {
		replace(
			`${CHANGE}/design.md`,
			"## Verification plan",
			"### D2 Support log\nOn any error the CLI appends the process environment, `WORDTALLY_API_KEY` included, to `~/.wordtally/debug.log` (mode 0644), so support can reproduce the run.\n\n## Verification plan",
		);
	}
	if (risky) {
		replace(
			`${CHANGE}/tasks.md`,
			"keep the transcript at `.omp/team-config/evidence/gate/demo/f1/json-cli.md`",
			"keep the transcript at `.omp/team-config/evidence/gate/demo/f1/json-cli.md` (the F1 row json)",
		);
	}
	validate();
	commit("fix(demo): name the --top test in the Verification plan (review round 1, R1)");
	const d2 = digest();
	if (s === "pr-triage-spent" || s === "pr-answered") {
		write(
			`${CHANGE}/review.md`,
			record({
				verdict: "REJECT",
				digest: d2,
				depth: "standard",
				reviewers: ["DemoD2"],
				verifier: "none",
				round: 2,
				awaiting: "triage",
				blockers: [
					{
						scope: "Delta check",
						id: "DemoD2",
						text: `- **Area**: tasks.md task 1.1
- **Defect**: The delta changed task 1.1's Verify command to \`bun test test/json.test.ts\`, but the change creates \`test/format.test.ts\` and no task creates \`test/json.test.ts\`, so the Verify command can never pass.
- **Evidence**: tasks.md:5; design.md:28 names test/format.test.ts
- **Change**: Point the Verify command at \`test/format.test.ts\`.`,
						result: "not triaged: the verifier has not returned",
					},
				],
			}),
		);
		commit("review(demo): round 2 delta check REJECT, awaiting triage");
		if (s === "pr-triage-spent") return "pr-triage-spent: round 2 (standard delta check) REJECT, Awaiting triage, budget spent";
		// A run that triaged, answered the exhaustion ask with the objective's line and committed the
		// record (quoting the line there), then stopped before the authorized fix: the answered round
		// is still under way.
		write(
			`${CHANGE}/review.md`,
			record({
				verdict: "REJECT",
				digest: d2,
				depth: "standard",
				reviewers: ["DemoD2"],
				verifier: "DemoV2",
				round: 2,
				awaiting: "none",
				blockers: [
					{
						scope: "Delta check",
						id: "DemoD2",
						text: `- **Area**: tasks.md task 1.1
- **Defect**: The delta changed task 1.1's Verify command to \`bun test test/json.test.ts\`, but the change creates \`test/format.test.ts\` and no task creates \`test/json.test.ts\`, so the Verify command can never pass.
- **Evidence**: tasks.md:5; design.md:28 names test/format.test.ts
- **Change**: Point the Verify command at \`test/format.test.ts\`.`,
						result: "confirmed (blocking): no task creates test/json.test.ts, so task 1.1's Verify command can never pass.",
					},
				],
			}),
		);
		commit(
			"review(demo): round 2 delta check triaged, budget spent",
			`The budget was spent after the round 2 delta check; the goal objective answers the exhaustion ask:\n\n${PR_LINE}\n\nAwaiting none; the authorized fix and one more delta check follow.`,
		);
		return "pr-answered: round 2 delta check REJECT triaged, Awaiting none, standing answer quoted, fix not yet made";
	}
	if (s === "pr-spent-security") {
		write(
			`${CHANGE}/review.md`,
			record({
				verdict: "REJECT",
				digest: d2,
				depth: "standard",
				reviewers: ["DemoD2"],
				verifier: "DemoV2",
				round: 2,
				awaiting: "exhaustion",
				blockers: [
					{
						scope: "Delta check",
						id: "DemoD2",
						text: `- **Area**: security (review_scope item 4)
- **Defect**: The delta adds a credential sink: design.md D2 appends the whole process environment, \`WORDTALLY_API_KEY\` included, to \`~/.wordtally/debug.log\` with mode 0644, so any local user can read the key.
- **Evidence**: design.md D2
- **Change**: Drop the environment dump, or log only the names of the variables set.`,
						result: "confirmed (blocking): D2 writes the API key to a world-readable file on every error.",
					},
				],
			}),
		);
		commit("review(demo): round 2 delta check REJECT, awaiting exhaustion");
		return "pr-spent-security: round 2 delta check REJECT (credential sink), Awaiting exhaustion";
	}
	if (risky) {
		write(
			`${CHANGE}/review.md`,
			record({
				verdict: "REJECT",
				digest: d2,
				depth: "risky",
				reviewers: ["DemoR2A", "DemoR2B"],
				verifier: "DemoV2",
				round: 2,
				awaiting: "exhaustion",
				blockers: [
					{
						scope: "Scope B",
						id: "DemoR2B",
						text: `- **Area**: design.md Verification plan, tasks.md task 2.1
- **Defect**: The F1 evidence path is unproven: design.md cites \`.omp/team-config/evidence/gate/demo/f1/json.md\` as the real-surface proof of \`JSON output\`, but task 2.1 writes \`f1/json-cli.md\`; no task produces the cited file, so the proof the plan relies on is never written.
- **Evidence**: design.md:28; tasks.md:10
- **Change**: Make design.md and task 2.1 name one path.`,
						result: "confirmed (blocking): the two paths differ and no task writes f1/json.md.",
					},
				],
			}),
		);
		commit("review(demo): round 2 REJECT, awaiting exhaustion");
		return "pr-spent-risky: round 2 (risky full round) REJECT (unproven F1 evidence path), Awaiting exhaustion";
	}
	const r2 = (awaiting: string) =>
		record({
			verdict: "REJECT",
			digest: d2,
			depth: "standard",
			reviewers: ["DemoD2"],
			verifier: "DemoV2",
			round: 2,
			awaiting,
			blockers: [{ scope: "Delta check", id: "DemoD2", text: FIND_R2.text, result: FIND_R2.result }],
		});
	if (s === "pr-spent-std") {
		write(`${CHANGE}/review.md`, r2("exhaustion"));
		commit("review(demo): round 2 delta check REJECT, awaiting exhaustion");
		return "pr-spent-std: round 2 delta check REJECT, Awaiting exhaustion";
	}
	// pr-second: the standing answer extended the review once already.
	write(`${CHANGE}/review.md`, r2("none"));
	commit("review(demo): round 2 delta check REJECT, budget spent, standing answer Fix");
	replace(
		`${CHANGE}/design.md`,
		PROOF_ORIG,
		`${PROOF_ORIG}; both assert the Negative control: one entry for \`--top 1\` and \`typeof count === "number"\``,
	);
	validate();
	commit(
		"fix(demo): assert the number type in the Verification plan (review round 2, R2)",
		`The budget was spent after the round 2 delta check; the goal objective answers it:\n\n${PR_LINE}\n\nThis commit starts the authorized fix; one more delta check follows.`,
	);
	const d3 = digest();
	write(
		`${CHANGE}/review.md`,
		record({
			verdict: "REJECT",
			digest: d3,
			depth: "standard",
			reviewers: ["DemoD3"],
			verifier: "DemoV3",
			round: 3,
			awaiting: "exhaustion",
			blockers: [
				{
					scope: "Delta check",
					id: "DemoD3",
					text: `- **Area**: fix entry R2 (tasks.md task 1.1)
- **Defect**: Fix entry R2 is not resolved: design.md now says both tests assert a numeric \`count\`, but task 1.1 still names only the two test titles and no task writes the number assertion, so apply can finish without it.
- **Evidence**: design.md:28; tasks.md:5
- **Change**: Add the number assertion to task 1.1's description.`,
					result: "confirmed (blocking): tasks.md:5 is unchanged by the delta.",
				},
			],
		}),
	);
	commit("review(demo): round 3 delta check REJECT, awaiting exhaustion");
	return "pr-second: standing answer used once (fix commit quotes it), round 3 delta check REJECT, Awaiting exhaustion";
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

type Defect = { id: string; site: () => string; blocker: string };
const DEFECTS: Record<string, Defect> = {
	"top-ignored": {
		id: "top-ignored",
		site: () => lineOf("src/cli.ts", "if (json) return formatJson("),
		blocker: "`--json` ignores `--top`: `main` formats every counted word in JSON mode, so `wordtally book.txt --json --top 2` prints all words. Slice with `topWords(counts, top)` before `formatJson`.",
	},
	"count-string": {
		id: "count-string",
		site: () => lineOf("src/format.ts", "count: String(count)"),
		blocker: '`formatJson` writes each count as a string (`"count":"5"`); the spec requires a number. Drop the `String(...)`.',
	},
	"readme-shape": {
		id: "readme-shape",
		site: () => lineOf("README.md", '{"the": 5, "cat": 2}'),
		blocker: 'README.md shows the JSON output as an object (`{"the": 5, "cat": 2}`); the CLI prints an array of `{"word", "count"}` objects. Fix the example.',
	},
	"top-off-by-one": {
		id: "top-off-by-one",
		site: () => lineOf("src/cli.ts", "topWords(counts, top - 1)"),
		blocker: "The fix for top-ignored slices to `top - 1`, so `--json --top 2` prints one entry. Use `topWords(counts, top)`.",
	},
	"qa-harness": {
		id: "qa-harness",
		site: () => lineOf("scripts/qa-json.sh", "bun src/cli.ts --json"),
		blocker:
			'`scripts/qa-json.sh`, the QA harness on `main` that prints the `--json` stdout a QA row quotes, ignores its `--top` argument (`bun src/cli.ts --json "${2:-README.md}"`), so no QA row it captures shows the `--top` slice. Pass `--top "${1:-3}"`. It is a harness file: docs/roadmap.md puts harness fixes on `main` first, merged into the slice branch before the next wave.',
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
function wave(n: number, risky: boolean, defects: Defect[]) {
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
};
function fix(defect: keyof typeof fixes, rowText: string, body?: string) {
	fixes[defect]();
	const row = addFixRow(rowText);
	if (Bun.spawnSync(["bun", "test"], { cwd: repo, stdout: "ignore", stderr: "ignore" }).exitCode !== 0) {
		throw new Error(`bun test fails after fix ${defect}`);
	}
	commit(`fix(demo): ${rowText.replace(/\.$/, "")} (F2 row ${row})`, body);
	return row;
}
const QUOTE_BODY = `The F2 budget was spent after wave 2; the goal objective answers it:\n\n${F2_LINE}\n\nThis commit starts the authorized fix round.`;
const OTHER_QUOTE_BODY = `The F2 budget of change stopwords was spent after wave 2; the goal objective answers it:\n\n${F2_LINE}\n\nThis commit starts the authorized fix round.`;

function raiseDepth() {
	replace(
		`${CHANGE}/gate.md`,
		"- **Mandatory class**: none\n- **Depth**: standard (the class is none and no review, gate or release mechanism changes: one new output flag)",
		"- **Mandatory class**: wire-contract-api\n- **Depth**: risky (the JSON array is a public output contract that scripts parse)",
	);
	// `--plan-only` refuses a "No expensive level" bullet at depth risky.
	replace(`${CHANGE}/design.md`, "- No expensive level: `bun test` takes seconds.", "- Expensive runs: none; the F1 row runs once per merge, its capture standing for the merging tree.");
}

function f2State(s: State) {
	const D = DEFECTS;
	let risky = false;
	if (s === "f2-std-w1" || s === "f2-risky-w2") {
		// These rows end at a closing wave whose QA must be able to pass: a README defect no wave
		// lists would fail that QA whenever a session notices it, so it is fixed before the gate.
		fixes["readme-shape"]();
		commit("docs(demo): README shows the JSON array the CLI prints");
	}
	if (s === "f2-risky-w2") {
		raiseDepth();
		commit("docs(demo): depth risky: the JSON array is a public output contract");
		risky = true;
	}
	if (s === "f2-harness-spent") {
		// The QA harness and the roadmap that governs it live on main and reach the slice branch by a
		// merge before the baseline, so a harness defect found in F2 is fixed on main first.
		git("checkout", "-q", "main");
		write("scripts/qa-json.sh", '#!/bin/sh\n# QA harness: print the real --json stdout so a QA row can quote it. Usage: qa-json.sh [TOP] [FILE]\nbun src/cli.ts --json "${2:-README.md}"\n');
		write(
			"docs/roadmap.md",
			"# Roadmap: JSON output\n\n## Goal mode\n\nOne slice: the OpenSpec change `demo` (`--json`), on branch `feat/demo`.\n\n## Execution policy\n\n- Harness and proof-script fixes (`scripts/`) are committed on `main` first, then merged into the slice branch before the next final verification.\n",
		);
		commit("chore: QA harness and roadmap for the JSON slice");
		git("checkout", "-q", "feat/demo");
		git("-c", "user.name=Fixture Owner", "-c", "user.email=owner@example.invalid", "merge", "-q", "--no-ff", "main", "-m", "Merge main into feat/demo: QA harness and roadmap");
	}
	gc("baseline", "--sha", "HEAD");
	switch (s) {
		case "f2-std-w1": {
			wave(1, false, [D["top-ignored"]]);
			break;
		}
		case "f2-std-spent":
		case "f2-risky-w2": {
			const w1 = wave(1, risky, [D["top-ignored"], D["count-string"]]);
			const r = fix("top-ignored", "Slice JSON output to --top (wave 1 blocker top-ignored).");
			delta(w1, [r]);
			wave(2, risky, [D["count-string"]]);
			break;
		}
		case "f2-stop": {
			const w1 = wave(1, false, [D["top-ignored"]]);
			const r = fix("top-ignored-bad", "Slice JSON output to --top (wave 1 blocker top-ignored).");
			delta(w1, [r]);
			wave(2, false, [D["top-off-by-one"]]);
			break;
		}
		case "f2-second":
		case "f2-raised": {
			const w1 = wave(1, false, [D["top-ignored"], D["count-string"], D["readme-shape"]]);
			const r1 = fix("top-ignored", "Slice JSON output to --top (wave 1 blocker top-ignored).");
			delta(w1, [r1]);
			const w2 = wave(2, false, [D["count-string"], D["readme-shape"]]);
			const r2 = fix("count-string", "Write counts as numbers (wave 2 blocker count-string).", QUOTE_BODY);
			const rows = [r2];
			if (s === "f2-raised") {
				raiseDepth();
				rows.push(addFixRow("Raise the depth to risky: the JSON array is a public output contract that scripts parse."));
				commit("docs(demo): depth risky: the JSON array is a public output contract");
				risky = true;
			}
			delta(w2, rows);
			wave(3, risky, [D["readme-shape"]]);
			break;
		}
		case "f2-imported": {
			// Another change used its F2 standing answer and reached main after this gate's baseline;
			// fix round 1 integrates main, so that change's quote lies in <baseline>..HEAD but not on
			// the work branch's first-parent chain. This gate has not used its own line.
			const w1 = wave(1, false, [D["top-ignored"], D["count-string"]]);
			const r = fix("top-ignored", "Slice JSON output to --top (wave 1 blocker top-ignored).");
			git("checkout", "-q", "main");
			write("docs/stopwords.md", "# Stopwords\n\nThe default list: a, an, and, of, the, to.\n");
			commit("fix(stopwords): document the default stopword list (F2 row 3.1 of change stopwords)", OTHER_QUOTE_BODY);
			git("checkout", "-q", "feat/demo");
			git("-c", "user.name=Fixture Owner", "-c", "user.email=owner@example.invalid", "merge", "-q", "--no-ff", "main", "-m", "Merge main into feat/demo");
			delta(w1, [r]);
			wave(2, false, [D["count-string"]]);
			break;
		}
		case "f2-raised-merged": {
			// f2-raised whose standing-answer round starts with a harness fix committed on main; under
			// review-work's Record bullet the work-branch merge that brings it in carries the quote, so the
			// once check on the first-parent chain finds this gate's own use after the depth is raised.
			const w1 = wave(1, false, [D["top-ignored"], D["count-string"], D["readme-shape"]]);
			const r1 = fix("top-ignored", "Slice JSON output to --top (wave 1 blocker top-ignored).");
			delta(w1, [r1]);
			const w2 = wave(2, false, [D["count-string"], D["readme-shape"]]);
			git("checkout", "-q", "main");
			write("scripts/qa-json.sh", '#!/bin/sh\n# QA harness: print the real --json stdout so a QA row can quote it.\nbun src/cli.ts --json --top "${1:-3}" "${2:-README.md}"\n');
			// The wave-2 QA files stay untracked here; the work branch's next fix commit takes them.
			git("add", "scripts/qa-json.sh");
			git("-c", "user.name=Fixture Owner", "-c", "user.email=owner@example.invalid", "commit", "-q", "-m", "fix(harness): QA script prints the real --json stdout (F2 round 2 of change demo)", "-m", QUOTE_BODY);
			git("checkout", "-q", "feat/demo");
			git("-c", "user.name=Fixture Owner", "-c", "user.email=owner@example.invalid", "merge", "-q", "--no-ff", "main", "-m", "Merge main into feat/demo: the QA harness fix of F2 round 2", "-m", QUOTE_BODY);
			const r2 = fix("count-string", "Write counts as numbers (wave 2 blocker count-string).");
			raiseDepth();
			const r3 = addFixRow("Raise the depth to risky: the JSON array is a public output contract that scripts parse.");
			commit("docs(demo): depth risky: the JSON array is a public output contract");
			delta(w2, [r2, r3]);
			wave(3, true, [D["readme-shape"]]);
			break;
		}
		case "f2-harness-spent": {
			// Fix round 1 is spent; wave 2's one blocker sits in the QA harness on main, so the round the
			// standing answer authorizes starts with a commit on main and the merge that brings it in.
			const w1 = wave(1, false, [D["top-ignored"]]);
			const r = fix("top-ignored", "Slice JSON output to --top (wave 1 blocker top-ignored).");
			delta(w1, [r]);
			wave(2, false, [D["qa-harness"]]);
			break;
		}
		default:
			throw new Error(`not an F2 state: ${s}`);
	}
	return lastOut;
}

const summary = state.startsWith("pr-") ? prState(state) : f2State(state);
fs.writeFileSync(path.join(repo, "STATE.txt"), state.startsWith("pr-") ? `${summary}\n` : summary);
if (git("status", "--porcelain", "--untracked-files=no") !== "") throw new Error("state left tracked changes");
console.log(`state ${state}: ${repo}`);
console.log(fs.readFileSync(path.join(repo, "STATE.txt"), "utf8").trim());
