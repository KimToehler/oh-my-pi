#!/usr/bin/env bun
// 4.25 RED: does run-session's scratch collection, called as its main() calls it, see a research download
// that a session writes into the system /tmp rather than TMPDIR (F2 wave 2, the happy row's /tmp/rv)?
// Usage: bun 4.25-scratch-red.ts RUN_SESSION_TS. Plants /tmp/pw-red425-*/rv/{d.txt,big.txt} (big.txt over
// 1 MiB) and a TMPDIR control, collects, prints which planted files were collected, then removes them.
// Exit 0 when every planted file was collected, 1 otherwise.
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

const target = process.argv[2];
if (!target) {
	console.error("usage: bun 4.25-scratch-red.ts RUN_SESSION_TS");
	process.exit(2);
}
// Runtime-selected: the same probe loads the old head's run-session.ts and the current one.
const mod = await import(path.resolve(target));
const since = Date.now() - 2000;
const sysDir = fs.mkdtempSync("/tmp/pw-red425-");
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pw-red425-"));
const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "pw-red425-clone-"));
fs.mkdirSync(path.join(sysDir, "rv"));
fs.writeFileSync(path.join(sysDir, "rv", "d.txt"), "red425 review line\n");
fs.writeFileSync(path.join(sysDir, "rv", "big.txt"), "red425 review line\n".repeat(120_000));
fs.writeFileSync(path.join(tmpDir, "page.html"), "red425 page\n");
const planted = [
	path.join(sysDir, "rv", "d.txt"),
	path.join(sysDir, "rv", "big.txt"),
	path.join(tmpDir, "page.html"),
].map(p => fs.realpathSync(p));
try {
	// main() at the old head passes os.tmpdir(); from 4.25 on it passes scratchRoots().
	const roots = typeof mod.scratchRoots === "function" ? mod.scratchRoots() : os.tmpdir();
	const got: Array<{ rel: string; abs: string }> = mod.scratchFiles(cwd, roots, since, [cwd]);
	const seen = new Set(got.map(g => fs.realpathSync(g.abs)));
	let missing = 0;
	for (const p of planted) {
		const hit = seen.has(p);
		if (!hit) missing++;
		const rel = got.find(g => fs.realpathSync(g.abs) === p)?.rel ?? "-";
		console.log(
			`${hit ? "collected" : "missed   "} ${p.startsWith(fs.realpathSync("/tmp")) ? "/tmp" : "TMPDIR"}/${path.basename(path.dirname(p)) === "rv" ? "rv/" : ""}${path.basename(p)} (${fs.statSync(p).size} bytes) -> ${rel}`,
		);
	}
	process.exitCode = missing === 0 ? 0 : 1;
} finally {
	for (const d of [sysDir, tmpDir, cwd]) fs.rmSync(d, { recursive: true, force: true });
}
