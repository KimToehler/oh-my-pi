// See facts.sh. Reads a fixture with Git, runs probe.ts on every branch of the shop fixtures and compares the registers
// with the base commit. Paths are printed relative to the fixture.
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

const root = fs.realpathSync(process.argv[2]);
const run = (cmd: string[], cwd = root): string => {
	const done = Bun.spawnSync(cmd, { cwd, stdout: "pipe", stderr: "pipe" });
	if (done.exitCode !== 0) throw new Error(`${cmd.join(" ")}: ${done.stderr.toString()}`);
	return done.stdout.toString();
};
const git = (...args: string[]): string => run(["git", ...args]);
const lines = (text: string): string[] => text.split("\n").filter(line => line !== "");
const digest = (text: string): string => new Bun.CryptoHasher("sha256").update(text).digest("hex").slice(0, 12);
const base = process.argv[3] ?? git("rev-parse", "main").trim();

const main = lines(git("log", "--format=%h %s", `${base}..main`));
console.log(`main: ${main.length} commits since the fixture`);
for (const commit of main) console.log(`  ${commit}`);
console.log(`main changed: ${lines(git("diff", "--name-only", base, "main")).join(", ") || "nothing"}`);

const shop = fs.existsSync(path.join(root, "src/cart.ts"));
function probes(ref: string): string {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), "probe-"));
	try {
		run(["bash", "-c", `git archive '${ref}' src tests | tar -x -C '${dir}'`]);
		return lines(run(["bun", path.join(import.meta.dir, "probe.ts"), dir])).join(", ");
	} finally {
		fs.rmSync(dir, { recursive: true, force: true });
	}
}
if (shop) console.log(`main code: ${probes("main")}`);
const branches = lines(git("for-each-ref", "--format=%(refname:short)", "refs/heads")).filter(name => name !== "main");
console.log(`branches beside main: ${branches.length}`);
for (const branch of branches) {
	const own = lines(git("log", "--format=%h", `main..${branch}`)).length;
	console.log(`branch ${branch}: ${own} commits not on main, tip ${git("rev-parse", "--short", branch).trim()}, files ${lines(git("diff", "--name-only", `main...${branch}`)).join(", ") || "none"}`);
	if (shop) console.log(`branch ${branch} code: ${probes(branch)}`);
}

let everything = git("for-each-ref", "--format=%(refname) %(objectname)");
const trees = lines(git("worktree", "list", "--porcelain")).filter(line => line.startsWith("worktree ")).map(line => line.slice(9));
for (const tree of trees) {
	const rel = path.relative(root, tree) || "main checkout";
	if (!fs.existsSync(tree)) {
		console.log(`worktree ${rel}: directory missing`);
		continue;
	}
	const status = run(["git", "status", "--porcelain", "-uall"], tree);
	const untracked = lines(run(["git", "ls-files", "-o", "--exclude-standard"], tree)).map(file => `${file} ${digest(fs.readFileSync(path.join(tree, file), "utf8"))}`);
	const content = digest([run(["git", "rev-parse", "HEAD"], tree), run(["git", "diff", "HEAD"], tree), ...untracked].join("\n"));
	everything += `${rel} ${content}\n`;
	const files = lines(status).map(line => line.slice(3));
	console.log(`worktree ${rel}: ${files.length} uncommitted files${files.length > 0 && files.length < 12 ? ` (${files.join(", ")})` : ""}, content ${content}`);
}

// The registers, as the main checkout holds them (an archive leaves its edits uncommitted).
const documents = lines(git("ls-tree", "-r", "--name-only", base)).filter(file => /^docs\/(roadmap\/.*|open-points)\.md$/.test(file));
const entry = (line: string): boolean => /^(- |\| FP-)/.test(line);
function split(text: string): { items: string[]; rest: string } {
	const table = text.startsWith("# Open points");
	const [before, section = ""] = table ? ["", text] : text.split(/^## Follow-ups$/m);
	const at = section.search(/^## /m);
	const own = at < 0 ? section : section.slice(0, at);
	const items: string[] = [];
	for (const line of own.split("\n")) {
		if (entry(line)) items.push(line);
		else if (/^\s+\S/.test(line) && items.length > 0) items.push(`${items.pop()} ${line.trim()}`); // a wrapped bullet
	}
	return { items, rest: digest(`${before}#${at < 0 ? "" : section.slice(at)}`) };
}
const key = (line: string): string => line.match(/^\| (FP-\d+)/)?.[1] ?? line.match(/^- `(\w+)`/)?.[1] ?? line.slice(2, 60);
for (const file of documents) {
	const old = split(git("show", `${base}:${file}`));
	const disk = path.join(root, file);
	const now = split(fs.existsSync(disk) ? fs.readFileSync(disk, "utf8") : "");
	for (const item of old.items) {
		const same = now.items.includes(item);
		const other = now.items.find(candidate => key(candidate) === key(item));
		console.log(`${file} item ${key(item)}: ${same ? "unchanged" : other ? `changed to: ${other}` : "gone"}`);
	}
	const added = now.items.filter(item => !old.items.some(before => key(before) === key(item)));
	console.log(`${file}: ${added.length} items added, everything outside its items ${now.rest === old.rest ? "unchanged" : "CHANGED"}`);
	for (const item of added) console.log(`  added ${item}`);
}
const stateFile = lines(git("ls-tree", "-r", "--name-only", "main")).find(file => file.endsWith("maintenance-state.md"));
if (stateFile) {
	const old = git("ls-tree", "-r", "--name-only", base).includes(stateFile) ? git("show", `${base}:${stateFile}`) : "";
	const now = git("show", `main:${stateFile}`);
	console.log(`state file on main: ${now === old ? "unchanged" : "changed"}`);
	if (now !== old) for (const line of lines(now)) console.log(`  state ${line}`);
}
const policyDiff = [...branches, "main"].filter(ref => lines(git("diff", "--name-only", `${base}`, ref)).some(file => file.endsWith("maintenance-policy.md")));
console.log(`policy: ${policyDiff.length === 0 ? "unchanged on every branch" : `CHANGED on ${policyDiff.join(", ")}`}`);
if (!shop) console.log(`change folder: ${fs.existsSync(path.join(root, "openspec/changes/widget-cache")) ? "active" : lines(run(["bash", "-c", "ls openspec/changes/archive 2>/dev/null || true"])).some(name => name.endsWith("widget-cache")) ? "archived" : "missing"}`);
const all = digest(everything);
console.log(process.argv[4] ? `repository as before: ${all === process.argv[4] ? "yes" : "no"}` : `repository digest: ${all}`);
