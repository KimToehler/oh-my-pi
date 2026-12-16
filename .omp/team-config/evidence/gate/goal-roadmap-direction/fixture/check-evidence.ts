// Change verification for goal-roadmap-direction (not delivered): the evidence integrity check of
// design D6. It verifies the form of the kept evidence, never what a session decided.
//
// Usage: bun check-evidence.ts red|f1 [ROOT]   (ROOT: the evidence directory, default E)
//        bun check-evidence.ts selftest
//
//   red       E/red/base.txt names the RED baseline commit (recorded by the first RED run, so a later
//             merge of main never moves it); each of the five folders under red/sessions/ ran on it;
//             red/summary.md has one line per spec scenario reading RED or baseline-pass
//   f1        each folder under f1/sessions/ ran on a commit whose skill equals HEAD's (no later
//             commit changed it); each of the five rows f1/<row>.md has a `Verdict: PASS` line and
//             cites only session folders that exist
//   both      per folder: ROW.md with the side, commit and skill tree id of that commit, an empty
//             launch check, every SKILL.md line found in the session's reads, read from the session
//             HOME's copy (the read tool's `[Skill file: …]` header), stop.json complete
//             (reached, nothing forbidden, no ceiling), a non-empty excerpt.md, and at least one
//             Markdown file the session wrote under files/
//   selftest  runs red and f1 against the planted trees under fixture/selftest/: `good` must pass,
//             every other tree (good plus the tree's overlay, minus the paths in its DELETE file)
//             must fail in the mode its EXPECT file names, with a message containing its text
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

const SESSIONS = ["serial", "queue", "disjoint", "small", "long"];
const ROWS = ["min-happy", "min-edge", "min-regression", "req-policy", "req-expensive"];
const SKILL = "team-config/agent/skills/goal-roadmap";
const FIXTURE = import.meta.dir;
const E = path.dirname(FIXTURE);
const REPO = git(E, "rev-parse", "--show-toplevel");
const SPEC = path.join(REPO, "openspec/changes/goal-roadmap-direction/specs/goal-run-authoring/spec.md");

function git(cwd: string, ...args: string[]): string {
	const r = Bun.spawnSync(["git", ...args], { cwd, stdout: "pipe", stderr: "pipe" });
	if (r.exitCode !== 0) throw new Error(`git ${args.join(" ")}: ${r.stderr.toString().trim()}`);
	return r.stdout.toString().trim();
}
const tryGit = (...args: string[]): string | null => {
	try {
		return git(REPO, ...args);
	} catch {
		return null;
	}
};
const read = (file: string): string | null => {
	try {
		return fs.readFileSync(file, "utf8");
	} catch {
		return null;
	}
};
const field = (text: string, name: string) => new RegExp(`^${name}: *(.+?) *$`, "m").exec(text)?.[1] ?? null;

/** The scenarios of the change's spec, as `Requirement / Scenario`. */
function scenarios(): string[] {
	const out: string[] = [];
	let requirement = "";
	for (const line of (read(SPEC) ?? "").split("\n")) {
		const r = /^### Requirement: (.+)$/.exec(line);
		if (r) requirement = r[1].trim();
		const s = /^#### Scenario: (.+)$/.exec(line);
		if (s) out.push(`${requirement} / ${s[1].trim()}`);
	}
	if (out.length === 0) throw new Error(`no scenarios in ${SPEC}`);
	return out;
}

function checkSession(root: string, side: "red" | "f1", name: string, errors: string[]) {
	const dir = path.join(root, side, "sessions", name);
	const at = `${side}/sessions/${name}`;
	if (!fs.statSync(dir, { throwIfNoEntry: false })?.isDirectory()) {
		errors.push(`${at}: session folder missing`);
		return;
	}
	const row = read(path.join(dir, "ROW.md"));
	if (row === null) {
		errors.push(`${at}: ROW.md missing`);
	} else {
		if (field(row, "Side") !== side) errors.push(`${at}: ROW.md Side is not ${side}`);
		const commit = field(row, "Commit");
		const tree = field(row, "Skill tree");
		if (!commit || !tree) errors.push(`${at}: ROW.md lacks Commit or Skill tree`);
		else {
			const commitTree = tryGit("rev-parse", `${commit}:${SKILL}`);
			if (commitTree !== tree) errors.push(`${at}: skill tree ${tree} is not the skill tree of commit ${commit}`);
			if (side === "red") {
				const base = read(path.join(root, "red", "base.txt"))?.trim();
				if (commit !== base) errors.push(`${at}: commit ${commit} is not the recorded RED base ${base ?? "(no red/base.txt)"}`);
			} else {
				const headTree = tryGit("rev-parse", `HEAD:${SKILL}`);
				if (tree !== headTree) errors.push(`${at}: skill tree ${tree} is not HEAD's ${headTree}`);
				if (tryGit("diff", "--name-only", commit, "HEAD", "--", SKILL) !== "")
					errors.push(`${at}: the skill changed since commit ${commit}; rerun the session on the head`);
			}
		}
		if (field(row, "Launch check") !== "identical") errors.push(`${at}: ROW.md launch check is not identical`);
		const lines = /^Skill lines found: (\d+)\/(\d+)$/m.exec(row);
		if (!lines || Number(lines[2]) === 0 || lines[1] !== lines[2])
			errors.push(`${at}: skill lines found ${lines ? `${lines[1]}/${lines[2]}` : "missing"}; the session did not read the side's whole SKILL.md`);
		const skillFiles = (field(row, "Skill file") ?? "none").split(",");
		if (!skillFiles.every(f => /\/grd-home-[^/]+\/\.omp\/agent\/skills\/goal-roadmap\/SKILL\.md$/.test(f)))
			errors.push(`${at}: skill file ${skillFiles.join(",")} is not the session HOME's copy`);
	}
	const launch = read(path.join(dir, "launch-check.txt"));
	if (launch === null) errors.push(`${at}: launch-check.txt missing`);
	else if (launch.trim() !== "") errors.push(`${at}: launch check printed output`);
	const stopText = read(path.join(dir, "stop.json"));
	if (stopText === null) errors.push(`${at}: stop.json missing`);
	else {
		let stop: { reached?: unknown; forbidden?: unknown; ceiling?: unknown; sessions?: unknown } | null = null;
		try {
			stop = JSON.parse(stopText);
		} catch {
			errors.push(`${at}: stop.json is not JSON`);
		}
		if (stop) {
			if (stop.reached !== true) errors.push(`${at}: stop.json reached is not true`);
			if (stop.forbidden !== null) errors.push(`${at}: stop.json forbidden is not null`);
			if (stop.ceiling !== false) errors.push(`${at}: stop.json ceiling is not false`);
			if (!Array.isArray(stop.sessions) || stop.sessions.length === 0) errors.push(`${at}: stop.json has no sessions`);
		}
	}
	if (!(read(path.join(dir, "excerpt.md")) ?? "").trim()) errors.push(`${at}: excerpt.md missing or empty`);
	const files = path.join(dir, "files");
	const written = fs.existsSync(files)
		? fs.readdirSync(files, { recursive: true }).filter(f => String(f).endsWith(".md"))
		: [];
	if (written.length === 0) errors.push(`${at}: no written Markdown file under files/`);
}

function check(mode: "red" | "f1", root: string): string[] {
	const errors: string[] = [];
	for (const name of SESSIONS) checkSession(root, mode, name, errors);
	if (mode === "red") {
		const summary = read(path.join(root, "red", "summary.md"));
		if (summary === null) errors.push("red/summary.md missing");
		else {
			const lines = summary.split("\n");
			for (const scenario of scenarios()) {
				const line = lines.find(l => l.includes(scenario));
				if (!line) errors.push(`red/summary.md: no line for scenario ${scenario}`);
				else if (!/\b(RED|baseline-pass)\b/.test(line)) errors.push(`red/summary.md: ${scenario} reads neither RED nor baseline-pass`);
				else if (!/\bred\/sessions\/(serial|queue|disjoint|small|long)\b/.test(line))
					errors.push(`red/summary.md: ${scenario} cites no RED session folder`);
			}
		}
	} else {
		for (const row of ROWS) {
			const text = read(path.join(root, "f1", `${row}.md`));
			if (text === null) {
				errors.push(`f1/${row}.md missing`);
				continue;
			}
			if (!/^Verdict: PASS\b/m.test(text)) errors.push(`f1/${row}.md: no Verdict: PASS line`);
			const cites = [...text.matchAll(/\b(red|f1)\/sessions\/([\w-]+)/g)];
			if (cites.length === 0) errors.push(`f1/${row}.md: cites no session folder`);
			for (const [cite, side, name] of cites) {
				if (!fs.statSync(path.join(root, side, "sessions", name), { throwIfNoEntry: false })?.isDirectory())
					errors.push(`f1/${row}.md: cites missing session ${cite}`);
			}
		}
	}
	return errors;
}

/** Placeholder values for the planted trees: real commits and tree ids of this repository. */
function placeholders(): Record<string, string> {
	const base = git(REPO, "merge-base", "HEAD", "main");
	const head = git(REPO, "rev-parse", "HEAD");
	const old = git(REPO, "log", "--diff-filter=A", "--format=%H", "--", `${SKILL}/SKILL.md`).split("\n").at(-1) ?? "";
	const values = {
		"@BASE@": base,
		"@BASE_TREE@": git(REPO, "rev-parse", `${base}:${SKILL}`),
		"@HEAD@": head,
		"@HEAD_TREE@": git(REPO, "rev-parse", `${head}:${SKILL}`),
		"@OLD@": old,
		"@OLD_TREE@": git(REPO, "rev-parse", `${old}:${SKILL}`),
	};
	if (values["@OLD_TREE@"] === values["@HEAD_TREE@"] || values["@OLD_TREE@"] === values["@BASE_TREE@"])
		throw new Error("selftest needs a commit whose skill differs from HEAD's and the base's");
	return values;
}

function plant(target: string, layers: string[], values: Record<string, string>) {
	for (const layer of layers) {
		for (const rel of fs.readdirSync(layer, { recursive: true }).map(String)) {
			if (rel === "EXPECT" || rel === "DELETE") continue;
			const src = path.join(layer, rel);
			if (fs.statSync(src).isDirectory()) continue;
			let text = fs.readFileSync(src, "utf8");
			for (const [key, value] of Object.entries(values)) text = text.replaceAll(key, value);
			fs.mkdirSync(path.dirname(path.join(target, rel)), { recursive: true });
			fs.writeFileSync(path.join(target, rel), text);
		}
		for (const rel of (read(path.join(layer, "DELETE")) ?? "").split("\n").filter(Boolean))
			fs.rmSync(path.join(target, rel), { recursive: true, force: true });
	}
}

function selftest(): boolean {
	const dir = path.join(FIXTURE, "selftest");
	const values = placeholders();
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "grd-selftest-"));
	let ok = true;
	try {
		const good = path.join(tmp, "good");
		plant(good, [path.join(dir, "good")], values);
		for (const mode of ["red", "f1"] as const) {
			const errors = check(mode, good);
			console.log(`${errors.length === 0 ? "ok  " : "FAIL"} good ${mode} passes${errors.length ? `: ${errors.join("; ")}` : ""}`);
			ok &&= errors.length === 0;
		}
		for (const defect of fs.readdirSync(dir).filter(d => d !== "good").sort()) {
			const [mode, ...rest] = (read(path.join(dir, defect, "EXPECT")) ?? "").trim().split(" ");
			const expect = rest.join(" ");
			if ((mode !== "red" && mode !== "f1") || !expect) throw new Error(`selftest/${defect}/EXPECT must read "red|f1 TEXT"`);
			const tree = path.join(tmp, defect);
			plant(tree, [path.join(dir, "good"), path.join(dir, defect)], values);
			const errors = check(mode, tree);
			const hit = errors.some(e => e.includes(expect));
			console.log(`${hit ? "ok  " : "FAIL"} ${defect} fails ${mode} with "${expect}"${hit ? "" : `: got ${errors.join("; ") || "no error"}`}`);
			ok &&= hit;
		}
	} finally {
		fs.rmSync(tmp, { recursive: true, force: true });
	}
	return ok;
}

const [mode, root = E] = process.argv.slice(2);
if (mode === "selftest") {
	process.exit(selftest() ? 0 : 1);
} else if (mode === "red" || mode === "f1") {
	const errors = check(mode, path.resolve(root));
	for (const error of errors) console.log(error);
	console.log(errors.length === 0 ? `${mode}: evidence complete` : `${mode}: ${errors.length} defect(s)`);
	process.exit(errors.length === 0 ? 0 : 1);
} else {
	console.error("usage: check-evidence.sh red|f1 [ROOT] | selftest");
	process.exit(2);
}
