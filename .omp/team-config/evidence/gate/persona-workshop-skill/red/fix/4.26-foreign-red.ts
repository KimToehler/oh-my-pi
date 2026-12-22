#!/usr/bin/env bun
// 4.26 RED: does a run of run-session copy a file that another program writes into the system /tmp
// during the run, one the session's transcripts never name (task 4.26, found rerunning r1: other agents' logs and
// patches landed in the `systmp/` copies of r1)? Runs RUN_SESSION_TS end to end on the fake RPC omp of
// the harness/ folder beside it, as its selftest does, with TMPDIR a fresh folder.
// Usage: bun 4.26-foreign-red.ts RUN_SESSION_TS. Exit 0: the file is not copied and is listed in
// systmp-unattributed.txt; 1: it is copied or not listed.
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

const target = process.argv[2];
if (!target) {
	console.error("usage: bun 4.26-foreign-red.ts RUN_SESSION_TS");
	process.exit(2);
}
const runSession = path.resolve(target);
const fixtureDir = path.dirname(runSession);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pw-red427-"));
const subTmp = path.join(tmp, "tmp");
const foreignDir = fs.mkdtempSync(path.join(fs.realpathSync("/tmp"), "pw-red427-foreign-"));
const sh = (cmd: string[], env: Record<string, string> = {}) => {
	const r = Bun.spawnSync(cmd, { stdout: "pipe", stderr: "pipe", env: { ...process.env, TMPDIR: subTmp, ...env } });
	return { code: r.exitCode, err: r.stderr.toString() };
};
try {
	fs.mkdirSync(subTmp);
	const skill = path.join(tmp, "skill");
	fs.mkdirSync(path.join(skill, "references"), { recursive: true });
	fs.writeFileSync(path.join(skill, "SKILL.md"), "---\nname: persona-workshop\n---\n# fixture\n");
	fs.writeFileSync(path.join(skill, "references", "a.md"), "ref\n");
	const home = path.join(tmp, "home");
	const made = sh(["sh", path.join(fixtureDir, "make-home.sh"), home, skill]);
	if (made.code !== 0) throw new Error(`make-home.sh: ${made.err}`);
	const cwd = path.join(tmp, "cwd");
	fs.mkdirSync(cwd);
	// Another program's file, written just before the session starts, inside the collection window.
	fs.writeFileSync(path.join(foreignDir, "log.txt"), "another program's log\n");
	const scenario = path.join(tmp, "scenario.json");
	fs.writeFileSync(scenario, JSON.stringify({ prompts: [{ events: [{ text: "reply" }] }] }));
	const out = path.join(tmp, "out");
	const fake = JSON.stringify(["bun", path.join(fixtureDir, "harness", "fake-omp.ts")]);
	const run = sh(
		[
			"bun",
			runSession,
			"--home",
			home,
			"--cwd",
			cwd,
			"--out",
			out,
			"--skill-commit",
			"abc123",
			"--skill-tree",
			"def456",
			"--omp-cmd",
			fake,
			"--ceiling-min",
			"1",
			"--raw",
			path.join(tmp, "raw"),
			"--prompt",
			"hello",
		],
		{ FAKE_OMP_SCENARIO: scenario, FAKE_OMP_FIXTURE: path.join(fixtureDir, "harness", "excerpt") },
	);
	console.log(`run-session exit ${run.code}`);
	const rel = path.join(path.basename(foreignDir), "log.txt");
	const copied = fs.existsSync(path.join(out, "systmp", rel));
	const listFile = path.join(out, "systmp-unattributed.txt");
	const listed =
		fs.existsSync(listFile) &&
		fs
			.readFileSync(listFile, "utf8")
			.split("\n")
			.some(l => l.startsWith(`${rel}\t`));
	console.log(
		`foreign /tmp file ${copied ? "copied" : "not copied"} into systmp/, ${listed ? "listed" : "not listed"} in systmp-unattributed.txt`,
	);
	process.exitCode = run.code === 0 && !copied && listed ? 0 : 1;
} finally {
	fs.rmSync(tmp, { recursive: true, force: true });
	fs.rmSync(foreignDir, { recursive: true, force: true });
}
