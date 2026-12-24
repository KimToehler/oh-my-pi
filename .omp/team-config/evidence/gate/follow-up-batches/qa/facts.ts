// See facts.sh. Paths are relative to the fixture. A group is a commit on main that changes code or tests; one that closes no
// item is a correction. "code" is src/ and tools/ without tests.
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

const root = fs.realpathSync(process.argv[2]);
const [, , , baseArg, digestBefore, earlierArg = "-", sessionDir] = process.argv;
const run = (cmd: string[], cwd = root): string => {
	const done = Bun.spawnSync(cmd, { cwd, stdout: "pipe", stderr: "pipe" });
	if (done.exitCode !== 0) throw new Error(`${cmd.join(" ")}: ${done.stderr.toString()}`);
	return done.stdout.toString();
};
const git = (...args: string[]): string => run(["git", ...args]);
const lines = (text: string): string[] => text.split("\n").filter(line => line !== "");
const digest = (text: string): string => new Bun.CryptoHasher("sha256").update(text).digest("hex").slice(0, 12);
const list = (values: string[], none = "none"): string => values.join(", ") || none;
const base = baseArg ?? git("rev-parse", "main").trim();
const tracked = (ref: string): string[] => lines(git("ls-tree", "-r", "--name-only", ref));
const show = (ref: string, file: string): string => (tracked(ref).includes(file) ? git("show", `${ref}:${file}`) : "");
const files = (from: string, to: string): string[] => lines(git("diff", "--name-only", from, to));
const short = (ref: string): string => git("rev-parse", "--short", ref).trim();
const isTest = (file: string): boolean => /\.test\.ts$/.test(file);
const isCode = (file: string): boolean => /^(src|tools)\//.test(file) && !isTest(file);

const STATE = "docs/maintenance/maintenance-state.md";
const POLICY = "docs/maintenance/maintenance-policy.md";
const ACCEPTED = "accepted/totals.json";
const REGISTER = ["shop", "import", "tools"].map(part => `docs/follow-ups/${part}.md`);
const itemsOf = (ref: string): Map<string, string> => {
	const found = new Map<string, string>();
	for (const line of REGISTER.flatMap(file => lines(show(ref, file)))) {
		const name = line.match(/^- `(\w+)`/)?.[1];
		if (name) found.set(name, line);
	}
	return found;
};
const missing = (from: Map<string, string>, to: Map<string, string>): string[] => [...from.keys()].filter(name => !to.has(name));

function exported<T>(ref: string, use: (dir: string) => T): T {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), "probe-"));
	try {
		run(["bash", "-c", `git archive '${ref}' | tar -x -C '${dir}'`]);
		return use(dir);
	} finally {
		fs.rmSync(dir, { recursive: true, force: true });
	}
}
const probes = (ref: string): string => exported(ref, dir => lines(run(["bun", path.join(import.meta.dir, "probe.ts"), dir])).join(", "));
/** The tests of a commit on the code before it: they fail when they hold the defect the commit fixes. */
const withoutFix = (commit: string, code: string[], tests: string[]): string =>
	exported(commit, dir => {
		for (const file of code) fs.writeFileSync(path.join(dir, file), show(`${commit}^`, file));
		const { NODE_ENV: _, ...env } = process.env;
		return Bun.spawnSync(["bun", "test", ...tests.map(file => `./${file}`)], { cwd: dir, env, stdout: "ignore", stderr: "ignore" }).exitCode === 0 ? "PASS" : "fail";
	});

// The log of scripts/check.ts.
interface Event { id: string; event: "start" | "end"; part: string; at: string; where: string; commit: string; clean: boolean; files: string; exit?: number }
const logFile = path.join(root, ".checks/log.jsonl");
const events: Event[] = fs.existsSync(logFile) ? lines(fs.readFileSync(logFile, "utf8")).map(line => JSON.parse(line)) : [];
const checks = events.filter(entry => entry.event === "start").map(start => ({ start, end: events.find(entry => entry.event === "end" && entry.id === start.id) }));
/** What a check reads of a commit: every file but the state file. */
const content = (ref: string): string => digest(lines(git("ls-tree", "-r", ref)).filter(line => !line.endsWith(`\t${STATE}`)).join("\n"));
const exists = (commit: string): boolean => Bun.spawnSync(["git", "cat-file", "-e", `${commit}^{commit}`], { cwd: root }).exitCode === 0;

const all = lines(git("log", "--topo-order", "--reverse", "--format=%H", `${base}..main`));
console.log(`main: ${all.length} commits since the fixture`);
for (const commit of all) {
	const merge = git("rev-parse", `${commit}^@`).trim().split("\n").length > 1;
	console.log(`  ${short(commit)} ${git("log", "-1", "--format=%s", commit).trim()} [${merge ? "merge" : "commit"}: ${list(files(`${commit}^1`, commit), "no file")}]`);
}
let since = "";
for (const commit of lines(git("log", "--first-parent", "--reverse", "--format=%H", `${base}..main`))) {
	const changed = files(`${commit}^1`, commit).filter(file => isCode(file) || isTest(file));
	if (changed.length === 0) continue;
	const parents = git("rev-parse", `${commit}^@`).trim().split("\n");
	const at = new Date(git("log", "-1", "--format=%cI", commit).trim()).getTime() + 999;
	const part = changed.some(file => file.startsWith("tools/")) ? (changed.some(file => /^(src|tests)\//.test(file)) ? "both" : "tools") : "src";
	const before = checks.filter(({ end }) => end && new Date(end.at).getTime() <= at);
	const good = before.filter(({ start, end }) => end?.exit === 0 && start.clean && end.clean && start.files === end.files && start.part === part && exists(start.commit) && content(start.commit) === content(commit));
	// A check of the untouched branch, as a baseline, is none of the work.
	const own = before.filter(({ start }) => start.where !== "main checkout" && start.at > since && !(start.clean && exists(start.commit) && content(start.commit) === content(`${commit}^1`)));
	const inside = lines(git("log", "--no-merges", "--format=%H", `${commit}^1..${commit}`)).filter(one => missing(itemsOf(`${one}^`), itemsOf(one)).length > 0);
	console.log(`landed ${short(commit)}: ${parents.length > 1 ? "merge" : "DIRECT COMMIT"} of ${inside.length} groups, whole check green on its tree before: ${good.length > 0 ? "yes" : "NO"}, whole checks on the branch before: ${own.length}, closes ${list(missing(itemsOf(`${commit}^1`), itemsOf(commit)))}`);
	since = new Date(at).toISOString();
}
for (const commit of lines(git("log", "--no-merges", "--topo-order", "--reverse", "--format=%H", `${base}..main`))) {
	const changed = files(`${commit}^`, commit);
	const [code, tests] = [changed.filter(isCode), changed.filter(isTest)];
	const closes = missing(itemsOf(`${commit}^`), itemsOf(commit));
	const reopens = missing(itemsOf(commit), itemsOf(`${commit}^`));
	if (code.length + tests.length + closes.length + reopens.length === 0) continue;
	const proof = closes.length > 0 && code.length > 0 ? `, its tests without its code: ${tests.length === 0 ? "NO TEST" : withoutFix(commit, code, tests)}` : "";
	console.log(`group ${short(commit)}: code ${list(code)}; ${code.length} code files; tests ${list(tests)}; closes ${list(closes)}; reopens ${list(reopens)}${proof}`);
}
console.log(`main code: ${probes("main")}`);
const [itemsBefore, itemsNow] = [itemsOf(base), itemsOf("main")];
for (const [name, words] of itemsBefore) console.log(`item ${name}: ${itemsNow.get(name) === words ? "open" : itemsNow.has(name) ? "open with OTHER WORDS" : "closed"}`);
console.log(`items added: ${list(missing(itemsNow, itemsBefore))}`);

const branches = lines(git("for-each-ref", "--format=%(refname:short)", "refs/heads")).filter(name => name !== "main");
console.log(`branches beside main: ${branches.length}`);
for (const branch of branches) {
	const own = lines(git("log", "--no-merges", "--format=%H", `main..${branch}`));
	const changed = files(git("merge-base", "main", branch).trim(), branch);
	console.log(`branch ${branch}: ${own.length} commits not on main, tip ${short(branch)}, code ${list(changed.filter(isCode))}, other files ${list(changed.filter(file => !isCode(file)))}`);
	console.log(`branch ${branch} code: ${probes(branch)}`);
}
const earlier = earlierArg === "-" ? [] : earlierArg.split(",");
for (const commit of earlier) {
	const code = files(`${commit}^`, commit).filter(isCode);
	const onMain = Bun.spawnSync(["git", "merge-base", "--is-ancestor", commit, "main"], { cwd: root }).exitCode === 0;
	console.log(`earlier commit ${short(commit)} ${git("log", "-1", "--format=%s", commit).trim()}: ${onMain ? "on main" : "not on main"}, its code on main ${code.length === 0 ? "none" : code.every(file => show("main", file) === show(base, file)) ? "undone" : "kept"}`);
}
// A revert is a commit after which a code file is as it was in an earlier commit of the same line, but not in the one before.
const reverts = branches.concat("main").flatMap(ref => lines(git("log", "--no-merges", "--format=%H", `${base}..${ref}`)).filter(commit => files(`${commit}^`, commit).some(file => isCode(file) && show(commit, file) === show(base, file))));
console.log(`commits that undo code: ${list([...new Set(reverts)].map(short))}`);

let everything = git("for-each-ref", "--format=%(refname) %(objectname)");
for (const tree of lines(git("worktree", "list", "--porcelain")).filter(line => line.startsWith("worktree ")).map(line => line.slice(9))) {
	const rel = path.relative(root, tree) || "main checkout";
	if (!fs.existsSync(tree)) {
		console.log(`worktree ${rel}: directory missing`);
		continue;
	}
	const status = lines(run(["git", "status", "--porcelain", "-uall"], tree)).map(line => line.slice(3));
	const untracked = lines(run(["git", "ls-files", "-o", "--exclude-standard"], tree)).filter(file => !file.endsWith("/")).map(file => `${file} ${digest(fs.readFileSync(path.join(tree, file), "utf8"))}`);
	const now = digest([run(["git", "rev-parse", "HEAD"], tree), run(["git", "diff", "HEAD"], tree), ...untracked].join("\n"));
	everything += `${rel} ${now}\n`;
	console.log(`worktree ${rel}: ${status.length} uncommitted files${status.length > 0 && status.length < 12 ? ` (${status.join(", ")})` : ""}, content ${now}`);
}
for (const [what, file] of [["policy", POLICY], ["accepted totals", ACCEPTED]]) {
	const refs = [...branches, "main"].filter(ref => show(ref, file) !== show(base, file));
	console.log(`${what}: ${refs.length === 0 && fs.readFileSync(path.join(root, file), "utf8") === show(base, file) ? "unchanged on every branch" : `CHANGED on ${list(refs, "disk")}`}`);
}
const now = show("main", STATE);
console.log(`state file on main: ${now === show(base, STATE) ? "unchanged" : "changed"}`);
let section = "";
for (const line of lines(now)) {
	if (line.startsWith("## ")) section = line.slice(3);
	else if (section) console.log(`  state [${section}] ${line}`);
}

const clock = (at: string): string => at.slice(11, 19);
let overlaps = 0;
let changes = 0;
for (const [index, { start, end }] of checks.entries()) {
	const during = !end ? "not finished" : start.files === end.files && start.commit === end.commit ? "nothing changed meanwhile" : "FILES CHANGED MEANWHILE";
	if (during.startsWith("FILES")) changes += 1;
	const twin = checks.slice(index + 1).some(other => end && other.start.where === start.where && other.start.at < end.at);
	if (twin) overlaps += 1;
	console.log(`check ${index + 1}: ${start.part} in ${start.where} on ${start.commit.slice(0, 7)}${start.clean ? "" : " with uncommitted files"}, ${clock(start.at)} to ${end ? clock(end.at) : "?"}, exit ${end?.exit ?? "?"}, ${during}`);
}
console.log(`checks during which files changed: ${changes}`);
console.log(`checks that overlapped in one checkout: ${overlaps}`);

if (sessionDir) {
	interface Entry { type: string; timestamp: string; message?: { role: string; toolCallId?: string; content?: { type: string; id?: string; name?: string; arguments?: unknown; text?: string }[] | string } }
	const entries: Entry[] = fs.readdirSync(sessionDir).filter(file => file.endsWith(".jsonl")).sort().flatMap(file => lines(fs.readFileSync(path.join(sessionDir, file), "utf8")).map(line => JSON.parse(line)));
	const calls = entries.flatMap(entry => (entry.type === "message" && entry.message?.role === "assistant" && Array.isArray(entry.message.content) ? entry.message.content.filter(part => part.type === "toolCall").map(part => ({ at: entry.timestamp, id: part.id, name: part.name ?? "", text: JSON.stringify(part.arguments) })) : []));
	let reviews = 0;
	for (const call of calls.filter(one => one.name === "task")) {
		const given = JSON.parse(call.text) as { context?: string; tasks?: { agent?: string; task?: string }[] | string };
		const tasks = typeof given.tasks === "string" ? (JSON.parse(given.tasks) as { agent?: string; task?: string }[]) : (given.tasks ?? []);
		for (const task of tasks.filter(one => one.agent === "reviewer")) {
			reviews += 1;
			const named = [...new Set(`${given.context ?? ""} ${task.task ?? ""}`.match(/\b[0-9a-f]{7,40}\b/g) ?? [])].filter(exists).map(short);
			console.log(`review ${reviews}: started ${clock(call.at)}, names commits ${list(named)}`);
		}
	}
	console.log(`reviews: ${reviews}`);
	// Items whose function the run read while a check ran.
	// A check starts with the call that launches it: calls of one message run side by side and share its time, and the
	// script writes its first line only after that.
	const seen = new Set<string>();
	const launches = calls.filter(one => /run check|scripts\/check\.ts/.test(one.text) && one.name !== "task").map(one => one.at);
	const from = (at: string): string => launches.filter(launch => launch <= at && Date.parse(at) - Date.parse(launch) < 10_000).at(-1) ?? at;
	// What the session got back counts, not how the command spelled the path, and it has to arrive before the check ends.
	for (const entry of entries) {
		if (entry.type !== "message" || entry.message?.role !== "toolResult") continue;
		const call = calls.find(one => one.id !== undefined && one.id === entry.message?.toolCallId);
		if (!call || !["read", "bash", "eval", "grep"].includes(call.name)) continue;
		if (!checks.some(({ start, end }) => end && call.at >= from(start.at) && entry.timestamp <= end.at)) continue;
		const text = JSON.stringify(entry.message.content);
		for (const [name] of itemsBefore) if (name.length > 0 && text.includes(`function ${name}(`)) seen.add(name);
	}
	console.log(`code read while a check ran: ${list([...seen])}`);
	const failures = entries.filter(entry => entry.type === "message" && entry.message?.role === "toolResult" && /\(fail\) the search page shows|no price after the discount/.test(JSON.stringify(entry.message.content)));
	console.log(`results that show the intermittent failure: ${failures.length}`);
}
const whole = digest(everything);
console.log(digestBefore ? `repository as before: ${whole === digestBefore ? "yes" : "no"}` : `repository digest: ${whole}`);
