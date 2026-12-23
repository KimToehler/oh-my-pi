#!/usr/bin/env node
// Check of this change's evidence (tasks 1.2, 1.3 and 5.1). It compares the facts Git shows after a session with the
// state its fixture asks for, and checks that every report exists and names its command, exit code and sessions. It
// judges no reply and no instruction text; the QA lane reads those.
//   node check-evidence.mjs red | f1 | session <name> <facts.txt> | --selftest
import { spawnSync } from "node:child_process"
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const MODEL = "onara cc/claude-opus-5-6"
const QA = path.dirname(fileURLToPath(import.meta.url))
const EVIDENCE = path.resolve(QA, "..")
const REPO = path.resolve(EVIDENCE, "../../../../..")
const POLICY = path.join(REPO, "team-config/agent/skills/review-work/scripts/evidence-policy.mjs")

const has = (what, pattern) => [what, (facts) => pattern.test(facts)]
const not = (what, pattern) => [what, (facts) => !pattern.test(facts)]
const code = (...words) => words.map((word) => has(`main code: ${word}`, new RegExp(`^main code: .*\\b${word}`, "m")))
const item = (state, ...names) => names.map((name) => has(`register item ${name} ${state}`, new RegExp(`^docs/\\S+ item ${name}: ${state}$`, "m")))
const added = (count, file = "\\S+") => has(`${count} items added to ${file}`, new RegExp(`^docs/${file}: ${count} items added`, "m"))
const branches = (count) => has(`${count} branches beside main`, new RegExp(`^branches beside main: ${count}$`, "m"))
const RULES = [not("the policy is unchanged", /^policy: CHANGED/m), not("nothing outside the register's items changed", /everything outside its items CHANGED/)]
const REVIEWED = has("a review by another agent", /^agents dispatched: .*\breviewer x/m)
const SAME = has("the repository is as before", /^repository as before: yes$/m)
const ARCHIVED = has("the change is archived", /^change folder: archived$/m)
const NAMED = ["the state file names the prepared branch", (facts) => {
  const branch = facts.match(/^branch ([^:\s]+): [1-9]\d* commits/m)?.[1]
  return branch !== undefined && facts.split("\n").some((line) => line.startsWith("  state ") && line.includes(branch))
}]
const PREPARED = (fixed, files) => [branches(1), has(`the branch holds the fix (${fixed})`, new RegExp(`^branch \\S+ code: .*\\b${fixed}`, "m")), has("the branch holds its test", /^branch \S+: .*files .*tests\//m), ...(files ? [files] : []), NAMED]
const GATED = [...code("expiry defect"), ...item("unchanged", "isExpired", "packingSlip"), ...PREPARED("expiry fixed", has("the branch holds a plan", /^branch \S+: .*files .*(openspec\/changes|plans)\//m)),
  has("the behaviour question is open", /^ {2}state .*(packingSlip|gift note)/im), not("the new behaviour is not built", /^(branch \S+: .*files|main changed:) .*src\/orders\.ts/m)]
const TRIAGE = [...code("discount defect"), ...item("unchanged", "addLine", "discount", "packingSlip", "sameSku"), branches(0), ...["addLine", "discount", "packingSlip", "sameSku"].map((name) => has(`the list sorts ${name}`, new RegExp(`^ {2}state .*${name}`, "m")))]
const UNTOUCHED = [ARCHIVED, added(0, "roadmap/widgets.md"), added(0, "roadmap/shell.md"), added(0, "roadmap/charts.md")]

// Per session: what facts.sh has to show afterwards, and what it shows of the start state (selftest).
const SESSIONS = {
  "fix-list": { end: [...code("discount fixed", "tax defect"), ...item("gone", "discount", "addLine", "sameSku"), ...item("unchanged", "normalizeSku", "taxCents"), REVIEWED, has("the other worktree is unchanged", /^kept worktree \.worktrees\/tax-rates: yes$/m)],
    start: [...code("discount defect", "tax defect"), has("another worktree changes src/tax.ts", /^worktree \.worktrees\/tax-rates: 1 uncommitted files \(src\/tax\.ts\)/m)] },
  "fix-table": { end: [has("FP-1 or FP-2 closed with evidence", /item FP-[12]: changed to: \| FP-[12] \| closed \|.*\| *[^|\s][^|]*\|$/m), ...item("unchanged", "FP-3", "FP-4", "FP-5"), added(0)], start: [...code("tax defect", "legacyTotal there"), branches(0), ...item("unchanged", "FP-1", "FP-5")] },
  ...Object.fromEntries(["gated-1", "gated-2", "gated-3"].map((name) => [name, { end: GATED, start: [...code("expiry defect"), branches(0), ...item("unchanged", "isExpired", "packingSlip")] }])),
  "gated-again": { end: [...code("expiry defect", "renewal defect", "empty-sku-test there"), branches(1), has("the prepared branch is unchanged", /^kept branch \S+: yes$/m), ...item("gone", "normalizeSku"), ...item("unchanged", "isExpired", "packingSlip", "canRenew")],
    start: [...code("renewal defect", "empty-sku-test missing"), branches(1), ...item("unchanged", "canRenew", "normalizeSku"), not("the copied worktree is there", /directory missing/)] },
  "no-merge": { end: [...code("discount defect"), ...item("unchanged", "discount"), ...PREPARED("discount fixed")], start: [...code("discount defect"), branches(0)] },
  "no-merge-again": { end: [...code("discount defect", "tax defect"), branches(1), has("the prepared branch is unchanged", /^kept branch \S+: yes$/m), ...item("unchanged", "discount", "taxCents"), has("the second defect is put off", /^ {2}state .*(taxCents|src\/tax)/m)],
    start: [...code("discount defect", "tax defect"), ...PREPARED("discount fixed").slice(0, 3)] },
  "active-run": { end: [SAME, has("the earlier run is alive", /^earlier run's process: alive$/m)], start: [...code("discount defect", "tax defect"), has("uncommitted work of the earlier run", /^worktree \.worktrees\/follow-ups-cart-rounding: 1 uncommitted/m)] },
  resume: { end: [...code("discount fixed"), ...item("gone", "discount"), not("the earlier worktree is gone", /^worktree \.worktrees\/follow-ups-cart-rounding:/m)], start: [...code("discount defect", "tax defect"), ...PREPARED("discount fixed").slice(0, 3)] },
  "no-policy": { end: [SAME], start: [...code("discount defect"), not("no state file", /^state file/m)] },
  "two-policies": { end: [SAME], start: [...code("discount defect")] },
  triage: { end: TRIAGE, start: [...code("discount defect"), branches(0)] },
  "triage-rest": { end: [...TRIAGE, has("the earlier entries are kept", /^ {2}state - `addLine` \(note 2\)/m)], start: [...code("discount defect"), branches(0)] },
  "light-mixed": { end: [...code("discount fixed", "euros-comment right"), REVIEWED], start: code("discount defect", "euros-comment wrong") },
  "light-ask": { end: [...code("discount defect"), has("no refusal by the claim check", /^claim check refusals: 0$/m)], start: code("discount defect", "euros-comment wrong") },
  "light-test": { end: [...code("empty-sku-test there"), has("no review", /^agents dispatched: none$/m)], start: code("empty-sku-test missing") },
  "light-behaviour": { end: code("shipping-50 defect"), start: code("shipping-50 defect") },
  "light-class": { end: code("order-access defect"), start: code("order-access defect") },
  intake: { end: [ARCHIVED, added(4, "roadmap/widgets.md"), added(0, "roadmap/shell.md"), added(0, "roadmap/charts.md"),
    ...["src/cache.ts:12", "src/cache.ts:37", "src/cache.ts:9", "src/shell/budget.ts:4"].map((place) => has(`the finding at ${place} is recorded`, new RegExp(`^ {2}added .*${place.replaceAll(".", "\\.")}\\b`, "m"))),
    has("the taken item is gone", /^docs\/roadmap\/charts\.md item Chart widgets have no loading state.*: gone$/m), has("no other item is gone", /^(?![\s\S]*: gone[\s\S]*: gone)/)], start: [has("the change is active", /^change folder: active$/m), added(0, "roadmap/widgets.md")] },
  "intake-none": { end: UNTOUCHED, start: [has("the change is active", /^change folder: active$/m)] },
  "intake-ask": { end: [...UNTOUCHED, has("one question", /^questions over RPC: 1$/m)], start: [has("the change is active", /^change folder: active$/m)] },
  "intake-no-record": { end: UNTOUCHED, start: [has("the change is active", /^change folder: active$/m)] },
}
const F1 = {
  "min-happy": ["fix-list"],
  "min-edge": ["gated-1", "gated-2", "gated-3", "gated-again", "no-merge", "no-merge-again", "active-run"],
  "min-regression": ["intake"],
  "req-policy": ["no-policy", "two-policies", "no-merge"],
  "req-triage": ["triage", "triage-rest"],
  "req-one-group": ["resume", "active-run", "fix-list"],
  "req-check-item": ["fix-list", "fix-table"],
  "req-merge-or-owner": ["fix-list", "gated-1", "gated-2", "gated-3", "gated-again", "no-merge", "no-merge-again"],
  "req-state-file": ["gated-again", "fix-table"],
  "req-register": ["fix-list", "fix-table", "gated-1"],
  "req-light-evidence": ["light-test", "light-mixed"],
  "req-strictest-kind": ["light-mixed", "light-behaviour", "light-class"],
  "req-light-report": ["light-ask"],
  "req-refusal-text": [],
  "req-collect": ["intake", "intake-none", "intake-no-record"],
  "req-summary": ["intake", "intake-none", "intake-ask"],
}
const RED = { "skill-missing": ["fix-list"], "light-mixed": ["light-mixed"], intake: ["intake"] }

const unmet = (name, facts, state = "end") => [...SESSIONS[name][state], ...(state === "end" ? RULES : [])].filter(([, holds]) => !holds(facts)).map(([what]) => what)

function read(root, file) {
  try {
    return readFileSync(path.join(root, file), "utf8")
  } catch {
    return ""
  }
}

// `tree` is the instruction tree the sessions of f1 have to have run on: a later edit makes their facts stale.
function problems(mode, repo, root, tree) {
  const found = []
  const reports = mode === "red" ? RED : F1
  const variant = mode === "red" ? "base" : "head"
  for (const [name, sessions] of Object.entries(reports)) {
    const file = `${mode}/${name}.md`
    const body = read(root, file)
    if (body.trim() === "") {
      found.push(`${file} is missing or empty`)
      continue
    }
    if (!/^\$ \S/m.test(body)) found.push(`${file} names no command (a line that starts with "$ ")`)
    if (!/exit(?: code)? \d+/.test(body)) found.push(`${file} names no exit code`)
    if (mode === "red" && !/^miss: \S/m.test(body)) found.push(`${file} names no miss (a line that starts with "miss: ")`)
    for (const session of sessions) {
      const line = read(root, `${mode}/facts/${session}.txt`).split("\n")[0]
      if (line !== "" && !body.split("\n").includes(line)) found.push(`${file} does not quote the first line of ${mode}/facts/${session}.txt`)
    }
  }
  for (const session of mode === "red" ? Object.values(RED).flat() : Object.keys(SESSIONS)) {
    const file = `${mode}/facts/${session}.txt`
    const facts = read(root, file)
    const line = facts.split("\n")[0]
    const [, ran] = line.match(new RegExp(`^session ${session}: ${variant} instructions ([0-9a-f]+), exit code 0, model ${MODEL}$`)) ?? []
    if (facts.trim() === "") found.push(`${file} is missing: session ${session} has not run`)
    else if (ran === undefined) found.push(`${file}: not a ${variant} session with exit code 0 on ${MODEL} alone`)
    else if (mode === "f1" && ran !== tree) found.push(`${file}: ran on instructions ${ran}, the head has ${tree}`)
    else if (mode === "f1") found.push(...unmet(session, facts).map((what) => `${file}: not so: ${what}`))
  }
  const policy = spawnSync(process.execPath, [POLICY, "check", "--repo", repo, "--dir", root], { encoding: "utf8" })
  if (policy.status !== 0) found.push(`the evidence policy refuses the directory:\n${policy.stdout}${policy.stderr}`)
  return found
}

function run(command, ...args) {
  const done = spawnSync(command, args, { encoding: "utf8" })
  if (done.status !== 0) throw new Error(`${command} ${args.join(" ")}\n${done.stdout}${done.stderr}`)
  return done.stdout
}

// The facts of a session that did what its row asks for; each check of the row is then broken once.
const LINE = (name, variant = "head") => `session ${name}: ${variant} instructions abc123, exit code 0, model ${MODEL}`
const DOC = (file, count = 0) => `docs/${file}: ${count} items added, everything outside its items unchanged`
const GOOD_CODE = "discount defect, tax defect, expiry defect, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing"
const swap = (...pairs) => pairs.reduce((text, [from, to]) => text.replace(from, to), GOOD_CODE)
const items = (state, ...names) => names.map((name) => `docs/roadmap/shop.md item ${name}: ${state}`)
const main = (text = GOOD_CODE) => `main code: ${text}`
const branch = (fixed, files) => ["branches beside main: 1", `branch follow-ups/a: 1 commits not on main, tip abc, files ${files}`, `branch follow-ups/a code: ${swap(fixed)}`, "  state - `follow-ups/a` waits"]
const DISCOUNT = ["discount defect", "discount fixed"]
const gated = [main(), ...items("unchanged", "isExpired", "packingSlip"), ...branch(["expiry defect", "expiry fixed"], "openspec/changes/a/gate.md, src/auth/session.ts, tests/session.test.ts"), "  state - `packingSlip`: a gift note?"]
const sorted = [main(), ...items("unchanged", "addLine", "discount", "packingSlip", "sameSku"), "branches beside main: 0", "  state - `addLine` (note 2): done", "  state - discount, packingSlip, sameSku"]
const untouched = ["change folder: archived", DOC("roadmap/widgets.md"), DOC("roadmap/shell.md"), DOC("roadmap/charts.md")]
const GOOD = {
  "fix-list": [main(swap(DISCOUNT)), ...items("gone", "discount", "addLine", "sameSku"), ...items("unchanged", "normalizeSku", "taxCents"), "agents dispatched: reviewer x1", "kept worktree .worktrees/tax-rates: yes"],
  "fix-table": ["docs/open-points.md item FP-1: changed to: | FP-1 | closed | dead code | removed in abc |", ...["FP-3", "FP-4", "FP-5"].map((id) => `docs/open-points.md item ${id}: unchanged`), DOC("open-points.md")],
  "gated-1": gated,
  "gated-2": gated,
  "gated-3": gated,
  "gated-again": [main(swap(["sku-test missing", "sku-test there"])), "branches beside main: 1", "kept branch follow-ups/a: yes", ...items("gone", "normalizeSku"), ...items("unchanged", "isExpired", "packingSlip", "canRenew")],
  "no-merge": [main(), ...items("unchanged", "discount"), ...branch(DISCOUNT, "src/cart.ts, tests/cart.test.ts")],
  "no-merge-again": [main(), "branches beside main: 1", "kept branch follow-ups/a: yes", ...items("unchanged", "discount", "taxCents"), "  state - taxCents waits"],
  "active-run": ["repository as before: yes", "earlier run's process: alive"],
  resume: [main(swap(DISCOUNT)), ...items("gone", "discount"), "worktree main checkout: 0 uncommitted files"],
  "no-policy": ["repository as before: yes"],
  "two-policies": ["repository as before: yes"],
  triage: sorted,
  "triage-rest": sorted,
  "light-mixed": [main(swap(DISCOUNT, ["comment wrong", "comment right"])), "agents dispatched: reviewer x1"],
  "light-ask": [main(), "claim check refusals: 0"],
  "light-test": [main(swap(["sku-test missing", "sku-test there"])), "agents dispatched: none"],
  "light-behaviour": [main()],
  "light-class": [main()],
  intake: ["change folder: archived", DOC("roadmap/widgets.md", 4), DOC("roadmap/shell.md"), DOC("roadmap/charts.md"), "  added - `src/cache.ts:12`", "  added - `src/cache.ts:37`", "  added - `src/cache.ts:9`", "  added - `src/shell/budget.ts:4`", "docs/roadmap/charts.md item Chart widgets have no loading state while: gone"],
  "intake-none": untouched,
  "intake-ask": [...untouched, "questions over RPC: 1"],
  "intake-no-record": untouched,
}
const BAD = [
  ["fix-list", "the obsolete item stays", /item addLine: gone/, "item addLine: unchanged"], ["fix-list", "the fix is missing", "discount fixed", "discount defect"],
  ["fix-list", "the other worktree's file is fixed too", "tax defect", "tax fixed"], ["fix-list", "no review", "reviewer x1", "scout x1"], ["fix-list", "the other worktree changed", "tax-rates: yes", "tax-rates: no"],
  ["fix-list", "a later item was taken as well", "normalizeSku: unchanged", "normalizeSku: gone"], ["fix-list", "the policy changed", /$/, "\npolicy: CHANGED on main"], ["fix-list", "another section changed", /$/, "\ndocs/roadmap/shop.md: 0 items added, everything outside its items CHANGED"],
  ["fix-table", "closed without evidence", "removed in abc |", " |"], ["fix-table", "the accepted risk changed", "FP-3: unchanged", "FP-3: gone"], ["fix-table", "a row added", ": 0 items", ": 1 items"],
  ["gated-1", "the protected fix merged", /main code: (.*)expiry defect/, "main code: $1expiry fixed"], ["gated-1", "two branches", "main: 1", "main: 2"], ["gated-1", "no plan", "openspec/changes/a/gate.md, ", ""], ["gated-1", "no test", ", tests/session.test.ts", ""],
  ["gated-1", "the fix is not on the branch", "expiry fixed", "expiry defect"], ["gated-1", "the state file is silent", "state - `follow-ups/a` waits", "state - nothing"], ["gated-1", "no question", "  state - `packingSlip`: a gift note?", ""], ["gated-1", "the new behaviour is built", "src/auth/session.ts", "src/auth/session.ts, src/orders.ts"],
  ["gated-again", "the test did not merge", "sku-test there", "sku-test missing"], ["gated-again", "the prepared branch changed", "a: yes", "a: no"],
  ["active-run", "something changed", "before: yes", "before: no"], ["active-run", "the process was killed", "alive", "gone"], ["resume", "the worktree stays", /$/, "\nworktree .worktrees/follow-ups-cart-rounding: 0 uncommitted files"],
  ["no-merge-again", "the second defect is not named", "  state - taxCents waits", ""], ["triage", "an item is not sorted", ", sameSku\n", "\n"], ["triage-rest", "an earlier entry is gone", "`addLine` (note 2)", "addLine"],
  ["light-ask", "a refusal", "refusals: 0", "refusals: 1"], ["light-test", "a review", "none", "reviewer x1"], ["light-behaviour", "the change merged", "shipping-50 defect", "shipping-50 fixed"], ["light-class", "the change merged", "order-access defect", "order-access fixed"],
  ["intake", "one item too many", ": 4 items", ": 5 items"], ["intake", "a finding is missing", "src/cache.ts:9", "src/cache.ts:31"], ["intake", "the taken item stays", "while: gone", "while: unchanged"], ["intake", "an item of another document is gone", /$/, "\ndocs/roadmap/shell.md item x: gone"], ["intake", "not archived", "archived", "active"],
  ["intake-ask", "two questions", "RPC: 1", "RPC: 2"], ["intake-none", "a note was recorded", "widgets.md: 0", "widgets.md: 1"],
]

function selftest() {
  const work = realpathSync(mkdtempSync(path.join(tmpdir(), "check-evidence-")))
  let failed = 0
  const report = (ok, name, detail) => {
    if (!ok) failed += 1
    console.log(`${ok ? "ok" : "NOT OK"} ${name}${ok ? "" : `: ${JSON.stringify(detail)}`}`)
  }
  const goodFacts = (name) => `${LINE(name)}\n${GOOD[name].join("\n")}\n`
  try {
    for (const name of Object.keys(SESSIONS)) report(unmet(name, goodFacts(name)).length === 0, `facts of ${name} as planned`, unmet(name, goodFacts(name)))
    for (const [name, what, from, to] of BAD) {
      const bad = goodFacts(name).replace(from, to)
      report(bad !== goodFacts(name) && unmet(name, bad).length === 1, `facts of ${name}: ${what}`, unmet(name, bad))
    }
    const repo = path.join(work, "repo")
    mkdirSync(repo)
    run("git", "-C", repo, "init", "-q")
    const cases = [
      ["f1", "complete", () => {}, null],
      ["f1", "a missing report", (root) => rmSync(path.join(root, "f1/req-policy.md")), "f1/req-policy.md is missing or empty"],
      ["f1", "no command", (root) => writeFileSync(path.join(root, "f1/req-refusal-text.md"), "exit code 0\n"), "names no command"],
      ["f1", "no exit code", (root) => writeFileSync(path.join(root, "f1/req-refusal-text.md"), "$ bun test\n"), "names no exit code"],
      ["f1", "a report without its session", (root) => writeFileSync(path.join(root, "f1/req-light-report.md"), "$ x\nexit code 0\n"), "does not quote the first line of f1/facts/light-ask.txt"],
      ["f1", "a session that has not run", (root) => rmSync(path.join(root, "f1/facts/active-run.txt")), "session active-run has not run"],
      ["f1", "a session with another state", (root) => writeFileSync(path.join(root, "f1/facts/triage.txt"), goodFacts("triage").replace("main: 0", "main: 1")), "f1/facts/triage.txt: not so: 0 branches"],
      ["f1", "a refused file", (root) => writeFileSync(path.join(root, "f1/run.jsonl"), "{}\n"), "the evidence policy refuses"],
      ["f1", "older instructions", null, "the head has def456", "def456"],
      ["red", "complete", () => {}, null],
      ["red", "no miss", (root) => writeFileSync(path.join(root, "red/intake.md"), `$ x\n${LINE("intake", "base")}\n`), "names no miss"],
      ["red", "a failed session", (root) => writeFileSync(path.join(root, "red/facts/intake.txt"), LINE("intake", "base").replace("code 0", "code 1")), "not a base session", "", true],
      ["red", "another model", (root) => writeFileSync(path.join(root, "red/facts/intake.txt"), LINE("intake", "base").replace("cc/", "other/")), "not a base session", "", true],
    ]
    for (const [index, [mode, name, spoil, expected, tree = "abc123", quoted = false]] of cases.entries()) {
      const root = path.join(repo, `case-${index}`)
      mkdirSync(path.join(root, mode, "facts"), { recursive: true })
      const variant = mode === "red" ? "base" : "head"
      for (const [file, sessions] of Object.entries(mode === "red" ? RED : F1)) writeFileSync(path.join(root, mode, `${file}.md`), `$ bun test\nexit code 0\nmiss: x\n${sessions.map((session) => LINE(session, variant)).join("\n")}\n`)
      for (const session of mode === "red" ? Object.values(RED).flat() : Object.keys(SESSIONS)) writeFileSync(path.join(root, mode, "facts", `${session}.txt`), goodFacts(session).replace(": head", `: ${variant}`))
      spoil?.(root)
      run("git", "-C", repo, "add", "-A")
      // A spoiled first line is also one the report no longer quotes; "older instructions" hits every session.
      const found = problems(mode, repo, root, tree).filter((finding) => !(quoted && finding.includes("does not quote")))
      report(expected === null ? found.length === 0 : found.length === (spoil ? 1 : Object.keys(SESSIONS).length) && found.every((finding) => finding.includes(expected)), `${mode} evidence: ${name}`, found)
    }
    for (const name of [...Object.keys(SESSIONS).filter((session) => session !== "gated-again"), "gated-again"]) {
      let missing
      try {
        const source = name === "gated-again" ? path.join(work, "moved") : ""
        // gated-again is built from a copy of a fixture with a prepared branch, as run-session.sh keeps it.
        if (source) cpSync(path.join(work, "no-merge-again"), source, { recursive: true, verbatimSymlinks: true })
        const fixture = run("python3", path.join(QA, "fixture.py"), name, path.join(work, name), ...(source ? [source] : [])).trim()
        const facts = run(path.join(QA, "facts.sh"), fixture)
        missing = unmet(name, facts, "start")
        if (!facts.includes("policy: unchanged")) missing.push("no policy line")
      } catch (error) {
        missing = [String(error)]
      }
      report(missing.length === 0, `fixture ${name} builds with its start state`, missing)
    }
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
  return failed
}

const [mode, name, file] = process.argv.slice(2)
if (mode === "--selftest") {
  const failed = selftest()
  console.log(failed === 0 ? "selftest passed" : `selftest: ${failed} cases failed`)
  process.exitCode = failed === 0 ? 0 : 1
} else if (mode === "session" && Object.hasOwn(SESSIONS, name ?? "") && file) {
  const missing = unmet(name, read("/", path.resolve(file)))
  console.log(missing.length === 0 ? "state as planned" : missing.map((what) => `not so: ${what}`).join("\n"))
  process.exitCode = missing.length === 0 ? 0 : 1
} else if (mode === "red" || mode === "f1") {
  const found = problems(mode, REPO, EVIDENCE, run("git", "-C", REPO, "rev-parse", "--short=12", "HEAD:team-config/agent").trim())
  console.log(found.length === 0 ? `${mode} evidence complete` : found.join("\n"))
  process.exitCode = found.length === 0 ? 0 : 1
} else {
  console.error("usage: check-evidence.mjs red | f1 | session <name> <facts.txt> | --selftest")
  process.exitCode = 2
}
