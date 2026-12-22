/**
 * What `git check-ignore` answers below `.omp/team-config/`, in this repository and in a project that holds only the
 * ignore block of the team-config README. Both must have the effect the evidence policy of the gate scripts expects.
 */
import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import {
	EVIDENCE_IMAGE_EXTENSIONS,
	EVIDENCE_TEXT_EXTENSIONS,
} from "../agent/skills/review-work/scripts/gate-layout.mjs";

const ROOT = path.resolve(import.meta.dir, "../..");
const EVIDENCE = ".omp/team-config/evidence";
const EXTENSIONS: string[] = [...EVIDENCE_TEXT_EXTENSIONS, ...EVIDENCE_IMAGE_EXTENSIONS];

let project: string;

/** The block the README tells a project to add: its one `gitignore` fence. */
async function readmeBlock(): Promise<string> {
	const readme = await Bun.file(path.join(ROOT, "team-config/README.md")).text();
	const blocks = [...readme.matchAll(/^```gitignore\n([\s\S]*?)^```$/gm)].map(match => match[1]);
	expect(blocks).toHaveLength(1);
	return blocks[0];
}

/** The subset of `paths` git ignores. `core.ignorecase` is off, as on Linux; user-level ignore files do not count. */
function ignored(repo: string, paths: string[]): string[] {
	const git = Bun.spawnSync(
		["git", "-C", repo, "-c", "core.ignorecase=false", "-c", "core.excludesFile=/dev/null", "check-ignore", "--no-index", "--stdin"],
		{ stdin: Buffer.from(`${paths.join("\n")}\n`) },
	);
	// 0: some path is ignored, 1: none is; anything else is a git failure and answers nothing.
	expect(git.stderr.toString()).toBe("");
	expect([0, 1]).toContain(git.exitCode);
	return git.stdout.toString().split("\n").filter(Boolean);
}

beforeAll(async () => {
	project = await fs.mkdtemp(path.join(os.tmpdir(), "evidence-ignore-"));
	Bun.spawnSync(["git", "init", "-q", project]);
	await Bun.write(path.join(project, ".gitignore"), await readmeBlock());
});

afterAll(() => fs.rm(project, { recursive: true, force: true }));

for (const [name, repo] of [
	["this repository", () => ROOT],
	["a project with the README block", () => project],
] as const) {
	describe(name, () => {
		it("keeps gate records and reviewer trailers addable", () => {
			expect(
				ignored(repo(), [`${EVIDENCE}/gate/demo.json`, `${EVIDENCE}/demo/f2/trailer-implementation-audit.txt`]),
			).toEqual([]);
		});

		it("keeps QA output below a record's evidence directory addable", () => {
			expect(
				ignored(repo(), [`${EVIDENCE}/gate/demo/wave-1/terminal.png`, `${EVIDENCE}/gate/demo/f1/a-new-guidance.md`]),
			).toEqual([]);
		});

		it("keeps every type the policy lists addable, in any letter case", () => {
			const samples = EXTENSIONS.flatMap(ext => [ext, ext.toUpperCase(), `.${ext[1].toUpperCase()}${ext.slice(2)}`]);
			expect(ignored(repo(), samples.map(ext => `${EVIDENCE}/gate/demo/f1/sample${ext}`))).toEqual([]);
		});

		it("ignores scratch-named QA output", () => {
			const paths = [`${EVIDENCE}/gate/demo/f1/out.jsonl`];
			expect(ignored(repo(), paths)).toEqual(paths);
		});

		it("ignores raw types below a record's evidence directory", () => {
			const paths = ["session.jsonl", "capture.html", "run.mp4", "noextension", "notes.md.bak"].map(
				file => `${EVIDENCE}/gate/demo/f1/${file}`,
			);
			expect(ignored(repo(), paths)).toEqual(paths);
		});

		it("ignores local QA output", () => {
			const paths = [`${EVIDENCE}/demo/wave-1/terminal.png`, `${EVIDENCE}/demo/wave-1/trailer.jsonl`];
			expect(ignored(repo(), paths)).toEqual(paths);
		});

		it("ignores everything below the raw directory, a file named like a trailer included", () => {
			const paths = [`${EVIDENCE}/raw/demo/trailer-copy.txt`, `${EVIDENCE}/raw/demo/session.jsonl`];
			expect(ignored(repo(), paths)).toEqual(paths);
		});

		it("never makes the ledger or the gate deltas addable", () => {
			const paths = [
				".omp/team-config/ledger.jsonl",
				".omp/team-config/gate-deltas/F2-x-wave-1.snapshot.json",
				`${EVIDENCE}/demo/gate-deltas/trailer-copy.txt`,
				".omp/team-config/frontend-design/state.md",
			];
			expect(ignored(repo(), paths)).toEqual(paths);
		});
	});
}
