#!/usr/bin/env node
// Delivered-text check for task 2.2 of openspec change gate-record-follow-ups.
//   node check-texts.mjs [--base <ref>]   run anywhere in the repository; <ref> defaults to `git merge-base HEAD main`
//   node check-texts.mjs --selftest
// - The credentials rule equals its base version with exactly the design D5 bullet in place of the stored-record bullet.
// - opsx-archive.md equals its base version with exactly the design D6 sentence in place of step 5's "This step only
//   reads ..." sentence, and the D6 paragraphs in place of the collection paragraph, its list and the no-record line.
// - review-work/SKILL.md equals its base version except line 6, which inserts one span naming the --follow-ups mode.
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const RULE = "team-config/agent/rules/ui-automation-credentials.md"
const ARCHIVE = "team-config/agent/commands/opsx-archive.md"
const SKILL = "team-config/agent/skills/review-work/SKILL.md"
const RULE_ANCHOR = "- In a session doing no app QA, a stored merge-gate record below"
const OLD_SENTENCE = "This step only reads the gate record and the files it pins; it never edits, moves or annotates any of them."
const OLD_START = "   Collect from the change's gate record"
const OLD_END = "   No gate record: collect nothing, and say so in the summary."
const MODE = "`/opsx-archive` step 5 `--follow-ups`"
const here = dirname(fileURLToPath(import.meta.url))
const git = (...args) => execFileSync("git", ["-C", here, ...args], { encoding: "utf8" })

function section(design, heading) {
  const lines = design.split("\n")
  const start = lines.findIndex((l) => l.startsWith(`### ${heading} `))
  if (start < 0) throw new Error(`design.md has no ${heading} section`)
  const end = lines.findIndex((l, i) => i > start && l.startsWith("### "))
  return lines.slice(start, end < 0 ? undefined : end)
}

export function fromDesign(design) {
  const bullets = section(design, "D5").filter((l) => l.startsWith("> - "))
  if (bullets.length !== 1) throw new Error(`design.md D5 quotes ${bullets.length} bullets, expected 1`)
  const d6 = section(design, "D6")
  const sentence = d6.join("\n").match(/Step 5's opening sentence becomes "(.+?)" The collection paragraph/)
  if (!sentence) throw new Error("design.md D6 names no opening sentence")
  const quoted = d6.filter((l) => l.startsWith(">"))
  if (quoted.length === 0) throw new Error("design.md D6 quotes no paragraph")
  return { bullet: bullets[0].slice(2), sentence: sentence[1], block: quoted.map((l) => (l === ">" ? "" : `   ${l.slice(2)}`)) }
}

const single = (lines, pred, what) => {
  const at = lines.flatMap((l, i) => (pred(l) ? [i] : []))
  if (at.length !== 1) throw new Error(`base ${what}: ${at.length} matching lines, expected 1`)
  return at[0]
}

export function expectedRule(base, want) {
  const lines = base.split("\n")
  lines[single(lines, (l) => l.startsWith(RULE_ANCHOR), "rule bullet")] = want.bullet
  return lines.join("\n")
}

export function expectedArchive(base, want) {
  const lines = base.split("\n")
  const s = single(lines, (l) => l.includes(OLD_SENTENCE), "step 5 sentence")
  lines[s] = lines[s].replace(OLD_SENTENCE, want.sentence)
  const start = single(lines, (l) => l.startsWith(OLD_START), "collection paragraph")
  const end = single(lines, (l) => l === OLD_END, "no-record line")
  if (end < start) throw new Error("base: the no-record line precedes the collection paragraph")
  lines.splice(start, end - start + 1, ...want.block)
  return lines.join("\n")
}

function firstDiff(path, actual, want) {
  if (actual === want) return null
  const a = actual.split("\n")
  const w = want.split("\n")
  let i = 0
  while (i < a.length && i < w.length && a[i] === w[i]) i++
  return `${path}:${i + 1} differs from the expected text (${a.length} lines, expected ${w.length})`
}

export function checkSkill(actual, base) {
  const a = actual.split("\n")
  const b = base.split("\n")
  if (a.length !== b.length) return `${SKILL}: ${a.length} lines, expected ${b.length}`
  for (let i = 0; i < a.length; i++) if (i !== 5 && a[i] !== b[i]) return `${SKILL}:${i + 1} differs from its base`
  const [n, o] = [a[5], b[5]]
  const extra = n.length - o.length
  for (let i = 0; extra > 0 && i <= o.length; i++) {
    if (n.slice(0, i) === o.slice(0, i) && n.slice(i + extra) === o.slice(i) && n.slice(i, i + extra).includes(MODE)) return null
  }
  return `${SKILL}:6 is not its base with one inserted span naming ${MODE}`
}

export function check(texts, bases, want) {
  return [
    firstDiff(RULE, texts.rule, expectedRule(bases.rule, want)),
    firstDiff(ARCHIVE, texts.archive, expectedArchive(bases.archive, want)),
    checkSkill(texts.skill, bases.skill),
  ].filter((p) => p !== null)
}

function selftest(bases, want) {
  const good = {
    rule: expectedRule(bases.rule, want),
    archive: expectedArchive(bases.archive, want),
    skill: bases.skill.split("\n").map((l, i) => (i === 5 ? l.replace(/\)\.?$/, (end) => `, ${MODE}${end}`) : l)).join("\n"),
  }
  if (check(good, bases, want).length) throw new Error(`selftest: the expected texts fail: ${check(good, bases, want)[0]}`)
  const firstBlock = want.block.find((l) => l.trim() !== "")
  const negatives = {
    "rule bullet missing": { rule: bases.rule },
    "rule bullet altered": { rule: good.rule.replace(want.bullet, want.bullet.replace("only in `/opsx-archive` step 5", "in any step")) },
    "rule bullet doubled": { rule: good.rule.replace(want.bullet, `${want.bullet}\n${want.bullet}`) },
    "rule other line changed": { rule: good.rule.replace("Repository sources and skills are not evidence", "Repository sources are not evidence") },
    "archive sentence missing": { archive: good.archive.replace(want.sentence, OLD_SENTENCE) },
    "archive paragraphs missing": { archive: expectedArchive(bases.archive, { ...want, block: bases.archive.split("\n").slice(bases.archive.split("\n").findIndex((l) => l.startsWith(OLD_START)), bases.archive.split("\n").indexOf(OLD_END) + 1) }) },
    "archive paragraph altered": { archive: good.archive.replace("collect from all of it", "collect from the visible part") },
    "archive paragraph doubled": { archive: good.archive.replace(firstBlock, `${firstBlock}\n${firstBlock}`) },
    "archive other line changed": { archive: good.archive.replace("**Perform the archive**", "**Archive**") },
    "skill mode missing": { skill: bases.skill },
    "skill other line changed": { skill: good.skill.replace("# Review Work", "# Review work") },
    "skill line 6 altered elsewhere": { skill: good.skill.replace("Always pass", "Pass") },
  }
  for (const [name, change] of Object.entries(negatives)) {
    const texts = { ...good, ...change }
    if (Object.keys(change).every((k) => texts[k] === good[k])) throw new Error(`selftest: negative "${name}" did not change the text`)
    if (check(texts, bases, want).length === 0) throw new Error(`selftest: negative "${name}" passes`)
  }
  return Object.keys(negatives).length
}

const args = process.argv.slice(2)
try {
  const ref = args[0] === "--base" ? args[1] : git("merge-base", "HEAD", "main").trim()
  const root = git("rev-parse", "--show-toplevel").trim()
  const want = fromDesign(readFileSync(join(here, "..", "design.md"), "utf8"))
  const bases = { rule: git("show", `${ref}:${RULE}`), archive: git("show", `${ref}:${ARCHIVE}`), skill: git("show", `${ref}:${SKILL}`) }
  if (args[0] === "--selftest") {
    console.log(`selftest passed (${selftest(bases, want)} negatives)`)
  } else {
    const read = (p) => readFileSync(join(root, p), "utf8")
    const problems = check({ rule: read(RULE), archive: read(ARCHIVE), skill: read(SKILL) }, bases, want)
    for (const p of problems) console.log(p)
    if (problems.length) process.exit(1)
    console.log("passed")
  }
} catch (error) {
  console.log(`check-texts: ${error.message}`)
  process.exit(1)
}
