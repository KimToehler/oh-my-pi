import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { appendFileSync, chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { tmpdir } from "node:os"
import path from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"

// Each test builds its own Git sandbox and drives the script as a process. The contract is the
// exit code, the tokens orchestrators parse (DECISION:, READY, NOT READY, ASK:, RECORDED,
// BASELINE, SNAPSHOT), and the ledger lines the script appends.
const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "gate-convergence.mjs")
const PLAN = ".omp/plans/demo.md"

function sandbox(t) {
  const repo = mkdtempSync(path.join(tmpdir(), "gate-conv-"))
  t.after(() => rmSync(repo, { recursive: true, force: true }))
  const git = (...args) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8" }).trim()
  git("init", "-q", "-b", "main")
  git("config", "user.email", "gate@test")
  git("config", "user.name", "Gate Test")
  mkdirSync(path.join(repo, "src"), { recursive: true })
  mkdirSync(path.join(repo, ".omp", "plans"), { recursive: true })
  // The plan, the ledger and the delta artifacts live under .omp/, which the real repos ignore.
  writeFileSync(path.join(repo, ".git", "info", "exclude"), ".omp/\n")
  writeFileSync(path.join(repo, PLAN), "# demo\n")
  writeFileSync(path.join(repo, "src", "a.ts"), "line one\nline two\nline three\n")
  git("add", "src/a.ts")
  git("commit", "-q", "-m", "base")
  const commit = (file, content, message) => {
    const full = path.join(repo, file)
    mkdirSync(path.dirname(full), { recursive: true })
    writeFileSync(full, content)
    git("add", "-A", "--", file)
    git("commit", "-q", "-m", message)
    return git("rev-parse", "HEAD")
  }
  const run = (...args) => {
    const result = spawnSync(process.execPath, [script, args[0], "--repo", repo, ...args.slice(1)], { encoding: "utf8" })
    return { status: result.status, stdout: result.stdout, stderr: result.stderr }
  }
  const gc = (...args) => run(args[0], "--plan", PLAN, ...args.slice(1))
  const ledgerPath = path.join(repo, ".omp", "team-config", "ledger.jsonl")
  const ledger = () => (existsSync(ledgerPath) ? readFileSync(ledgerPath, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line)) : [])
  const head = () => git("rev-parse", "HEAD")
  // One recorded wave: snapshot, then wave on that snapshot.
  const wave = (lane, ...args) => {
    const snap = gc("snapshot", "--lane", lane)
    assert.equal(snap.status, 0, `snapshot failed: ${snap.stdout}${snap.stderr}`)
    return gc("wave", "--lane", lane, "--snapshot", snap.stdout.split("\n")[0], ...args, ...(lane === "F2" ? freshMechanisms(args) : []))
  }
  // One reviewed delta: patch, a verdict file, delta.
  let deltaCount = 0
  const delta = (lane, base, headSha, verdict, rows = ["R1"]) => {
    deltaCount += 1
    const out = `.omp/team-config/gate-deltas/${lane}-${rows[0]}-${deltaCount}`
    const patch = run("patch", "--base", base, "--head", headSha, "--out", out)
    assert.equal(patch.status, 0, patch.stderr)
    const body = verdict === "OKAY" ? { verdict: "OKAY", summary: "ok" } : { verdict: "REJECT", summary: "no", blockers: [{ area: "x", defect: "d", evidence: "e", change: "c" }] }
    writeFileSync(path.join(repo, out, "verdict.json"), JSON.stringify(body))
    return { dir: out, result: gc("delta", "--lane", lane, "--dir", out, ...rows.flatMap((row) => ["--row", row])) }
  }
  // One stored reviewer reply under the git-ignored evidence tree; returns the `--trailer` args.
  let trailerCount = 0
  const trailer = (invocation, verdict, options = {}) => {
    trailerCount += 1
    const file = `.omp/team-config/evidence/demo/f2/trailer-${invocation}-${trailerCount}.txt`
    mkdirSync(path.join(repo, path.dirname(file)), { recursive: true })
    writeFileSync(path.join(repo, file), trailerBody({ invocation, verdict, ...options }))
    return ["--trailer", `${invocation}=${file}`]
  }
  return { repo, git, commit, run, gc, ledger, ledgerPath, head, wave, delta, trailer }
}

// A reviewer reply in the REVIEW-TRAILER-v1 shape the record check reads. A FAIL reply carries one
// `Blocker B1:` line, matching its `blockers: B1`.
function trailerBody({ invocation = "implementation-audit", verdict = "PASS", invariant = "a wave records no reviewer outcome its trailer contradicts", criteriaKey = "adversarial_criteria" } = {}) {
  const sections = invocation === "implementation-audit" ? "1,2,3,4,5" : "1,2,3,4"
  return [
    verdict === "FAIL" ? "Blocker B1: src/a.ts:1 drops the second line" : "No blocker found.",
    "",
    "REVIEW-TRAILER-v1",
    `invocation: ${invocation}`,
    `sections_covered: ${sections}`,
    "model_id: openai/gpt-5.6-terra",
    "security_delta: no",
    `verdict: ${verdict}`,
    `blockers: ${verdict === "FAIL" ? "B1" : "none"}`,
    `${criteriaKey}:`,
    `- invariant: ${invariant}`,
    "  positive_witness: a PASS outcome with a PASS trailer is recorded",
    "  negative_control: a PASS outcome with a FAIL trailer is refused",
    "  observable: exit code and the ledger",
    "  boundary: the gate-convergence process",
    "END-REVIEW-TRAILER",
    "",
  ].join("\n")
}

const first = (stdout) => stdout.split("\n")[0]
// Every F2 blocker names its mechanism. A test that is not about mechanisms gets a new one per
// blocker, named after its id; a test that passes `--mechanism` itself gets none.
const freshMechanisms = (args) =>
  args.includes("--mechanism")
    ? []
    : args.flatMap((arg, index) => {
        if (args[index - 1] !== "--blocker") return []
        const id = arg.split(/[@=]/)[0]
        return ["--mechanism", `${id}=new:${id.toLowerCase()}`]
      })
const blockers = (prefix, count) => Array.from({ length: count }, (_, i) => ["--blocker", `${prefix}${i}`]).flat()

test("#given no baseline #when a wave is recorded #then it is undecidable, and after baseline it passes as wave 1", (t) => {
  const s = sandbox(t)
  const before = s.gc("snapshot", "--lane", "F2")
  assert.equal(before.status, 1)
  assert.match(before.stderr, /no gate_baseline/)
  assert.match(first(s.gc("baseline", "--sha", "HEAD").stdout), /^BASELINE [0-9a-f]{12} recorded$/)
  assert.match(first(s.gc("baseline", "--sha", "HEAD").stdout), /^BASELINE [0-9a-f]{12} existing$/)
  const result = s.wave("F2", "--outcome", "qa=PASS")
  assert.equal(result.status, 0, result.stderr)
  assert.equal(first(result.stdout), "DECISION: PASS")
  const waves = s.ledger().filter((e) => e.event === "gate_wave")
  assert.deepEqual(waves.map((w) => [w.wave, w.blockers_total, w.reviewed_sha]), [[1, 0, s.head()]])
})

test("#given a blocker whose second site a reviewed fix wrote #when the next wave records it #then fix-induced rose and it stops", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  assert.equal(s.wave("F2", "--outcome", "qa=PASS", "--outcome", "implementation-audit=FAIL", ...s.trailer("implementation-audit", "FAIL"), "--blocker", "B1=src/a.ts:1").status, 0)
  const base = s.head()
  const fix = s.commit("src/a.ts", "line one\nline TWO fixed\nline three\n", "fix R1")
  assert.equal(s.delta("F2", base, fix, "OKAY").result.status, 0)
  const result = s.wave("F2", "--outcome", "qa=PASS", "--outcome", "implementation-audit=FAIL", ...s.trailer("implementation-audit", "FAIL"), "--blocker", "B2=src/a.ts:1,src/a.ts:2")
  assert.equal(result.status, 3, result.stderr)
  assert.equal(first(result.stdout), "DECISION: STOP fix-induced blockers rose from 0 to 1")
  const wave = s.ledger().filter((e) => e.event === "gate_wave").at(-1)
  assert.deepEqual([wave.wave, wave.blockers_fix_induced, wave.fix_induced, wave.decision], [2, 1, ["B2"], "STOP"])
})

test("#given totals 3, 2, 3 #when the third wave records #then it stops for not falling over three waves", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  let last
  for (const [index, count] of [3, 2, 3].entries()) last = s.wave("F2", "--outcome", "qa=FAIL", ...blockers(`W${index}B`, count))
  assert.equal(last.status, 3, last.stderr)
  assert.equal(first(last.stdout), "DECISION: STOP blockers did not fall over three waves (3 -> 3)")
})

test("#given totals 3, 2, 1 #when recorded #then every wave continues", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  for (const [index, count] of [3, 2, 1].entries()) {
    const result = s.wave("F2", "--outcome", "qa=FAIL", ...blockers(`W${index}B`, count))
    assert.equal(result.status, 0, result.stderr)
    assert.equal(first(result.stdout), "DECISION: CONTINUE")
  }
})

test("#given an F3 stop between F2 waves #when F2 records #then F2 numbering and decision ignore F3", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  assert.equal(s.wave("F2", "--outcome", "qa=FAIL", "--blocker", "A1", "--blocker", "A2").status, 0)
  assert.equal(s.wave("F3", "--outcome", "f3=FAIL", "--blocker", "C1=src/a.ts:1").status, 0)
  const base = s.head()
  const fix = s.commit("src/a.ts", "line one\nline two\nline 3 fixed\n", "fix C1")
  assert.equal(s.delta("F3", base, fix, "OKAY", ["R9"]).result.status, 0)
  const unverified = s.wave("F3", "--outcome", "f3=FAIL", "--blocker", "C2=src/a.ts:3")
  assert.equal(unverified.status, 1, "an F3 wave after a cleanup commit needs the verification outcome")
  assert.match(unverified.stderr, /verification/)
  assert.equal(s.wave("F3", "--outcome", "f3=FAIL", "--outcome", "verification=PASS", "--blocker", "C2=src/a.ts:3").status, 3)
  const f2 = s.wave("F2", "--outcome", "qa=FAIL", "--blocker", "A3")
  assert.equal(f2.status, 0, f2.stderr)
  assert.equal(first(f2.stdout), "DECISION: CONTINUE")
  assert.deepEqual(s.ledger().filter((e) => e.event === "gate_wave" && e.lane === "F2").map((e) => e.wave), [1, 2])
})

test("#given a fix commit after a wave #when ready runs #then it names the commit until a delta covers it", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  assert.equal(s.wave("F2", "--outcome", "qa=FAIL", "--blocker", "B1").status, 0)
  const base = s.head()
  const fix = s.commit("src/a.ts", "line one\nline two!\nline three\n", "fix R1")
  const before = s.gc("ready", "--lane", "F2")
  assert.equal(before.status, 1)
  assert.equal(first(before.stdout), "NOT READY")
  assert.match(before.stdout, new RegExp(`unreviewed fix commit ${fix.slice(0, 12)}`))
  assert.equal(s.delta("F2", base, fix, "OKAY").result.status, 0)
  const after = s.gc("ready", "--lane", "F2")
  assert.equal(after.status, 0, after.stdout)
  assert.equal(after.stdout.trim(), "READY")
})

test("#given a commit after a wave #when the orchestrator exempts it with a reason #then ready passes in both lanes, while a rejected commit cannot be exempted in either", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  assert.equal(s.wave("F2", "--outcome", "qa=FAIL", "--blocker", "B1").status, 0)
  const tick = s.commit("docs/plan.md", "- [x] F2\n", "tick F2")
  for (const lane of ["F2", "F3"]) assert.match(s.gc("ready", "--lane", lane).stdout, new RegExp(`unreviewed fix commit ${tick.slice(0, 12)}`))
  assert.equal(s.gc("exempt", "--sha", tick).status, 1)
  const exempted = s.gc("exempt", "--sha", tick, "--reason", "checkbox only")
  assert.equal(exempted.status, 0, exempted.stderr)
  // Like a delta verdict, an exemption decides the commit for the whole gate, so both lanes read it.
  for (const lane of ["F2", "F3"]) assert.equal(s.gc("ready", "--lane", lane).stdout.trim(), "READY")
  const base = s.head()
  const fix = s.commit("src/a.ts", "line one\nbroken\nline three\n", "fix R1")
  assert.equal(s.delta("F3", base, fix, "REJECT").result.status, 0)
  const refused = s.gc("exempt", "--sha", fix, "--reason", "comment only")
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, /has a REJECT/)
  assert.equal(s.ledger().filter((e) => e.event === "delta_exemption").length, 1)
  for (const lane of ["F2", "F3"]) assert.match(s.gc("ready", "--lane", lane).stdout, new RegExp(`rejected fix commit ${fix.slice(0, 12)}`))
})

test("#given a rejected commit #when only its amendment is approved #then it stays open until a covering range is accepted", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const base = s.head()
  const c1 = s.commit("src/a.ts", "line one\nattempt 1\nline three\n", "fix R1")
  assert.equal(s.delta("F2", base, c1, "REJECT").result.status, 0)
  const c2 = s.commit("src/a.ts", "line one\nattempt 2\nline three\n", "amend R1")
  assert.equal(s.delta("F2", c1, c2, "OKAY").result.status, 0)
  const open = s.gc("ready", "--lane", "F2")
  assert.equal(open.status, 1)
  assert.match(open.stdout, new RegExp(`rejected fix commit ${c1.slice(0, 12)}`))
  const second = s.delta("F2", base, c2, "REJECT")
  assert.equal(second.result.status, 3, second.result.stderr)
  assert.match(second.result.stdout, /^ASK: /m)
  // c2 was approved by the amendment-only OKAY, but the newer REJECT covering it wins: latest verdict, not any OKAY.
  const reopened = s.gc("ready", "--lane", "F2")
  assert.equal(reopened.status, 1)
  assert.match(reopened.stdout, new RegExp(`rejected fix commit ${c2.slice(0, 12)}`))
  const accepted = s.gc("accept", "--lane", "F2", "--dir", second.dir, "--by", "tim", "--reason", "residual")
  assert.equal(accepted.status, 0, accepted.stderr)
  assert.equal(s.gc("ready", "--lane", "F2").stdout.trim(), "READY")
  assert.deepEqual(s.ledger().filter((e) => e.event === "fix_delta_review").map((e) => e.round), [1, 1, 2, 2])
})

test("#given no recorded REJECT for a range #when accept runs #then it is refused and nothing is written", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const base = s.head()
  const fix = s.commit("src/a.ts", "x\n", "fix R1")
  const out = ".omp/team-config/gate-deltas/unreviewed"
  assert.equal(s.run("patch", "--base", base, "--head", fix, "--out", out).status, 0)
  writeFileSync(path.join(s.repo, out, "verdict.json"), JSON.stringify({ verdict: "REJECT", summary: "no", blockers: [{ area: "a", defect: "d", evidence: "e", change: "c" }] }))
  const before = s.ledger().length
  const result = s.gc("accept", "--lane", "F2", "--dir", out, "--by", "tim", "--reason", "r")
  assert.equal(result.status, 1)
  assert.match(result.stderr, /accept needs the recorded REJECT for this exact range/)
  assert.equal(s.ledger().length, before)
})

test("#given a STOP #when decide runs #then continue re-opens, freeze closes, and freeze is refused without passing QA or with an inconclusive invocation", (t) => {
  for (const [choice, ready] of [["continue", 0], ["freeze", 1]]) {
    const s = sandbox(t)
    s.gc("baseline", "--sha", "HEAD")
    for (const [index, count] of [3, 2, 3].entries()) s.wave("F2", "--outcome", "qa=PASS", "--outcome", "implementation-audit=FAIL", ...s.trailer("implementation-audit", "FAIL"), ...blockers(`W${index}B`, count))
    const stopped = s.gc("ready", "--lane", "F2")
    assert.equal(stopped.status, 1)
    assert.match(stopped.stdout, /F2 wave 3 stopped: run decide first/)
    const decided = s.gc("decide", "--lane", "F2", "--choice", choice, "--by", "tim", "--reason", "test")
    assert.equal(decided.status, 0, decided.stderr)
    const result = s.gc("ready", "--lane", "F2")
    assert.equal(result.status, ready, result.stdout)
    if (choice === "freeze") assert.match(result.stdout, /F2 wave 3 decided freeze/)
  }
  for (const outcomes of [["--outcome", "qa=FAIL"], ["--outcome", "qa=PASS", "--outcome", "implementation-audit=INCONCLUSIVE"]]) {
    const s = sandbox(t)
    s.gc("baseline", "--sha", "HEAD")
    for (const [index, count] of [3, 2, 3].entries()) s.wave("F2", ...outcomes, ...blockers(`W${index}B`, count))
    const freeze = s.gc("decide", "--lane", "F2", "--choice", "freeze", "--by", "tim", "--reason", "x")
    assert.equal(freeze.status, 1)
    assert.match(freeze.stderr, /freeze needs passing QA/)
    assert.equal(s.gc("decide", "--lane", "F2", "--choice", "replan", "--by", "tim", "--reason", "x").status, 0)
  }
})

test("#given state that moved since dispatch #when snapshot or wave runs #then it refuses and the ledger is unchanged", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  assert.equal(s.wave("F2", "--outcome", "qa=FAIL", "--blocker", "B1").status, 0)
  s.commit("src/a.ts", "changed\n", "unreviewed fix")
  const unreviewed = s.gc("snapshot", "--lane", "F2")
  assert.equal(unreviewed.status, 1)
  assert.match(unreviewed.stdout + unreviewed.stderr, /unreviewed fix commit/)
  const clean = sandbox(t)
  clean.gc("baseline", "--sha", "HEAD")
  const snap = clean.gc("snapshot", "--lane", "F2")
  assert.equal(snap.status, 0, snap.stderr)
  const snapPath = first(snap.stdout)
  assert.ok(existsSync(snapPath), "first snapshot line is the file path")
  writeFileSync(path.join(clean.repo, "src", "a.ts"), "edited after dispatch\n")
  const edited = clean.gc("wave", "--lane", "F2", "--snapshot", snapPath, "--outcome", "qa=PASS")
  assert.equal(edited.status, 1)
  assert.match(edited.stderr, /state changed since the wave was dispatched/)
  const dirty = clean.gc("snapshot", "--lane", "F2")
  assert.equal(dirty.status, 1)
  assert.match(dirty.stderr, /uncommitted tracked changes/)
  clean.git("checkout", "--", "src/a.ts")
  // A commit that leaves the tree unchanged still moves HEAD away from the reviewed snapshot.
  clean.git("commit", "-q", "--allow-empty", "-m", "empty commit after dispatch")
  const emptyMove = clean.gc("wave", "--lane", "F2", "--snapshot", snapPath, "--outcome", "qa=PASS")
  assert.equal(emptyMove.status, 1)
  assert.match(emptyMove.stderr, /state changed since the wave was dispatched/)
  clean.commit("src/b.ts", "new\n", "commit after dispatch")
  const moved = clean.gc("wave", "--lane", "F2", "--snapshot", snapPath, "--outcome", "qa=PASS")
  assert.equal(moved.status, 1)
  assert.match(moved.stderr, /state changed since the wave was dispatched/)
  assert.deepEqual(clean.ledger().filter((e) => e.event === "gate_wave"), [])
})

test("#given malformed ledger lines #when a command reads the ledger #then lines before the baseline are ignored and after it are undecidable", (t) => {
  const s = sandbox(t)
  mkdirSync(path.dirname(s.ledgerPath), { recursive: true })
  writeFileSync(s.ledgerPath, '{"ts":"x","event":"task-completed","plan":\nnot json\n')
  assert.equal(s.gc("baseline", "--sha", "HEAD").status, 0)
  const ok = s.gc("ready", "--lane", "F2")
  assert.equal(ok.status, 0, ok.stderr)
  writeFileSync(s.ledgerPath, `${readFileSync(s.ledgerPath, "utf8")}{"event":"gate_wa\n`)
  const broken = s.gc("ready", "--lane", "F2")
  assert.equal(broken.status, 1)
  assert.match(broken.stderr, /undecidable: ledger line 4 does not parse/)
})

test("#given blockers past EOF, in a missing file, without a site, and marked @fix #when recorded #then attribution follows the rule", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const result = s.wave("F2", "--outcome", "qa=FAIL", "--blocker", "B1=src/a.ts:99", "--blocker", "B2=src/missing.ts:1", "--blocker", "B3", "--blocker", "B4@fix")
  assert.equal(result.status, 0, result.stderr)
  const wave = s.ledger().at(-1)
  assert.deepEqual([wave.blockers_total, wave.blockers_fix_induced, wave.fix_induced, wave.unlocated], [4, 1, ["B4"], ["B1", "B2", "B3"]])
})

test("#given outcome sets #when a wave is recorded #then inconclusive counts and inconsistent sets are refused", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const inconclusive = s.wave("F2", "--outcome", "qa=PASS", "--outcome", "implementation-audit=INCONCLUSIVE")
  assert.equal(inconclusive.status, 0, inconclusive.stderr)
  assert.equal(first(inconclusive.stdout), "DECISION: CONTINUE")
  assert.deepEqual(s.ledger().at(-1).unlocated, ["implementation-audit-inconclusive"])
  for (const [args, phrase] of [
    [["--outcome", "qa=FAIL"], /qa is FAIL but no blocker was given/],
    [["--outcome", "qa=PASS", "--blocker", "X"], /blockers given but every outcome is PASS/],
    [["--outcome", "implementation-audit=PASS"], /qa/],
  ]) {
    const result = s.wave("F2", ...args)
    assert.equal(result.status, 1)
    assert.match(result.stderr, phrase)
  }
})

test("#given commits to review #when patch writes artifacts #then each commit gets a numeric read-only patch and tampering is caught", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  s.commit("src/b.ts", "keep me\nDELETE FROM trials WHERE job_name = ?\n", "add b")
  const base = s.head()
  const fix = s.commit("src/a.ts", "line one\nline two changed\nline three\n", "fix")
  s.git("revert", "--no-edit", fix)
  const deep = `src/${"d/".repeat(90)}x.ts`
  s.git("rm", "-q", "src/b.ts")
  s.commit(deep, "deep\n", "delete b, add deep file")
  const head = s.head()
  const out = ".omp/team-config/gate-deltas/artifacts"
  const result = s.run("patch", "--base", base, "--head", head, "--out", out)
  assert.equal(result.status, 0, result.stderr)
  const dir = path.join(s.repo, out)
  assert.deepEqual(readdirSync(dir).sort(), ["001.patch", "002.patch", "003.patch", "manifest.json"])
  assert.match(readFileSync(path.join(dir, "003.patch"), "utf8"), /^-DELETE FROM trials WHERE job_name = \?$/m)
  assert.equal(s.run("patch", "--base", base, "--head", head, "--out", out).status, 1)
  writeFileSync(path.join(dir, "verdict.json"), JSON.stringify({ verdict: "OKAY", summary: "ok" }))
  chmodSync(path.join(dir, "002.patch"), 0o644)
  writeFileSync(path.join(dir, "002.patch"), "tampered\n")
  const tampered = s.gc("delta", "--lane", "F2", "--dir", out, "--row", "R1")
  assert.equal(tampered.status, 1)
  assert.match(tampered.stderr, /changed since dispatch/)
  const clean = ".omp/team-config/gate-deltas/clean"
  assert.equal(s.run("patch", "--base", base, "--head", head, "--out", clean).status, 0)
  const missing = s.gc("delta", "--lane", "F2", "--dir", clean, "--row", "R1")
  assert.equal(missing.status, 1)
  assert.match(missing.stderr, /verdict\.json/)
  writeFileSync(path.join(s.repo, clean, "verdict.json"), JSON.stringify({ verdict: "OKAY", summary: "ok" }))
  const recorded = s.gc("delta", "--lane", "F2", "--dir", clean, "--row", "R1")
  assert.equal(recorded.status, 0, recorded.stderr)
  assert.equal(s.ledger().at(-1).fix_shas.length, 3)
})

// Evidence-elided fix-delta patches. The sandbox ignores `.omp/`, so evidence files are added with -f, as a real
// repository does through its un-ignore rules for `.omp/team-config/evidence/gate/`.
const EVIDENCE = ".omp/team-config/evidence/"
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex")
const commitFiles = (s, files, message) => {
  for (const [file, content] of Object.entries(files)) {
    const full = path.join(s.repo, file)
    mkdirSync(path.dirname(full), { recursive: true })
    writeFileSync(full, content)
    s.git("add", "-f", "--", file)
  }
  s.git("commit", "-q", "-m", message)
  return s.head()
}
const show = (s, ...args) => execFileSync("git", ["-C", s.repo, "show", ...args])
const fullPatch = (s, sha) => show(s, "--format=fuller", "--no-renames", "--patch", sha)
const listingHead = (n) => `Left out by GC patch: the hunks of files under ${EVIDENCE}, in ${n}.evidence.patch beside this patch\n`
const readManifest = (dir) => JSON.parse(readFileSync(path.join(dir, "manifest.json"), "utf8"))
const writable = (file) => chmodSync(file, 0o644)
const rewriteManifest = (dir, change) => {
  const file = path.join(dir, "manifest.json")
  const manifest = readManifest(dir)
  change(manifest)
  writable(file)
  writeFileSync(file, `${JSON.stringify(manifest, null, 2)}\n`)
}
const rejectVerdict = JSON.stringify({ verdict: "REJECT", summary: "no", blockers: [{ area: "a", defect: "d", evidence: "e", change: "c" }] })

// A range of a source-only commit and a commit that mixes a fix with a capture, written by `patch`.
function mixedRange(s, out) {
  s.gc("baseline", "--sha", "HEAD")
  const base = s.head()
  s.commit("src/a.ts", "line one\nline two fixed\nline three\n", "fix a")
  const head = commitFiles(s, { "src/engine.kt": "fun stop() = deadline()\n", [`${EVIDENCE}gate/demo/f1/logcat.txt`]: "I/WebView: start\nE/WebView: renderer busy\n" }, "fix engine with its capture")
  const result = s.run("patch", "--base", base, "--head", head, "--out", out)
  assert.equal(result.status, 0, result.stderr)
  return { base, head, dir: path.join(s.repo, out) }
}

test("delta patch: #given a commit that mixes a fix with a capture #when patch runs #then the patch keeps the fix, its evidence file keeps the capture, and the listing names both", (t) => {
  const s = sandbox(t)
  const base = s.head()
  const logcat = `${EVIDENCE}gate/demo/f1/logcat.txt`
  const sha = commitFiles(s, { "src/engine.kt": "fun stop() = deadline()\n", [logcat]: "I/WebView: start\nE/WebView: renderer busy\nI/WebView: stop\n" }, "fix engine with its capture")
  const out = ".omp/team-config/gate-deltas/mixed"
  const result = s.run("patch", "--base", base, "--head", sha, "--out", out)
  assert.equal(result.status, 0, result.stderr)
  const dir = path.join(s.repo, out)
  assert.deepEqual(readdirSync(dir).sort(), ["001.evidence.patch", "001.patch", "manifest.json"])
  const patch = readFileSync(path.join(dir, "001.patch"), "utf8")
  assert.ok(patch.startsWith(`commit ${sha}\n`), patch)
  assert.match(patch, /^\+fun stop\(\) = deadline\(\)$/m)
  assert.doesNotMatch(patch, /WebView/)
  assert.ok(patch.endsWith(`${listingHead("001")}1 files, +3 -0\t${EVIDENCE}gate/demo/f1/\n`), patch)
  const evidence = readFileSync(path.join(dir, "001.evidence.patch"))
  assert.match(evidence.toString(), /^\+E\/WebView: renderer busy$/m)
  assert.doesNotMatch(evidence.toString(), /deadline/)
  const manifest = readManifest(dir)
  assert.equal(manifest.left_out, EVIDENCE)
  assert.equal(manifest.commits[0].evidence, "001.evidence.patch")
  assert.equal(manifest.commits[0].evidence_sha256, hash(evidence))
  assert.equal(statSync(path.join(dir, "001.evidence.patch")).mode & 0o222, 0)
})

test("delta patch: #given an evidence-only commit with a binary capture #when patch runs #then its patch is the header and the listing, and its evidence file holds every hunk", (t) => {
  const s = sandbox(t)
  const base = s.head()
  const sha = commitFiles(s, { [`${EVIDENCE}gate/demo/f1/row.md`]: "Head: x\nVerdict: PASS\n", [`${EVIDENCE}gate/demo/f1/captures/shot.png`]: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 1, 2, 0]) }, "evidence only")
  const out = ".omp/team-config/gate-deltas/evidence-only"
  const result = s.run("patch", "--base", base, "--head", sha, "--out", out)
  assert.equal(result.status, 0, result.stderr)
  const dir = path.join(s.repo, out)
  const header = show(s, "-s", "--format=fuller", sha).toString()
  assert.equal(readFileSync(path.join(dir, "001.patch"), "utf8"), `${header}\n${listingHead("001")}1 files, +2 -0\t${EVIDENCE}gate/demo/f1/\n1 files, +0 -0\t${EVIDENCE}gate/demo/f1/captures/\n`)
  const evidence = readFileSync(path.join(dir, "001.evidence.patch"))
  assert.deepEqual(evidence, show(s, "--format=", "--no-renames", "--patch", sha, "--", `:(top)${EVIDENCE}`))
  assert.match(evidence.toString(), /^Binary files .*shot\.png differ$/m)
  assert.match(evidence.toString(), /^\+Verdict: PASS$/m)
  assert.deepEqual(readManifest(dir).commits.map((c) => [c.sha, c.patch]), [[sha, "001.patch"]])
})

// Preservation guard: starts green on the unchanged script.
test("delta patch: #given a range without evidence, a merge included #when patch runs #then every patch is today's git show bytes and no evidence file is written", (t) => {
  const s = sandbox(t)
  const base = s.head()
  s.commit("src/a.ts", "line one\nchanged\nline three\n", "fix a")
  s.git("checkout", "-q", "-b", "side", base)
  s.commit("src/c.ts", "side\n", "side work")
  s.git("checkout", "-q", "main")
  s.git("merge", "-q", "--no-ff", "-m", "merge side", "side")
  const out = ".omp/team-config/gate-deltas/plain"
  const result = s.run("patch", "--base", base, "--head", s.head(), "--out", out)
  assert.equal(result.status, 0, result.stderr)
  const dir = path.join(s.repo, out)
  const manifest = readManifest(dir)
  assert.equal(manifest.commits.length, 3)
  for (const entry of manifest.commits) {
    assert.deepEqual(readFileSync(path.join(dir, entry.patch)), fullPatch(s, entry.sha))
    assert.equal(entry.evidence, undefined)
  }
  assert.deepEqual(readdirSync(dir).filter((f) => f.endsWith(".evidence.patch")), [])
})

test("delta patch: #given a directory written by the new patch #when delta records a REJECT and accept runs #then both are recorded", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const base = s.head()
  commitFiles(s, { "src/engine.kt": "fun stop() = deadline()\n", [`${EVIDENCE}gate/demo/f1/logcat.txt`]: "E/WebView: renderer busy\n" }, "fix engine with its capture")
  const head = commitFiles(s, { [`${EVIDENCE}gate/demo/f1/row.md`]: "Verdict: PASS\n" }, "F1 row")
  const reviewed = s.delta("F2", base, head, "REJECT")
  assert.equal(reviewed.result.status, 0, reviewed.result.stderr)
  assert.equal(readManifest(path.join(s.repo, reviewed.dir)).left_out, EVIDENCE)
  const recorded = s.ledger().at(-1)
  assert.equal(recorded.event, "fix_delta_review")
  assert.equal(recorded.verdict, "REJECT")
  assert.equal(recorded.fix_shas.length, 2)
  const accepted = s.gc("accept", "--lane", "F2", "--dir", reviewed.dir, "--by", "tim", "--reason", "residual")
  assert.equal(accepted.status, 0, accepted.stderr)
  assert.equal(s.ledger().at(-1).verdict, "accepted-risk")
})

// Preservation guard: a directory in the form `patch` wrote before evidence elision, written by hand.
test("delta patch: #given a delta directory written before the change #when delta records a REJECT and accept runs #then its full patches verify and both are recorded", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const base = s.head()
  s.commit("src/a.ts", "line one\nline two fixed\nline three\n", "fix a")
  const head = commitFiles(s, { "src/engine.kt": "fun stop() = deadline()\n", [`${EVIDENCE}gate/demo/f1/logcat.txt`]: "E/WebView: renderer busy\n" }, "fix engine with its capture")
  const out = ".omp/team-config/gate-deltas/old-form"
  const dir = path.join(s.repo, out)
  mkdirSync(dir, { recursive: true })
  const commits = s.git("rev-list", "--reverse", `${base}..${head}`).split("\n").map((sha, index) => {
    const name = `${String(index + 1).padStart(3, "0")}.patch`
    const bytes = fullPatch(s, sha)
    writeFileSync(path.join(dir, name), bytes)
    return { sha, subject: s.git("log", "-1", "--format=%s", sha), patch: name, sha256: hash(bytes) }
  })
  writeFileSync(path.join(dir, "manifest.json"), `${JSON.stringify({ base_sha: base, head_sha: head, commits }, null, 2)}\n`)
  writeFileSync(path.join(dir, "verdict.json"), rejectVerdict)
  const reviewed = s.gc("delta", "--lane", "F2", "--dir", out, "--row", "R1")
  assert.equal(reviewed.status, 0, reviewed.stderr)
  assert.equal(s.ledger().at(-1).verdict, "REJECT")
  const accepted = s.gc("accept", "--lane", "F2", "--dir", out, "--by", "tim", "--reason", "residual")
  assert.equal(accepted.status, 0, accepted.stderr)
  assert.equal(s.ledger().at(-1).verdict, "accepted-risk")
})

test("delta patch: #given a new-form directory changed after patch wrote it #when delta runs #then it refuses and the ledger is unchanged", (t) => {
  const cases = {
    "patch edited": (dir) => {
      writable(path.join(dir, "002.patch"))
      writeFileSync(path.join(dir, "002.patch"), "tampered\n")
    },
    "evidence file edited": (dir) => {
      writable(path.join(dir, "002.evidence.patch"))
      writeFileSync(path.join(dir, "002.evidence.patch"), "tampered\n")
    },
    "evidence file removed": (dir) => rmSync(path.join(dir, "002.evidence.patch")),
    "evidence file for a commit without evidence": (dir) => {
      const bytes = Buffer.from("+invented\n")
      writeFileSync(path.join(dir, "001.evidence.patch"), bytes)
      rewriteManifest(dir, (m) => Object.assign(m.commits[0], { evidence: "001.evidence.patch", evidence_sha256: hash(bytes) }))
    },
  }
  for (const [name, change] of Object.entries(cases)) {
    const s = sandbox(t)
    const out = ".omp/team-config/gate-deltas/edited"
    const { dir } = mixedRange(s, out)
    assert.ok(existsSync(path.join(dir, "002.evidence.patch")), `${name}: patch wrote no evidence file`)
    change(dir)
    writeFileSync(path.join(dir, "verdict.json"), JSON.stringify({ verdict: "OKAY", summary: "ok" }))
    const before = readFileSync(s.ledgerPath)
    const result = s.gc("delta", "--lane", "F2", "--dir", out, "--row", "R1")
    assert.equal(result.status, 1, `${name}: ${result.stdout}`)
    assert.match(result.stderr, /changed since dispatch/, name)
    assert.deepEqual(readFileSync(s.ledgerPath), before, name)
  }
})

// What a verifier that trusted the manifest's directory would recompute for `dir`: the evidence-elided form with
// `dir` in place of the evidence directory.
function elidedFor(s, sha, dir, n) {
  const numstat = show(s, "--numstat", "--format=", sha, "--", `:(top)${dir}`).toString().split("\n").filter(Boolean)
  if (numstat.length === 0) return { patch: fullPatch(s, sha) }
  const byDir = new Map()
  for (const line of numstat) {
    const [added, removed, file] = line.split("\t")
    const key = `${path.posix.dirname(file)}/`
    const sum = byDir.get(key) ?? { files: 0, added: 0, removed: 0 }
    sum.files += 1
    sum.added += Number(added) || 0
    sum.removed += Number(removed) || 0
    byDir.set(key, sum)
  }
  const lines = [...byDir].sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, sum]) => `${sum.files} files, +${sum.added} -${sum.removed}\t${key}\n`)
  const listing = `Left out by GC patch: the hunks of files under ${dir}, in ${n}.evidence.patch beside this patch\n${lines.join("")}`
  const patch = Buffer.concat([show(s, "-s", "--format=fuller", sha), Buffer.from("\n"), show(s, "--format=", "--no-renames", "--patch", sha, "--", ":(top)", `:(top,exclude)${dir}`), Buffer.from(listing)])
  return { patch, evidence: show(s, "--format=", "--no-renames", "--patch", sha, "--", `:(top)${dir}`) }
}

test("delta patch: #given a manifest naming another left-out value #when delta or accept runs #then each refuses the manifest and the ledger is unchanged", (t) => {
  for (const value of ["src/", ".omp/team-config/evidence", null]) {
    const s = sandbox(t)
    const out = ".omp/team-config/gate-deltas/foreign"
    const { dir } = mixedRange(s, out)
    rewriteManifest(dir, (manifest) => {
      manifest.left_out = value
      if (value !== "src/") return
      manifest.commits.forEach((entry, index) => {
        const n = String(index + 1).padStart(3, "0")
        const form = elidedFor(s, entry.sha, value, n)
        for (const file of [`${n}.patch`, `${n}.evidence.patch`]) if (existsSync(path.join(dir, file))) rmSync(path.join(dir, file))
        writeFileSync(path.join(dir, `${n}.patch`), form.patch)
        entry.sha256 = hash(form.patch)
        delete entry.evidence
        delete entry.evidence_sha256
        if (form.evidence) {
          writeFileSync(path.join(dir, `${n}.evidence.patch`), form.evidence)
          Object.assign(entry, { evidence: `${n}.evidence.patch`, evidence_sha256: hash(form.evidence) })
        }
      })
    })
    writeFileSync(path.join(dir, "verdict.json"), rejectVerdict)
    const before = readFileSync(s.ledgerPath)
    for (const args of [["delta", "--lane", "F2", "--dir", out, "--row", "R1"], ["accept", "--lane", "F2", "--dir", out, "--by", "tim", "--reason", "r"]]) {
      const result = s.gc(...args)
      assert.equal(result.status, 1, `${value} ${args[0]}: ${result.stdout}`)
      assert.match(result.stderr, /patch artifacts changed since dispatch: manifest\.json/, `${value} ${args[0]}`)
      assert.deepEqual(readFileSync(s.ledgerPath), before, `${value} ${args[0]}`)
    }
  }
})

test("#given a ledger without a trailing newline #when an event is appended #then both lines stay intact", (t) => {
  const s = sandbox(t)
  mkdirSync(path.dirname(s.ledgerPath), { recursive: true })
  writeFileSync(s.ledgerPath, '{"ts":"x","event":"merge","plan":"other"}')
  assert.equal(s.gc("baseline", "--sha", "HEAD").status, 0)
  const lines = readFileSync(s.ledgerPath, "utf8").split("\n").filter(Boolean)
  assert.equal(lines.length, 2)
  assert.deepEqual(JSON.parse(lines[0]), { ts: "x", event: "merge", plan: "other" })
  assert.equal(JSON.parse(lines[1]).event, "gate_baseline")
})

// Risk tier: the tier is bound at baseline, internal-tooling lanes stop after two fix rounds, and
// every wave pins the plan bytes its reviewers read.
const tierPlan = (s, tier) => writeFileSync(path.join(s.repo, PLAN), `# demo\n\n## Merge gate\n- Mandatory class: none\n- Risk tier: ${tier}\n`)
const waveEvents = (s) => s.ledger().filter((e) => e.event === "gate_wave")

function toolingStop(s, lane = "F2") {
  tierPlan(s, "internal-tooling")
  s.gc("baseline", "--sha", "HEAD")
  const outcomes = lane === "F2" ? ["--outcome", "qa=PASS", "--outcome", "implementation-audit=FAIL", ...s.trailer("implementation-audit", "FAIL")] : ["--outcome", "f3=FAIL"]
  let last
  for (const [index, count] of [3, 2, 1].entries()) {
    last = s.wave(lane, ...outcomes, ...blockers(`W${index}B`, count))
  }
  return last
}

test("#given an internal-tooling plan with totals 3, 2, 1 #when the third wave records #then the fix-round cap stops it", (t) => {
  const s = sandbox(t)
  tierPlan(s, "internal-tooling")
  s.gc("baseline", "--sha", "HEAD")
  assert.equal(s.ledger().find((e) => e.event === "gate_baseline").risk_tier, "internal-tooling")
  let last
  for (const [index, count] of [3, 2, 1].entries()) {
    last = s.wave("F2", "--outcome", "qa=FAIL", ...blockers(`W${index}B`, count))
    if (index < 2) {
      assert.equal(last.status, 0, last.stderr)
      assert.equal(first(last.stdout), "DECISION: CONTINUE")
    }
  }
  assert.equal(last.status, 3, last.stderr)
  assert.equal(first(last.stdout), "DECISION: STOP internal-tooling allows 2 fix rounds; wave 3 still has 1 blockers")
})

test("#given an internal-tooling cap STOP #when decide runs #then continue is refused and freeze is recorded", (t) => {
  const s = sandbox(t)
  assert.equal(toolingStop(s).status, 3)
  const refused = s.gc("decide", "--lane", "F2", "--choice", "continue", "--by", "tim", "--reason", "t")
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, /internal-tooling allows 2 fix rounds per lane/)
  assert.equal(s.gc("decide", "--lane", "F2", "--choice", "freeze", "--by", "tim", "--reason", "t").status, 0)
})

test("#given an internal-tooling gate whose plan moves to product #when commands run #then they refuse until retier, and after retier the lane runs as product", (t) => {
  const s = sandbox(t)
  tierPlan(s, "internal-tooling")
  s.gc("baseline", "--sha", "HEAD")
  for (const [index, count] of [3, 2].entries()) {
    assert.equal(s.wave("F2", "--outcome", "qa=FAIL", ...blockers(`W${index}B`, count)).status, 0)
  }
  tierPlan(s, "product")
  const refused = s.gc("snapshot", "--lane", "F2")
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, /record the change with retier/)
  const retier = s.gc("retier", "--by", "tim", "--reason", "t")
  assert.equal(retier.status, 0, retier.stderr)
  assert.equal(first(retier.stdout), "RECORDED risk_tier_change internal-tooling -> product")
  const third = s.wave("F2", "--outcome", "qa=FAIL", ...blockers("W2B", 1))
  assert.equal(third.status, 0, third.stderr)
  assert.equal(first(third.stdout), "DECISION: CONTINUE")
  assert.equal(s.ledger().filter((e) => e.event === "risk_tier_change").length, 1)
  const again = s.gc("retier", "--by", "tim", "--reason", "t")
  assert.equal(again.status, 1)
  assert.match(again.stderr, /this gate runs as product/)
})

test("#given an internal-tooling cap STOP in either lane #when the plan is re-tiered to product #then the stopped wave is stale: freeze is refused, continue is recorded", (t) => {
  for (const lane of ["F2", "F3"]) {
    const s = sandbox(t)
    assert.equal(toolingStop(s, lane).status, 3)
    tierPlan(s, "product")
    const retier = s.gc("retier", "--by", "tim", "--reason", "t")
    assert.equal(retier.status, 0, retier.stderr)
    assert.match(retier.stdout, new RegExp(`^STALE ${lane} wave 3: recorded before this retier`, "m"))
    const freeze = s.gc("decide", "--lane", lane, "--choice", "freeze", "--by", "tim", "--reason", "t")
    assert.equal(freeze.status, 1, lane)
    assert.match(freeze.stderr, new RegExp(`${lane} wave 3 predates the retier to product`))
    assert.equal(s.ledger().filter((e) => e.event === "convergence_decision").length, 0)
    assert.equal(s.gc("decide", "--lane", lane, "--choice", "continue", "--by", "tim", "--reason", "t").status, 0)
  }
})

test("#given an internal-tooling lane decided freeze or replan, in either lane #when the plan is re-tiered to product #then retier is refused and nothing is written", (t) => {
  for (const lane of ["F2", "F3"]) {
    for (const choice of ["freeze", "replan"]) {
      const s = sandbox(t)
      assert.equal(toolingStop(s, lane).status, 3)
      assert.equal(s.gc("decide", "--lane", lane, "--choice", choice, "--by", "tim", "--reason", "t").status, 0, `${lane} ${choice}`)
      tierPlan(s, "product")
      const retier = s.gc("retier", "--by", "tim", "--reason", "t")
      assert.equal(retier.status, 1, `${lane} ${choice}`)
      assert.match(retier.stderr, new RegExp(`${lane} wave 3 is decided ${choice}; a closed gate cannot be re-tiered`))
      assert.equal(s.ledger().filter((e) => e.event === "risk_tier_change").length, 0)
    }
  }
})

test("#given a product gate whose plan moves to internal-tooling #when snapshot or retier runs #then both refuse", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  tierPlan(s, "internal-tooling")
  const snap = s.gc("snapshot", "--lane", "F2")
  assert.equal(snap.status, 1)
  assert.match(snap.stderr, /never moves to internal-tooling/)
  const retier = s.gc("retier", "--by", "tim", "--reason", "t")
  assert.equal(retier.status, 1)
  assert.match(retier.stderr, /this gate runs as product/)
})

test("#given a snapshot #when it is written #then the plan copy is exact, read-only and named on stdout", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const snap = s.gc("snapshot", "--lane", "F2")
  assert.equal(snap.status, 0, snap.stderr)
  const lines = snap.stdout.split("\n")
  const copy = lines[2].replace(/^PLAN /, "")
  assert.ok(lines[2].startsWith("PLAN ") && path.isAbsolute(copy), lines[2])
  const source = readFileSync(path.join(s.repo, PLAN))
  assert.deepEqual(readFileSync(copy), source)
  assert.equal(statSync(copy).mode & 0o777, 0o444)
  const json = JSON.parse(readFileSync(lines[0], "utf8"))
  assert.equal(json.plan_sha256, createHash("sha256").update(source).digest("hex"))
  assert.equal(path.join(s.repo, json.plan_copy), copy)
})

test("#given a source plan changed and restored after snapshot #when the pinned copy is read and the wave records #then the copy stays original and the wave passes", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const snap = s.gc("snapshot", "--lane", "F2")
  const copy = snap.stdout.split("\n")[2].replace(/^PLAN /, "")
  const original = readFileSync(path.join(s.repo, PLAN))
  writeFileSync(path.join(s.repo, PLAN), "# changed\n")
  assert.deepEqual(readFileSync(copy), original)
  writeFileSync(path.join(s.repo, PLAN), original)
  const result = s.gc("wave", "--lane", "F2", "--snapshot", snap.stdout.split("\n")[0], "--outcome", "qa=PASS")
  assert.equal(result.status, 0, result.stderr)
})

test("#given a pinned plan copy is tampered with #when the wave records #then it is refused and nothing is written", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const snap = s.gc("snapshot", "--lane", "F2")
  const copy = snap.stdout.split("\n")[2].replace(/^PLAN /, "")
  chmodSync(copy, 0o644)
  writeFileSync(copy, "# tampered\n")
  const result = s.gc("wave", "--lane", "F2", "--snapshot", snap.stdout.split("\n")[0], "--outcome", "qa=PASS")
  assert.equal(result.status, 1)
  assert.match(result.stderr, /pinned plan copy differs/)
  assert.equal(waveEvents(s).length, 0)
})

test("#given a snapshot taken before a retier #when the wave records on it #then it is refused and nothing is written", (t) => {
  const s = sandbox(t)
  tierPlan(s, "internal-tooling")
  s.gc("baseline", "--sha", "HEAD")
  const snap = s.gc("snapshot", "--lane", "F2")
  tierPlan(s, "product")
  assert.equal(s.gc("retier", "--by", "tim", "--reason", "t").status, 0)
  const result = s.gc("wave", "--lane", "F2", "--snapshot", snap.stdout.split("\n")[0], "--outcome", "qa=PASS")
  assert.equal(result.status, 1)
  assert.match(result.stderr, /plan bytes differ from the snapshot/)
  assert.equal(waveEvents(s).length, 0)
})

test("#given a same-tier plan edit between snapshot and wave #when the wave records #then it is refused and nothing is written", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const snap = s.gc("snapshot", "--lane", "F2")
  appendFileSync(path.join(s.repo, PLAN), "\n- Accepted residual risks: edited after dispatch\n")
  const result = s.gc("wave", "--lane", "F2", "--snapshot", snap.stdout.split("\n")[0], "--outcome", "qa=PASS")
  assert.equal(result.status, 1)
  assert.match(result.stderr, /plan bytes differ from the snapshot/)
  assert.equal(waveEvents(s).length, 0)
})

const REFUSED_RESNAPSHOT = /F2 wave 1 already has a snapshot on other plan bytes or another commit, or an incomplete one/

test("#given an unrecorded wave snapshot #when snapshot reruns unchanged #then neither file is rewritten, and other plan bytes are refused until both files are deleted", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const first = s.gc("snapshot", "--lane", "F2")
  assert.equal(first.status, 0, first.stderr)
  const [file, , planLine] = first.stdout.split("\n")
  const copy = planLine.replace(/^PLAN /, "")
  const dispatched = readFileSync(copy)
  const json = readFileSync(file, "utf8")
  const written = [statSync(copy).mtimeMs, statSync(file).mtimeMs]
  const again = s.gc("snapshot", "--lane", "F2")
  assert.equal(again.status, 0, again.stderr)
  assert.equal(again.stdout, first.stdout)
  assert.deepEqual([statSync(copy).mtimeMs, statSync(file).mtimeMs], written)
  assert.equal(statSync(copy).mode & 0o777, 0o444)
  appendFileSync(path.join(s.repo, PLAN), "\n- Accepted residual risks: edited after dispatch\n")
  const refused = s.gc("snapshot", "--lane", "F2")
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, REFUSED_RESNAPSHOT)
  assert.deepEqual(readFileSync(copy), dispatched)
  assert.equal(readFileSync(file, "utf8"), json)
  rmSync(file)
  chmodSync(copy, 0o600)
  rmSync(copy)
  const retaken = s.gc("snapshot", "--lane", "F2")
  assert.equal(retaken.status, 0, retaken.stderr)
  assert.notDeepEqual(readFileSync(copy), dispatched)
  assert.equal(waveEvents(s).length, 0)
})

test("#given an unrecorded wave snapshot #when a new commit with the same tree lands and snapshot reruns #then it is refused and the dispatched SHA stays", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const first = s.gc("snapshot", "--lane", "F2")
  const file = first.stdout.split("\n")[0]
  const json = readFileSync(file, "utf8")
  s.git("commit", "-q", "--allow-empty", "-m", "empty")
  const delta = s.delta("F2", JSON.parse(json).sha, s.head(), "OKAY")
  assert.equal(delta.result.status, 0, delta.result.stderr)
  const refused = s.gc("snapshot", "--lane", "F2")
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, REFUSED_RESNAPSHOT)
  assert.equal(readFileSync(file, "utf8"), json)
})

test("#given a plan copy without its snapshot JSON #when snapshot runs #then it is refused and the copy is not replaced", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const first = s.gc("snapshot", "--lane", "F2")
  const [file, , planLine] = first.stdout.split("\n")
  const copy = planLine.replace(/^PLAN /, "")
  const dispatched = readFileSync(copy)
  rmSync(file)
  appendFileSync(path.join(s.repo, PLAN), "\n- Accepted residual risks: edited after the JSON was lost\n")
  const refused = s.gc("snapshot", "--lane", "F2")
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, REFUSED_RESNAPSHOT)
  assert.deepEqual(readFileSync(copy), dispatched)
  assert.equal(existsSync(file), false)
})

test("#given one plan's retained wave-1 snapshot #when a second plan in the same checkout snapshots its wave 1 #then it gets its own files and the first plan's stay untouched", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const first = s.gc("snapshot", "--lane", "F2")
  const [firstFile, , firstPlanLine] = first.stdout.split("\n")
  const firstJson = readFileSync(firstFile, "utf8")
  const OTHER = ".omp/plans/other.md"
  writeFileSync(path.join(s.repo, OTHER), "# other plan\n")
  const other = (...args) => s.run(args[0], "--plan", OTHER, ...args.slice(1))
  assert.equal(other("baseline", "--sha", "HEAD").status, 0)
  const second = other("snapshot", "--lane", "F2")
  assert.equal(second.status, 0, second.stderr)
  const [secondFile, , secondPlanLine] = second.stdout.split("\n")
  assert.notEqual(secondFile, firstFile)
  assert.equal(readFileSync(secondPlanLine.replace(/^PLAN /, ""), "utf8"), "# other plan\n")
  assert.equal(readFileSync(firstFile, "utf8"), firstJson)
  assert.deepEqual(readFileSync(firstPlanLine.replace(/^PLAN /, "")), readFileSync(path.join(s.repo, PLAN)))
})

test("#given a legacy snapshot without the plan fields #when wave runs #then it is refused and nothing is written", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const snap = s.gc("snapshot", "--lane", "F2")
  const file = snap.stdout.split("\n")[0]
  const json = JSON.parse(readFileSync(file, "utf8"))
  delete json.plan_sha256
  delete json.plan_copy
  writeFileSync(file, `${JSON.stringify(json)}\n`)
  const result = s.gc("wave", "--lane", "F2", "--snapshot", file, "--outcome", "qa=PASS")
  assert.equal(result.status, 1)
  assert.match(result.stderr, /retake|plan_sha256|snapshot/)
  assert.equal(waveEvents(s).length, 0)
})

test("#given a personal tier #when baseline runs #then it is refused", (t) => {
  const s = sandbox(t)
  tierPlan(s, "personal")
  const result = s.gc("baseline", "--sha", "HEAD")
  assert.equal(result.status, 1)
  assert.match(result.stderr, /plan Risk tier: personal plans run no merge gate/)
})

// A change folder is a plan: `gate.md` marks it, the plan bytes are a bundle of every file in the
// folder, the ledger key is the repo-relative folder path and the Risk tier comes from `gate.md`.
// The folder stays untracked, so a later edit is seen as a plan change and not as a tracked change.
const FOLDER = "openspec/changes/demo"
const gateMd = (tier, cls = "none") => `# Gate\n\n- **Mandatory class**: ${cls}\n- **Risk tier**: ${tier}\n- **Whole-diff review**: not needed (one module)\n`

function changeFolder(s, { tier = "product", files = {} } = {}) {
  const folder = path.join(s.repo, FOLDER)
  mkdirSync(path.join(folder, "specs", "feature"), { recursive: true })
  writeFileSync(path.join(folder, "gate.md"), gateMd(tier))
  writeFileSync(path.join(folder, "proposal.md"), "# Proposal\n")
  writeFileSync(path.join(folder, "specs", "feature", "spec.md"), "# Spec\n")
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(folder, rel)), { recursive: true })
    writeFileSync(path.join(folder, rel), text)
  }
  return folder
}

// The documented bundle, computed here independently of the script: a manifest of
// `<sha256>  <path>` lines sorted by path bytes, then each file under `===== <path> =====`.
function expectedBundle(folder) {
  const files = []
  const walk = (dir, prefix) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const rel = prefix === "" ? entry.name : `${prefix}/${entry.name}`
      if (entry.isDirectory()) walk(path.join(dir, entry.name), rel)
      else files.push(rel)
    }
  }
  walk(folder, "")
  files.sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)))
  const contents = files.map((rel) => readFileSync(path.join(folder, rel)))
  const manifest = files.map((rel, i) => `${createHash("sha256").update(contents[i]).digest("hex")}  ${rel}\n`).join("")
  return Buffer.concat([Buffer.from(manifest), ...files.map((rel, i) => Buffer.concat([Buffer.from(`===== ${rel} =====\n`), contents[i], Buffer.from("\n")]))])
}

const folderGc = (s, command, ...args) => s.run(command, "--plan", FOLDER, ...args)

test("#given a change folder as the plan #when baseline, ready, snapshot, wave run #then they work, the plan copy is the bundle and the ledger carries the folder key", (t) => {
  const s = sandbox(t)
  const folder = changeFolder(s)
  assert.match(first(folderGc(s, "baseline", "--sha", "HEAD").stdout), /^BASELINE [0-9a-f]{12} recorded$/)
  assert.equal(folderGc(s, "ready", "--lane", "F2").stdout.trim(), "READY")
  const snap = folderGc(s, "snapshot", "--lane", "F2")
  assert.equal(snap.status, 0, snap.stderr)
  const copyPath = /^PLAN (.+)$/m.exec(snap.stdout)[1]
  const bundle = expectedBundle(folder)
  assert.ok(readFileSync(copyPath).equals(bundle), "the plan copy must be the bundle bytes")
  assert.equal(statSync(copyPath).mode & 0o222, 0, "the plan copy must be read-only")
  const record = JSON.parse(readFileSync(first(snap.stdout), "utf8"))
  assert.equal(record.plan_sha256, createHash("sha256").update(bundle).digest("hex"))
  const result = folderGc(s, "wave", "--lane", "F2", "--snapshot", first(snap.stdout), "--outcome", "qa=PASS")
  assert.equal(result.status, 0, result.stderr)
  assert.equal(first(result.stdout), "DECISION: PASS")
  assert.deepEqual([...new Set(s.ledger().map((e) => e.plan))], [FOLDER])
  assert.equal(s.ledger().find((e) => e.event === "gate_baseline").risk_tier, "product")
})

test("#given an absolute change folder path #when baseline runs #then the ledger key is still repo-relative", (t) => {
  const s = sandbox(t)
  changeFolder(s)
  assert.equal(s.run("baseline", "--plan", path.join(s.repo, FOLDER), "--sha", "HEAD").status, 0)
  assert.deepEqual(s.ledger().map((e) => e.plan), [FOLDER])
})

test("#given an internal-tooling gate.md #when three waves record #then the fix-round cap applies to the folder", (t) => {
  const s = sandbox(t)
  changeFolder(s, { tier: "internal-tooling" })
  assert.equal(folderGc(s, "baseline", "--sha", "HEAD").status, 0)
  assert.equal(s.ledger().find((e) => e.event === "gate_baseline").risk_tier, "internal-tooling")
  let last
  for (const [index, count] of [3, 2, 1].entries()) {
    const snap = folderGc(s, "snapshot", "--lane", "F2")
    assert.equal(snap.status, 0, snap.stderr)
    last = folderGc(s, "wave", "--lane", "F2", "--snapshot", first(snap.stdout), "--outcome", "qa=FAIL", ...blockers(`W${index}B`, count), ...freshMechanisms(blockers(`W${index}B`, count)))
  }
  assert.equal(last.status, 3, last.stderr)
  assert.equal(first(last.stdout), "DECISION: STOP internal-tooling allows 2 fix rounds; wave 3 still has 1 blockers")
})

test("#given a product gate.md and another file quoting an internal-tooling Merge gate #when baseline runs #then the tier comes from gate.md alone", (t) => {
  const s = sandbox(t)
  changeFolder(s, { files: { "notes.md": "## Merge gate\n- Mandatory class: none\n- Risk tier: internal-tooling\n" } })
  assert.equal(folderGc(s, "baseline", "--sha", "HEAD").status, 0)
  assert.equal(s.ledger().find((e) => e.event === "gate_baseline").risk_tier, "product")
})

test("#given a gate.md whose Risk tier lines sit in an HTML comment #when baseline runs #then only the visible line counts", (t) => {
  const s = sandbox(t)
  const folder = changeFolder(s)
  writeFileSync(path.join(folder, "gate.md"), `${gateMd("product")}<!--\n- **Risk tier**: internal-tooling\n-->\n`)
  assert.equal(folderGc(s, "baseline", "--sha", "HEAD").status, 0)
  assert.equal(s.ledger().find((e) => e.event === "gate_baseline").risk_tier, "product")
})

test("#given a gate.md with an invalid Risk tier #when a command runs #then it fails naming the Risk tier", (t) => {
  const s = sandbox(t)
  const folder = changeFolder(s)
  writeFileSync(path.join(folder, "gate.md"), gateMd("sometimes"))
  const result = folderGc(s, "baseline", "--sha", "HEAD")
  assert.equal(result.status, 1)
  assert.match(result.stderr, /plan Risk tier: must be exactly product or internal-tooling/)
})

for (const [name, mutate] of [
  ["a spec line edited", (folder) => writeFileSync(path.join(folder, "specs/feature/spec.md"), "# Spec\nedited\n")],
  ["a file added", (folder) => writeFileSync(path.join(folder, "notes.md"), "late\n")],
  ["a file deleted", (folder) => rmSync(path.join(folder, "proposal.md"))],
]) {
  test(`#given ${name} after the snapshot #when wave runs #then it refuses on the plan bytes`, (t) => {
    const s = sandbox(t)
    const folder = changeFolder(s)
    folderGc(s, "baseline", "--sha", "HEAD")
    const snap = folderGc(s, "snapshot", "--lane", "F2")
    assert.equal(snap.status, 0, snap.stderr)
    mutate(folder)
    const result = folderGc(s, "wave", "--lane", "F2", "--snapshot", first(snap.stdout), "--outcome", "qa=PASS")
    assert.equal(result.status, 1)
    assert.match(result.stderr, /plan bytes differ from the snapshot/)
    assert.deepEqual(s.ledger().filter((e) => e.event === "gate_wave"), [])
  })
}

test("#given a folder with a symlink #when baseline runs #then it fails naming the entry", (t) => {
  const s = sandbox(t)
  const folder = changeFolder(s)
  symlinkSync("proposal.md", path.join(folder, "alias.md"))
  const result = folderGc(s, "baseline", "--sha", "HEAD")
  assert.equal(result.status, 1)
  assert.match(result.stderr, /alias\.md/)
  assert.deepEqual(s.ledger(), [])
})

test("#given a directory without gate.md #when it is the plan #then the command fails as an unreadable plan", (t) => {
  const s = sandbox(t)
  mkdirSync(path.join(s.repo, "openspec", "changes", "bare"), { recursive: true })
  const result = s.run("baseline", "--plan", "openspec/changes/bare", "--sha", "HEAD")
  assert.equal(result.status, 1)
  assert.match(result.stderr, /plan openspec\/changes\/bare is not readable/)
  assert.deepEqual(s.ledger(), [])
})

test("#given a file plan #when baseline runs #then its ledger key is unchanged", (t) => {
  const s = sandbox(t)
  assert.equal(s.gc("baseline", "--sha", "HEAD").status, 0)
  assert.deepEqual(s.ledger().map((e) => e.plan), [PLAN])
})

test("ledger location: the first baseline creates .omp/team-config/ledger.jsonl", (t) => {
  const s = sandbox(t)
  const result = s.gc("baseline", "--sha", "HEAD")
  assert.equal(result.status, 0, result.stderr)
  assert.match(first(result.stdout), /^BASELINE [0-9a-f]{12} recorded$/)
  assert.ok(existsSync(path.join(s.repo, ".omp", "team-config", "ledger.jsonl")))
})

test("ledger location: an old .omo/ulw-execute ledger is neither read nor modified", (t) => {
  const s = sandbox(t)
  const a = s.head()
  const oldFile = path.join(s.repo, ".omo", "ulw-execute", "ledger.jsonl")
  mkdirSync(path.dirname(oldFile), { recursive: true })
  writeFileSync(oldFile, `${JSON.stringify({ event: "gate_baseline", plan: PLAN, sha: a })}\n`)
  const oldBytes = readFileSync(oldFile)
  const b = s.commit("src/a.ts", "line one\nline two\nchanged\n", "second")
  const result = s.gc("baseline", "--sha", "HEAD")
  assert.equal(result.status, 0, result.stderr)
  assert.equal(first(result.stdout), `BASELINE ${b.slice(0, 12)} recorded`)
  assert.deepEqual(readFileSync(oldFile), oldBytes)
})

test("delta location: snapshot output and plan copy land in .omp/team-config/gate-deltas, leaving .omo/gate-deltas alone", (t) => {
  const s = sandbox(t)
  const legacy = path.join(s.repo, ".omo", "gate-deltas")
  mkdirSync(legacy, { recursive: true })
  writeFileSync(path.join(legacy, "keep.json"), "{}\n")
  const before = readdirSync(legacy).map((name) => [name, statSync(path.join(legacy, name)).mtimeMs])
  s.gc("baseline", "--sha", "HEAD")
  const snap = s.gc("snapshot", "--lane", "F2")
  assert.equal(snap.status, 0, snap.stderr)
  const dir = path.join(s.repo, ".omp", "team-config", "gate-deltas") + path.sep
  const lines = snap.stdout.split("\n")
  assert.ok(lines[0].startsWith(dir), lines[0])
  assert.ok(lines[2].replace(/^PLAN /, "").startsWith(dir), lines[2])
  assert.deepEqual(readdirSync(legacy).map((name) => [name, statSync(path.join(legacy, name)).mtimeMs]), before)
})

// A reviewer PASS or FAIL is recorded only with a trailer that passes the record check's trailer
// rules against the wave's plan bytes, with that outcome as its verdict. Every refusal must leave
// the ledger without a gate_wave event, so the same command can run again after a repair.
test("wave trailer: a reviewer outcome with a passing trailer is recorded", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const result = s.wave("F2", "--outcome", "qa=PASS", "--outcome", "implementation-audit=PASS", ...s.trailer("implementation-audit", "PASS"))
  assert.equal(result.status, 0, result.stderr)
  assert.equal(first(result.stdout), "DECISION: PASS")
  assert.deepEqual(waveEvents(s).map((e) => e.outcomes), [{ qa: "PASS", "implementation-audit": "PASS" }])
})

for (const [name, verdict] of [["PASS", "PASS"], ["FAIL", "FAIL"]]) {
  test(`wave trailer: a reviewer ${name} without a trailer is refused`, (t) => {
    const s = sandbox(t)
    s.gc("baseline", "--sha", "HEAD")
    const result = s.wave("F2", "--outcome", "qa=PASS", "--outcome", `implementation-audit=${verdict}`, ...(verdict === "FAIL" ? ["--blocker", "B1"] : []))
    assert.equal(result.status, 1)
    assert.match(result.stderr, /implementation-audit/)
    assert.match(result.stderr, /--trailer/)
    assert.deepEqual(waveEvents(s), [])
  })
}

test("wave trailer: an inconclusive reviewer without a trailer is recorded with its blocker", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const result = s.wave("F2", "--outcome", "qa=PASS", "--outcome", "implementation-audit=INCONCLUSIVE")
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(waveEvents(s).at(-1).unlocated, ["implementation-audit-inconclusive"])
})

test("wave trailer: any --trailer in lane F3 is refused", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const result = s.wave("F3", "--outcome", "f3=PASS", ...s.trailer("implementation-audit", "PASS"))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /F3/)
  assert.deepEqual(waveEvents(s), [])
})

test("wave trailer: a PASS outcome whose trailer says FAIL is refused with a verdict finding (negative control)", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const result = s.wave("F2", "--outcome", "qa=PASS", "--outcome", "implementation-audit=PASS", ...s.trailer("implementation-audit", "FAIL"))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /\.verdict: /)
  assert.deepEqual(waveEvents(s), [])
})

test("wave trailer: a trailer naming an invocation without an outcome is refused", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const result = s.wave("F2", "--outcome", "qa=PASS", ...s.trailer("strategic-risk-review", "PASS"))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /strategic-risk-review/)
  assert.deepEqual(waveEvents(s), [])
})

test("wave trailer: a duplicate --trailer is refused", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const result = s.wave("F2", "--outcome", "qa=PASS", "--outcome", "implementation-audit=PASS", ...s.trailer("implementation-audit", "PASS"), ...s.trailer("implementation-audit", "PASS"))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /duplicate/)
  assert.deepEqual(waveEvents(s), [])
})

test("wave trailer: a valid trailer on an INCONCLUSIVE outcome is recorded", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const result = s.wave("F2", "--outcome", "qa=PASS", "--outcome", "implementation-audit=INCONCLUSIVE", ...s.trailer("implementation-audit", "INCONCLUSIVE"))
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(waveEvents(s).at(-1).unlocated, ["implementation-audit-inconclusive"])
})

for (const [name, options, finding] of [
  ["malformed", { verdict: "INCONCLUSIVE", criteriaKey: "adversarial_criterion" }, /adversarial_criteria/],
  ["mismatched-verdict", { verdict: "PASS" }, /\.verdict: /],
]) {
  test(`wave trailer: a ${name} trailer on an INCONCLUSIVE outcome is refused`, (t) => {
    const s = sandbox(t)
    s.gc("baseline", "--sha", "HEAD")
    const result = s.wave("F2", "--outcome", "qa=PASS", "--outcome", "implementation-audit=INCONCLUSIVE", ...s.trailer("implementation-audit", options.verdict, options))
    assert.equal(result.status, 1)
    assert.match(result.stderr, finding)
    assert.deepEqual(waveEvents(s), [])
  })
}

test("wave trailer: a criterion invariant copied from the gated plan is refused", (t) => {
  const s = sandbox(t)
  const invariant = "the copied invariant proves nothing the author had not already assumed"
  appendFileSync(path.join(s.repo, PLAN), `\n- Invariant: ${invariant}\n`)
  s.gc("baseline", "--sha", "HEAD")
  const result = s.wave("F2", "--outcome", "qa=PASS", "--outcome", "implementation-audit=PASS", ...s.trailer("implementation-audit", "PASS", { invariant }))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /adversarial_criteria/)
  assert.deepEqual(waveEvents(s), [])
})

// The record check refuses an artifact above 1 MiB before reading it; a wave that read and recorded
// such a trailer would admit evidence the record can never cite.
test("wave trailer: a trailer above the 1 MiB artifact bound is refused", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const args = s.trailer("implementation-audit", "PASS")
  const file = path.join(s.repo, args[1].split("=")[1])
  appendFileSync(file, `${"narrative padding line\n".repeat(Math.ceil((1024 * 1024) / 23))}`)
  const result = s.wave("F2", "--outcome", "qa=PASS", "--outcome", "implementation-audit=PASS", ...args)
  assert.equal(result.status, 1, result.stderr)
  assert.match(result.stderr, /above the 1048576-byte limit/)
  assert.deepEqual(waveEvents(s), [])
})

// Evidence policy: every `snapshot` run judges the committed files below the plan's evidence directory first, so a
// refused capture is removed before a reviewer holds the commit. One test per scenario of `committed-evidence`.
const GATE_EVIDENCE = ".omp/team-config/evidence/gate"
const SESSION_FILE = `{"type":"title","v":1}\n{"type":"session","version":3,"id":"fixture"}\n`

function commitEvidence(s, relative, content) {
  const file = path.join(s.repo, GATE_EVIDENCE, relative)
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, content)
  // The sandbox ignores `.omp/`; the forced add stands for a capture that slipped past the ignore policy.
  s.git("add", "-f", "--", `${GATE_EVIDENCE}/${relative}`)
  s.git("commit", "-q", "-m", `evidence ${relative}`)
}

const deltaFiles = (s) => {
  const dir = path.join(s.repo, ".omp", "team-config", "gate-deltas")
  return existsSync(dir) ? readdirSync(dir).sort() : []
}

test("evidence policy: evidence within the policy, or none, leaves snapshot as before", (t) => {
  const without = sandbox(t)
  without.gc("baseline", "--sha", "HEAD")
  assert.match(without.gc("snapshot", "--lane", "F2").stdout, /^PLAN .+$/m)
  const s = sandbox(t)
  commitEvidence(s, "demo/f1/report.md", "$ node run.mjs\nexit code 0\nTOTAL 3\n")
  s.gc("baseline", "--sha", "HEAD")
  const snap = s.gc("snapshot", "--lane", "F2")
  assert.equal(snap.status, 0, snap.stderr)
  assert.match(snap.stdout, /^PLAN .+$/m)
  assert.ok(existsSync(first(snap.stdout)))
})

test("evidence policy: a change folder's evidence directory carries the folder's name", (t) => {
  const s = sandbox(t)
  changeFolder(s)
  commitEvidence(s, "demo/f1/out.txt", "x".repeat(200000))
  folderGc(s, "baseline", "--sha", "HEAD")
  const refused = folderGc(s, "snapshot", "--lane", "F2")
  assert.equal(refused.status, 1, refused.stdout)
  assert.match(refused.stderr, /gate\/demo\/f1\/out\.txt: .*200000/)
  assert.deepEqual(deltaFiles(s), [])
})

test("evidence policy: another plan's evidence does not stop this plan's wave", (t) => {
  const s = sandbox(t)
  commitEvidence(s, "other/f1/out.txt", "x".repeat(200000))
  s.gc("baseline", "--sha", "HEAD")
  const snap = s.gc("snapshot", "--lane", "F2")
  assert.equal(snap.status, 0, snap.stderr)
})

test("evidence policy: negative control, a committed session transcript stops the wave in either lane and writes nothing", (t) => {
  for (const lane of ["F2", "F3"]) {
    const s = sandbox(t)
    commitEvidence(s, "demo/f1/session.txt", SESSION_FILE)
    s.gc("baseline", "--sha", "HEAD")
    const refused = s.gc("snapshot", "--lane", lane)
    assert.equal(refused.status, 1, `${lane}: ${refused.stdout}`)
    assert.equal(refused.stdout, "")
    assert.match(refused.stderr, /gate\/demo\/f1\/session\.txt: .*session transcript/)
    assert.deepEqual(deltaFiles(s), [], lane)
  }
})

test("evidence policy: a snapshot taken before the policy existed is not printed again for refused evidence", (t) => {
  const s = sandbox(t)
  s.gc("baseline", "--sha", "HEAD")
  const file = first(s.gc("snapshot", "--lane", "F2").stdout)
  commitEvidence(s, "demo/f1/session.txt", SESSION_FILE)
  assert.equal(s.gc("exempt", "--sha", "HEAD", "--reason", "evidence only").status, 0)
  // The snapshot an older script wrote on this very commit: same HEAD, same plan bytes, so only the policy can refuse.
  const seeded = { ...JSON.parse(readFileSync(file, "utf8")), sha: s.head(), tree: s.git("rev-parse", "HEAD^{tree}") }
  writeFileSync(file, `${JSON.stringify(seeded)}\n`)
  const before = deltaFiles(s)
  const again = s.gc("snapshot", "--lane", "F2")
  assert.equal(again.status, 1, again.stdout)
  assert.equal(again.stdout, "")
  assert.match(again.stderr, /session transcript/)
  assert.deepEqual(deltaFiles(s), before)
})

// Mechanisms: every F2 blocker names the part of the design that failed. The third commit one of
// them blocks is a STOP only the owner answers, and a standing answer decides no such STOP.
const OWNER_LINE = "OWNER: no standing answer covers this STOP"
const REPEATING_LINE = "Standing answer: F2 budget: every fix round"

// `advance` puts the next wave on another commit: an exempted commit moves HEAD without a delta review.
function mechanismGate(t, tier) {
  const s = sandbox(t)
  if (tier) tierPlan(s, tier)
  assert.equal(s.gc("baseline", "--sha", "HEAD").status, 0)
  let commits = 0
  const advance = () => {
    commits += 1
    const sha = s.commit("src/b.ts", `round ${commits}\n`, `round ${commits}`)
    assert.equal(s.gc("exempt", "--sha", sha, "--reason", "test round").status, 0)
  }
  // `named` maps a blocker spec (`id`, `id@fix`) to its --mechanism value.
  const named = (blocked) => Object.entries(blocked).flatMap(([spec, name]) => ["--blocker", spec, "--mechanism", `${spec.replace("@fix", "")}=${name}`])
  const failing = (blocked, outcomes = ["qa=FAIL"]) => s.wave("F2", ...outcomes.flatMap((o) => ["--outcome", o]), ...named(blocked))
  const refused = (pattern, act) => {
    const bytes = readFileSync(s.ledgerPath, "utf8")
    const result = act()
    assert.equal(result.status, 1, result.stdout + result.stderr)
    assert.match(result.stderr, pattern)
    assert.equal(readFileSync(s.ledgerPath, "utf8"), bytes, "a refusal appends nothing")
  }
  const standing = (options = {}) => {
    const { lane = "F2", choice = "continue", reason = REPEATING_LINE } = options
    return s.gc("decide", "--lane", lane, "--choice", choice, "--by", "standing-answer", "--reason", reason)
  }
  return { ...s, advance, failing, refused, standing, lastWave: () => waveEvents(s).at(-1) }
}

// Blockers 3, 2, 1, none fix-induced, and `limit` in each: no count rule stops the third wave.
function thirdLimitWave(s) {
  assert.equal(s.failing({ A1: "new:limit", A2: "new:notice", A3: "new:quoting" }).status, 0)
  s.advance()
  assert.equal(s.failing({ B1: "limit", B2: "notice" }).status, 0)
  s.advance()
  return s.failing({ C1: "limit" })
}
// A second wave whose fix-induced count rose from 0.
function fixInducedStop(s, outcomes) {
  assert.equal(s.failing({ A1: "new:limit" }).status, 0)
  s.advance()
  return s.failing({ "B1@fix": "new:notice" }, outcomes)
}

test("mechanism: a used and a new name are recorded and counted", (t) => {
  const s = mechanismGate(t)
  assert.equal(s.failing({ A1: "new:limit" }).status, 0)
  s.advance()
  const result = s.failing({ B1: "limit", "B2@fix": "new:cut-notice" })
  assert.deepEqual(s.lastWave().mechanisms, { B1: "limit", B2: "cut-notice" })
  assert.match(result.stdout, /^MECHANISM limit commits=2 waves=1,2$/m)
  assert.match(result.stdout, /^MECHANISM cut-notice commits=1 waves=2$/m)
})

test("mechanism: an unmarked unknown name is refused with the names used so far", (t) => {
  const s = mechanismGate(t)
  s.refused(/names used so far: none.*=new:/, () => s.failing({ A1: "limit" }))
  assert.equal(s.failing({ A1: "new:limit", A2: "new:notice" }).status, 0)
  s.advance()
  s.refused(/slicing.*names used so far: limit, notice.*=new:/, () => s.failing({ B1: "slicing" }))
})

test("mechanism: waves without mechanisms count for none", (t) => {
  const s = mechanismGate(t)
  assert.equal(s.failing({ A1: "new:limit", A2: "new:notice", A3: "new:quoting" }).status, 0)
  s.advance()
  assert.equal(s.failing({ B1: "limit", B2: "notice" }).status, 0)
  // The same two waves as a ledger from before the change holds them.
  const old = s.ledger().map(({ mechanisms, ...event }) => event)
  writeFileSync(s.ledgerPath, old.map((event) => `${JSON.stringify(event)}\n`).join(""))
  s.advance()
  s.refused(/names used so far: none/, () => s.failing({ C1: "limit" }))
  const result = s.failing({ C1: "new:limit" })
  assert.equal(first(result.stdout), "DECISION: CONTINUE", result.stderr)
  assert.match(result.stdout, /^MECHANISM limit commits=1 waves=3$/m)
})

test("mechanism: missing, foreign, wrongly new and F3 mechanisms are refused", (t) => {
  const s = mechanismGate(t)
  assert.equal(s.failing({ A1: "new:limit" }).status, 0)
  s.advance()
  const f2 = (...args) => () => s.wave("F2", "--outcome", "qa=FAIL", "--blocker", "B1", ...args)
  s.refused(/B2 names no mechanism/, f2("--blocker", "B2", "--mechanism", "B1=limit"))
  s.refused(/B9.*no --blocker B9/, f2("--mechanism", "B1=limit", "--mechanism", "B9=limit"))
  s.refused(/limit.*already used/, f2("--mechanism", "B1=new:limit"))
  s.refused(/duplicate mechanism for B1/, f2("--mechanism", "B1=limit", "--mechanism", "B1=limit"))
  s.refused(/malformed mechanism B1=Limit/, f2("--mechanism", "B1=Limit"))
  s.refused(/qa-inconclusive/, () => s.wave("F2", "--outcome", "qa=INCONCLUSIVE", "--mechanism", "qa-inconclusive=limit"))
  s.refused(/lane F3 takes none/, () => s.wave("F3", "--outcome", "f3=FAIL", "--blocker", "C1", "--mechanism", "C1=new:limit"))
})

test("mechanism limit: the third wave stops for the owner", (t) => {
  const s = mechanismGate(t)
  const third = thirdLimitWave(s)
  assert.equal(third.status, 3, third.stderr)
  assert.match(first(third.stdout), /^DECISION: STOP mechanism limit .*waves 1, 2, 3/)
  assert.equal(third.stdout.split("\n")[1], OWNER_LINE)
  assert.equal(s.lastWave().owner_only, true)
  s.advance()
  const ready = s.gc("ready", "--lane", "F2")
  assert.equal(ready.status, 1)
  assert.match(ready.stdout, /F2 wave 3 stopped: run decide first/)
})

test("mechanism limit: three mechanisms continue", (t) => {
  const s = mechanismGate(t)
  assert.equal(s.failing({ A1: "new:limit", A2: "new:notice", A3: "new:quoting" }).status, 0)
  s.advance()
  assert.equal(s.failing({ B1: "new:signals", B2: "notice" }).status, 0)
  s.advance()
  const third = s.failing({ C1: "new:colours" })
  assert.equal(third.status, 0, third.stderr)
  assert.equal(first(third.stdout), "DECISION: CONTINUE")
})

test("mechanism limit: an incomplete wave does not count", (t) => {
  const s = mechanismGate(t)
  assert.equal(s.failing({ A1: "new:limit", A2: "new:notice", A3: "new:quoting" }).status, 0)
  s.advance()
  assert.equal(s.failing({ B1: "limit" }, ["qa=FAIL", "implementation-audit=INCONCLUSIVE"]).status, 0)
  s.advance()
  const third = s.failing({ C1: "limit" })
  assert.equal(first(third.stdout), "DECISION: CONTINUE", third.stderr)
  assert.match(third.stdout, /^MECHANISM limit commits=2 waves=1,3$/m)
})

test("mechanism limit: two waves on one commit count once", (t) => {
  const s = mechanismGate(t)
  assert.equal(s.failing({ A1: "new:limit", A2: "new:notice", A3: "new:quoting" }).status, 0)
  s.advance()
  assert.equal(s.failing({ B1: "limit", B2: "notice" }).status, 0)
  const third = s.failing({ C1: "limit" })
  assert.equal(first(third.stdout), "DECISION: CONTINUE", third.stderr)
  assert.match(third.stdout, /^MECHANISM limit commits=2 waves=1,2,3$/m)
})

test("mechanism limit: the next wave stops again after continue", (t) => {
  const s = mechanismGate(t)
  // Totals 4, 3, 2, 1, so that only the mechanism can stop wave 4.
  assert.equal(s.failing({ A1: "new:limit", A2: "new:notice", A3: "new:quoting", A4: "new:signals" }).status, 0)
  s.advance()
  assert.equal(s.failing({ B1: "limit", B2: "notice", B3: "quoting" }).status, 0)
  s.advance()
  assert.equal(s.failing({ C1: "limit", C2: "signals" }).status, 3)
  assert.equal(s.gc("decide", "--lane", "F2", "--choice", "continue", "--by", "tim", "--reason", "one more").status, 0)
  s.advance()
  const fourth = s.failing({ D1: "limit" })
  assert.equal(fourth.status, 3, fourth.stderr)
  assert.match(first(fourth.stdout), /^DECISION: STOP mechanism limit .*waves 1, 2, 3, 4/)
  assert.equal(fourth.stdout.split("\n")[1], OWNER_LINE)
})

test("mechanism limit: the mark survives a second STOP reason", (t) => {
  const s = mechanismGate(t)
  assert.equal(s.failing({ A1: "new:limit" }).status, 0)
  s.advance()
  assert.equal(s.failing({ B1: "limit" }).status, 0)
  s.advance()
  // Fix-induced rose from 0 to 1 and the total did not fall, in the wave of the third commit.
  const third = s.failing({ "C1@fix": "limit" })
  assert.equal(third.status, 3, third.stderr)
  assert.equal(third.stdout.split("\n")[1], OWNER_LINE)
  assert.equal(s.lastWave().owner_only, true)
})

test("owner mark: a STOP of a wave with an INCONCLUSIVE outcome", (t) => {
  const s = mechanismGate(t)
  const stop = fixInducedStop(s, ["qa=FAIL", "implementation-audit=INCONCLUSIVE"])
  assert.equal(stop.status, 3, stop.stderr)
  assert.match(first(stop.stdout), /^DECISION: STOP fix-induced blockers rose/)
  assert.equal(stop.stdout.split("\n")[1], OWNER_LINE)
  assert.equal(s.lastWave().owner_only, true)
  s.refused(/the owner decides/, () => s.standing())
})

test("owner mark: a STOP of the internal-tooling cap", (t) => {
  const s = mechanismGate(t, "internal-tooling")
  assert.equal(s.failing({ A1: "new:limit", A2: "new:notice", A3: "new:quoting" }).status, 0)
  s.advance()
  assert.equal(s.failing({ B1: "new:signals", B2: "new:colours" }).status, 0)
  s.advance()
  const third = s.failing({ C1: "new:paths" })
  assert.equal(third.status, 3, third.stderr)
  assert.match(first(third.stdout), /^DECISION: STOP internal-tooling allows 2 fix rounds/)
  assert.equal(third.stdout.split("\n")[1], OWNER_LINE)
  assert.equal(s.lastWave().owner_only, true)
  s.refused(/the owner decides/, () => s.standing())
})

test("standing answer: continue on an ordinary STOP is recorded", (t) => {
  const s = mechanismGate(t)
  const stop = fixInducedStop(s)
  assert.equal(stop.status, 3, stop.stderr)
  assert.doesNotMatch(stop.stdout, /OWNER:/)
  assert.equal(s.lastWave().owner_only, false)
  const decided = s.standing()
  assert.equal(decided.status, 0, decided.stderr)
  const { choice, by, reason } = s.ledger().at(-1)
  assert.deepEqual([choice, by, reason], ["continue", "standing-answer", REPEATING_LINE])
  assert.equal(s.gc("ready", "--lane", "F2").stdout.trim(), "READY")
})

test("standing answer: an unmarked STOP is refused", (t) => {
  const s = mechanismGate(t)
  assert.equal(fixInducedStop(s).status, 3)
  const old = s.ledger().map(({ owner_only, ...event }) => event)
  writeFileSync(s.ledgerPath, old.map((event) => `${JSON.stringify(event)}\n`).join(""))
  s.refused(/the owner decides/, () => s.standing())
  assert.equal(s.gc("decide", "--lane", "F2", "--choice", "continue", "--by", "tim", "--reason", "t").status, 0)
})

test("standing answer: owner STOP, freeze, replan, F3 and another reason are refused", (t) => {
  const owner = mechanismGate(t)
  assert.equal(thirdLimitWave(owner).status, 3)
  owner.refused(/the owner decides/, () => owner.standing())

  const s = mechanismGate(t)
  assert.equal(fixInducedStop(s).status, 3)
  s.refused(/only continue/, () => s.standing({ choice: "freeze" }))
  s.refused(/only continue/, () => s.standing({ choice: "replan" }))
  s.refused(/exact line/, () => s.standing({ reason: "Standing answer: F2 budget: one more fix round" }))
  s.refused(/exact line/, () => s.standing({ reason: `${REPEATING_LINE}.` }))
  assert.equal(s.wave("F3", "--outcome", "f3=FAIL", "--blocker", "C1").status, 0)
  assert.equal(s.wave("F3", "--outcome", "f3=FAIL", "--blocker", "C2@fix").status, 3)
  s.refused(/lane F2/, () => s.standing({ lane: "F3" }))
})

// The options each command reads, as its code uses them. The usage text is compared with this table.
const COMMAND_OPTIONS = {
  baseline: { required: ["repo", "plan", "sha"], optional: [] },
  ready: { required: ["repo", "plan", "lane"], optional: [] },
  snapshot: { required: ["repo", "plan", "lane"], optional: [] },
  patch: { required: ["repo", "base", "head", "out"], optional: [] },
  delta: { required: ["repo", "plan", "lane", "dir", "row"], optional: [] },
  accept: { required: ["repo", "plan", "lane", "dir", "by", "reason"], optional: [] },
  exempt: { required: ["repo", "plan", "sha", "reason"], optional: [] },
  wave: { required: ["repo", "plan", "lane", "snapshot", "outcome"], optional: ["trailer", "blocker", "mechanism"] },
  decide: { required: ["repo", "plan", "lane", "choice", "by", "reason"], optional: [] },
  retier: { required: ["repo", "plan", "by", "reason"], optional: [] },
}

function help(...args) {
  const result = spawnSync(process.execPath, [script, ...args], { encoding: "utf8" })
  return { status: result.status, stdout: result.stdout, stderr: result.stderr }
}

test("gate-convergence usage: help prints the text and changes nothing", (t) => {
  const usage = help("--help")
  assert.deepEqual([usage.status, usage.stderr], [0, ""])
  assert.match(usage.stdout, /^Usage: /)
  assert.deepEqual(help("-h"), usage)

  const s = sandbox(t)
  assert.deepEqual(s.gc("baseline", "--sha", "HEAD", "--help"), usage)
  assert.equal(existsSync(path.dirname(s.ledgerPath)), false)

  assert.equal(s.gc("baseline", "--sha", "HEAD").status, 0)
  s.commit("src/a.ts", "generated\n", "generated file")
  const files = () =>
    readdirSync(s.repo, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => path.join(entry.parentPath, entry.name))
      .sort()
      .map((file) => [file, createHash("sha256").update(readFileSync(file)).digest("hex")])
  const before = files()
  assert.deepEqual(s.gc("exempt", "--sha", "HEAD", "--reason", "generated", "--help"), usage)
  assert.deepEqual(files(), before)

  const refused = help("--help", "--unknown")
  assert.notEqual(refused.status, 0)
  assert.match(refused.stderr, /--unknown/)
  assert.equal(refused.stdout, "")
})

test("gate-convergence usage: every command lists the options it reads", () => {
  const { stdout } = help("--help")
  assert.doesNotMatch(stdout, /undefined/)
  const section = (title) => stdout.trimEnd().split("\n\n").find((part) => part.startsWith(title))?.split("\n").slice(1) ?? []

  const entries = Object.fromEntries(
    section("Commands")
      .filter((line) => /^ {2}\S/.test(line))
      .map((line) => {
        const names = [...line.matchAll(/(\[)?--([a-z]+)/g)]
        const pick = (optional) => names.filter((m) => (m[1] !== undefined) === optional).map((m) => m[2]).sort()
        return [line.trim().split(" ")[0], { required: pick(false), optional: pick(true) }]
      }),
  )
  assert.deepEqual(Object.keys(entries).sort(), Object.keys(COMMAND_OPTIONS).sort())
  for (const [command, { required, optional }] of Object.entries(COMMAND_OPTIONS)) {
    assert.deepEqual(entries[command], { required: [...required].sort(), optional: [...optional].sort() }, `options of ${command}`)
  }

  const options = Object.fromEntries(section("Options").map((line) => [/--([a-z]+)/.exec(line)?.[1], line]))
  const used = new Set(Object.values(COMMAND_OPTIONS).flatMap(({ required, optional }) => [...required, ...optional]))
  assert.deepEqual(Object.keys(options).sort(), [...used, "help"].sort())
  for (const name of used) assert.match(options[name], /^ {2}--[a-z]+ <\S.*? {2,}\S/, `value form and meaning of --${name}`)

  assert.deepEqual(section("Exit codes").map((line) => line.trim().split(" ")[0]), ["0", "1", "3"])
})

test("gate-convergence usage: a malformed option fails next to help", () => {
  for (const [args, option] of [
    [["--help", "--repo"], /--repo/],
    [["--help", "--repo", "--plan", "x"], /--repo/],
    [["--help=x"], /--help/],
  ]) {
    const refused = help(...args)
    const call = args.join(" ")
    assert.notEqual(refused.status, 0, call)
    assert.match(refused.stderr, option, call)
    assert.equal(refused.stdout, "", call)
  }
})
