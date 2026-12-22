#!/usr/bin/env node
// Task 4.2: the delivered instruction text states the evidence policy, with the types and limits the scripts enforce,
// and the claims it replaces are gone. A check of text only: whether a session follows it is judged in F1.
//   node check-text.mjs <repo root> | --selftest
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import * as layout from "../../../../../../team-config/agent/skills/review-work/scripts/gate-layout.mjs"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const REPO = path.resolve(HERE, "../../../../../..")
const TYPES = [...layout.EVIDENCE_TEXT_EXTENSIONS, ...layout.EVIDENCE_IMAGE_EXTENSIONS].join(" ")
const LIMITS = [`${layout.MAX_EVIDENCE_TEXT_BYTES / 1024} KiB`, `${layout.MAX_EVIDENCE_IMAGE_BYTES / 1024} KiB`, `${layout.MAX_EVIDENCE_FILES} files`, `${layout.MAX_EVIDENCE_TOTAL_BYTES / 1024 ** 2} MiB`]
const REFERENCES = "team-config/agent/skills/review-work/references"
// `has`: one paragraph (or list item) holds all of these. `not`: the file holds none of these.
const RULES = {
  [`${REFERENCES}/phase-1-qa.md`]: { has: [["the command, its exit code and the output lines", "raw-dir --repo", "never cited as proof", "rule://ui-automation-credentials", "check --repo", "session transcripts", ...LIMITS]] },
  [`${REFERENCES}/fix-waves.md`]: { has: [["GC snapshot --lane F2", "the evidence policy does not admit", "remove them from the branch"], [`\`${TYPES}\``, "git add -f"]], not: ["That path is addable, except"] },
  [`${REFERENCES}/phase-5-record.md`]: { has: [["judges every tracked file below the record's evidence directory", "field `evidence`", "an override does not accept"]], not: ["only `evidence/gate/**`", "keeps `.omp/team-config/evidence/gate/**`"] },
  [`${REFERENCES}/change-verification.md`]: { has: [["Retain the relevant outputs", "excerpts in the committed report", "raw-dir"]] },
  "team-config/agent/rules/evidence-discipline.md": { has: [["the command, its exit code and the lines that decide the verdict", "raw-dir --repo", "never cite a path there as proof", "check --repo", "rule://ui-automation-credentials"]] },
  "team-config/README.md": { has: [[`\`${TYPES}\``], LIMITS, ["evidence/raw/<slug>/", "never committed"]], not: ["Only `evidence/gate/**`"] },
}

function problems(root) {
  const found = []
  for (const [file, { has, not = [] }] of Object.entries(RULES)) {
    const text = readFileSync(path.join(root, file), "utf8")
    // A list item is a paragraph of its own; wrapped lines are joined.
    const paragraphs = text.split(/\n\s*\n|\n(?=\s*(?:[-*]|\d+\.) )/).map((paragraph) => paragraph.replace(/\s+/g, " "))
    for (const parts of has) {
      if (!paragraphs.some((paragraph) => parts.every((part) => paragraph.includes(part)))) found.push(`${file}: no paragraph states ${parts.map((part) => JSON.stringify(part)).join(", ")}`)
    }
    for (const part of not) if (text.includes(part)) found.push(`${file}: still says ${JSON.stringify(part)}`)
  }
  return found
}

// Takes every required phrase out of the current text and puts every replaced claim back in, one at a time.
function selftest() {
  const root = mkdtempSync(path.join(tmpdir(), "check-text-"))
  let failed = problems(REPO).length
  let cases = 0
  try {
    const source = Object.fromEntries(Object.keys(RULES).map((file) => [file, readFileSync(path.join(REPO, file), "utf8")]))
    const put = (file, text) => {
      mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
      writeFileSync(path.join(root, file), text)
    }
    for (const [file, text] of Object.entries(source)) put(file, text)
    for (const [file, { has, not = [] }] of Object.entries(RULES)) {
      const spoiled = [
        ...has.flat().map((part) => source[file].replace(new RegExp(part.split(" ").map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+"), "g"), "")),
        ...not.map((part) => `${source[file]}\n${part}\n`),
      ]
      for (const text of spoiled) {
        put(file, text)
        cases += 1
        if (!problems(root).some((line) => line.startsWith(`${file}: `))) {
          failed += 1
          console.log(`NOT OK a defect in ${file} was not found`)
        }
      }
      put(file, source[file])
    }
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
  console.log(`${cases} negative cases, ${failed} failed`)
  return failed
}

const [target] = process.argv.slice(2)
if (target === undefined) {
  console.error("usage: check-text.mjs <repo root> | --selftest")
  process.exitCode = 2
} else if (target === "--selftest") {
  process.exitCode = selftest() === 0 ? 0 : 1
} else {
  const found = problems(path.resolve(target))
  console.log(found.length === 0 ? "instruction text states the evidence policy" : found.join("\n"))
  process.exitCode = found.length === 0 ? 0 : 1
}
