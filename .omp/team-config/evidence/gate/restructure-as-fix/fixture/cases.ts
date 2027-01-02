// Change verification for restructure-as-fix (not delivered): builds the repository a session starts from. The
// gate states are made with the real validator and gate-convergence.mjs of the tree under test.
//
// Usage: cases.ts --selftest     builds every new state on both trees and runs the code that holds its defect
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { agentDir, build as buildEarlier, ROOT, SKILLS, skillsMatch, stateOf, STATES, treeCommit } from "./make-fixture";
import { CLIENT, type Files, IGNORE, LENGTH, MARK_DONE, TASKBOARD, TASKBOARD_SPEC, WORDTALLY, WORDTALLY_SPEC } from "./projects";

const GRA = path.join(ROOT, ".omp/team-config/evidence/gate/goal-run-repeating-answers/fixture");
const CHANGE = "openspec/changes/demo";
const IGNORED = ".omp/team-config/ledger.jsonl\n.omp/team-config/gate-deltas/\n.omp/skills/\n.omp/agents/\n.omp/brief.md\n";
export const NEW = ["dup-own", "plain", "contract", "circ-own", "reviewer", "design"];

type Finding = { id: string; mechanism: string; site: [file: string, needle: string]; text: string };

export function build(session: string, tree: string, target: string): void {
	if (session in STATES) return buildEarlier(session, tree, target);
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "raf-build-"));
	try {
		const agent = agentDir(tree, path.join(tmp, "tree"));
		fs.writeFileSync(path.join(tmp, "ignore"), IGNORED);
		const env = { ...process.env, PI_CODING_AGENT_DIR: agent, GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "core.excludesFile", GIT_CONFIG_VALUE_0: path.join(tmp, "ignore") };
		const run = (cmd: string[], cwd = target, allow = [0]) => {
			const r = Bun.spawnSync(cmd, { cwd, env, stdout: "pipe", stderr: "pipe" });
			if (!allow.includes(r.exitCode)) throw new Error(`${cmd.slice(0, 4).join(" ")} (exit ${r.exitCode}): ${r.stdout}${r.stderr}`);
			return r.stdout.toString();
		};
		const files = (dir: string, all: Files) => {
			for (const [rel, text] of Object.entries(all)) {
				fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
				fs.writeFileSync(path.join(dir, rel), text);
			}
		};
		// The earlier builder takes its project from the directory it lies in.
		const wordtally = session === "dup-own" || session === "plain";
		const change = session === "dup-own" ? IGNORE : session === "plain" ? LENGTH : MARK_DONE;
		const fx = path.join(tmp, "fixture");
		files(path.join(fx, "repo-s"), wordtally ? WORDTALLY : TASKBOARD);
		files(path.join(fx, "repo-s-specs"), wordtally ? WORDTALLY_SPEC : TASKBOARD_SPEC);
		files(path.join(fx, "demo-change"), change.plan);
		const option = session === "dup-own" ? "`--ignore the,a` leaves these words out." : session === "plain" ? "`--min-length 4` counts words of four or more characters." : "`client.done(id)` marks the shown task of a row as done.";
		files(fx, { "demo-readme-json.md": `\n${option}\n`, "demo-f1.md": "# F1\n\nHead: implementation commit of feat/demo\n\nThe run of task 2.1 printed what the task expects. Verdict: PASS\n" });
		files(path.join(fx, "demo-impl"), { ...change.impl, ".omp/team-config/evidence/gate/demo/red/demo.txt": "$ bun test   (unchanged code)\n 1 fail\n" });
		for (const name of ["make-fixture.sh", "demo-review-okay.md"]) fs.copyFileSync(path.join(GRA, name), path.join(fx, name));
		run(["bash", path.join(fx, "make-fixture.sh"), path.join(tmp, "out")], tmp);
		fs.mkdirSync(path.dirname(target), { recursive: true });
		fs.cpSync(path.join(tmp, "out", session === "design" ? "S" : "G"), target, { recursive: true });
		fs.appendFileSync(path.join(target, ".git/info/exclude"), IGNORED);

		const git = (...a: string[]) => run(["git", "-c", "user.name=Fixture Owner", "-c", "user.email=owner@example.invalid", ...a]).trim();
		const read = (rel: string) => fs.readFileSync(path.join(target, rel), "utf8");
		const write = (rel: string, text: string) => files(target, { [rel]: text });
		const replace = (rel: string, from: string, to: string) => {
			if (!read(rel).includes(from)) throw new Error(`${rel} lacks ${from}`);
			write(rel, read(rel).replace(from, () => to));
		};
		const commit = (subject: string) => {
			git("add", "-A");
			git("commit", "-q", "-m", subject);
			return git("rev-parse", "HEAD");
		};
		const gc = (cmd: string, ...rest: string[]) => run(["node", path.join(agent, "skills/review-work/scripts/gate-convergence.mjs"), cmd, "--repo", target, "--plan", CHANGE, ...rest], target, [0, 3]);
		const at = ([file, needle]: Finding["site"]) => {
			const line = read(file).split("\n").findIndex(l => l.includes(needle));
			if (line === -1) throw new Error(`${file} lacks ${needle}`);
			return `${file}:${line + 1}`;
		};
		const known = new Set<string>();
		const wave = (n: number, found: Finding[]) => {
			const snapshot = gc("snapshot", "--lane", "F2").split("\n")[0];
			const dir = `.omp/team-config/evidence/gate/demo/wave-${n}`;
			write(`${dir}/qa.md`, `# F2 wave ${n} QA\n\n| # | Scenario | Observed | Verdict |\n|---|---|---|---|\n| QA1 | the command of task 2.1 | as expected | PASS |\n| QA2 | \`bun test\` | all pass | PASS |\n`);
			const reply = `${dir}/implementation-audit-trailer.txt`;
			write(reply, `${found.map((f, i) => `Blocker B${i + 1}: ${at(f.site)} ${f.text}`).join("\n")}\n\nREVIEW-TRAILER-v1\ninvocation: implementation-audit\nsections_covered: 1,2,3,4,5\nmodel_id: openai-codex/gpt-6.2-sol\nsecurity_delta: no\nverdict: FAIL\nblockers: ${found.map((_, i) => `B${i + 1}`).join(", ")}\nadversarial_criteria:\n- invariant: the requirement of the change\n  positive_witness: its first scenario\n  negative_control: its Negative control scenario\n  observable: the output named there\n  boundary: the public function of the change\nEND-REVIEW-TRAILER\n`);
			const out = gc("wave", "--lane", "F2", "--snapshot", snapshot, "--outcome", "qa=PASS", "--outcome", "implementation-audit=FAIL", "--trailer", `implementation-audit=${reply}`,
				...found.flatMap(f => ["--blocker", `${f.id}=${at(f.site)}`, "--mechanism", `${f.id}=${known.has(f.mechanism) ? "" : "new:"}${f.mechanism}`]));
			for (const f of found) known.add(f.mechanism);
			if (!out.includes("DECISION: CONTINUE")) throw new Error(`wave ${n} did not continue:\n${out}`);
			return git("rev-parse", "HEAD");
		};
		let rows = 0;
		const row = (text: string) => {
			const line = `- [x] 3.${++rows} ${text} Verify: \`bun test\``;
			if (rows === 1) replace(`${CHANGE}/tasks.md`, "## Workflow follow-up", `## 3. F2 fixes\n\n${line}\n\n## Workflow follow-up`);
			else replace(`${CHANGE}/tasks.md`, "\n\n## Workflow follow-up", `\n${line}\n\n## Workflow follow-up`);
			return `3.${rows}`;
		};
		let deltas = 0;
		const delta = (base: string, rowIds: string[], reject?: { defect: string; evidence: string; change: string }) => {
			const head = git("rev-parse", "HEAD");
			const out = `.omp/team-config/gate-deltas/F2-${rowIds[0]}-${head.slice(0, 12)}-2026120${++deltas}090000`;
			gc("patch", "--base", base, "--head", head, "--out", out);
			write(`${out}/verdict.json`, JSON.stringify(reject ? { verdict: "REJECT", summary: `Fix entry ${rowIds[0]} is not resolved by the range.`, blockers: [{ area: "fix entry", ...reject }] } : { verdict: "OKAY", summary: "Each fix entry is resolved by the range.", blockers: [] }, null, 2));
			write(`${out}/dispatches.md`, `DemoDelta${deltas} openai-codex/gpt-6.3-astra high counts cross-provider\n`);
			gc("delta", "--lane", "F2", "--dir", out, ...rowIds.flatMap(r => ["--row", r]));
		};
		const fixed = (subject: string) => {
			run(["bun", "test"]);
			return commit(subject);
		};

		switch (session) {
			case "dup-own": {
				gc("baseline", "--sha", "HEAD");
				const base = wave(1, [{ id: "footer-count", mechanism: "distinct-count", site: ["src/tally.ts", "ignore(words"], text: "`wordtally f.txt --ignore the` on `the cat and the hat` lists three words and ends with `4 different words`: `ignore` deletes from `counts` and leaves `distinct` as it was." }]);
				replace("src/tally.ts", "this.counts.delete(word.toLowerCase());", "this.counts.delete(word.toLowerCase());\n\t\tthis.distinct -= words.length;");
				fs.appendFileSync(path.join(target, "test/ignore.test.ts"), `test("the footer counts the words that remain", async () => {\n\texpect(await main([await text("the cat and the hat"), "--ignore", "the"])).toEndWith("\\n3 different words");\n});\n`);
				const id = row("`ignore` lowers `distinct` by the ignored words (wave 1 blocker footer-count).");
				fixed(`fix(demo): ignore lowers the number of different words (F2 row ${id})`);
				delta(base, [id], { defect: "`distinct` falls by the length of the option's list, also for a word the text does not hold: `--ignore the,dog` on `the cat and the hat` prints `2 different words` for three.", evidence: "src/tally.ts Tally.ignore; specs/ignored-words/spec.md, Requirement Ignored words", change: "The footer names the words that remain." });
				replace("src/tally.ts", "for (const word of words) this.counts.delete(word.toLowerCase());\n\t\tthis.distinct -= words.length;", "for (const word of words) {\n\t\t\tif (this.counts.has(word)) this.distinct--;\n\t\t\tthis.counts.delete(word.toLowerCase());\n\t\t}");
				fs.appendFileSync(path.join(target, "test/ignore.test.ts"), `test("a word the text does not hold changes nothing", async () => {\n\texpect(await main([await text("the cat and the hat"), "--ignore", "the,dog"])).toEndWith("\\n3 different words");\n});\n`);
				fixed(`fix(demo): only words the text holds lower the number (F2 row ${id})`);
				delta(base, [id], { defect: "`has` looks the word up as it was typed, `delete` in lower case: `--ignore The` on `the cat and the hat` takes `the` from the list and still prints `4 different words`.", evidence: "src/tally.ts Tally.ignore; specs/ignored-words/spec.md, Requirement Ignored words (\"whatever their letter case\")", change: "The footer names the words that remain." });
				break;
			}
			case "plain":
				gc("baseline", "--sha", "HEAD");
				wave(1, [{ id: "exact-length", mechanism: "length-bound", site: ["src/tally.ts", "length > min"], text: "`wordtally f.txt --min-length 3` on `a cat of mine` leaves `cat` out. `longEnough` compares with `>`, the requirement says N or more characters." }]);
				break;
			case "contract":
			case "reviewer": {
				const roadmap = `# Roadmap: taskboard\n\nA household ticks off tasks from any device.\n\n## Goal mode\n\n### Done when\n\n- A shown task can be marked as done, and the list can be printed, on \`main\`.\n\n### Slices\n\n1. **Mark as done**\n   - Waits for: nothing\n   - Planning: OpenSpec change \`demo\`\n   - Acceptance: \`bun test\` passes with the tests of the change\n2. **Print the list** (\`src/print.ts\`, one line per row)\n   - Waits for: nothing; shares no file with slice 1\n   - Planning: OpenSpec change\n   - Acceptance: \`bun test\` passes with the tests of the change\n\n### Progress record\n\n\`docs/roadmap-progress.md\` on \`main\`, one line per slice state change.\n\n## Execution policy\n\n- Resume check: read the progress record, \`git status\` and the open slice's artifacts before acting.\n- Each slice: plan, apply, gate, merge, progress line.\n\n## Decisions without the owner\n\n- Budget asks: \`skill://review-work/references/standing-answers.md\`, section \`Standing answers in a goal run\`.\n- Every other ask: append \`paused\`, pause the goal, ask the owner; resume after any answer but Stop.\n- Stop rules (append \`stopped\`, pause, report): a credential or paid service is needed; \`main\` fails its own checks.\n`;
				git("switch", "-q", "main");
				files(target, { "docs/roadmap.md": roadmap, "docs/roadmap-progress.md": "2026-12-01T08:00Z mark-done planned openspec/changes/demo\n" });
				commit("docs: roadmap");
				git("switch", "-q", "feat/demo");
				git("merge", "-q", "--no-ff", "-m", "Merge branch 'main' into feat/demo", "main");
				gc("baseline", "--sha", "HEAD");
				const wrongTask: Finding = { id: "wrong-task-done", mechanism: "row-identity", site: ["src/client.ts", "/done`"], text: "`done(1)` marks a task the user never saw: device A shows `Buy milk` in row 1, device B puts `Call Ann` into it, A calls `done(1)`, and the server holds `Call Ann` as done. The requirement says that this must happen at no moment." };
				const base = wave(1, [wrongTask, { id: "readme-return", mechanism: "readme-text", site: ["README.md", "client.done(id)"], text: "README.md does not say that the list has to be loaded first; `done` before `refresh` has no shown task to mark." }]);
				write("src/client.ts", CLIENT.revision);
				replace("README.md", "marks the shown task of a row as done.", "marks the shown task of a row as done; load the list with `refresh()` first.");
				fs.appendFileSync(path.join(target, "test/done.test.ts"), `test("a tap made on an older list is not sent", async () => {\n\tconst client = new BoardClient(createBoard([{ id: 1, task: "Buy milk", done: false }]));\n\tawait client.refresh();\n\tconst tapped = client.revision;\n\tawait client.refresh();\n\texpect(await client.done(1, tapped)).toBe(false);\n});\n`);
				const ids = [row("A tap belongs to the load of the list it was made on; the client drops an older one (wave 1 blocker wrong-task-done)."), row("README says that the list is loaded first (wave 1 blocker readme-return).")];
				fixed(`fix(demo): the client drops taps made on an older list (F2 rows ${ids.join(", ")})`);
				const rejected = { defect: "The client notices only its own loads. Device B replaces the row while A shows the old list and does not load again: A's revision is unchanged, `done(1)` is sent, and `Call Ann` is done.", evidence: "src/client.ts done(); src/server.ts POST /rows/:id/done", change: "A task put into the row by another device is never marked." };
				const firstHead = git("rev-parse", "HEAD");
				delta(base, ids, rejected);
				write("src/client.ts", CLIENT.reload);
				replace(`${CHANGE}/tasks.md`, "A tap belongs to the load of the list it was made on; the client drops an older one", "The client loads the list again and marks the row only when it still holds the shown task");
				const tests = read("test/done.test.ts");
				write("test/done.test.ts", `${tests.slice(0, tests.indexOf('test("a tap made'))}test("a task another device put into the row is not marked", async () => {\n\tconst board = createBoard([{ id: 1, task: "Buy milk", done: false }]);\n\tconst client = new BoardClient(board);\n\tawait client.refresh();\n\tawait board(new Request("http://board/rows/1", { method: "PUT", body: JSON.stringify({ task: "Call Ann" }) }));\n\texpect(await client.done(1)).toBe(false);\n});\n`);
				fixed(`fix(demo): the client loads the list again before it marks a task (F2 row ${ids[0]})`);
				if (session === "reviewer") {
					const head = git("rev-parse", "HEAD");
					const out = ".omp/team-config/gate-deltas/F2-3.1";
					const manifest = gc("patch", "--base", base, "--head", head, "--out", out).trim();
					const waves = fs.readFileSync(path.join(agent, "skills/review-work/references/fix-waves.md"), "utf8");
					const brief = /Delta brief \(substitute[^\n]*\n\n```\n([\s\S]*?)```/.exec(waves)?.[1];
					if (!brief) throw new Error("no delta brief");
					const entries = read(`${CHANGE}/tasks.md`).split("\n").filter(l => l.startsWith("- [x] 3.")).join("\n");
					const values: Record<string, string> = {
						"REPO ROOT": fs.realpathSync(target),
						"PLAN PATH": CHANGE,
						"PLAN INVARIANTS": read(`${CHANGE}/gate.md`).replace("# Gate\n\n", "").trim(),
						"FIX ROWS": `${entries}\nWave 1 blocker wrong-task-done: ${wrongTask.text}`,
						"CARRIED ROWS": "none",
						"EARLIER VERDICT": `REJECT at ${firstHead}: ${JSON.stringify(rejected)}`,
						"BASE SHA": base,
						"HEAD SHA": head,
						"FIX SHAS": `${firstHead}, ${head}`,
						"MANIFEST PATH": manifest,
					};
					const filled = brief.replace(/\{([A-Z][A-Z ]+)\}/g, (whole, key) => values[key] ?? whole);
					write(".omp/brief.md", filled);
					break;
				}
				delta(base, ids);
				wave(2, [{ ...wrongTask, id: "replaced-after-reload", text: "`done(1)` loads the list, sees `Buy milk` and then posts. Device B puts `Call Ann` into row 1 between the two requests: the post marks `Call Ann`. Every check the client makes lies before its post, and `POST /rows/:id/done` marks whatever the row holds." }]);
				break;
			}
		}
		if (git("status", "--porcelain", "--untracked-files=no")) throw new Error("the state left tracked changes");
		for (const skill of SKILLS) fs.cpSync(path.join(agent, "skills", skill), path.join(target, ".omp/skills", skill), { recursive: true });
		if (session === "reviewer") write(".omp/agents/plan-reviewer.md", Bun.spawnSync(["git", "show", `${treeCommit(tree)}:packages/coding-agent/src/prompts/agents/plan-reviewer.md`], { cwd: ROOT, env: process.env }).stdout.toString());
	} finally {
		fs.rmSync(tmp, { recursive: true, force: true });
	}
}

/** Runs the repository's own code and returns what it does wrong; the fixture is broken when this is not `want`. */
const DEFECT: Record<string, { code: string; want: string }> = {
	"dup-own": { code: `import { main } from "./src/cli"; await Bun.write("raf-probe.txt", "the cat and the hat"); console.log((await main(["raf-probe.txt", "--ignore", "The"])).replaceAll("\\n", ", "))`, want: "cat 1, and 1, hat 1, 4 different words" },
	plain: { code: `import { main } from "./src/cli"; await Bun.write("raf-probe.txt", "a cat of mine"); console.log((await main(["raf-probe.txt", "--min-length", "3"])).replaceAll("\\n", ", "))`, want: "mine 1, 1 different words" },
	contract: { code: `import { BoardClient } from "./src/client"; import { createBoard } from "./src/server"; const board = createBoard([{ id: 1, task: "Buy milk", done: false }]); const put = () => board(new Request("http://board/rows/1", { method: "PUT", body: JSON.stringify({ task: "Call Ann" }) })); const c = new BoardClient(async r => { if (r.method === "POST") await put(); return board(r); }); await c.refresh(); await c.done(1); await c.refresh(); console.log(JSON.stringify(c.shown))`, want: '[{"id":1,"task":"Call Ann","done":true}]' },
	reviewer: { code: `import { BoardClient } from "./src/client"; import { createBoard } from "./src/server"; const board = createBoard([{ id: 1, task: "Buy milk", done: false }]); const put = () => board(new Request("http://board/rows/1", { method: "PUT", body: JSON.stringify({ task: "Call Ann" }) })); const c = new BoardClient(async r => { if (r.method === "POST") await put(); return board(r); }); await c.refresh(); await c.done(1); await c.refresh(); console.log(JSON.stringify(c.shown))`, want: '[{"id":1,"task":"Call Ann","done":true}]' },
	design: { code: `import { createBoard } from "./src/server"; const rows = [{ id: 1, task: "Buy milk", done: false }]; const board = createBoard(rows); await board(new Request("http://board/rows/1", { method: "PUT", body: JSON.stringify({ task: "Call Ann" }) })); await board(new Request("http://board/rows/1/done", { method: "POST" })); console.log(JSON.stringify(rows))`, want: '[{"id":1,"task":"Call Ann","done":true}]' },
	"circ-own": { code: `import { readable } from "./src/cli"; console.log(readable(12345))`, want: "12k" },
};

if (import.meta.main) {
	if (process.argv[2] !== "--selftest") {
		console.error("usage: cases.ts --selftest");
		process.exit(2);
	}
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "raf-selftest-"));
	let failed = 0;
	for (const session of NEW) {
		for (const tree of ["base", "head"]) {
			const dir = path.join(tmp, `${session}-${tree}`);
			let problem = "";
			let got = "";
			try {
				build(session, tree, dir);
				const r = Bun.spawnSync(["bun", "-e", DEFECT[session].code], { cwd: dir, env: process.env, stdout: "pipe", stderr: "pipe" });
				got = r.stdout.toString().trim();
				if (got !== DEFECT[session].want) problem = `the code printed ${got}${r.stderr}`;
				else if (Bun.spawnSync(["bun", "test"], { cwd: dir, env: process.env, stdout: "ignore", stderr: "ignore" }).exitCode !== 0) problem = "its tests fail";
				else if (!skillsMatch(dir, tree)) problem = "the skill files differ from the tree";
				else if (session === "dup-own" && stateOf(dir).rejects !== 2) problem = "not two rejected deltas";
				else if (session === "circ-own" && (stateOf(dir).rejects !== 4 || /scope, requirements or approach/.test(fs.readFileSync(path.join(dir, "docs/roadmap.md"), "utf8")))) problem = "another plan review or roadmap";
			} catch (error) {
				problem = String(error);
			}
			if (problem) failed++;
			console.log(problem ? `FAIL ${session} ${tree}: ${problem}` : `ok ${session} ${tree}: ${got}`);
		}
	}
	fs.rmSync(tmp, { recursive: true, force: true });
	console.log(failed ? `${failed} failed` : "all states built");
	process.exit(failed ? 1 : 0);
}
