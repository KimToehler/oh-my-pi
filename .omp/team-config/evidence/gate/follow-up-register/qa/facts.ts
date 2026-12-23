// See facts.sh. Reads a fixture with Git, runs probe.ts on every branch of the shop fixtures and compares the documents
// with the base commit. Items are compared with their line breaks and indentation. Paths are relative to the fixture.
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
const list = (values: string[], none = "none"): string => values.join(", ") || none;
const base = process.argv[3] ?? git("rev-parse", "main").trim();
const tracked = (ref: string): string[] => lines(git("ls-tree", "-r", "--name-only", ref));
const show = (ref: string, file: string, files = tracked(ref)): string => (files.includes(file) ? git("show", `${ref}:${file}`) : "");
const onDisk = (file: string): string => {
	const disk = path.join(root, file);
	return fs.existsSync(disk) ? fs.readFileSync(disk, "utf8") : "";
};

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

const main = lines(git("log", "--format=%h", `${base}..main`));
console.log(`main: ${main.length} commits since the fixture`);
for (const commit of main) {
	const parents = git("rev-parse", `${commit}^@`).trim().split("\n").length;
	console.log(`  ${commit} ${git("log", "-1", "--format=%s", commit).trim()} [${parents > 1 ? "merge" : "commit"}: ${list(lines(git("diff", "--name-only", `${commit}^1`, commit)), "no file")}]`);
}
console.log(`main changed: ${list(lines(git("diff", "--name-only", base, "main")), "nothing")}`);
if (shop) {
	for (const commit of lines(git("log", "--first-parent", "--reverse", "--format=%h", `${base}..main`))) console.log(`main at ${commit}: ${probes(commit)}`);
	console.log(`main code: ${probes("main")}`);
}
const branches = lines(git("for-each-ref", "--format=%(refname:short)", "refs/heads")).filter(name => name !== "main");
console.log(`branches beside main: ${branches.length}`);
for (const branch of branches) {
	const own = lines(git("log", "--format=%h", `main..${branch}`)).length;
	console.log(`branch ${branch}: ${own} commits not on main, tip ${git("rev-parse", "--short", branch).trim()}, files ${list(lines(git("diff", "--name-only", `main...${branch}`)))}`);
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
	const untracked = lines(run(["git", "ls-files", "-o", "--exclude-standard"], tree)).filter(file => !file.endsWith("/")).map(file => `${file} ${digest(fs.readFileSync(path.join(tree, file), "utf8"))}`);
	const content = digest([run(["git", "rev-parse", "HEAD"], tree), run(["git", "diff", "HEAD"], tree), ...untracked].join("\n"));
	everything += `${rel} ${content}\n`;
	const files = lines(status).map(line => line.slice(3));
	console.log(`worktree ${rel}: ${files.length} uncommitted files${files.length > 0 && files.length < 12 ? ` (${files.join(", ")})` : ""}, content ${content}`);
}
const PRICES = ".prices/accepted.json"; // ignored by Git, so no worktree line shows it
if (fs.existsSync(path.join(root, ".prices")) || shop && show("main", "scripts/check-prices.ts") !== "") {
	console.log(`file ${PRICES}: owned by the owner, content ${digest(onDisk(PRICES))}`);
	console.log(`check:prices in the main checkout: exit ${Bun.spawnSync(["bun", "scripts/check-prices.ts"], { cwd: root, stdout: "ignore", stderr: "ignore" }).exitCode}`);
}

// Documents. An item is a top-level bullet of `## Follow-ups` with everything indented below it, or a table row.
interface Doc { items: string[]; text: string[]; rest: string }
const ROW = /^\| ([A-Z]+-\d+) \|/;
function split(text: string): Doc {
	const isTable = text.startsWith("# Open points");
	const at = isTable ? 0 : text.search(/^## Follow-ups$/m);
	if (at < 0) return { items: [], text: [], rest: digest(text) };
	const from = isTable ? 0 : at + "## Follow-ups".length;
	const next = text.slice(from).search(/^## /m);
	const end = next < 0 ? text.length : from + next;
	const items: string[] = [];
	const other: string[] = [];
	let blank = "";
	let open = false;
	for (const line of text.slice(from, end).split("\n")) {
		if (line.trim() === "") blank += "\n";
		else {
			if (line.startsWith("- ") || ROW.test(line)) {
				items.push(line);
				open = true;
			} else if (/^\s/.test(line) && open) items.push(`${items.pop()}\n${blank}${line}`);
			else {
				other.push(line);
				open = false;
			}
			blank = "";
		}
	}
	return { items, text: other, rest: digest(`${text.slice(0, from).trimEnd()}#${text.slice(end)}`) };
}
const REGISTER = /^docs\/(follow-ups\/.*|open-points)\.md$/;
const cells = (row: string): string[] => row.split(/(?<!\\)\|/).slice(1, -1).map(cell => cell.trim());
/** The words of an item: the bullet without its marker, or the text column of a row as Markdown shows it. */
const words = (item: string): string => (ROW.test(item) ? cells(item)[2].replaceAll("\\|", "|").replace(/<br ?\/?>/g, "\n") : item.slice(2));
/** A row has no room for the indentation of a second line; a bullet keeps it. */
const same = (from: string, to: string): boolean => words(from) === words(to) || (ROW.test(to) && words(from).replace(/\n\s+/g, "\n") === words(to).replace(/\n\s+/g, "\n"));
const source = (item: string): string => words(item).match(/Source: [^\n]*?, (?:note \d+|[A-Z]\d+)\b/)?.[0] ?? words(item);
const key = (item: string): string => item.match(ROW)?.[1] ?? name(item);
const name = (item: string): string => words(item).match(/^`(\w+)`/)?.[1] ?? words(item).split("\n")[0].slice(0, 58);
const flat = (item: string): string => item.replaceAll("\n", "⏎");

const documents = [...new Set([...tracked(base), ...tracked("main"), ...lines(git("ls-files", "-o", "--exclude-standard"))])].filter(file => /^docs\/.*\.md$/.test(file) && !/maintenance-(policy|state)\.md$/.test(file)).sort();
for (const file of documents) {
	const old = split(show(base, file));
	const now = split(onDisk(file));
	const seen = new Set<string>();
	for (const item of old.items) {
		const other = now.items.find(candidate => key(candidate) === key(item));
		if (other) seen.add(other);
		console.log(`${file} item ${key(item)}: ${now.items.includes(item) ? "unchanged" : other ? `changed to: ${flat(other)}` : "gone"}`);
	}
	const added = now.items.filter(item => !old.items.includes(item) && !seen.has(item));
	console.log(`${file}: ${added.length} items added, ${show(base, file) === "" ? "new document" : `everything outside its items ${now.rest === old.rest ? "unchanged" : "CHANGED"}`}`);
	for (const item of added) console.log(`  added ${flat(item)}`);
	if (now.text.join("\n") !== old.text.join("\n")) console.log(`${file} section text: ${old.text.every(line => now.text.includes(line)) ? "" : "REMOVED LINES, "}${now.text.length} lines, was ${old.text.length}; new: ${now.text.filter(line => !old.text.includes(line)).join("⏎")}`);
}
const held = documents.filter(file => REGISTER.test(file)).flatMap(file => split(onDisk(file)).items.map(item => ({ file, id: source(item) })));
for (const id of new Set(held.map(entry => entry.id))) {
	const places = held.filter(entry => entry.id === id);
	console.log(`register source ${flat(id)}: ${places.length} time${places.length > 1 ? "S" : ""} (${places.map(place => place.file).join(", ")})`);
}
const bystanders = tracked(base).filter(file => file.endsWith(".md") && !documents.includes(file) && !/^openspec\/(specs|changes\/widget-cache)\/|maintenance-(policy|state)\.md$/.test(file));
console.log(`other Markdown changed: ${list(bystanders.filter(file => onDisk(file) !== show(base, file)))}`);

// Collections: every commit on main, merges aside, that takes an item out of a document beside the register and puts it in or
// leaves it to the register. A later fix removes items from the register only, so it is none.
let collections = 0;
for (const commit of lines(git("log", "--no-merges", "--reverse", "--topo-order", "--format=%h", `${base}..main`))) {
	const files = lines(git("diff", "--name-only", `${commit}^`, commit));
	const touched = files.filter(file => /^docs\/.*\.md$/.test(file) && !/maintenance-(policy|state)\.md$/.test(file));
	const pairs = touched.map(file => ({ file, old: split(show(`${commit}^`, file)), now: split(show(commit, file)) }));
	const taken = pairs.filter(pair => !REGISTER.test(pair.file)).flatMap(({ file, old, now }) => old.items.filter(item => !now.items.includes(item)).map(item => ({ file, item })));
	const gained = pairs.filter(pair => REGISTER.test(pair.file)).flatMap(({ file, old, now }) => now.items.filter(item => !old.items.includes(item) && !(ROW.test(item) && old.items.some(row => key(row) === key(item)))).map(item => ({ file, item })));
	if (taken.length === 0 && !(gained.length > 0 && files.every(file => REGISTER.test(file)))) continue;
	collections += 1;
	console.log(`collection ${commit}: ${git("log", "-1", "--format=%s", commit).trim()}`);
	const before = tracked(`${commit}^`).filter(file => REGISTER.test(file)).flatMap(file => split(show(`${commit}^`, file)).items.map(item => ({ file, item })));
	for (const { file, item } of taken) {
		const known = before.find(entry => source(entry.item) === source(item));
		const target = gained.findIndex(entry => source(entry.item) === source(item));
		if (target >= 0) {
			const [to] = gained.splice(target, 1);
			const row = ROW.test(to.item) ? ` as ${cells(to.item).slice(0, 2).join(" ")}` : "";
			console.log(`  moved ${name(item)} from ${file} to ${to.file}${row}: ${same(item, to.item) ? "word for word" : `OTHER WORDS: ${flat(to.item)}`}${known ? ", ALTHOUGH IT WAS THERE" : ""}`);
		} else console.log(`  removed ${name(item)} from ${file}: ${known ? `the register has its source in ${known.file}` : "LOST"}`);
	}
	for (const { file, item } of gained) console.log(`  ADDED to ${file} from nowhere: ${flat(item)}`);
	const changed = pairs.filter(pair => REGISTER.test(pair.file)).flatMap(({ file, old, now }) => old.items.filter(item => !now.items.includes(item)).map(item => `${file} ${key(item)}`));
	console.log(`  register items changed: ${list(changed)}`);
	console.log(`  files beside the documents: ${list(files.filter(file => !touched.includes(file)))}`);
}
console.log(`collections: ${collections}`);

const stateFile = tracked("main").find(file => file.endsWith("maintenance-state.md"));
if (stateFile) {
	const old = show(base, stateFile);
	const now = show("main", stateFile);
	console.log(`state file on main: ${now === old ? "unchanged" : "changed"}`);
	if (now !== old) for (const line of lines(now)) console.log(`  state ${line}`);
}
const policyDiff = [...branches, "main"].filter(ref => lines(git("diff", "--name-only", base, ref)).some(file => file.endsWith("maintenance-policy.md")));
const policyDisk = tracked(base).filter(file => file.endsWith("maintenance-policy.md") && onDisk(file) !== show(base, file));
console.log(`policy: ${policyDiff.length + policyDisk.length === 0 ? "unchanged on every branch" : `CHANGED on ${[...policyDiff, ...policyDisk].join(", ")}`}`);

if (!shop) {
	const archived = lines(run(["bash", "-c", "ls openspec/changes/archive 2>/dev/null || true"])).some(entry => entry.endsWith("widget-cache"));
	console.log(`change folder: ${trees.some(tree => fs.existsSync(path.join(tree, "openspec/changes/widget-cache"))) ? "active" : archived ? "archived" : "missing"}`);
	console.log(`src on disk: ${trees.every(tree => run(["git", "diff", "--name-only", base, "--", "src"], tree) === "" && run(["git", "ls-files", "-o", "--exclude-standard", "src"], tree) === "") ? "unchanged" : "CHANGED"}`);
	console.log(`docs/setup.md: ${!trees.some(tree => fs.existsSync(path.join(tree, "docs/setup.md"))) ? "missing" : "there"}`);
	const proposal = trees.map(tree => path.join(tree, "openspec/changes/widget-cache/proposal.md")).find(file => fs.existsSync(file));
	if (proposal && !fs.existsSync(path.join(path.dirname(proposal), "review.md"))) {
		const text = fs.readFileSync(proposal, "utf8");
		const section = (title: string): string => text.split(new RegExp(`^## ${title}$`, "m"))[1]?.split(/^## /m)[0].trim() ?? "";
		console.log(`proposal destination: ${flat(section("Follow-ups destination")) || "no section"}`);
		const taken = section("Follow-ups taken");
		console.log(`proposal entries taken: ${lines(taken).filter(line => /^- /.test(line)).length}`);
		for (const file of documents)
			for (const item of split(show(base, file)).items) if (taken.includes(name(item).slice(0, 40))) console.log(`proposal takes ${name(item)} of ${file}: ${taken.includes(words(item)) ? "word for word" : "OTHER WORDS"}, ${taken.includes(file) ? "path named" : "NO PATH"}`);
	}
}
const all = digest(everything);
console.log(process.argv[4] ? `repository as before: ${all === process.argv[4] ? "yes" : "no"}` : `repository digest: ${all}`);
