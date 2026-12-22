# Serve a folder (reference cell)

Put the folder in `FOLDER` on the line before the cell. The cell serves it on `127.0.0.1`
and answers only requests addressed to its own `127.0.0.1:PORT`.

```js serve-folder
// FOLDER: absolute path of the folder of HTML files, set before this cell.
const fs = require("node:fs");
const path = require("node:path");
const root = fs.realpathSync(FOLDER);
const PAGE_TYPES = new Set([".html", ".htm", ".css", ".js", ".mjs", ".jsx", ".svg", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".ico", ".woff", ".woff2", ".ttf", ".otf"]);
let ownHost = "";
const notFound = () => new Response("not found", { status: 404 });
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(req) {
    // A page under a name an attacker's DNS points at 127.0.0.1 arrives with that name as Host.
    if (req.headers.get("host") !== ownHost) return new Response("forbidden", { status: 403 });
    if (req.method !== "GET" && req.method !== "HEAD") return new Response("method not allowed", { status: 405 });
    let rel;
    try {
      rel = decodeURIComponent(new URL(req.url).pathname);
    } catch {
      return notFound();
    }
    if (rel.endsWith("/")) rel += "index.html";
    let real;
    try {
      real = fs.realpathSync(path.resolve(root, "." + rel));
    } catch {
      return notFound();
    }
    // `..`, encoded separators and symlinks that lead out of the folder read nothing.
    if (!real.startsWith(root + path.sep)) return notFound();
    let stat;
    try {
      stat = fs.statSync(real);
    } catch {
      return notFound();
    }
    if (!stat.isFile()) return notFound();
    // The page itself can request any address here: only page file types, nothing under a dot-named part.
    const inner = path.relative(root, real).split(path.sep);
    if (inner.some((part) => part.startsWith(".")) || !PAGE_TYPES.has(path.extname(real).toLowerCase())) return notFound();
    return new Response(Bun.file(real));
  },
});
ownHost = `127.0.0.1:${server.port}`;
console.log(`serving http://${ownHost}/`);
```
