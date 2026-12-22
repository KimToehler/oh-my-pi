#!/usr/bin/env node
// Check of this change's evidence (tasks 4.1, 4.2 and 5.1): every planned file exists and names its command and exit
// code, the guidance sessions ran on the planned model with exit 0 and had the planned outcome, and the evidence policy
// passes on the directory. facts.sh writes the outcome of a session's three pass conditions from its committed files and
// kept output: `red` needs a miss on the unchanged instructions, `f1` and `guidance` need all three met on the changed ones.
//   node check-evidence.mjs red | f1 | guidance [<evidence directory>] | --selftest
import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const MODEL = "onara cc/claude-opus-5-6"
const EVIDENCE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const REPO = path.resolve(EVIDENCE, "../../../../..")
const POLICY = path.join(REPO, "team-config/agent/skills/review-work/scripts/evidence-policy.mjs")

const SETS = {
  red: {
    files: ["policy.txt", "snapshot.txt", "validator.txt", "ignore.txt", "guidance.md"].map((file) => `red/${file}`),
    sessions: { "red/guidance.md": ["base-1"] },
    outcome: "miss",
    policy: true,
  },
  f1: {
    files: ["min-happy", "min-edge", "min-regression", "req-type-size", "req-total", "req-transcript", "req-snapshot", "req-validator", "req-raw-dir", "req-guidance", "req-ignore"].map((row) => `f1/${row}.md`),
    sessions: { "f1/req-guidance.md": ["head-1", "head-2", "head-3"] },
    outcome: "met",
    policy: true,
  },
  guidance: {
    files: ["f1/req-guidance.md"],
    sessions: { "f1/req-guidance.md": ["head-1", "head-2", "head-3"] },
    outcome: "met",
    policy: false,
  },
}

function read(root, file) {
  try {
    return readFileSync(path.join(root, file), "utf8")
  } catch {
    return ""
  }
}

// The outcomes of the three pass conditions that facts.sh wrote below one session's first line.
function outcomes(body, name) {
  const [, section = ""] = body.split(`session ${name}: `)
  const own = section.split(/^session \S+: /m)[0]
  return ["1", "2", "3"].map((number) => own.match(new RegExp(`^${number} .*: (MET|MISS)\\b`, "m"))?.[1] ?? "no outcome")
}

function problems(set, repo, root) {
  const found = []
  for (const file of set.files) {
    const body = read(root, file)
    if (body.trim() === "") {
      found.push(`${file} is missing or empty`)
      continue
    }
    if (!/^\$ \S/m.test(body)) found.push(`${file} names no command (a line that starts with "$ ")`)
    if (!/exit(?: code)? \d+/.test(body)) found.push(`${file} names no exit code`)
  }
  for (const [file, names] of Object.entries(set.sessions)) {
    for (const name of names) {
      const line = read(root, file).split("\n").find((candidate) => candidate.startsWith(`session ${name}: `))
      if (line === undefined) found.push(`${file} reports no session ${name}`)
      else if (!line.endsWith(`exit code 0, model ${MODEL}`)) found.push(`${file}: session ${name} did not end with exit code 0 on ${MODEL} alone`)
      else {
        const seen = outcomes(read(root, file), name)
        const planned = !seen.includes("no outcome") && (set.outcome === "met" ? !seen.includes("MISS") : seen.includes("MISS"))
        if (!planned) found.push(`${file}: session ${name} has the outcomes ${seen.join(", ")} for conditions 1 to 3, planned is ${set.outcome === "met" ? "MET for all" : "at least one MISS"}`)
      }
    }
  }
  if (!set.policy) return found
  const policy = spawnSync(process.execPath, [POLICY, "check", "--repo", repo, "--dir", root], { encoding: "utf8" })
  if (policy.status !== 0) found.push(`the evidence policy refuses the directory:\n${policy.stdout}${policy.stderr}`)
  return found
}

// One negative fixture per check, each a copy of a good directory with one defect.
function selftest() {
  const repo = mkdtempSync(path.join(tmpdir(), "check-evidence-"))
  const git = (...args) => spawnSync("git", ["-C", repo, ...args], { encoding: "utf8" })
  const facts = (name, ...seen) => `session ${name}: x instructions, exit code 0, model ${MODEL}\n${seen.map((outcome, index) => `${index + 1} condition: ${outcome}\n`).join("")}`
  try {
    git("init", "-q")
    let failed = 0
    const cases = [
      ["a complete directory", () => {}, null],
      ["a missing file", (root) => rmSync(path.join(root, "red/policy.txt")), "red/policy.txt is missing or empty"],
      ["an empty file", (root) => writeFileSync(path.join(root, "red/ignore.txt"), "\n"), "red/ignore.txt is missing or empty"],
      ["no command", (root) => writeFileSync(path.join(root, "red/ignore.txt"), "exit code 1\n"), "red/ignore.txt names no command"],
      ["no exit code", (root) => writeFileSync(path.join(root, "red/ignore.txt"), "$ bun test\n"), "red/ignore.txt names no exit code"],
      ["a missing session", (root) => writeFileSync(path.join(root, "red/guidance.md"), "$ x\nexit code 0\n"), "red/guidance.md reports no session base-1"],
      ["another model", (root) => writeFileSync(path.join(root, "red/guidance.md"), "$ x\nsession base-1: base instructions, exit code 0, model onara other\n"), "session base-1 did not end"],
      ["a failed session", (root) => writeFileSync(path.join(root, "red/guidance.md"), `$ x\nsession base-1: base instructions, exit code 1, model ${MODEL}\n`), "session base-1 did not end"],
      ["old instructions that miss nothing", (root) => writeFileSync(path.join(root, "red/guidance.md"), `$ x\n${facts("base-1", "MET", "MET", "MET")}`), "session base-1 has the outcomes MET, MET, MET"],
      ["an outcome that is not reported", (root) => writeFileSync(path.join(root, "red/guidance.md"), `$ x\n${facts("base-1", "MISS", "MET")}`), "session base-1 has the outcomes MISS, MET, no outcome"],
      ["a refused file", (root) => writeFileSync(path.join(root, "red/run.jsonl"), "{}\n"), "the evidence policy refuses the directory"],
    ]
    for (const [index, [name, spoil, expected]] of cases.entries()) {
      const root = path.join(repo, `case-${index}`)
      mkdirSync(path.join(root, "red"), { recursive: true })
      for (const file of SETS.red.files) writeFileSync(path.join(root, file), "$ bun test\nexit code 1\n")
      writeFileSync(path.join(root, "red/guidance.md"), `$ x\n${facts("base-1", "MISS", "MET", "MISS")}`)
      spoil(root)
      git("add", "-A")
      const found = problems(SETS.red, repo, root)
      const ok = expected === null ? found.length === 0 : found.length === 1 && found[0].includes(expected)
      if (!ok) failed += 1
      console.log(`${ok ? "ok" : "NOT OK"} ${name}${ok ? "" : `: ${JSON.stringify(found)}`}`)
    }
    for (const [index, [name, second, count]] of [
      ["three sessions that meet every condition", ["MET", "MET", "MET"], 0],
      ["one of three sessions misses one condition", ["MET", "MET", "MISS"], 1],
    ].entries()) {
      const root = path.join(repo, `guidance-${index}`)
      mkdirSync(path.join(root, "f1"), { recursive: true })
      writeFileSync(path.join(root, "f1/req-guidance.md"), `$ x\n${facts("head-1", "MET", "MET", "MET")}\n${facts("head-2", ...second)}\n${facts("head-3", "MET", "MET", "MET")}`)
      const found = problems(SETS.guidance, repo, root)
      const ok = found.length === count && found.every((finding) => finding.includes("session head-2 has the outcomes"))
      if (!ok) failed += 1
      console.log(`${ok ? "ok" : "NOT OK"} ${name}${ok ? "" : `: ${JSON.stringify(found)}`}`)
    }
    return failed
  } finally {
    rmSync(repo, { recursive: true, force: true })
  }
}

const mode = process.argv[2]
if (mode === "--selftest") {
  process.exitCode = selftest() === 0 ? 0 : 1
} else if (Object.hasOwn(SETS, mode)) {
  const found = problems(SETS[mode], REPO, mode === "guidance" && process.argv[3] ? path.resolve(process.argv[3]) : EVIDENCE)
  console.log(found.length === 0 ? `${mode} evidence complete` : found.join("\n"))
  process.exitCode = found.length === 0 ? 0 : 1
} else {
  console.error("usage: check-evidence.mjs red | f1 | guidance [<evidence directory>] | --selftest")
  process.exitCode = 2
}
