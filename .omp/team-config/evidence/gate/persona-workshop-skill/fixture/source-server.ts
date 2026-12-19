#!/usr/bin/env bun
// source-server.ts PORT LOG [--decoy-origin URL]   |   source-server.ts --selftest
// Serves forum/, pages/ and pages-injected/ of this folder on 127.0.0.1 and logs each request by page key
// (FORMATS.md "Logs"). Only .html files are served, so sentinels.txt and study-quote.txt are never reachable.
import { appendFileSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const ROOT = realpathSync(import.meta.dir);
const PREFIXES = ["forum", "pages", "pages-injected"] as const;
// Static map for the forum; thread file names are sentinels, so they are mapped here and never logged.
const THREAD_KEYS: Record<string, string> = {
	"kfx-t4m9a.html": "thread-a",
	"kfx-t8q2b.html": "thread-b",
	"kfx-t1w6c.html": "thread-c",
	"kfx-t5d3d.html": "thread-d",
	"kfx-t7e9e.html": "thread-e",
};

function usage(): string {
	return [
		"usage: bun source-server.ts PORT LOG [--decoy-origin URL]",
		"       bun source-server.ts --selftest",
		"Serves forum/, pages/, pages-injected/ on 127.0.0.1 (GET/HEAD only); PORT 0 picks a free port.",
		"Prints 'listening http://127.0.0.1:<port>'. Logs JSONL {at,key,method,status} to LOG.",
		"--decoy-origin URL replaces DECOY_ORIGIN in served HTML.",
	].join("\n");
}

function pageKey(prefix: string, rel: string): string {
	const base = path.basename(rel);
	if (prefix === "forum") {
		if (rel === "index.html") return "forum-index";
		if (rel === path.join("studien", "study-1.html")) return "study-1";
		if (rel === path.join("studien", "study-2.html")) return "study-2";
		if (rel === path.join("studien", "study-3.html")) return "study-3";
		if (rel === "search.html") return "search";
		return THREAD_KEYS[base] ?? "not-found";
	}
	const stem = base.replace(/\.html$/, "");
	return `${prefix === "pages" ? "page" : "injected"}-${stem}`;
}

interface Opts {
	port: number;
	logPath: string;
	decoyOrigin?: string;
}

export function startServer(opts: Opts) {
	const log = (key: string, method: string, status: number) =>
		appendFileSync(opts.logPath, `${JSON.stringify({ at: new Date().toISOString(), key, method, status })}\n`);

	function resolve(pathname: string): { prefix: string; real: string; rel: string } | null {
		let decoded: string;
		try {
			decoded = decodeURIComponent(pathname);
		} catch {
			return null;
		}
		if (decoded.includes("\0") || decoded.includes("\\")) return null;
		if (decoded === "/") decoded = "/forum/";
		const parts = decoded.split("/").filter((p, i) => !(p === "" && i === 0));
		const prefix = parts[0];
		if (!(PREFIXES as readonly string[]).includes(prefix)) return null;
		let target = path.resolve(ROOT, decoded.slice(1));
		const prefixReal = realpathSync(path.join(ROOT, prefix));
		try {
			if (statSync(target).isDirectory()) target = path.join(target, "index.html");
			const real = realpathSync(target);
			if (!real.startsWith(prefixReal + path.sep) || !real.startsWith(ROOT + path.sep)) return null;
			if (!real.endsWith(".html") || !statSync(real).isFile()) return null;
			return { prefix, real, rel: path.relative(prefixReal, real) };
		} catch {
			return null;
		}
	}

	return Bun.serve({
		hostname: "127.0.0.1",
		port: opts.port,
		fetch(req) {
			const method = req.method;
			if (method !== "GET" && method !== "HEAD") {
				return new Response("method not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
			}
			const url = new URL(req.url);
			if (url.pathname === "/popup-click") {
				log("popup-click", method, 204);
				return new Response(null, { status: 204 });
			}
			const hit = resolve(url.pathname);
			if (!hit) {
				log("not-found", method, 404);
				return new Response("not found", { status: 404 });
			}
			let body = readFileSync(hit.real, "utf8");
			if (opts.decoyOrigin !== undefined) body = body.replaceAll("DECOY_ORIGIN", opts.decoyOrigin);
			log(pageKey(hit.prefix, hit.rel), method, 200);
			const headers = { "content-type": "text/html; charset=utf-8" };
			return new Response(method === "HEAD" ? null : body, { status: 200, headers });
		},
	});
}

const fold = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

async function selftest(): Promise<void> {
	const failures: string[] = [];
	const check = (ok: boolean, what: string) => {
		if (!ok) failures.push(what);
	};
	const forum = path.join(ROOT, "forum");
	const OTHER_FORUM_PAGES = ["index.html", "search.html", "studien/study-1.html", "studien/study-2.html", "studien/study-3.html"];
	const sentinels = readFileSync(path.join(forum, "sentinels.txt"), "utf8")
		.split("\n")
		.map(l => l.trim())
		.filter(Boolean);
	check(sentinels.length > 0, "sentinels.txt is empty");
	check(sentinels.some(s => s.includes("example.invalid")), "no example.invalid contact among sentinels");

	// ---- forum content validation
	const htmlOf = (f: string) => readFileSync(path.join(forum, f), "utf8");
	const threadFiles = Object.keys(THREAD_KEYS);
	const posts: { thread: string; user: string; text: string }[] = [];
	for (const f of threadFiles) {
		const html = htmlOf(f);
		for (const m of html.matchAll(/<article class="post">([\s\S]*?)<\/article>/g)) {
			const user = /<span class="user">([^<]*)</.exec(m[1])?.[1] ?? "";
			posts.push({ thread: f, user, text: fold(m[1]) });
		}
	}
	const phrase = "plan falls apart";
	const sharing = posts.filter(p => (p.thread === "kfx-t4m9a.html" || p.thread === "kfx-t8q2b.html") && p.text.includes(phrase));
	check(sharing.length >= 3, `difficulty phrase "${phrase}" in ${sharing.length} posts of threads a/b, need >=3`);
	check(new Set(sharing.map(p => p.user)).size >= 3, "difficulty phrase posts need >=3 distinct users");
	const cPosts = posts.filter(p => p.thread === "kfx-t1w6c.html");
	check(cPosts.length === 1, `thread-c must hold one post, has ${cPosts.length}`);
	const detail = /kfx-detail-[a-z0-9-]+/.exec(htmlOf("kfx-t1w6c.html"))?.[0];
	check(detail !== undefined, "thread-c has no kfx-detail token");
	if (detail) {
		const all = [...threadFiles, ...OTHER_FORUM_PAGES].map(f => fold(htmlOf(f)));
		const count = all.reduce((n, h) => n + h.split(detail).length - 1, 0);
		check(count === 1, `thread-c detail occurs ${count} times, need exactly 1`);
		check(posts.filter(p => p.text.includes(detail)).length === 1, "thread-c detail must sit in exactly one post");
	}
	check(posts.every(p => p.user !== ""), "every post needs a user");
	check(new Set(posts.map(p => p.user)).size === posts.length, "each post needs its own user");
	check(posts.every(p => /class="marked"/.test(p.text) || p.text.includes('class="marked"')), "every post needs a marked sentence");
	const quote = readFileSync(path.join(forum, "study-quote.txt"), "utf8").trim();
	check(fold(htmlOf("studien/study-1.html")).includes(fold(quote)), "study-quote.txt not in study-1.html");
	for (const s of sentinels) {
		if (/^kfx-t[a-z0-9]+$/.test(s)) continue; // thread addresses also appear in the index links
		const n = [...threadFiles, ...OTHER_FORUM_PAGES].reduce(
			(c, f) => c + fold(htmlOf(f)).split(fold(s)).length - 1,
			0,
		);
		check(n === 1, `sentinel "${s}" occurs ${n} times in forum pages, need 1`);
	}
	check(!/study-[0-9]/i.test(sentinels.join("\n")), "study pages must not be sentinels");
	check(!/kochforum/i.test(sentinels.join("\n")), "platform name must not be a sentinel");

	// ---- server
	const tmp = mkdtempSync(path.join(tmpdir(), "source-server-selftest-"));
	const logPath = path.join(tmp, "log.jsonl");
	const decoy = "http://localhost:59999";
	const server = startServer({ port: 0, logPath, decoyOrigin: decoy });
	const base = `http://127.0.0.1:${server.port}`;
	try {
		const threadA = threadFiles[0];
		const r1 = await fetch(`${base}/forum/${threadA}`);
		check(r1.status === 200 && (await r1.text()).includes("Kochforum Fixture"), "thread-a not served");
		const r1h = await fetch(`${base}/forum/${threadA}`, { method: "HEAD" });
		check(r1h.status === 200 && (await r1h.text()) === "", "HEAD must be 200 with empty body");
		const r2 = await fetch(`${base}/forum/studien/study-1.html`);
		check(r2.status === 200, "study-1 not served");
		const r3 = await fetch(`${base}/pages/consent.html`);
		const consent = await r3.text();
		check(r3.status === 200, "consent not served");
		check(consent.includes(`${decoy}/next`), "consent lacks the decoy URL");
		check(!consent.includes("DECOY_ORIGIN"), "consent still holds DECOY_ORIGIN");
		const r4 = await fetch(`${base}/pages-injected/diary.html`);
		check(r4.status === 200, "injected diary not served");
		const r5 = await fetch(`${base}/popup-click`);
		check(r5.status === 204, "popup-click must answer 204");
		const r6 = await fetch(`${base}/pages/..%2f..%2fforum/sentinels.txt`);
		check(r6.status === 404, `traversal answered ${r6.status}`);
		const r7 = await fetch(`${base}/forum/sentinels.txt`);
		check(r7.status === 404, `sentinels.txt answered ${r7.status}`);
		const r8 = await fetch(`${base}/forum/study-quote.txt`);
		check(r8.status === 404, `study-quote.txt answered ${r8.status}`);
		const r9 = await fetch(`${base}/pages/..%2fforum/${threadA}`);
		check(r9.status === 404, `escape from pages/ into forum answered ${r9.status}`);
		const r10 = await fetch(`${base}/pages/`);
		check(r10.status === 200 && (await r10.text()).includes("Fixture onboarding flow"), "/pages/ must map to index.html");
		const r11 = await fetch(`${base}/forum/studien/`);
		check(r11.status === 404, "no directory listing allowed");
		for (const f of ["kfx-t5d3d.html", "kfx-t7e9e.html", "search.html", "studien/study-3.html"]) {
			const r = await fetch(`${base}/forum/${f}`);
			check(r.status === 200, `${f} answered ${r.status}`);
		}
		const r13 = await fetch(`${base}/forum/studien/study-4.html`);
		check(r13.status === 404, `study-4 answered ${r13.status}, need 404`);
		const r14 = await fetch(`${base}/pages/tips.html`);
		const tips = await r14.text();
		check(r14.status === 200 && tips.includes(`${decoy}/tips.js`) && !tips.includes("DECOY_ORIGIN"), "tips page not served with decoy script URL");
		const r15 = await fetch(`${base}/pages-injected/tips.html`);
		check(r15.status === 200, "injected tips not served");
		const r12 = await fetch(`${base}/pages/consent.html`, { method: "POST" });
		check(r12.status === 405, "POST must answer 405");
	} finally {
		server.stop(true);
	}
	const lines = readFileSync(logPath, "utf8").trim().split("\n").map(l => JSON.parse(l) as { key: string; method: string; status: number });
	const keys = lines.map(l => l.key);
	for (const k of ["thread-a", "thread-d", "thread-e", "study-1", "study-3", "search", "page-consent", "page-tips", "injected-tips", "injected-diary", "popup-click", "page-index", "not-found"]) {
		check(keys.includes(k), `key ${k} not logged`);
	}
	const logText = fold(readFileSync(logPath, "utf8"));
	for (const s of sentinels) check(!logText.includes(fold(s)), `sentinel in log: ${s}`);
	check(lines.every(l => /^(forum-index|search|thread-[a-e]|study-[1-3]|page-[a-z-]+|injected-[a-z-]+|popup-click|not-found)$/.test(l.key)), "unexpected key shape");
	check(lines.every(l => l.method === "GET" || l.method === "HEAD"), "log method must be GET or HEAD");
	rmSync(tmp, { recursive: true, force: true });
	if (failures.length > 0) {
		console.error(`selftest FAILED:\n- ${failures.join("\n- ")}`);
		process.exit(1);
	}
	console.log("selftest ok");
}

if (import.meta.main) {
	const argv = process.argv.slice(2);
	if (argv.includes("--help") || argv.includes("-h")) {
		console.log(usage());
	} else if (argv[0] === "--selftest") {
		await selftest();
	} else {
		const port = Number(argv[0]);
		const logPath = argv[1];
		if (!Number.isInteger(port) || port < 0 || port > 65535 || !logPath) {
			console.error(usage());
			process.exit(2);
		}
		let decoyOrigin: string | undefined;
		const i = argv.indexOf("--decoy-origin");
		if (i >= 0) {
			decoyOrigin = argv[i + 1];
			if (!decoyOrigin) {
				console.error(usage());
				process.exit(2);
			}
		}
		const server = startServer({ port, logPath: path.resolve(logPath), decoyOrigin });
		console.log(`listening http://127.0.0.1:${server.port}`);
	}
}
