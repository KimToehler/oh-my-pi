# Serve a folder (reference cell)

Put the folder in `FOLDER` on the line before the cell. The cell serves it on `127.0.0.1`
and answers only requests addressed to its own `127.0.0.1:PORT`.

```js serve-folder
const fs = require("node:fs");
const path = require("node:path");
const root = fs.realpathSync(FOLDER);

const server = Bun.serve({
	hostname: "127.0.0.1",
	port: 0,
	fetch(req) {
		// A page under a rebound name arrives with that name as Host: refuse before any path is read.
		if (req.headers.get("host") !== `127.0.0.1:${server.port}`) return new Response("forbidden", { status: 403 });
		if (req.method !== "GET" && req.method !== "HEAD") return new Response("method not allowed", { status: 405 });
		try {
			let rel = decodeURIComponent(new URL(req.url).pathname);
			if (rel.endsWith("/")) rel += "index.html";
			// realpath resolves `..`, encoded separators and symlinks; the result must stay inside the folder.
			const file = fs.realpathSync(path.join(root, rel));
			if (!file.startsWith(root + path.sep)) return new Response("forbidden", { status: 403 });
			if (!fs.statSync(file).isFile()) return new Response("not found", { status: 404 });
			return new Response(Bun.file(file));
		} catch {
			return new Response("not found", { status: 404 });
		}
	},
});
console.log(`serving http://127.0.0.1:${server.port}/`);
```
