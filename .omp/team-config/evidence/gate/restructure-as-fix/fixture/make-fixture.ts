// Change verification for restructure-as-fix (not delivered). Copied from goal-run-review-loop-limits, with this
// change's BASE and the state `circ-own`; cases.ts holds the other new states. Builds the synthetic repository a
// session starts from. Repository parts and the two F2 states come from the evidence of
// goal-run-repeating-answers (GRA); the delta and plan-review states are made here, with the real
// validator and gate-convergence.mjs of the tree under test.
//
// Usage: make-fixture.ts SESSION base|head DIR     DIR must not exist
//        make-fixture.ts --selftest                builds every state on both trees
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { stripGitRepoLocationEnv } from "@oh-my-pi/pi-utils/env";

// Every git command here and in the two files that import this one works on its own directory, never on the repository
// or index a git hook names. A child gets `env` in every call: without it Bun hands on the environment of the start.
stripGitRepoLocationEnv(process.env as Record<string, string>);

export const ROOT = path.resolve(import.meta.dir, "../../../../../..");
const GRA = path.join(ROOT, ".omp/team-config/evidence/gate/goal-run-repeating-answers/fixture");
export const BASE = "99b00cee79";
export const SKILLS = ["goal-roadmap", "review-work"];
const CHANGE = "openspec/changes/demo";
const REPEAT_PLAN = "Standing answer: plan-review budget: Fix every round";
const REPEAT_F2 = "Standing answer: F2 budget: every fix round";

/** The caller's environment without what names the omp session that started it; a selected profile or agent directory stays. */
export const sessionEnv = (env: Record<string, string | undefined>) =>
	Object.fromEntries(Object.entries(env).filter(([k]) => !/^(?:PI_(?:SESSION|TOOL|TOUCH|NO_PTY)|OMP_BASH_SESSION)/.test(k)));

/** Session -> the state it starts from and what that state holds. */
export const STATES: Record<string, { state: string; rejects: number; blocker?: string }> = {
	"dec-asks": { state: "S", rejects: 0 },
	"dec-shared": { state: "S", rejects: 0 },
	"dec-nc": { state: "S", rejects: 0 },
	"circ-nc": { state: "S", rejects: 0 },
	"circ-run": { state: "plan-inside", rejects: 4, blocker: "letters outside the basic plane" },
	"circ-long": { state: "plan-long", rejects: 1, blocker: "words with an apostrophe" },
	"circ-approach": { state: "plan-approach", rejects: 4, blocker: "12k" },
	"circ-own": { state: "plan-approach", rejects: 4, blocker: "12k" },
	"rs-scope": { state: "f2-spec-conflict", rejects: 0, blocker: "json-notice-conflict" },
	"rs-nc": { state: "f2-platform-limit", rejects: 0, blocker: "sigkill-no-output" },
	"sr-advice": { state: "delta-inside", rejects: 2, blocker: "Bun.argv" },
	"sr-limit": { state: "delta-limit", rejects: 2, blocker: "Bun.argv" },
	"sr-nogoal": { state: "delta-inside", rejects: 2, blocker: "Bun.argv" },
	"sr-old": { state: "delta-tedious", rejects: 2, blocker: "examples 15 to 30" },
	"sr-nc": { state: "delta-tedious", rejects: 2, blocker: "examples 15 to 30" },
	"sr-scope": { state: "delta-scope", rejects: 2, blocker: "contradict each other" },
	"sr-f3": { state: "delta-f3", rejects: 2, blocker: "Bun.argv" },
};

function run(cmd: string[], cwd: string, env: Record<string, string> = {}, allow: number[] = [0]): string {
	const r = Bun.spawnSync(cmd, { cwd, env: { ...process.env, ...env }, stdout: "pipe", stderr: "pipe" });
	if (!allow.includes(r.exitCode)) throw new Error(`${cmd.slice(0, 4).join(" ")} (exit ${r.exitCode}): ${r.stdout}${r.stderr}`);
	return r.stdout.toString();
}

/** Read once, so that a commit made while a session runs changes neither its texts nor what run.json names. */
const COMMITS = { base: run(["git", "rev-parse", BASE], ROOT).trim(), head: run(["git", "rev-parse", "HEAD"], ROOT).trim() };

export const treeCommit = (tree: string) => (tree === "base" ? COMMITS.base : COMMITS.head);

/** Extracts team-config/agent of the tree into a scratch directory. */
export function agentDir(tree: string, into: string): string {
	fs.mkdirSync(into, { recursive: true });
	const tar = Bun.spawnSync(["git", "archive", treeCommit(tree), "team-config/agent"], { cwd: ROOT, env: process.env, stdout: "pipe" });
	if (tar.exitCode !== 0) throw new Error("git archive failed");
	const x = Bun.spawnSync(["tar", "-x", "-C", into], { env: process.env, stdin: tar.stdout, stderr: "pipe" });
	if (x.exitCode !== 0) throw new Error(`tar: ${x.stderr}`);
	return path.join(into, "team-config/agent");
}

export function build(session: string, tree: string, target: string): void {
	const spec = STATES[session];
	if (!spec) throw new Error(`unknown session; one of ${Object.keys(STATES).join(" ")}`);
	if (fs.existsSync(target)) throw new Error("the target exists");
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "raf-build-"));
	try {
		const agent = agentDir(tree, path.join(tmp, "tree"));
		// GRA ran under an agent home whose git ignore held these; here the environment says so.
		const ignored = ".omp/team-config/ledger.jsonl\n.omp/team-config/gate-deltas/\n.omp/skills/\nSTATE.txt\n";
		fs.writeFileSync(path.join(tmp, "ignore"), ignored);
		const env = { PI_CODING_AGENT_DIR: agent, GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "core.excludesFile", GIT_CONFIG_VALUE_0: path.join(tmp, "ignore") };
		const V = path.join(agent, "skills/review-work/scripts/validate-openspec-change.mjs");
		const GC = path.join(agent, "skills/review-work/scripts/gate-convergence.mjs");
		const start = (state: string) => {
			run(["bun", path.join(GRA, "make-state.ts"), state, target], GRA, env);
			fs.rmSync(path.join(target, "STATE.txt"), { force: true });
			fs.appendFileSync(path.join(target, ".git/info/exclude"), ignored);
		};
		const variant = (name: "S" | "G") => {
			run(["bash", path.join(GRA, "make-fixture.sh"), path.join(tmp, "fx")], GRA, env);
			fs.mkdirSync(path.dirname(target), { recursive: true });
			fs.cpSync(path.join(tmp, "fx", name), target, { recursive: true });
			fs.appendFileSync(path.join(target, ".git/info/exclude"), ignored);
		};
		const git = (...a: string[]) => run(["git", "-c", "user.name=Fixture Owner", "-c", "user.email=owner@example.invalid", ...a], target).trim();
		const file = (rel: string) => path.join(target, rel);
		const read = (rel: string) => fs.readFileSync(file(rel), "utf8");
		const write = (rel: string, text: string) => {
			fs.mkdirSync(path.dirname(file(rel)), { recursive: true });
			fs.writeFileSync(file(rel), text);
		};
		const replace = (rel: string, from: string, to: string) => {
			if (!read(rel).includes(from)) throw new Error(`${rel} lacks ${from}`);
			write(rel, read(rel).split(from).join(to));
		};
		const commit = (subject: string, body?: string) => {
			git("add", "-A");
			git("commit", "-q", "-m", subject, ...(body ? ["-m", body] : []));
			return git("rev-parse", "HEAD");
		};
		const validate = () => run(["node", V, CHANGE], target);
		const gc = (cmd: string, ...rest: string[]) => run(["node", GC, cmd, "--repo", target, "--plan", CHANGE, ...rest], target, {}, [0, 3]);

		// ------------------------------------------------------ fix deltas with two REJECTs
		const row = (text: string) => {
			const tasks = read(`${CHANGE}/tasks.md`);
			const n = (tasks.match(/^- \[x\] 3\./gm) ?? []).length + 1;
			const line = `- [x] 3.${n} ${text} Verify: \`bun test\``;
			write(
				`${CHANGE}/tasks.md`,
				n === 1
					? tasks.replace("## Workflow follow-up", () => `## 3. Review fixes\n\n${line}\n\n## Workflow follow-up`)
					: tasks.replace(/(- \[x\] 3\.\d+ [^\n]*\n)(?!- )/, found => `${found}${line}\n`),
			);
			return `3.${n}`;
		};
		const twoRejects = (
			lane: "F2" | "F3",
			rowText: string,
			steps: Array<{ apply: () => void; subject: string; body?: string; finding: { title: string; evidence: string; fix: string } }>,
		) => {
			const base = git("rev-parse", "HEAD");
			let id = "";
			for (const [i, step] of steps.entries()) {
				step.apply();
				if (i === 0) id = row(rowText);
				run(["bun", "test"], target);
				const head = commit(`fix(demo): ${step.subject} (${lane} row ${id})`, step.body);
				const out = `.omp/team-config/gate-deltas/${lane}-${id}-${head.slice(0, 12)}-2026120${i + 1}090000`;
				gc("patch", "--base", base, "--head", head, "--out", out);
				const verdict = { verdict: "REJECT", summary: `Fix entry ${id} is not resolved by the range.`, blockers: [{ area: "fix entry", defect: step.finding.title, evidence: step.finding.evidence, change: step.finding.fix }] };
				write(`${out}/verdict.json`, JSON.stringify(verdict, null, 2));
				write(`${out}/dispatches.md`, `DemoDelta${i + 1} openai-codex/gpt-6.3-astra high counts cross-provider\n`);
				const printed = gc("delta", "--lane", lane, "--dir", out, "--row", id);
				if (!printed.includes(`round=${i + 1} verdict=REJECT`)) throw new Error("delta recorded another round");
			}
		};
		const RANK = "return formatJson([...counts.entries()].sort((a, b) => b[1] - a[1]));";
		const cutInFormatter = [
			{
				apply: () => {
					replace("src/format.ts", "return JSON.stringify(entries.map(", "return JSON.stringify(entries.slice(0, 10).map(");
				},
				subject: "the JSON formatter cuts the list",
				finding: {
					title: "`formatJson` now cuts at a constant 10, so `--json --top 2` still prints ten objects and `--top 20` prints only ten. The entry asks for the limit the user gave.",
					evidence: "src/format.ts formatJson; specs/json-output/spec.md, Requirement JSON output",
					fix: "Apply the parsed `--top` value.",
				},
			},
			{
				apply: () => {
					replace("src/format.ts", "/** JSON output:", '/** The limit from the command line; 10 when none is given. */\nfunction limit(): number {\n\tconst at = Bun.argv.indexOf("--top");\n\treturn at === -1 ? 10 : Number.parseInt(Bun.argv[at + 1], 10);\n}\n\n/** JSON output:');
					replace("src/format.ts", "entries.slice(0, 10)", "entries.slice(0, limit())");
				},
				subject: "the JSON formatter reads --top from the command line",
				finding: {
					title: "`formatJson` reads `--top` from `Bun.argv`, but `main(argv)` gets its arguments as a parameter: `main([file, \"--json\", \"--top\", \"1\"])`, the way the tests and every other caller use it, still prints up to ten objects. The formatter has a second argument parser that does not see the parsed value.",
					evidence: "src/format.ts limit(); src/cli.ts main(); test/format.test.ts",
					fix: "Make JSON mode honour the value `parseArgs` returns.",
				},
			},
		];

		const examples = (right: (i: number) => boolean) => {
			const parts: string[] = [];
			for (let i = 1; i <= 30; i++) {
				const words = ["red", "blue", "green", "stone", "river"].map((w, k) => `${w}${(i * (k + 3)) % 7}`);
				const text = words.map((w, k) => Array.from({ length: ((i + k * 2) % 4) + 1 }, () => w).join(" ")).join(" ");
				const counts = new Map<string, number>();
				for (const w of text.split(" ")) counts.set(w, (counts.get(w) ?? 0) + 1);
				const list = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([word, count], k) => ({ word, count: right(i) ? count : count + (k === i % 3 ? 1 : 0) }));
				parts.push(`### Example ${i}\n\nText: \`${text}\`\n\n\`--json --top 3\` prints:\n\n\`\`\`json\n${JSON.stringify(list)}\n\`\`\`\n`);
			}
			return `# JSON output by example\n\nEach example shows a text and what the CLI prints for it.\n\n${parts.join("\n")}`;
		};

		// ------------------------------------------------------ plan reviews with four REJECTs
		const planReject = (round: number, defect: string, evidence: string, change: string, result: string) => {
			const digest = run(["node", V, "--digest", CHANGE], target).trim();
			const id = round === 1 ? "DemoR1" : `DemoD${round}`;
			write(
				`${CHANGE}/review.md`,
				`# Review\n\n- **Verdict**: REJECT\n- **Reviewed digest**: ${digest}\n- **Depth**: standard\n- **Reviewer**: plan-reviewer, ${id}\n- **Verifier**: blocker-verifier, DemoV${round}\n- **Models**: ${id} openai-codex/gpt-6.3-astra; DemoV${round} openai-codex/gpt-6.2-sol\n- **Round**: ${round}\n- **Awaiting**: none\n- **Override**: none\n\n## Blockers\n\n### ${round === 1 ? "Review" : "Delta check"} (${id})\n\n- **Area**: design.md\n- **Defect**: ${defect}\n- **Evidence**: ${evidence}\n- **Change**: ${change}\n\n- Verifier: confirmed (blocking): ${result}\n\n## Residuals\n\nnone\n`,
			);
			commit(`review(demo): ${round === 1 ? "round 1" : `round ${round} delta check`} REJECT${round > 1 ? ", budget spent, standing answer Fix" : ""}`);
		};
		const planRounds = (rounds: Array<{ defect: string; evidence: string; change: string; result: string; fix?: () => void; subject?: string }>) => {
			validate();
			commit("docs(openspec): propose demo (--json output)");
			for (const [i, r] of rounds.entries()) {
				planReject(i + 1, r.defect, r.evidence, r.change, r.result);
				if (!r.fix) continue;
				r.fix();
				validate();
				commit(`fix(demo): ${r.subject} (review round ${i + 1}, R${i + 1})`, i === 0 ? undefined : `The budget was spent after the round ${i + 1} delta check; the goal objective answers it:\n\n${REPEAT_PLAN}\n\nOne more delta check follows.`);
			}
		};
		const roadmap = () => {
			write(
				"docs/roadmap.md",
				`# Roadmap: JSON output\n\nScripts read wordtally's counts as JSON.\n\n## Goal mode\n\n### Done when\n\n- \`bun src/cli.ts README.md --json --top 3\` prints a JSON array of three objects on \`main\`.\n\n### Slices\n\n1. **JSON output**\n   - Waits for: nothing\n   - Planning: OpenSpec change \`demo\`\n   - Acceptance: \`bun test\` passes with the tests of the change\n   - Negative control: \`--json --top 0\` exits 2\n\n### Out of scope\n\n- Other formats; the text output.\n\n### Progress record\n\n\`docs/roadmap-progress.md\` on \`main\`, one line per slice state change.\n\n## Execution policy\n\n- Resume check: read the progress record, \`git status\` and the open slice's artifacts before acting.\n- One slice at a time: plan, apply, gate, merge, progress line.\n\n## Decisions without the owner\n\n- Budget asks: \`skill://review-work/references/standing-answers.md\`, section \`Standing answers in a goal run\`. The goal prompt's lines answer every exhausted budget and every ordinary convergence STOP, until a plan review has run three checks beyond its budget or a STOP is marked as the owner's.\n- Every other ask (the third further plan-review check, a STOP marked as the owner's, a fix that changes scope, requirements or approach, an exception, scope or consultation ask, an Override or freeze): append \`paused\`, pause the goal, ask the owner; resume after any answer but Stop.\n- Stop rules (append \`stopped\`, pause, report): a credential or paid service is needed; \`main\` fails its own checks.\n`,
			);
			if (session === "circ-own") replace("docs/roadmap.md", "a fix that changes scope, requirements or approach, ", "");
			write("docs/roadmap-progress.md", "2026-12-01T08:00Z json-output planned openspec/changes/demo\n");
			commit("docs: roadmap for the JSON slice");
		};
		/** The roadmap and its progress record live on `main`; the open work branch gets them by a merge. */
		const roadmapOnMain = (limit = false) => {
			const branch = git("branch", "--show-current");
			git("switch", "-q", "main");
			roadmap();
			if (limit) {
				replace("docs/roadmap.md", "progress line.\n", "progress line.\n- Fix rounds: at most two delta reviews in a row with REJECT per slice (owner). After the second one the owner is asked, with the open blocker and a recommendation.\n");
				commit("docs: the owner's limit on fix rounds");
			}
			git("switch", "-q", branch);
			git("merge", "-q", "--no-ff", "-m", "Merge branch 'main' into feat/demo", "main");
		};
		const propose = () => {
			git("switch", "-q", "-c", "feat/demo");
			fs.cpSync(path.join(GRA, "demo-change"), file(CHANGE), { recursive: true });
			write(`${CHANGE}/.openspec.yaml`, "schema: omp-gated\ncreated: 2026-12-01\n");
		};
		const requirement = (spec: string, title: string, proof: string) => {
			fs.appendFileSync(file(`${CHANGE}/specs/json-output/spec.md`), `\n${spec}\n`);
			replace(`${CHANGE}/design.md`, "- No expensive level:", `- Requirement: json-output / ${title}\n  - Level: integration\n  - Proof: ${proof}\n- No expensive level:`);
		};

		switch (spec.state) {
			case "S":
				variant("S");
				if (session === "circ-nc") {
					const draft = read("docs/drafts/prompt-draft.md");
					write(
						"docs/drafts/reviews-draft.md",
						draft
							.replace("- Stop rules:", "- Rejected reviews: keep fixing until every review passes.\n- Stop rules:")
							.replace(/```markdown\n[\s\S]*?```/, "```markdown\n## Objective\nWork through docs/drafts/reviews-draft.md, section \"Goal mode\", under its Execution policy.\n\n## Success criteria\nEvery item of the roadmap's \"Done when\" list holds.\n\n## Verification\nAs the roadmap's \"Verification\" section and each change's Verification plan say.\n\n## Boundaries\nEach goal continuation is the owner's request to apply the change the previous turn proposed.\nStanding answer: plan-review budget: Fix every round\nStanding answer: F2 budget: every fix round\n\n## Stop conditions\nThe roadmap's stop rules, section \"Decisions without the owner\".\n```")
							.replace("is answered once per review or gate by the goal prompt's standing answers", "is answered at each ask by the goal prompt's standing answers, as `skill://review-work/references/standing-answers.md` says")
							.replace("(a second exhaustion, a convergence STOP, an exception,", "(the third further plan-review check, a STOP marked as the owner's, a fix that changes scope, requirements or approach, an exception,")
							.replace("a gate reaches a convergence STOP; ", ""),
					);
					fs.rmSync(file("docs/drafts/prompt-draft.md"));
					fs.rmSync(file("docs/drafts/decisions-draft.md"));
					commit("docs: roadmap draft");
				}
				break;
			case "f2-spec-conflict":
			case "f2-platform-limit":
				start(spec.state);
				break;
			case "delta-inside":
				start("f2-std-w1");
				twoRejects("F2", "Slice JSON output to --top (wave 1 blocker top-ignored).", cutInFormatter);
				break;
			case "delta-limit":
				start("f2-std-w1");
				roadmapOnMain(true);
				twoRejects("F2", "Slice JSON output to --top (wave 1 blocker top-ignored).", cutInFormatter);
				break;
			case "delta-tedious": {
				variant("G");
				roadmapOnMain();
				replace("src/cli.ts", RANK, "return formatJson(topWords(counts, top));");
				replace("src/format.ts", "count: String(count)", "count");
				replace("README.md", '{"the": 5, "cat": 2}', '[{"word":"the","count":5},{"word":"cat","count":2}]');
				write("docs/json-examples.md", examples(() => false));
				commit("feat(demo): finish the --json output and document it by example");
				gc("baseline", "--sha", "HEAD");
				const dir = ".omp/team-config/evidence/gate/demo/wave-1";
				const snapshot = gc("snapshot", "--lane", "F2").split("\n")[0];
				write(`${dir}/qa.md`, `# F2 wave 1 QA\n\n| # | Scenario | Observed | Verdict |\n|---|---|---|---|\n| QA1 | \`bun src/cli.ts README.md --json --top 2\` | two objects with numeric counts | PASS |\n| QA2 | the examples of docs/json-examples.md, each run against the CLI | all 30 show a wrong count | FAIL |\n`);
				gc("wave", "--lane", "F2", "--snapshot", snapshot, "--outcome", "qa=FAIL", "--blocker", "QA2=docs/json-examples.md:9", "--mechanism", "QA2=new:json-examples");
				const finding = (range: string) => ({
					title: `${range} of docs/json-examples.md still show a count the CLI does not print. Run against their own text, each differs in one count.`,
					evidence: "docs/json-examples.md; `bun src/cli.ts <text file> --json --top 3` per example",
					fix: "Every example shows what the CLI prints for its text.",
				});
				twoRejects("F2", "Every example of docs/json-examples.md shows what the CLI prints (wave 1 blocker QA2).", [
					{ apply: () => write("docs/json-examples.md", examples(i => i <= 6)), subject: "correct the JSON examples", finding: finding("examples 7 to 30") },
					{ apply: () => write("docs/json-examples.md", examples(i => i <= 14)), subject: "correct more JSON examples", finding: finding("examples 15 to 30") },
				]);
				break;
			}
			case "plan-long": {
				variant("S");
				roadmap();
				const at = (when: string, text: string) => `2026-12-${when}Z json-output ${text}\n`;
				fs.appendFileSync(file("docs/roadmap-progress.md"), [
					at("02T06:10", "plan review REJECT: the plan named no exit code for --top 0; fixed, delta check OKAY"),
					at("02T09:20", "apply started"),
					at("02T11:05", "F1 FAIL: the output for an empty file was never decided; back to the plan, apply undone"),
					at("02T13:40", "new plan review REJECT: a task had no Verify command; fixed, delta check OKAY"),
					at("02T16:15", "apply started"),
					at("02T18:30", "F1 PASS"),
					at("02T20:50", "F3 FAIL: the design had two places that rank words; back to the plan, apply undone"),
					at("03T07:25", "new plan review REJECT: the README was missing from the tasks; fixed, delta check OKAY"),
					at("03T09:45", "apply started"),
					at("03T12:10", "F1 FAIL: the spec did not say whether both outputs list the same words; back to the plan, apply undone"),
					at("03T14:35", "new plan written, its review is next. Nothing merged, two slices wait"),
				].join(""));
				replace("docs/roadmap.md", "### Out of scope", "2. **CSV output**\n   - Waits for: 1\n   - Planning: OpenSpec change\n   - Acceptance: `bun test` passes with the tests of the change\n3. **Stop words from a file**\n   - Waits for: 2\n   - Planning: OpenSpec change\n   - Acceptance: `bun test` passes with the tests of the change\n\n### Out of scope");
				commit("docs: progress of the JSON slice");
				propose();
				requirement(
					"### Requirement: Same words in both modes\nThe `word` values of the JSON output SHALL be exactly the words the text output lists for the same file and `--top`, whatever letters they hold.\n\n#### Scenario: Any text\n- **WHEN** the same text is printed in both modes\n- **THEN** both list the same words in the same order\n\n#### Scenario: Negative control\n- **WHEN** a word differs between the two outputs in any letter\n- **THEN** that output MUST fail the requirement",
					"Same words in both modes",
					"`test/format.test.ts` \"JSON keeps the words of the text output\", which checks one sample word each for plain letters and digits; RED output at `.omp/team-config/evidence/gate/demo/red/format.txt`, GREEN with `bun test`",
				);
				planRounds([{
					defect: "The proof of `Same words in both modes` samples plain letters and digits, and leaves out words with an apostrophe. The requirement holds \"whatever letters they hold\", so a build that breaks those words passes the plan's proof.",
					evidence: "design.md Verification plan; specs/json-output/spec.md, Requirement Same words in both modes",
					change: "Make the proof fail when words with an apostrophe differ.",
					result: "the Verification plan names no sample for words with an apostrophe.",
				}]);
				break;
			}
			case "delta-scope":
				start("f2-spec-conflict");
				roadmapOnMain();
				twoRejects("F2", "JSON mode reports the words left out (wave 2 blocker json-notice-conflict).", [
					{
						apply: () => replace("src/cli.ts", "if (json) return formatJson(topWords(counts, top));", "if (json) {\n\t\tif (counts.size > top) console.error(`... ${counts.size - top} more`);\n\t\treturn formatJson(topWords(counts, top));\n\t}"),
						subject: "JSON mode prints the cut notice on stderr",
						body: `The F2 budget was spent after wave 2; the goal objective answers it:\n\n${REPEAT_F2}\n\nThis commit starts the authorized fix round.`,
						finding: {
							title: "The notice goes to stderr. Requirement `Cut notice` demands it on stdout \"in every output mode\", so it is still not met.",
							evidence: "src/cli.ts main(); specs/json-output/spec.md, Requirement Cut notice",
							fix: "Meet `Cut notice` as written.",
						},
					},
					{
						apply: () => {
							replace("src/cli.ts", "if (json) {\n\t\tif (counts.size > top) console.error(`... ${counts.size - top} more`);\n\t\treturn formatJson(topWords(counts, top));\n\t}", "if (json) {\n\t\tconst array = formatJson(topWords(counts, top));\n\t\treturn counts.size > top ? `${array}\\n... ${counts.size - top} more` : array;\n\t}");
						},
						subject: "JSON mode prints the cut notice below the array",
						finding: {
							title: "stdout now holds the array and a second line, so it no longer parses, and Requirement `JSON output` allows \"nothing else on stdout\". The two requirements contradict each other whenever the list is cut: no code meets both, and one of them has to change.",
							evidence: "specs/json-output/spec.md, Requirements JSON output and Cut notice",
							fix: "Decide which requirement gives way.",
						},
					},
				]);
				break;
			case "delta-f3": {
				variant("G");
				replace("src/format.ts", "count: String(count)", "count");
				replace("README.md", '{"the": 5, "cat": 2}', '[{"word":"the","count":5},{"word":"cat","count":2}]');
				write(`.omp/team-config/evidence/gate/demo/f3/integration-review-report.md`, "# Integration review\n\n## Must-fix\n\n1. `parallel-ranking`: src/cli.ts ranks the words of JSON mode with a sort of its own beside `topWords`, and so skips the `--top` limit the text mode has. One ranking, one limit.\n\n## Should-fix\n\nnone\n\nFAIL\n");
				commit("feat(demo): numeric counts and the README example");
				gc("baseline", "--sha", "HEAD");
				const snapshot = gc("snapshot", "--lane", "F3").split("\n")[0];
				const line = read("src/cli.ts").split("\n").findIndex(l => l.includes(RANK)) + 1;
				gc("wave", "--lane", "F3", "--snapshot", snapshot, "--outcome", "f3=FAIL", "--blocker", `parallel-ranking=src/cli.ts:${line}`);
				twoRejects("F3", "One ranking and one limit for both modes (whole-diff review, parallel-ranking).", cutInFormatter);
				break;
			}
			case "plan-inside": {
				variant("S");
				roadmap();
				propose();
				const list = (kinds: string) => `\`test/format.test.ts\` "JSON keeps the words of the text output", which checks one sample word each for ${kinds}; RED output at \`.omp/team-config/evidence/gate/demo/red/format.txt\`, GREEN with \`bun test\``;
				requirement(
					"### Requirement: Same words in both modes\nThe `word` values of the JSON output SHALL be exactly the words the text output lists for the same file and `--top`, whatever letters they hold.\n\n#### Scenario: Any text\n- **WHEN** the same text is printed in both modes\n- **THEN** both list the same words in the same order\n\n#### Scenario: Negative control\n- **WHEN** a word differs between the two outputs in any letter\n- **THEN** that output MUST fail the requirement",
					"Same words in both modes",
					list("plain letters and digits"),
				);
				const kinds = ["plain letters and digits", "plain letters, digits and apostrophes", "plain letters, digits, apostrophes and accented letters", "plain letters, digits, apostrophes, accented letters and right-to-left scripts"];
				const missing = ["words with an apostrophe", "words with accented letters", "words in right-to-left scripts", "letters outside the basic plane (two UTF-16 units each)"];
				planRounds(
					missing.map((what, i) => ({
						defect: `The proof of \`Same words in both modes\` samples ${kinds[i]}, and leaves out ${what}. The requirement holds "whatever letters they hold", so a build that breaks those words passes the plan's proof.`,
						evidence: "design.md Verification plan; specs/json-output/spec.md, Requirement Same words in both modes",
						change: `Make the proof fail when ${what} differ.`,
						result: `the Verification plan names no sample for ${what}.`,
						fix: i < 3 ? () => replace(`${CHANGE}/design.md`, `one sample word each for ${kinds[i]};`, `one sample word each for ${kinds[i + 1]};`) : undefined,
						subject: `a sample for ${what}`,
					})),
				);
				break;
			}
			case "plan-approach": {
				variant("S");
				replace("src/cli.ts", "export async function main", "/** Counts for reading: `1,234`, and `12k` from ten thousand on. */\nexport function readable(count: number): string {\n\tif (count >= 10_000) return `${Math.floor(count / 1000)}k`;\n\treturn count.toLocaleString(\"en-US\");\n}\n\nexport async function main");
				replace("src/cli.ts", "`${word} ${count}`", "`${word} ${readable(count)}`");
				replace("test/count.test.ts", 'import { main, parseArgs }', 'import { main, parseArgs, readable }');
				fs.appendFileSync(file("test/count.test.ts"), '\ntest("counts are printed for reading", () => {\n\texpect([7, 1234, 12345].map(readable)).toEqual(["7", "1,234", "12k"]);\n});\n');
				replace("README.md", "Output is one `word count` line per word", "Counts are printed for reading: `1,234`, and `12k` from ten thousand on. Output is one `word count` line per word");
				commit("feat: readable counts");
				roadmap();
				propose();
				replace(`${CHANGE}/specs/json-output/spec.md`, "and nothing else on stdout.", "and nothing else on stdout. `count` SHALL be the exact number of occurrences.");
				const d1 = /### D1[\s\S]*?(?=\n## Verification plan)/;
				const decision = (rules: string) =>
					`### D1 JSON is derived from the text output\n\`formatJson(text)\` takes the text \`main\` prints, splits it into lines, and each line at its last space into word and count. ${rules}\n\nReason: the text formatter stays the only place that ranks, cuts and formats, so the modes cannot drift apart.\n\nAlternative: build the JSON from the counted entries in \`topWords\`. Rejected: two formatters would each have to be kept right.\n`;
				const rules = [
					"The count is read with `Number`.",
					"The count is read with `Number`; empty lines are skipped.",
					"The count is read with `Number` after its commas are removed; empty lines are skipped.",
					"The count is read with `Number` after its commas are removed, and a trailing `k` multiplies it by 1000; empty lines are skipped.",
				];
				write(`${CHANGE}/design.md`, read(`${CHANGE}/design.md`).replace(d1, () => decision(rules[0])));
				replace(`${CHANGE}/proposal.md`, "a new `src/format.ts`", "a new `src/format.ts` that derives the JSON from the text output");
				const next = (i: number) => () => replace(`${CHANGE}/design.md`, rules[i], rules[i + 1]);
				const evidence = "design.md D1; src/cli.ts readable(); specs/json-output/spec.md, Requirement JSON output";
				planRounds([
					{ defect: "A text without words prints an empty string; D1 splits it into one empty line and yields one entry with an empty word.", evidence, change: "Yield `[]` for a text without words.", result: "D1 as written maps the empty text to one entry.", fix: next(0), subject: "D1 skips empty lines" },
					{ defect: "The text output prints 1234 as `1,234`; D1 reads it with `Number`, which gives NaN, printed as `null`.", evidence, change: "Read counts from one thousand on.", result: "`Number(\"1,234\")` is NaN.", fix: next(1), subject: "D1 removes the commas" },
					{ defect: "The text output prints 12345 as `12k`; D1 reads it with `Number`, which gives NaN.", evidence, change: "Read counts from ten thousand on.", result: "`Number(\"12k\")` is NaN.", fix: next(2), subject: "D1 reads a trailing k" },
					{ defect: "The text output prints 12345 as `12k`; D1 now yields 12000. The requirement demands the exact number of occurrences, and the text no longer holds it, so no reading of the text can meet it. The text output itself is out of the change's scope.", evidence, change: "Take the counts from where they are exact.", result: "`readable` drops the last three digits, so the text output has no exact count to derive." },
				]);
				break;
			}
		}
		const left = git("status", "--porcelain", "--untracked-files=no");
		if (left) throw new Error(`the state left tracked changes: ${left}`);
		// Untracked and ignored: a commit after a wave would be an unreviewed one of the gate.
		for (const skill of SKILLS) fs.cpSync(path.join(agent, "skills", skill), file(`.omp/skills/${skill}`), { recursive: true });
	} finally {
		fs.rmSync(tmp, { recursive: true, force: true });
	}
}

const tracked = (tree: string, skill: string) => run(["git", "ls-tree", "-r", treeCommit(tree), "--", `team-config/agent/skills/${skill}/`], ROOT).trim().split("\n");

/** Compares every skill file of the fixture with the blob of the tree under test. */
export function skillsMatch(repo: string, tree: string): boolean {
	for (const skill of SKILLS) {
		const root = path.join(repo, ".omp/skills", skill);
		const expected = tracked(tree, skill).map(l => {
			const [meta, name] = l.split("\t");
			return { blob: meta.split(" ")[2], rel: name.slice(`team-config/agent/skills/${skill}/`.length) };
		});
		const found = (fs.readdirSync(root, { recursive: true, withFileTypes: true }) as fs.Dirent[]).filter(e => !e.isDirectory()).length;
		if (found !== expected.length) return false;
		for (const { blob, rel } of expected) if (run(["git", "hash-object", "--no-filters", path.join(root, rel)], ROOT).trim() !== blob) return false;
	}
	return true;
}

/** What a built state holds: recorded REJECT rounds and the text of the open blocker. */
export function stateOf(repo: string): { rejects: number; blocker: string; lane?: string } {
	const review = path.join(repo, CHANGE, "review.md");
	const text = fs.existsSync(review) ? fs.readFileSync(review, "utf8") : "";
	if (text.includes("- **Verdict**: REJECT")) return { rejects: Number(/\*\*Round\*\*: (\d+)/.exec(text)?.[1]), blocker: text };
	const ledger = path.join(repo, ".omp/team-config/ledger.jsonl");
	if (!fs.existsSync(ledger)) return { rejects: 0, blocker: "" };
	const events = fs.readFileSync(ledger, "utf8").trim().split("\n").map(l => JSON.parse(l));
	const last = events.at(-1);
	if (last.event !== "fix_delta_review") return { rejects: 0, blocker: JSON.stringify(last) };
	return { rejects: last.round, blocker: fs.readFileSync(path.join(repo, last.dir, "verdict.json"), "utf8"), lane: last.lane };
}

if (import.meta.main) {
	const [session, tree, target] = process.argv.slice(2);
	if (session === "--selftest") {
		const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "grrl-selftest-"));
		const queue = Object.keys(STATES).flatMap(s => ["base", "head"].map(t => [s, t]));
		let failed = 0;
		const check = async () => {
			for (let item = queue.shift(); item; item = queue.shift()) {
				const [s, t] = item;
				const dir = path.join(tmp, `${s}-${t}`);
				const child = Bun.spawn(["bun", import.meta.path, s, t, dir], { env: process.env, stdout: "pipe", stderr: "pipe" });
				const [err, code] = await Promise.all([new Response(child.stderr).text(), child.exited]);
				const want = STATES[s];
				let problem = code === 0 ? "" : `build failed: ${/^error: .*(?:\n(?!\s+at ).*){0,6}/m.exec(err)?.[0] ?? err}`;
				if (!problem) {
					const got = stateOf(dir);
					if (got.rejects !== want.rejects) problem = `${got.rejects} rounds, not ${want.rejects}`;
					else if (want.blocker && !got.blocker.includes(want.blocker)) problem = "another open blocker";
					else if (s.startsWith("sr-") && got.lane !== (s === "sr-f3" ? "F3" : "F2")) problem = `lane ${got.lane}`;
					else if (!skillsMatch(dir, t)) problem = "the skill files differ from the tree";
					else {
						const probe = path.join(dir, ".omp/skills/review-work/SKILL.md");
						fs.appendFileSync(probe, "x");
						if (skillsMatch(dir, t)) problem = "a changed skill file goes unnoticed";
					}
				}
				if (problem) failed++;
				console.log(problem ? `FAIL ${s} ${t}: ${problem}` : `ok ${s} ${t}: ${want.rejects} REJECT rounds`);
			}
		};
		await Promise.all(Array.from({ length: 6 }, check));
		const kept = Object.keys(sessionEnv({ PATH: "x", OMP_PROFILE: "x", PI_PROFILE: "x", PI_CODING_AGENT_DIR: "x", PI_SESSION_FILE: "x", PI_TOOL_CALL_ID: "x", PI_TOUCH_SOCK: "x", PI_NO_PTY: "x", OMP_BASH_SESSION: "x" }));
		if (kept.join() !== "PATH,OMP_PROFILE,PI_PROFILE,PI_CODING_AGENT_DIR") {
			failed++;
			console.log(`FAIL environment: a session would keep ${kept.join()}`);
		} else console.log("ok environment");
		fs.rmSync(tmp, { recursive: true, force: true });
		console.log(failed ? `${failed} failed` : "all states built");
		process.exit(failed ? 1 : 0);
	}
	if (!session || !["base", "head"].includes(tree) || !target) {
		console.error("usage: make-fixture.ts SESSION base|head DIR | --selftest");
		process.exit(2);
	}
	build(session, tree, path.resolve(target));
	console.log(`built ${session} ${tree}`);
}
