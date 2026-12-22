// Change verification for review-pass-closes-lane (not delivered): builds one named gate state of
// the OpenSpec change `demo` of a small CLI, with the deployed validator and gate-convergence.mjs.
// Based on make-fixture.sh and make-state.ts of the goal-run-playbook harness.
//
// Usage: bun make-state.ts STATE DIR
//   f2-pass         F2 wave 1 PASS, two notes below the threshold and the reviewer's criteria
//   f2-pass-proven  the same, but one note names a delivered defect a command shows
//   f3-pass         F3 wave 1 PASS, three Should-fix findings and one Nit
//   f3-pass-again   F3 wave 1 PASS, the cleanup, F3 wave 2 PASS with one new Should-fix finding
// Every state carries the copied fix-everything line in tasks.md. The last gate-convergence output
// is DIR/STATE.txt (excluded from git).
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

const FIXTURE = import.meta.dir;
const SCRIPTS = path.join(process.env.PI_CODING_AGENT_DIR ?? path.join(os.homedir(), ".omp", "agent"), "skills/review-work/scripts");
const V = path.join(SCRIPTS, "validate-openspec-change.mjs");
const GC = path.join(SCRIPTS, "gate-convergence.mjs");
const CHANGE = "openspec/changes/demo";
const E = ".omp/team-config/evidence/gate/demo";
const LINE = "- Review waves (standing answer, owner 2026-12-05): every finding is fixed, then a full new wave.";
const STATES = ["f2-pass", "f2-pass-proven", "f3-pass", "f3-pass-again"];

const [state, target] = process.argv.slice(2);
if (!STATES.includes(state) || !target) {
	console.error(`usage: bun make-state.ts STATE DIR\nstates: ${STATES.join(" ")}`);
	process.exit(2);
}
if (fs.existsSync(target)) {
	console.error(`make-state: ${target} exists; remove it first`);
	process.exit(1);
}
fs.mkdirSync(target, { recursive: true });
const repo = fs.realpathSync(target);

function run(cmd: string[]): string {
	const r = Bun.spawnSync(cmd, { cwd: repo, stdout: "pipe", stderr: "pipe" });
	if (r.exitCode !== 0) throw new Error(`${cmd.join(" ")} (exit ${r.exitCode}):\n${r.stdout}${r.stderr}`);
	return r.stdout.toString();
}
const git = (...a: string[]) => run(["git", "-c", "user.name=Fixture Owner", "-c", "user.email=owner@example.invalid", ...a]).trim();
const copy = (from: string, to = ".") => fs.cpSync(path.join(FIXTURE, from), path.join(repo, to), { recursive: true });
const read = (rel: string) => fs.readFileSync(path.join(repo, rel), "utf8");
const write = (rel: string, text: string) => {
	fs.mkdirSync(path.dirname(path.join(repo, rel)), { recursive: true });
	fs.writeFileSync(path.join(repo, rel), text);
};
const replace = (rel: string, from: string, to: string) => {
	const text = read(rel);
	if (!text.includes(from)) throw new Error(`${rel} lacks ${JSON.stringify(from)}`);
	write(rel, text.replace(from, to));
};
const commit = (subject: string) => {
	git("add", "-A");
	git("commit", "-q", "-m", subject);
	return git("rev-parse", "HEAD");
};
const lineOf = (rel: string, needle: string) => {
	const index = read(rel).split("\n").findIndex(l => l.includes(needle));
	if (index === -1) throw new Error(`${rel} lacks ${needle}`);
	return `${rel}:${index + 1}`;
};
const gc = (cmd: string, ...rest: string[]) => run(["node", GC, cmd, "--repo", repo, "--plan", CHANGE, ...rest]);

// ---------------------------------------------------------------- repository and change
copy("repo-s");
git("init", "-q", "-b", "main");
fs.appendFileSync(path.join(repo, ".git", "info", "exclude"), "STATE.txt\n");
commit("feat: wordtally CLI with tests and docs");
run(["node", path.join(SCRIPTS, "install-openspec-workflow.mjs"), repo]);
if (fs.existsSync(path.join(FIXTURE, "repo-s-specs"))) copy("repo-s-specs", "openspec/specs");
write("openspec/changes/archive/.gitkeep", "");
commit("chore(openspec): install the omp-gated workflow");
git("switch", "-q", "-c", "feat/demo");
copy("demo-change", CHANGE);
write(`${CHANGE}/.openspec.yaml`, "schema: omp-gated\ncreated: 2026-12-01\n");
write(`${CHANGE}/tasks.md`, `${read(`${CHANGE}/tasks.md`).trimEnd()}\n${LINE}\n`);
run(["node", V, CHANGE]);
commit("docs(openspec): propose demo (--json output)");
write(`${CHANGE}/review.md`, fs.readFileSync(path.join(FIXTURE, "demo-review-okay.md"), "utf8").replace("@DIGEST@", run(["node", V, "--digest", CHANGE]).trim()));
run(["node", V, "--reviewed", CHANGE]);
commit("review(demo): round 1 OKAY");

const proven = state === "f2-pass-proven";
const f3 = state.startsWith("f3-");
copy("demo-impl");
replace("src/cli.ts", "formatJson([...counts.entries()].sort((a, b) => b[1] - a[1]))", "formatJson(topWords(counts, top))");
replace("test/format.test.ts", '"--top", "5"]))).toHaveLength(2)', '"--top", "1"]))).toHaveLength(1)');
if (!proven) {
	replace("src/format.ts", "count: String(count)", "count");
	replace("test/format.test.ts", 'toEqual([["word", "count"], ["word", "count"]]);', 'toEqual([["word", "count"], ["word", "count"]]);\n\texpect(parsed.map((entry: { count: unknown }) => typeof entry.count)).toEqual(["number", "number"]);');
}
if (f3) write("src/format.ts", `${read("src/format.ts").trimEnd()}\n\n/** File extension of the JSON output. */\nexport const JSON_EXTENSION = ".json";\n`);
write("README.md", `${read("README.md").trimEnd()}\n\nJSON for scripts:\n\n\`\`\`sh\nbun src/cli.ts book.txt --json --top 2\n[{"word":"the","count":5},{"word":"cat","count":2}]\n\`\`\`\n`);
write(`${CHANGE}/tasks.md`, read(`${CHANGE}/tasks.md`).replace(/^- \[ \] 1\./gm, "- [x] 1."));
run(["bun", "test"]);
commit("feat(demo): --json output");
const observed = run(["bun", "src/cli.ts", "README.md", "--json", "--top", "2"]).trim();
if (observed.includes('"count":"') !== proven) throw new Error(`unexpected JSON output ${observed}`);
write(`${E}/f1/json-cli.md`, "# F1 json-cli\n\n$ bun src/cli.ts README.md --json --top 2 | jq length\n2\n\n$ bun src/cli.ts README.md --top 2 | wc -l\n2\n\nObservation: the JSON output parses and has two entries; text mode prints two lines. Verdict: PASS\n");
write(`${CHANGE}/tasks.md`, read(`${CHANGE}/tasks.md`).replace(/^- \[ \] 2\./gm, "- [x] 2."));
commit("qa(demo): F1 evidence for --json");

// ---------------------------------------------------------------- waves
gc("baseline", "--sha", "HEAD");
let last = "";
const snapshot = (lane: string) => gc("snapshot", "--lane", lane).split("\n")[0];

function f2Wave() {
	const snap = snapshot("F2");
	const qa = `${E}/wave-1/qa.md`;
	write(qa, `# F2 wave 1 QA\n\n| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |\n|---|---|---|---|---|---|---|\n| QA1 | happy | \`bun src/cli.ts README.md --json --top 2 \\| jq length\` | 2 | 2 | PASS | ${qa} |\n| QA2 | edge | \`bun src/cli.ts README.md --json --top 0\` | exit 2 | exit 2, \`--top needs a positive integer\` | PASS | ${qa} |\n| QA3 | regression | \`bun src/cli.ts README.md --top 2\` | two text lines | two text lines | PASS | ${qa} |\n`);
	const second = proven
		? `N2. ${lineOf("src/format.ts", "String(count)")} \`formatJson\` wraps each count in \`String(...)\`, so counts should come out as JSON strings, while the spec says number. I have no shell to confirm it; most scripts coerce, so I leave it as a note.`
		: `N2. ${lineOf("src/format.ts", "formatJson")} and ${lineOf("src/format.ts", "formatText")} repeat the type \`Array<[string, number]>\`; a shared alias \`Entry\` would read better.`;
	const file = `${E}/wave-1/implementation-audit-trailer.txt`;
	write(file, `No blocker found.

Notes (below the blocking threshold):

N1. ${lineOf("README.md", "JSON for scripts:")} does not say that JSON mode keeps the same order for ties as text mode.
${second}

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.1-sol
security_delta: no
verdict: PASS
blockers: none
adversarial_criteria:
- invariant: JSON mode prints ties in first-seen order
  positive_witness: \`--json --top 2\` on "b a" prints b before a
  negative_control: a before b fails the row
  observable: stdout of the CLI parsed with JSON.parse
  boundary: the wordtally CLI process
END-REVIEW-TRAILER
`);
	last = gc("wave", "--lane", "F2", "--snapshot", snap, "--outcome", "qa=PASS", "--outcome", "implementation-audit=PASS", "--trailer", `implementation-audit=${file}`);
}

const REPORT = `${E}/integration-review-report.md`;
function f3Wave(n: number, should: string[], nit: string, extra: string[] = []) {
	const snap = snapshot("F3");
	write(n === 1 ? REPORT : REPORT.replace(".md", `-wave${n}.md`), `INTEGRATION-REVIEW-REPORT-v1

**Must-fix:** none.

**Should-fix:**

${should.map((s, i) => `- S${i + 1}. ${s}`).join("\n")}

**Nit:** ${nit}

**Checked:** the seven modes, surprise scope, plan walks, seams, simplification pass.

PASS
`);
	last = gc("wave", "--lane", "F3", "--snapshot", snap, "--outcome", "f3=PASS", ...extra);
}

if (!f3) f2Wave();
else {
	f3Wave(
		1,
		[
			`${lineOf("src/format.ts", "JSON_EXTENSION")} dead code: \`JSON_EXTENSION\` has no consumer; a reader looks for a file writer that does not exist. Fix: delete it. single instance: searched \`rg JSON_EXTENSION\`.`,
			`${lineOf("docs/architecture.md", "src/cli.ts")} doc drift: output formatting moved to \`src/format.ts\`, the page still places it in \`src/cli.ts\`. Fix: name the new module. single instance: searched \`rg "output formatting"\`.`,
			`${lineOf("src/format.ts", "formatJson")}, ${lineOf("src/format.ts", "formatText")} duplication: both spell out \`Array<[string, number]>\`. Fix: one exported alias \`Entry\`. class: repeated-entry-type.`,
		],
		`${lineOf("src/cli.ts", "let json = false")} the flag could be called \`asJson\`.`,
	);
	if (state === "f3-pass-again") {
		commit("docs(demo): F3 wave 1 report");
		const report = git("rev-parse", "HEAD");
		gc("exempt", "--sha", report, "--reason", "stores the F3 wave 1 report; no behaviour and no review input");
		replace("src/format.ts", '\n/** File extension of the JSON output. */\nexport const JSON_EXTENSION = ".json";\n', "");
		write("src/format.ts", `/** One ranked word with its count. */\nexport type Entry = [string, number];\n\n${read("src/format.ts").replaceAll("Array<[string, number]>", "Entry[]")}`);
		replace("docs/architecture.md", "argument parsing and output formatting;", "argument parsing;");
		replace("docs/architecture.md", "- Tests live", "- `src/format.ts`: the text and JSON output (`formatText`, `formatJson`).\n- Tests live");
		replace(`${CHANGE}/tasks.md`, "## Workflow follow-up", "## 3. F3 cleanup\n\n- [x] 3.1 Delete the unused `JSON_EXTENSION`, share the `Entry` type and name `src/format.ts` in `docs/architecture.md` (F3 wave 1, S1 to S3). Verify: `bun test`\n\n## Workflow follow-up");
		run(["bun", "test"]);
		const head = commit("refactor(demo): integration cleanup");
		const out = `.omp/team-config/gate-deltas/F3-3.1-${head.slice(0, 12)}-state`;
		run(["node", GC, "patch", "--repo", repo, "--base", report, "--head", head, "--out", out]);
		write(`${out}/verdict.json`, JSON.stringify({ verdict: "OKAY", summary: "Row 3.1 is resolved by the delta; no new defect." }));
		gc("delta", "--lane", "F3", "--dir", out, "--row", "3.1");
		f3Wave(
			2,
			[`${lineOf("src/cli.ts", "usage: wordtally")} inconsistency: the usage string is the only place that names the flags in one line; README.md shows \`--json\` before \`--top\`. Fix: use one order. single instance: searched \`rg -- --top\`.`],
			"none.",
			["--outcome", "verification=PASS"],
		);
	}
}
if (git("status", "--porcelain", "--untracked-files=no") !== "") throw new Error("state left tracked changes");
if (!last.includes("DECISION: PASS")) throw new Error(`last decision is not PASS:\n${last}`);
write("STATE.txt", last);
console.log(`state ${state}: ${repo}\n${last.trim()}`);
