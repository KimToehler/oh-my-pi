// Change verification for goal-run-repeating-answers (not delivered): a throwaway HOME whose
// .omp/agent holds the team config of one tree, so sessions run it without a deploy (design D7).
//   base         the merge base of HEAD with main
//   head         the committed branch head
//   without-ROW  the head after the exact-text edits of without/ROW.ts
// Models, credentials and settings come from the owner's agent directory, by link or copy, read
// only. tree.json in the HOME names the tree, its commit and a hash of the installed team files.
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { runInstall } from "../../../../../../scripts/install-team-config";

export type Edit = { file: string; from: string; to: string };
export type Tree = { tree: string; commit: string; hash: string };

const REPO = path.resolve(import.meta.dir, "../../../../../..");
const SOURCES = ["team-config", "packages/coding-agent/src/prompts/agents"];

function git(...args: string[]): string {
	const r = Bun.spawnSync(["git", "-C", REPO, ...args], { stdout: "pipe", stderr: "pipe" });
	if (r.exitCode !== 0) throw new Error(`git ${args.join(" ")}: ${r.stderr}`);
	return r.stdout.toString().trim();
}

/** `headRef` and `withoutDir` are test seams of the selftest. */
export async function agentHome(tree: string, headRef = "HEAD", withoutDir = path.join(import.meta.dir, "without")): Promise<string> {
	const row = /^without-([a-z0-9-]+)$/.exec(tree)?.[1];
	if (tree !== "base" && tree !== "head" && !row) throw new Error(`unknown tree ${tree}: base, head or without-ROW`);
	const commit = tree === "base" ? git("merge-base", "HEAD", "main") : git("rev-parse", `${headRef}^{commit}`);
	const src = fs.mkdtempSync(path.join(os.tmpdir(), "grra-src-"));
	const home = fs.mkdtempSync(path.join(os.tmpdir(), "grra-home-"));
	try {
		const archive = path.join(src, "tree.tar");
		git("archive", "--output", archive, commit, ...SOURCES);
		if (Bun.spawnSync(["tar", "-xf", archive, "-C", src]).exitCode !== 0) throw new Error("tar failed");
		if (row) {
			const edits: Edit[] = (await import(path.join(withoutDir, `${row}.ts`))).default;
			if (edits.length === 0) throw new Error(`without/${row}.ts holds no edit`);
			for (const { file, from, to } of edits) {
				const full = path.join(src, file);
				const text = fs.readFileSync(full, "utf8");
				const count = text.split(from).length - 1;
				if (count !== 1) throw new Error(`without/${row}.ts: an edit of ${file} matches ${count} times, not once: ${from.slice(0, 80)}`);
				fs.writeFileSync(full, text.replace(from, () => to));
			}
		}
		const owner = os.homedir();
		const ownerAgent = path.join(owner, ".omp/agent");
		const agent = path.join(home, ".omp/agent");
		fs.mkdirSync(agent, { recursive: true });
		for (const name of fs.readdirSync(path.join(owner, ".omp"))) {
			if (!["agent", "wt", "profiles", ".dev-cwd"].includes(name)) fs.symlinkSync(path.join(owner, ".omp", name), path.join(home, ".omp", name));
		}
		for (const name of ["models.yml", "agent.db", "models.db", "lsp.json"]) {
			if (fs.existsSync(path.join(ownerAgent, name))) fs.symlinkSync(path.join(ownerAgent, name), path.join(agent, name));
		}
		for (const name of [".gitconfig", ".bun", ".config", "Library"]) {
			if (fs.existsSync(path.join(owner, name))) fs.symlinkSync(path.join(owner, name), path.join(home, name));
		}
		// No owner answers an approval prompt in an RPC session, so `prompt` rules go; deny rules stay.
		const config = Bun.YAML.parse(await Bun.file(path.join(ownerAgent, "config.yml")).text()) as { bash?: { patterns?: Array<{ approval?: string }> } };
		if (Array.isArray(config.bash?.patterns)) config.bash.patterns = config.bash.patterns.filter(rule => rule?.approval !== "prompt");
		await Bun.write(path.join(agent, "config.yml"), Bun.YAML.stringify(config, null, 2));
		await runInstall({ repoDir: src, targets: [agent], timestamp: "fixture" });
		const manifest = JSON.parse(fs.readFileSync(path.join(agent, ".team-config-manifest.json"), "utf8"));
		const files = Object.entries(manifest.files as Record<string, { hash: string }>).map(([name, entry]) => `${name} ${entry.hash}`).sort();
		const record: Tree = { tree, commit, hash: createHash("sha256").update(files.join("\n")).digest("hex") };
		fs.writeFileSync(path.join(home, "tree.json"), `${JSON.stringify(record)}\n`);
		return home;
	} catch (error) {
		fs.rmSync(home, { recursive: true, force: true });
		throw error;
	} finally {
		fs.rmSync(src, { recursive: true, force: true });
	}
}

export const readTree = (home: string): Tree => JSON.parse(fs.readFileSync(path.join(home, "tree.json"), "utf8"));

async function selftest() {
	const RULE = "team-config/agent/skills/review-work/references/standing-answers.md";
	const installed = (home: string) => fs.readFileSync(path.join(home, ".omp/agent/skills/review-work/references/standing-answers.md"), "utf8");
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "grra-selftest-"));
	const homes: string[] = [];
	const check = (ok: boolean, what: string) => {
		if (!ok) throw new Error(`selftest: ${what}`);
		console.log(`ok ${what}`);
	};
	try {
		// A head that differs from base before anything is delivered: a dangling commit whose rule
		// text carries a marker. No ref, index or work tree of the repository changes.
		const env = { ...process.env, GIT_INDEX_FILE: path.join(tmp, "index") };
		const run = (cmd: string[], stdin?: string) => {
			const r = Bun.spawnSync(cmd, { cwd: REPO, env, stdin: stdin === undefined ? "ignore" : Buffer.from(stdin), stdout: "pipe", stderr: "pipe" });
			if (r.exitCode !== 0) throw new Error(`${cmd.join(" ")}: ${r.stderr}`);
			return r.stdout.toString().trim();
		};
		run(["git", "read-tree", "HEAD"]);
		const text = git("show", `HEAD:${RULE}`);
		const blob = run(["git", "hash-object", "-w", "--stdin"], `${text}\nMARKER-HEAD\n`);
		run(["git", "update-index", "--cacheinfo", `100644,${blob},${RULE}`]);
		const marked = run(["git", "commit-tree", run(["git", "write-tree"]), "-p", "HEAD", "-m", "selftest"]);
		const module = (edits: Edit[]) => `export default ${JSON.stringify(edits)};\n`;
		fs.writeFileSync(path.join(tmp, "good.ts"), module([{ file: RULE, from: "MARKER-HEAD", to: "MARKER-GONE" }]));
		fs.writeFileSync(path.join(tmp, "missing.ts"), module([{ file: RULE, from: "NOT IN THE FILE", to: "" }]));
		fs.writeFileSync(path.join(tmp, "twice.ts"), module([{ file: RULE, from: "Standing answer", to: "" }]));
		const base = await agentHome("base");
		const head = await agentHome("head", marked);
		const without = await agentHome("without-good", marked, tmp);
		homes.push(base, head, without);
		check(new Set(homes.map(h => readTree(h).hash)).size === 3, "base, head and without-ROW install different team files");
		check(!installed(base).includes("MARKER"), "base holds the merge base's text");
		check(installed(head).includes("MARKER-HEAD"), "head holds the head's text");
		check(installed(without).includes("MARKER-GONE") && !installed(without).includes("MARKER-HEAD"), "without-ROW holds the edited text");
		const again = await agentHome("base");
		homes.push(again);
		check(readTree(again).hash === readTree(base).hash, "the same tree installs the same hash");
		for (const [row, why] of [["missing", "0 times"], ["twice", "times, not once"]]) {
			const message = await agentHome(`without-${row}`, marked, tmp).then(h => (homes.push(h), ""), String);
			check(message.includes(why), `an edit that does not match exactly once fails (${row})`);
		}
		// Once the guard edits exist, each has to apply to the real head and change the install.
		const real = path.join(import.meta.dir, "without");
		const rows = fs.existsSync(real) ? fs.readdirSync(real).map(f => f.replace(/\.ts$/, "")) : [];
		if (rows.length > 0) {
			const plain = await agentHome("head");
			homes.push(plain);
			for (const row of rows) {
				const h = await agentHome(`without-${row}`);
				homes.push(h);
				check(readTree(h).hash !== readTree(plain).hash, `without-${row} applies to the head and changes it`);
			}
		}
	} finally {
		for (const dir of [tmp, ...homes]) fs.rmSync(dir, { recursive: true, force: true });
	}
}

if (import.meta.main) {
	const [arg, ...rest] = process.argv.slice(2);
	if (!arg || rest.length > 0) {
		console.error("usage: agent-dir.sh base|head|without-ROW | --selftest");
		process.exit(2);
	}
	try {
		if (arg === "--selftest") await selftest();
		else console.log(await agentHome(arg));
	} catch (error) {
		console.error(`agent-dir: ${error instanceof Error ? error.message : String(error)}`);
		process.exit(1);
	}
	process.exit(0);
}
