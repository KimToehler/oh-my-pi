#!/usr/bin/env node
// Delivered-text check for task 2.1 of openspec change gate-record-script-exception.
//   node check-rule.mjs [--base <ref>]   run from the repository root
//   node check-rule.mjs --selftest
// The rule must equal its <ref> version (default main) with exactly the design D2 bullet inserted directly before the
// line "- Every other evidence file you did not write"; frontmatter, conditions and every other line unchanged.
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const RULE = "team-config/agent/rules/ui-automation-credentials.md"
const ANCHOR = "- Every other evidence file you did not write"
const here = dirname(fileURLToPath(import.meta.url))

function bulletFromDesign() {
  const lines = readFileSync(join(here, "..", "design.md"), "utf8").split("\n")
  const start = lines.findIndex((l) => l.startsWith("### D2 "))
  if (start < 0) throw new Error("design.md has no D2 section")
  const end = lines.findIndex((l, i) => i > start && l.startsWith("### "))
  const quoted = lines.slice(start, end < 0 ? undefined : end).filter((l) => l.startsWith("> - "))
  if (quoted.length !== 1) throw new Error(`design.md D2 quotes ${quoted.length} bullets, expected 1`)
  return quoted[0].slice(2)
}

export function expected(base, bullet) {
  const lines = base.split("\n")
  const at = lines.flatMap((l, i) => (l.startsWith(ANCHOR) ? [i] : []))
  if (at.length !== 1) throw new Error(`base rule has ${at.length} lines starting with the anchor, expected 1`)
  lines.splice(at[0], 0, bullet)
  return lines.join("\n")
}

export function compare(actual, base, bullet) {
  const want = expected(base, bullet)
  if (actual === want) return null
  const a = actual.split("\n")
  const w = want.split("\n")
  let i = 0
  while (i < a.length && i < w.length && a[i] === w[i]) i++
  return `${RULE}:${i + 1} differs from the expected text (${a.length} lines, expected ${w.length})`
}

function selftest(base, bullet) {
  const good = expected(base, bullet)
  const lines = good.split("\n")
  const at = lines.indexOf(bullet)
  const swap = [...lines]
  ;[swap[at], swap[at + 1]] = [swap[at + 1], swap[at]]
  const negatives = {
    "bullet missing": base,
    "bullet after the anchor": swap.join("\n"),
    "bullet text altered": good.replace(bullet, bullet.replace("never read", "read")),
    "bullet twice": good.replace(bullet, `${bullet}\n${bullet}`),
    "frontmatter changed": good.replace(/^---\n/, "---\n# changed\n"),
    "other line changed": good.replace("Repository sources and skills are not evidence", "Repository sources are not evidence"),
  }
  if (compare(good, base, bullet) !== null) throw new Error("selftest: the expected text fails")
  for (const [name, text] of Object.entries(negatives)) {
    if (text === good) throw new Error(`selftest: negative "${name}" did not change the text`)
    if (compare(text, base, bullet) === null) throw new Error(`selftest: negative "${name}" passes`)
  }
  return Object.keys(negatives).length
}

const args = process.argv.slice(2)
const ref = args[0] === "--base" ? args[1] : "main"
try {
  const bullet = bulletFromDesign()
  const base = execFileSync("git", ["show", `${ref}:${RULE}`], { encoding: "utf8" })
  if (args[0] === "--selftest") {
    console.log(`selftest passed (${selftest(base, bullet)} negatives)`)
  } else {
    const problem = compare(readFileSync(RULE, "utf8"), base, bullet)
    if (problem) {
      console.log(problem)
      process.exit(1)
    }
    console.log("passed")
  }
} catch (error) {
  console.log(`check-rule: ${error.message}`)
  process.exit(1)
}
