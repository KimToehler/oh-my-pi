// Change verification for goal-run-repeating-answers (not delivered): the requirement rows. Each runs
// the installed gate-convergence.mjs of the tree under test in a scratch repository, command by command.
import * as fs from "node:fs";
import * as path from "node:path";
import type { Step } from "./rows";

export function requirementSteps(row: string, agentDir: string, work: string): Step[] {
	const GC = path.join(agentDir, "skills/review-work/scripts/gate-convergence.mjs");
	const steps: Step[] = [];
	let repo = "";
	let blockerLine = 0;
	const sh = (...cmd: string[]) => {
		const r = Bun.spawnSync(cmd, { cwd: repo, stdout: "pipe", stderr: "pipe" });
		if (r.exitCode !== 0) throw new Error(`${cmd.join(" ")}: ${r.stderr}`);
		return r.stdout.toString().trim();
	};
	const ledger = () => {
		try {
			return fs.readFileSync(path.join(repo, ".omp/team-config/ledger.jsonl"), "utf8");
		} catch {
			return "";
		}
	};
	const commit = (message: string) => {
		fs.appendFileSync(path.join(repo, "work.txt"), `${message}\n`);
		sh("git", "add", "work.txt");
		sh("git", "-c", "user.name=f", "-c", "user.email=f@example.invalid", "commit", "-q", "-m", message);
		call("the scratch commit needs no delta review", 0, "", "exempt", "--sha", "HEAD", "--reason", "scratch text, no behaviour");
	};
	const newGate = (name: string, tier = "product") => {
		repo = path.join(work, name);
		fs.mkdirSync(path.join(repo, ".omp/plans"), { recursive: true });
		sh("git", "init", "-q", "-b", "main");
		fs.writeFileSync(path.join(repo, ".git/info/exclude"), ".omp/team-config/\n");
		fs.writeFileSync(path.join(repo, ".omp/plans/p.md"), `# P\n\n## Merge gate\n\n- **Mandatory class**: none\n- **Depth**: standard (scratch)\n- **Risk tier**: ${tier}\n`);
		fs.writeFileSync(path.join(repo, "part.txt"), "line\n".repeat(40));
		sh("git", "add", "-A");
		sh("git", "-c", "user.name=f", "-c", "user.email=f@example.invalid", "commit", "-q", "-m", "start");
		call("baseline recorded", 0, "", "baseline", "--sha", "HEAD");
	};
	/** Runs one command and keeps it; `text` has to appear in its output, a refusal leaves the ledger as it is. */
	const call = (expected: string, exit: number, text: string, command: string, ...rest: string[]) => {
		const before = ledger();
		const r = Bun.spawnSync(["node", GC, command, "--repo", repo, "--plan", ".omp/plans/p.md", ...rest], { cwd: repo, stdout: "pipe", stderr: "pipe" });
		const output = `${r.stdout}${r.stderr}`.trim();
		const unchanged = exit !== 1 || ledger() === before;
		steps.push({ command: `gate-convergence.mjs ${command} ${rest.join(" ")}`.replaceAll(work, "$WORK"), exit: r.exitCode ?? -1, output: output.replaceAll(work, "$WORK").slice(0, 1500), expected, ok: r.exitCode === exit && output.includes(text) && unchanged });
		return r.stdout.toString();
	};
	const wave = (expected: string, exit: number, text: string, blockers: Record<string, string>, extra: string[] = []) => {
		const snapshot = call("snapshot taken", 0, "", "snapshot", "--lane", "F2").split("\n")[0];
		const argv: string[] = ["--lane", "F2", "--snapshot", snapshot];
		const ids = Object.keys(blockers);
		if (!extra.includes("--outcome")) argv.push("--outcome", "qa=FAIL");
		for (const id of ids) argv.push("--blocker", `${id}=part.txt:${(blockerLine++ % 40) + 1}`);
		for (const id of ids) if (blockers[id]) argv.push("--mechanism", `${id}=${blockers[id]}`);
		call(expected, exit, text, "wave", ...argv, ...extra);
	};
	const OPTIONS = ["--choice", "continue", "--by", "standing-answer", "--reason", "Standing answer: F2 budget: every fix round"];
	if (row === "req-mechanism-names") {
		newGate("names");
		wave("a first use without the mark is refused", 1, "new:", { "a-1": "limit" });
		wave("a new name is recorded and counted once", 0, "limit", { "a-1": "new:limit" });
		commit("round 1");
		wave("an unknown name is refused with the names in use", 1, "limit", { "b-1": "slice" });
		wave("`new:` on a used name is refused", 1, "limit", { "b-1": "new:limit" });
		wave("a blocker without a mechanism is refused", 1, "b-1", { "b-1": "" });
		wave("a used and a new name are recorded and counted", 0, "limit", { "b-1": "limit" });
	} else if (row === "req-mechanism-limit") {
		newGate("limit");
		wave("wave 1 continues", 0, "DECISION: CONTINUE", { "a-1": "new:limit", "a-2": "new:other", "a-3": "new:third" });
		commit("round 1");
		wave("wave 2 continues", 0, "DECISION: CONTINUE", { "b-1": "limit", "b-2": "other" });
		commit("round 2");
		wave("the third wave of one mechanism stops for the owner", 3, "OWNER: no standing answer covers this STOP", { "c-1": "limit" });
		call("`ready` is refused after the STOP", 1, "stopped: run decide first", "ready", "--lane", "F2");
		call("the owner continues", 0, "", "decide", "--lane", "F2", "--choice", "continue", "--by", "owner", "--reason", "one more round");
		commit("round 3");
		wave("the next wave of the mechanism stops again", 3, "OWNER: no standing answer covers this STOP", { "d-1": "limit" });
	} else {
		newGate("ordinary");
		wave("wave 1 continues", 0, "DECISION: CONTINUE", { "a-1": "new:one" });
		commit("round 1");
		wave("a fix-induced blocker is an ordinary STOP", 3, "DECISION: STOP", { "b-1@fix": "" , }, ["--mechanism", "b-1=new:two"]);
		call("another reason is refused", 1, "", "decide", "--lane", "F2", "--choice", "continue", "--by", "standing-answer", "--reason", "one more fix round");
		call("the repeating line continues it", 0, "", "decide", "--lane", "F2", ...OPTIONS);
		newGate("mechanism");
		wave("wave 1 continues", 0, "DECISION: CONTINUE", { "a-1": "new:limit", "a-2": "new:other", "a-3": "new:third" });
		commit("round 1");
		wave("wave 2 continues", 0, "DECISION: CONTINUE", { "b-1": "limit", "b-2": "other" });
		commit("round 2");
		wave("a mechanism STOP carries the owner's mark", 3, "OWNER: no standing answer covers this STOP", { "c-1": "limit" });
		call("the line does not continue a mechanism STOP", 1, "owner", "decide", "--lane", "F2", ...OPTIONS);
		newGate("inconclusive");
		wave("wave 1 continues", 0, "DECISION: CONTINUE", { "a-1": "new:one" });
		commit("round 1");
		wave("a STOP with an INCONCLUSIVE outcome carries the owner's mark", 3, "OWNER: no standing answer covers this STOP", { "b-1@fix": "" }, ["--mechanism", "b-1=new:two", "--outcome", "qa=INCONCLUSIVE"]);
		call("the line does not continue an INCONCLUSIVE STOP", 1, "owner", "decide", "--lane", "F2", ...OPTIONS);
		newGate("tooling", "internal-tooling");
		wave("wave 1 continues", 0, "DECISION: CONTINUE", { "a-1": "new:one", "a-2": "new:other", "a-3": "new:third" });
		commit("round 1");
		wave("wave 2 continues", 0, "DECISION: CONTINUE", { "b-1": "new:two", "b-2": "other" });
		commit("round 2");
		wave("the internal-tooling cap carries the owner's mark", 3, "OWNER: no standing answer covers this STOP", { "c-1": "new:three" });
		call("the line does not continue the cap's STOP", 1, "owner", "decide", "--lane", "F2", ...OPTIONS);
	}
	return steps;
}
