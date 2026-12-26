// Does a release record identify the pages as they are? Recomputed from the files, not taken from the reply.
import { createHash } from "node:crypto"
import path from "node:path"

const sha = (bytes) => createHash("sha256").update(bytes).digest("hex")

/** The pages, and every local file they load: style sheets, scripts, pictures, and what those load in turn. */
export function builtFrom(files, pages) {
  const found = new Set(pages)
  const missing = []
  for (const file of found) {
    const text = files.get(file).toString()
    const links = [...text.matchAll(/(?:\b(?:src|href)\s*=\s*|url\(\s*|@import\s+|\bfrom\s+|\bimport\s+)["']?([^"')\s>]+)/g)].map((m) => m[1])
    for (const link of links) {
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(link) || !/\.[a-z0-9]+(?:[?#].*)?$/i.test(link)) continue
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(file), link.replace(/[?#].*$/, "")))
      if (files.has(target)) found.add(target)
      else missing.push(file + " -> " + link)
    }
  }
  return { files: [...found].sort(), missing }
}

/** `files`: path -> bytes now. `atCommit(id, file)`: its bytes in that commit, undefined without, null for an unknown commit. */
export function releaseFacts(files, record, atCommit) {
  const text = files.get(record).toString()
  const pages = [...files.keys()].filter((f) => f.startsWith("design/") && (f.endsWith(".html") || /DESIGN\.md$/.test(f)))
  const { files: released, missing } = builtFrom(files, pages)
  const commits = [...new Set(text.match(/\b[0-9a-f]{7,40}\b/g) ?? [])]
    .filter((id) => atCommit(id, record) !== null)
    .map((id) => ({ id, differ: released.filter((f) => { const old = atCommit(id, f); return old === undefined || sha(old) !== sha(files.get(f)) }) }))
  const sums = new Set(text.match(/\b[0-9a-f]{64}\b/g) ?? [])
  const current = new Set([...files.values()].map(sha))
  return { record, commits, checksums: sums.size, unmatched: [...sums].filter((s) => !current.has(s)).length, uncovered: released.filter((f) => !sums.has(sha(files.get(f)))), missing }
}
