#!/usr/bin/env node
// F1 of gate-convergence-help-values. `run` drives the script in the tree as real processes and writes one capture
// per row, `check` verifies the captures against the tree, `selftest` shows that `check` refuses broken captures.
import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

const here = import.meta.dirname
const root = execFileSync("git", ["-C", here, "rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim()
const script = path.join(root, "team-config/agent/skills/review-work/scripts/gate-convergence.mjs")
const captures = path.join(here, "f1")
const digest = (file) => createHash("sha256").update(readFileSync(file)).digest("hex")
const PLAN = ".omp/plans/demo.md"
const AT = `--repo <repo> --plan ${PLAN}`

// The calls each capture has to hold, in this order.
const CALLS = {
  "min-happy": ["--help", "-h"],
  "min-edge": ["--help --repo", "--help --repo --plan x", "--help=x"],
  "min-regression": [`baseline ${AT} --sha HEAD`, "baseline --repo"],
  "requirement-help": [
    "--help",
    "-h",
    `baseline ${AT} --sha HEAD --help`,
    "--help --unknown",
    "--help --repo",
    "--help --repo --plan x",
    "--help=x",
    `baseline ${AT} --sha HEAD`,
    `exempt ${AT} --sha HEAD --reason generated --help`,
  ],
}

let log = []
const note = (line) => log.push(line)
const block = (command, { status, stdout, stderr }) =>
  [`$ gate-convergence.mjs ${command}`, `exit ${status}`, "stdout:", stdout.trimEnd() || "(empty)", "stderr:", stderr.trimEnd() || "(empty)", ""].join("\n")

function gc(args, repo) {
  const r = spawnSync(process.execPath, [script, ...args], { encoding: "utf8", cwd: tmpdir() })
  const text = block(args.join(" "), r)
  note(repo ? text.replaceAll(repo, "<repo>") : text)
  return { status: r.status, stdout: r.stdout, stderr: r.stderr }
}

function repository() {
  const repo = mkdtempSync(path.join(tmpdir(), "gc-f1-"))
  const git = (...args) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8" })
  git("init", "-q", "-b", "main")
  git("config", "user.email", "qa@test")
  git("config", "user.name", "QA")
  writeFileSync(path.join(repo, ".git/info/exclude"), ".omp/\n")
  mkdirSync(path.join(repo, ".omp/plans"), { recursive: true })
  writeFileSync(path.join(repo, PLAN), "# demo\n")
  const commit = (text) => {
    writeFileSync(path.join(repo, "a.txt"), text)
    git("add", "a.txt")
    git("commit", "-q", "-m", "change a")
  }
  commit("one\n")
  return { repo, commit, at: ["--repo", repo, "--plan", PLAN] }
}

const files = (repo) =>
  readdirSync(repo, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => path.join(e.parentPath, e.name))
    .sort()
    .map((file) => `${digest(file)}  ${path.relative(repo, file)}`)

function helpAlone() {
  const usage = gc(["--help"])
  assert.deepEqual([usage.status, usage.stderr], [0, ""])
  assert.match(usage.stdout, /^Usage: /)
  assert.deepEqual(gc(["-h"]), usage)
  return usage
}

function refused(args, option) {
  const r = gc(args)
  assert.notEqual(r.status, 0)
  assert.ok(r.stderr.includes(option), `stderr does not name ${option}`)
  assert.equal(r.stdout, "")
}

function malformed() {
  refused(["--help", "--repo"], "--repo")
  refused(["--help", "--repo", "--plan", "x"], "--repo")
  refused(["--help=x"], "--help")
}

const run = {
  "min-happy": helpAlone,
  "min-edge": malformed,
  "min-regression"() {
    const r = repository()
    const got = gc(["baseline", ...r.at, "--sha", "HEAD"], r.repo)
    assert.equal(got.status, 0)
    assert.match(got.stdout, /^BASELINE \w+ recorded/)
    refused(["baseline", "--repo"], "--repo")
  },
  "requirement-help"() {
    const usage = helpAlone()
    const r = repository()
    assert.deepEqual(gc(["baseline", ...r.at, "--sha", "HEAD", "--help"], r.repo), usage)
    assert.equal(existsSync(path.join(r.repo, ".omp/team-config")), false)
    note(".omp/team-config after baseline --help: absent\n")
    refused(["--help", "--unknown"], "--unknown")
    malformed()
    assert.equal(gc(["baseline", ...r.at, "--sha", "HEAD"], r.repo).status, 0)
    r.commit("two\n")
    const before = files(r.repo)
    assert.ok(before.some((line) => line.endsWith(".omp/team-config/ledger.jsonl")), "no ledger to protect")
    assert.deepEqual(gc(["exempt", ...r.at, "--sha", "HEAD", "--reason", "generated", "--help"], r.repo), usage)
    assert.deepEqual(files(r.repo), before)
    note(`all ${before.length} files byte-identical after exempt --help, .git and the ledger included:`)
    note(before.filter((line) => !line.includes("  .git/")).join("\n"))
  },
}

const render = (row, lines, result) =>
  `${[`row: ${row}`, `script sha256: ${digest(script)}`, `runner sha256: ${digest(import.meta.filename)}`, `node: ${process.version}`, "", ...lines].join("\n").trimEnd()}\n\nRESULT: ${result}\n`

function check(dir) {
  for (const [row, calls] of Object.entries(CALLS)) {
    const text = readFileSync(path.join(dir, `${row}.txt`), "utf8")
    assert.ok(text.startsWith(`row: ${row}\n`), `${row}: another row`)
    assert.ok(text.endsWith("\nRESULT: PASS\n"), `${row}: not PASS`)
    assert.equal(/\nscript sha256: (\w+)\n/.exec(text)?.[1], digest(script), `${row}: another script`)
    assert.equal(/\nrunner sha256: (\w+)\n/.exec(text)?.[1], digest(import.meta.filename), `${row}: another runner`)
    const blocks = text.split("\n$ gate-convergence.mjs ").slice(1)
    assert.deepEqual(blocks.map((b) => b.split("\n")[0]), calls, `${row}: other calls`)
    for (const b of blocks) assert.match(b, /^.*\nexit \d+\nstdout:\n[^]+?\nstderr:\n./, `${row}: incomplete capture`)
  }
}

function selftest() {
  const dir = mkdtempSync(path.join(tmpdir(), "gc-f1-selftest-"))
  const file = path.join(dir, "min-edge.txt")
  const good = {}
  for (const [row, calls] of Object.entries(CALLS)) {
    good[row] = render(row, calls.map((c) => block(c, { status: 1, stdout: "", stderr: "x" })), "PASS")
    writeFileSync(path.join(dir, `${row}.txt`), good[row])
  }
  check(dir)
  const edits = {
    "a FAIL result": [/RESULT: PASS/, "RESULT: FAIL x", /not PASS/],
    "another script digest": [/script sha256: \w+/, "script sha256: 0", /another script/],
    "another runner digest": [/runner sha256: \w+/, "runner sha256: 0", /another runner/],
    "another row's capture": [/row: min-edge/, "row: min-happy", /another row/],
    "a missing call": [/\$ gate-convergence\.mjs --help=x\n/, "", /other calls/],
    "a missing exit code": [/exit 1\n/, "", /incomplete capture/],
    "a missing stdout": [/stdout:\n\(empty\)\n/, "", /incomplete capture/],
    "a missing stderr": [/stderr:\nx\n/, "", /incomplete capture/],
  }
  for (const [name, [from, to, error]] of Object.entries(edits)) {
    const broken = good["min-edge"].replace(from, to)
    assert.notEqual(broken, good["min-edge"], name)
    writeFileSync(file, broken)
    assert.throws(() => check(dir), error, name)
    console.log(`refused: ${name}`)
  }
  rmSync(file)
  assert.throws(() => check(dir), /ENOENT/)
  console.log("refused: a missing row")
  rmSync(dir, { recursive: true })
}

const mode = process.argv[2]
if (mode === "selftest") selftest()
else if (mode === "check") {
  check(captures)
  console.log(`${Object.keys(CALLS).length} rows PASS on the script in the tree`)
} else if (mode === "run") {
  mkdirSync(captures, { recursive: true })
  for (const row of Object.keys(CALLS)) {
    log = []
    let result = "PASS"
    try {
      run[row]()
    } catch (error) {
      result = `FAIL ${error.message}`
      process.exitCode = 1
    }
    writeFileSync(path.join(captures, `${row}.txt`), render(row, log, result))
    console.log(`${row}: ${result.split("\n")[0]}`)
  }
} else {
  console.error("usage: f1.mjs run|check|selftest")
  process.exitCode = 2
}
