#!/usr/bin/env bun
/**
 * F1 of installer-command-line. `run` starts the real installer in temporary home directories and writes one capture per
 * row to f1/; `check` reads the captures back; `selftest` proves that `check` refuses broken captures.
 */
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";

const REPO = path.resolve(import.meta.dir, "../../../../..");
const OUT = path.join(import.meta.dir, "f1");
const BASE = "b5cee096dc";
/** Row → the steps `check` requires, each `ok: <step>` in the capture. */
const ROWS: Record<string, string[]> = {
	"happy-path": ["no argument installs", "--with-profiles updates default and profile"],
	"riskiest-edge": ["--with-profile refused", "installed directory byte-identical"],
	regression: ["deploy call exits zero", "one section per directory"],
	"requirement-unknown-arguments": [
		"base installs with --dry-run",
		"refused --dry-run",
		"refused --with-profiles=false",
		"refused some/dir",
		"refused --help --dry-run",
	],
	"requirement-help": ["base installs with --help", "help --help", "help -h"],
};

function problems(name: string, text: string | undefined, head: string): string[] {
	if (text === undefined) return [`${name}: missing`];
	const lines = text.split("\n");
	const found = ROWS[name].filter(step => !lines.includes(`ok: ${step}`)).map(step => `${name}: no "ok: ${step}"`);
	if (lines.some(line => line.startsWith("not ok:"))) found.push(`${name}: holds a failed step`);
	if (lines.findLast(line => line !== "") !== "verdict: PASS") found.push(`${name}: does not end in PASS`);
	if (!lines.includes(`head: ${head}`)) found.push(`${name}: not captured on ${head}`);
	return found;
}

async function git(...args: string[]): Promise<string> {
	return (await Bun.$`git -C ${REPO} ${args}`.text()).trim();
}

async function tree(dir: string): Promise<string> {
	const list: string[] = [];
	for (const rel of (await fs.readdir(dir, { recursive: true })).sort()) {
		const file = path.join(dir, rel);
		if ((await fs.stat(file)).isFile()) list.push(`${rel} ${Bun.hash(await fs.readFile(file))}`);
	}
	return list.join("\n");
}

async function run(): Promise<void> {
	const head = await git("rev-parse", "HEAD");
	const baseScript = path.join(REPO, "scripts", ".f1-base-install.ts");
	await Bun.write(baseScript, await git("show", `${BASE}:scripts/install-team-config.ts`));
	const homes: string[] = [];
	try {
		for (const row of Object.keys(ROWS)) {
			const log = [`row: ${row}`, `head: ${head}`];
			const ok = (step: string, passed: boolean) => log.push(`${passed ? "ok" : "not ok"}: ${step}`);
			const home = async () => {
				const dir = await fs.mkdtemp(path.join(os.tmpdir(), "installer-f1-"));
				homes.push(dir);
				return { dir, agent: path.join(dir, ".omp", "agent") };
			};
			const call = (script: string, dir: string, args: string[]) => {
				const result = Bun.spawnSync([process.execPath, script, ...args], {
					cwd: REPO,
					env: { HOME: dir, PATH: "/usr/bin:/bin" },
				});
				const out = { exit: result.exitCode, stdout: result.stdout.toString(), stderr: result.stderr.toString() };
				const shown = (text: string) => text.replaceAll(dir, "<home>").replace(/^(  added \(\d+\)): .*$/gm, "$1: …");
				log.push(`$ bun ${path.relative(REPO, script)} ${args.join(" ")}`, `exit: ${out.exit}`);
				log.push(`stdout:\n${shown(out.stdout)}`, `stderr:\n${shown(out.stderr)}`);
				return out;
			};
			const script = path.join(REPO, "scripts", "install-team-config.ts");
			if (row === "happy-path" || row === "regression") {
				const h = await home();
				const profile = path.join(h.dir, ".omp", "profiles", "p", "agent");
				if (row === "happy-path") {
					const first = call(script, h.dir, []);
					ok("no argument installs", first.exit === 0 && (await fs.exists(path.join(h.agent, "config.yml"))));
				}
				await fs.cp(path.join(REPO, "team-config", "seed"), profile, { recursive: true });
				await Bun.write(path.join(profile, ".team-config-manifest.json"), JSON.stringify({ version: 2, files: {} }));
				const both = call(script, h.dir, ["--with-profiles"]);
				const sections = both.stdout.split("\n").filter(line => line.startsWith("Team config → "));
				const complete =
					sections.join() === [h.agent, profile].map(dir => `Team config → ${dir}`).join() &&
					(await fs.exists(path.join(profile, "agents", "auditor.md")));
				if (row === "happy-path") ok("--with-profiles updates default and profile", both.exit === 0 && complete);
				else {
					ok("deploy call exits zero", both.exit === 0);
					ok("one section per directory", complete);
				}
			} else if (row === "riskiest-edge") {
				const h = await home();
				call(script, h.dir, []);
				await Bun.write(path.join(h.agent, "agents", "auditor.md"), "local edit\n");
				const before = await tree(h.agent);
				const out = call(script, h.dir, ["--with-profile"]);
				ok("--with-profile refused", out.exit !== 0 && out.stderr.includes("--with-profile"));
				ok("installed directory byte-identical", before === (await tree(h.agent)));
			} else {
				const flag = row === "requirement-help" ? "--help" : "--dry-run";
				const old = await home();
				ok(`base installs with ${flag}`, call(baseScript, old.dir, [flag]).exit === 0 && (await fs.exists(old.agent)));
				const calls =
					row === "requirement-help"
						? [["--help"], ["-h"]]
						: [["--dry-run"], ["--with-profiles=false"], ["some/dir"], ["--help", "--dry-run"]];
				for (const args of calls) {
					const h = await home();
					const out = call(script, h.dir, args);
					const untouched = !(await fs.exists(h.agent));
					if (row === "requirement-help") {
						ok(`help ${args.join(" ")}`, out.exit === 0 && out.stderr === "" && out.stdout.startsWith("Usage:") && untouched);
					} else {
						const named = out.stderr.includes(args.at(-1) ?? "") && out.stderr.includes("Usage:");
						ok(`refused ${args.join(" ")}`, out.exit !== 0 && named && untouched);
					}
				}
			}
			log.push(log.some(line => line.startsWith("not ok:")) ? "verdict: FAIL" : "verdict: PASS");
			await Bun.write(path.join(OUT, `${row}.txt`), `${log.join("\n")}\n`);
		}
	} finally {
		await fs.rm(baseScript, { force: true });
		for (const dir of homes) await fs.rm(dir, { recursive: true, force: true });
	}
}

async function check(): Promise<string[]> {
	const read = async (row: string) => {
		const file = Bun.file(path.join(OUT, `${row}.txt`));
		return (await file.exists()) ? await file.text() : undefined;
	};
	const head = (await read("happy-path"))?.match(/^head: ([0-9a-f]{40})$/m)?.[1] ?? "none";
	const found: string[] = [];
	for (const row of Object.keys(ROWS)) found.push(...problems(row, await read(row), head));
	if (head !== "none") {
		const changed = await git("diff", "--name-only", head, "HEAD", "--", "scripts", "team-config", "packages");
		if (changed !== "") found.push(`changed after the captures: ${changed}`);
	}
	return found;
}

function selftest(): string[] {
	const good = ["head: h", "ok: --with-profile refused", "ok: installed directory byte-identical", "verdict: PASS"];
	const broken: Record<string, string[] | undefined> = {
		"missing file": undefined,
		"missing step": good.filter(line => !line.includes("byte-identical")),
		"failed step": [...good.slice(0, 3), "not ok: other", "verdict: PASS"],
		"failed verdict": [...good.slice(0, 3), "verdict: FAIL"],
		"another head": ["head: x", ...good.slice(1)],
	};
	const found = problems("riskiest-edge", good.join("\n"), "h").map(problem => `good capture refused: ${problem}`);
	for (const [name, lines] of Object.entries(broken))
		if (problems("riskiest-edge", lines?.join("\n"), "h").length === 0) found.push(`accepted: ${name}`);
	return found;
}

const mode = process.argv[2];
if (mode === "run") await run();
const found = mode === "selftest" ? selftest() : mode === "run" || mode === "check" ? await check() : ["run | check | selftest"];
for (const problem of found) console.error(problem);
if (found.length > 0) process.exit(1);
console.log(`${mode}: ok`);
