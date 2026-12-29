#!/usr/bin/env node
// F1 of gate-convergence-help. `node f1.mjs run [script]` runs the five rows as real processes in temporary Git
// repositories and writes one capture per row; `node f1.mjs check` verifies the captures against the tree.
import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

const here = import.meta.dirname
const root = execFileSync("git", ["-C", here, "rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim()
const shipped = "team-config/agent/skills/review-work/scripts/gate-convergence.mjs"
const script = path.resolve(process.argv[3] ?? path.join(root, shipped))
const out = process.argv[3] ? path.join(tmpdir(), "f1-other-script") : path.join(here, "f1")
const digest = (file) => createHash("sha256").update(readFileSync(file)).digest("hex")
const rows = ["min-happy", "min-edge", "min-regression", "requirement-no-change", "requirement-coverage"]
const PLAN = ".omp/plans/demo.md"

let log = []
const note = (line) => log.push(line)

function gc(args, cwd = tmpdir(), quiet = false) {
  const r = spawnSync(process.execPath, [script, ...args], { encoding: "utf8", cwd })
  if (!quiet) note([`$ gate-convergence.mjs ${args.join(" ")}`, `exit ${r.status}`, "stdout:", r.stdout.trimEnd() || "(empty)", "stderr:", r.stderr.trimEnd() || "(empty)", ""].join("\n"))
  return { status: r.status, stdout: r.stdout, stderr: r.stderr }
}

function repository() {
  const repo = mkdtempSync(path.join(tmpdir(), "gc-f1-"))
  const git = (...args) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8" }).trim()
  git("init", "-q", "-b", "main")
  git("config", "user.email", "qa@test")
  git("config", "user.name", "QA")
  writeFileSync(path.join(repo, ".git/info/exclude"), ".omp/\n")
  const plan = (text) => {
    mkdirSync(path.join(repo, ".omp/plans"), { recursive: true })
    writeFileSync(path.join(repo, PLAN), text)
  }
  plan("# demo\n")
  let n = 0
  const commit = () => {
    writeFileSync(path.join(repo, "a.txt"), `line ${++n}\n`)
    git("add", "a.txt")
    git("commit", "-q", "-m", `commit ${n}`)
  }
  commit()
  return { repo, git, commit, plan, at: ["--repo", repo, "--plan", PLAN], ledger: path.join(repo, ".omp/team-config/ledger.jsonl") }
}

const files = (repo) =>
  readdirSync(repo, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => path.join(e.parentPath, e.name))
    .sort()
    .map((file) => `${digest(file).slice(0, 16)}  ${path.relative(repo, file)}`)
const worktree = (repo) => files(repo).filter((line) => !line.includes("  .git/"))
const ledgerOf = (r) => (existsSync(r.ledger) ? readFileSync(r.ledger, "utf8") : "")
const ok = (r) => {
  assert.equal(r.status, 0, r.stderr)
  return r
}

// Brings a fresh repository into the state in which COMMAND succeeds, and returns the value of each option there.
function prepare(command) {
  const r = repository()
  const q = (...args) => gc(args, undefined, true)
  const v = { repo: r.repo, plan: PLAN, lane: "F3", sha: "HEAD", by: "owner", reason: "because", row: "R1" }
  if (command === "retier") r.plan("# demo\n\n## Merge gate\n\n- Risk tier: internal-tooling\n- Mandatory class: none\n")
  if (command !== "baseline") ok(q("baseline", ...r.at, "--sha", "HEAD"))
  const wave = (...args) => q("wave", ...r.at, "--lane", "F3", "--snapshot", ok(q("snapshot", ...r.at, "--lane", "F3")).stdout.split("\n")[0], ...args)
  if (["patch", "delta", "accept", "exempt"].includes(command)) r.commit()
  Object.assign(v, { base: "HEAD~1", head: "HEAD", out: ".omp/team-config/gate-deltas/d1", dir: ".omp/team-config/gate-deltas/d1" })
  if (command === "delta" || command === "accept") {
    ok(q("patch", "--repo", r.repo, "--base", "HEAD~1", "--head", "HEAD", "--out", v.out))
    const reject = { verdict: "REJECT", summary: "no", blockers: [{ area: "x", defect: "d", evidence: "e", change: "c" }] }
    writeFileSync(path.join(r.repo, v.dir, "verdict.json"), JSON.stringify(command === "delta" ? { verdict: "OKAY", summary: "ok" } : reject))
    if (command === "accept") ok(q("delta", ...r.at, "--lane", "F3", "--dir", v.dir, "--row", "R1"))
  }
  if (command === "wave") Object.assign(v, { snapshot: ok(q("snapshot", ...r.at, "--lane", "F3")).stdout.split("\n")[0], outcome: "f3=PASS" })
  if (command === "decide") {
    ok(wave("--outcome", "f3=FAIL", "--blocker", "B1"))
    assert.equal(wave("--outcome", "f3=FAIL", "--blocker", "B2@fix").status, 3)
    v.choice = "continue"
  }
  if (command === "retier") r.plan("# demo\n\n## Merge gate\n\n- Risk tier: product\n- Mandatory class: none\n")
  return { r, v }
}

const usageOf = () => ok(gc(["--help"])).stdout

const run = {
  "min-happy"() {
    const a = gc(["--help"])
    const b = gc(["-h"])
    assert.deepEqual([a.status, a.stderr], [0, ""])
    assert.match(a.stdout, /^Usage: /)
    assert.deepEqual(b, a)
  },
  "min-edge"() {
    const bad = gc(["--help", "--unknown"])
    assert.notEqual(bad.status, 0)
    assert.match(bad.stderr, /--unknown/)
    assert.equal(bad.stdout, "")
    const { r } = prepare("exempt")
    const value = gc(["exempt", ...r.at, "--sha", "HEAD", "--reason=--help"])
    assert.equal(value.status, 0)
    assert.match(value.stdout, /^RECORDED delta_exemption/)
    note(`last ledger event: ${ledgerOf(r).trim().split("\n").at(-1)}`)
    assert.equal(JSON.parse(ledgerOf(r).trim().split("\n").at(-1)).reason, "--help")
  },
  "min-regression"() {
    const r = repository()
    assert.match(ok(gc(["baseline", ...r.at, "--sha", "HEAD"])).stdout, /^BASELINE \w+ recorded/)
    assert.equal(ok(gc(["ready", ...r.at, "--lane", "F2"])).stdout, "READY\n")
    const snap = ok(gc(["snapshot", ...r.at, "--lane", "F2"])).stdout
    assert.match(snap, /\nSNAPSHOT F2 wave 1 /)
    // Both values must arrive: the second one is INCONCLUSIVE, and only it can add the blocker the decision counts.
    const two = gc(["wave", ...r.at, "--lane", "F2", "--snapshot", snap.split("\n")[0], "--outcome", "qa=PASS", "--outcome", "implementation-audit=INCONCLUSIVE"])
    assert.match(two.stdout, /^DECISION: CONTINUE/)
    const last = JSON.parse(ledgerOf(r).trim().split("\n").at(-1))
    note(`recorded outcomes: ${JSON.stringify(last.outcomes)}`)
    assert.deepEqual(last.outcomes, { qa: "PASS", "implementation-audit": "INCONCLUSIVE" })
    const f3 = ok(gc(["snapshot", ...r.at, "--lane", "F3"])).stdout.split("\n")[0]
    const pass = ok(gc(["wave", ...r.at, "--lane", "F3", "--snapshot", f3, "--outcome", "f3=PASS", "--outcome", "verification=PASS"]))
    assert.match(pass.stdout, /^DECISION: PASS/)
  },
  "requirement-no-change"() {
    const usage = usageOf()
    const fresh = repository()
    assert.equal(gc(["baseline", ...fresh.at, "--sha", "HEAD", "--help"]).stdout, usage)
    assert.equal(existsSync(path.join(fresh.repo, ".omp/team-config")), false)
    note(".omp/team-config after baseline --help: absent\n")
    const { r } = prepare("exempt")
    const before = files(r.repo)
    note(["worktree files before:", ...worktree(r.repo), ""].join("\n"))
    const got = gc(["exempt", ...r.at, "--sha", "HEAD", "--reason", "generated", "--help"])
    assert.deepEqual([got.status, got.stdout, got.stderr], [0, usage, ""])
    note(["worktree files after:", ...worktree(r.repo), `all ${before.length} files, .git included, unchanged`].join("\n"))
    assert.deepEqual(files(r.repo), before)
  },
  "requirement-coverage"() {
    const usage = usageOf()
    const entries = usage.split("\n\n")[1].split("\n").slice(1).filter((l) => /^ {2}\S/.test(l))
    assert.equal(entries.length, 10)
    for (const line of entries) {
      const command = line.trim().split(" ")[0]
      const names = [...line.matchAll(/(\[)?--([a-z]+)/g)].filter((m) => m[1] === undefined).map((m) => m[2])
      const call = (left) => {
        const { r, v } = prepare(command)
        const before = ledgerOf(r)
        const res = gc([command, ...names.filter((n) => n !== left).flatMap((n) => [`--${n}`, v[n]])], undefined, true)
        return { res, same: ledgerOf(r) === before }
      }
      const full = call()
      note(`${command} with exactly ${names.map((n) => `--${n}`).join(" ")}: exit ${full.res.status}, ${full.res.stdout.trim().split("\n")[0].replace(tmpdir(), "<tmp>")}`)
      assert.equal(full.res.status, 0, `${command}: ${full.res.stderr}`)
      for (const name of names) {
        const less = call(name)
        note(`  without --${name}: exit ${less.res.status}, ${less.res.stderr.trim().split("\n")[0].replace(tmpdir(), "<tmp>")}`)
        assert.equal(less.res.status, 1, `${command} without --${name} was not refused`)
        assert.equal(less.same, true, `${command} without --${name} wrote to the ledger`)
      }
    }
  },
}

function check() {
  for (const row of rows) {
    const text = readFileSync(path.join(here, "f1", `${row}.txt`), "utf8")
    assert.match(text, new RegExp(`^row: ${row}\n`), row)
    assert.match(text, /\nRESULT: PASS\n$/, row)
    assert.equal(/\nscript sha256: (\w+)\n/.exec(text)?.[1], digest(path.join(root, shipped)), `${row} ran another script`)
    assert.equal(/\nrunner sha256: (\w+)\n/.exec(text)?.[1], digest(import.meta.filename), `${row} ran another runner`)
  }
  console.log(`${rows.length} rows PASS on the script in the tree`)
}

if (process.argv[2] === "check") check()
else {
  mkdirSync(out, { recursive: true })
  const head = execFileSync("git", ["-C", root, "rev-parse", "HEAD"], { encoding: "utf8" }).trim()
  for (const row of rows) {
    log = []
    let result = "PASS"
    try {
      run[row]()
    } catch (error) {
      result = `FAIL ${error.message}`
      process.exitCode = 1
    }
    const top = [`row: ${row}`, `head: ${head}`, `script sha256: ${digest(script)}`, `runner sha256: ${digest(import.meta.filename)}`, `node: ${process.version}`, ""]
    writeFileSync(path.join(out, `${row}.txt`), `${[...top, ...log].join("\n").trimEnd()}\n\nRESULT: ${result}\n`)
    console.log(`${row}: ${result.split("\n")[0]}`)
  }
}
