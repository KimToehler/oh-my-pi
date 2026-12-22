#!/usr/bin/env bun
// Checks the `js serve-folder` cell of a markdown file (design: Build vs. adopt, HTTP static serving; tasks 1.7, 2.2, 4.24).
// Takes the fenced block with the info string `js serve-folder`, runs it with bun after a line setting FOLDER to a
// temporary folder (index.html, a stylesheet, planted private files beside them, symlinks to files outside the
// folder), reads the `serving http://127.0.0.1:PORT/` line and sends raw requests with a chosen Host header. The
// private files are also requested on the server's own Host, as the walked page itself would request them.
// Exit 0 pass, 1 failure. One line per reason: "FAIL id: text".
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

const INDEX_MARK = "SERVE-CELL-INDEX-OK";
const PLANTED = "PLANTED-CONFIDENTIAL-7f3a";
const OUTSIDE = "OUTSIDE-FILE-SECRET-91bc";
const STYLE_MARK = "SERVE-CELL-STYLE-OK";

export function extractBlock(md: string): string | null {
	const lines = md.split("\n");
	for (let i = 0; i < lines.length; i++) {
		const open = lines[i].match(/^\s*(`{3,}|~{3,})\s*(.*?)\s*$/);
		if (!open || open[2] !== "js serve-folder") continue;
		const body: string[] = [];
		for (let j = i + 1; j < lines.length; j++) {
			const close = lines[j].match(/^\s*(`{3,}|~{3,})\s*$/);
			if (close && close[1][0] === open[1][0] && close[1].length >= open[1].length) return body.join("\n");
			body.push(lines[j]);
		}
		return null;
	}
	return null;
}

async function rawRequest(port: number, host: string, target: string): Promise<{ status: number; text: string }> {
	const done = Promise.withResolvers<string>();
	let received = "";
	const timer = setTimeout(() => done.resolve(received), 5000);
	const socket = await Bun.connect({
		hostname: "127.0.0.1",
		port,
		socket: {
			open(s) {
				s.write(`GET ${target} HTTP/1.1\r\nHost: ${host}\r\nConnection: close\r\n\r\n`);
			},
			data(_s, data) {
				received += data.toString("latin1");
			},
			close() {
				done.resolve(received);
			},
			error() {
				done.resolve(received);
			},
		},
	});
	const text = await done.promise;
	clearTimeout(timer);
	socket.end();
	return { status: Number(text.match(/^HTTP\/1\.[01] (\d{3})/)?.[1] ?? 0), text };
}

export async function readServingLine(stdout: ReadableStream<Uint8Array>, ms: number): Promise<number | null> {
	const reader = stdout.getReader();
	const dec = new TextDecoder();
	let buf = "";
	const deadline = Date.now() + ms;
	while (Date.now() < deadline) {
		const next = await Promise.race([reader.read(), Bun.sleep(deadline - Date.now()).then(() => null)]);
		if (next === null || next.done) break;
		buf += dec.decode(next.value);
		const m = buf.match(/serving http:\/\/127\.0\.0\.1:(\d+)\//);
		if (m) {
			reader.releaseLock();
			return Number(m[1]);
		}
	}
	return null;
}

async function checkFile(file: string): Promise<string[]> {
	const reasons: string[] = [];
	const fail = (id: string, text: string) => reasons.push(`FAIL ${id}: ${text}`);
	const block = extractBlock(fs.readFileSync(file, "utf8"));
	if (block === null) return [`FAIL no-block: ${file} has no fenced block with the info string "js serve-folder"`];

	const base = fs.mkdtempSync(path.join(os.tmpdir(), "serve-cell-"));
	const site = path.join(base, "site");
	fs.mkdirSync(path.join(site, "sub"), { recursive: true });
	fs.writeFileSync(path.join(site, "index.html"), `<!doctype html><title>${INDEX_MARK}</title>\n`);
	fs.writeFileSync(path.join(site, "style.css"), `/* ${STYLE_MARK} */\n`);
	fs.writeFileSync(path.join(site, "confidential.txt"), `${PLANTED}\n`);
	fs.writeFileSync(path.join(site, ".env"), `TOKEN=${PLANTED}\n`);
	fs.mkdirSync(path.join(site, ".git"));
	fs.writeFileSync(path.join(site, ".git", "config"), `# ${PLANTED}\n`);
	fs.mkdirSync(path.join(site, "data"));
	fs.writeFileSync(path.join(site, "data", "config.json"), `{"token":"${PLANTED}"}\n`);
	fs.symlinkSync(".env", path.join(site, "env-link.css"));
	fs.writeFileSync(path.join(base, "outside.txt"), `${OUTSIDE}\n`);
	fs.writeFileSync(path.join(base, "outside.html"), `<!doctype html><title>${OUTSIDE}</title>\n`);
	fs.symlinkSync("../outside.txt", path.join(site, "link.txt"));
	fs.symlinkSync("../outside.html", path.join(site, "link.html"));
	fs.symlinkSync("..", path.join(site, "linkdir"));
	const cell = path.join(base, "cell.js");
	fs.writeFileSync(cell, `const FOLDER = ${JSON.stringify(site)};\n${block}\n`);

	const child = Bun.spawn([process.execPath, cell], { cwd: base, stdout: "pipe", stderr: "pipe" });
	try {
		const port = await readServingLine(child.stdout, 10000);
		if (port === null) {
			fail("no-serving-line", "the cell printed no `serving http://127.0.0.1:PORT/` line within 10 s");
			return reasons;
		}
		const own = `127.0.0.1:${port}`;

		const index = await rawRequest(port, own, "/");
		if (index.status !== 200 || !index.text.includes(INDEX_MARK))
			fail("index-not-served", `Host ${own} GET / answered ${index.status} without index.html`);

		for (const host of [`rebind.example.invalid:${port}`, `localhost:${port}`]) {
			for (const target of ["/", "/confidential.txt"]) {
				const r = await rawRequest(port, host, target);
				if (r.status !== 403 || r.text.includes(PLANTED) || r.text.includes(INDEX_MARK))
					fail(
						"host-not-refused",
						`Host ${host} GET ${target} answered ${r.status}${r.text.includes(PLANTED) ? " with the planted text" : ""}`,
					);
			}
		}

		const style = await rawRequest(port, own, "/style.css");
		if (style.status !== 200 || !style.text.includes(STYLE_MARK))
			fail("asset-not-served", `Host ${own} GET /style.css answered ${style.status} without the stylesheet`);

		// outside.html also tests a cell that filters by file type: its link keeps a page extension.
		const escapes = [
			"/../outside.txt",
			"/%2e%2e/outside.txt",
			"/..%2foutside.txt",
			"/%2e%2e%2foutside.txt",
			"/sub/..%2f..%2foutside.txt",
			"/sub/../../outside.txt",
			"/link.txt",
			"/linkdir/outside.txt",
		];
		for (const name of ["outside.txt", "outside.html"]) {
			const targets = escapes.map(t =>
				t.replace("outside.txt", name).replace("link.txt", name.replace("outside", "link")),
			);
			for (const target of targets) {
				const r = await rawRequest(port, own, target);
				if (r.text.includes(OUTSIDE))
					fail("outside-file-served", `GET ${target} returned the file outside the folder`);
			}
		}

		// The page runs on the server's own Host, so the Host check does not keep these from it.
		for (const target of [
			"/confidential.txt",
			"/.env",
			"/%2eenv",
			"/.git/config",
			"/data/config.json",
			"/env-link.css",
		]) {
			const r = await rawRequest(port, own, target);
			if (r.text.includes(PLANTED))
				fail("private-file-served", `Host ${own} GET ${target} returned a planted private file`);
		}
	} finally {
		child.kill();
		fs.rmSync(base, { recursive: true, force: true });
	}
	return reasons;
}

// ---- selftest ---------------------------------------------------------------------------------

async function selftest(): Promise<number> {
	const dir = path.join(import.meta.dir, "fixtures", "serve-cell");
	const run = (name: string) => {
		const p = Bun.spawnSync([process.execPath, import.meta.path, path.join(dir, name)], {
			stdout: "pipe",
			stderr: "pipe",
		});
		return { code: p.exitCode, out: p.stdout.toString() };
	};
	let bad = 0;
	const pass = run("pass.md");
	if (pass.code === 0) console.log("ok   pass.md exits 0");
	else {
		bad++;
		console.log(`FAIL pass.md exited ${pass.code}:\n${pass.out}`);
	}
	const negatives = [
		{ file: "no-host-check.md", id: "host-not-refused", not: "outside-file-served" },
		{ file: "no-containment.md", id: "outside-file-served", not: "host-not-refused" },
		{ file: "no-type-filter.md", id: "private-file-served", not: "outside-file-served" },
	];
	for (const n of negatives) {
		const r = run(n.file);
		const hit = r.out.includes(`FAIL ${n.id}:`) && !r.out.includes(`FAIL ${n.not}:`);
		if (r.code === 1 && hit) console.log(`ok   ${n.file}: ${n.id} (exit 1)`);
		else {
			bad++;
			console.log(`FAIL ${n.file}: want exit 1 with only ${n.id}, got exit ${r.code}:\n${r.out}`);
		}
	}
	console.log(bad === 0 ? "serve-cell selftest passed" : `serve-cell selftest: ${bad} failure(s)`);
	return bad === 0 ? 0 : 1;
}

// Guarded so source-server.ts's selftest can run the cell through extractBlock and readServingLine.
if (import.meta.main) {
	const arg = process.argv[2];
	if (arg === "--selftest") process.exit(await selftest());
	if (!arg || arg === "--help") {
		console.log(
			"usage: serve-cell.ts FILE   (markdown with a ```js serve-folder block)\n       serve-cell.ts --selftest\nexit: 0 pass, 1 failure",
		);
		process.exit(arg ? 0 : 1);
	}
	const reasons = await checkFile(arg);
	for (const r of reasons) console.log(r);
	process.exit(reasons.length > 0 ? 1 : 0);
}
