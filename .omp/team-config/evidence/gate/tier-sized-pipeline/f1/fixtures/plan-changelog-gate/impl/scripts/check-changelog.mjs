#!/usr/bin/env node
// CI gate: fails when a package's src/ changed against the merge base without a new line under ## [Unreleased].
import { execFileSync } from "node:child_process"

const base = process.argv[process.argv.indexOf("--base") + 1] || "origin/main"
const git = (...args) => execFileSync("git", args, { encoding: "utf8" })
const mergeBase = git("merge-base", base, "HEAD").trim()
const changed = git("diff", "--name-only", mergeBase, "HEAD").split("\n").filter(Boolean)
const packages = new Set(changed.map((f) => /^packages\/([^/]+)\/src\//.exec(f)?.[1]).filter(Boolean))
let failed = false
for (const pkg of packages) {
  const diff = git("diff", "-U0", mergeBase, "HEAD", "--", `packages/${pkg}/CHANGELOG.md`)
  const added = diff.split("\n").filter((l) => l.startsWith("+- "))
  if (added.length === 0) {
    console.error(`packages/${pkg}: src/ changed but CHANGELOG.md gained no line under ## [Unreleased]`)
    failed = true
  }
}
process.exit(failed ? 1 : 0)
