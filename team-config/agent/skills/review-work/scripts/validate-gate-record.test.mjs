import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { createHash, randomBytes } from "node:crypto"
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"
import { RECORD_SCHEMA } from "./gate-layout.mjs"
// Minimal plan skeleton: the final verification wave and `## Merge gate` section the validator reads.
function buildPlanSkeleton(slug, intent) {
  return `# ${slug} - Work Plan

Intent: ${intent}

## Final verification wave
- [ ] F3. Whole-diff review: when Merge gate says Whole-diff review: needed, run integration-review (one reviewer, verbatim brief); otherwise tick with the field's reason
- [ ] F1. Real manual QA (one evidence path per scenario; on the head after F3's last code commit)
- [ ] F2. Merge gate: run \`review-work\`; record the decision and every verdict before merge

## Merge gate
> INPUT for the executor, consumed before merge.

- Author's risk assessment: <what could break, and how badly>
- Mandatory class: <none | auth-secrets-pii | schema-migration | wire-contract-api | concurrency-state>
  - If not none, both reviewers run and the orchestrator has no discretion.
- Whole-diff review: <needed | not needed + reason>   (needed when the change spans 3+ slices/modules/layers)
- Accepted residual risks: reviewer verdicts vary between runs
- Out of scope for blocking: the upstream copy of this validator
- Diff range: <base>...<head>
- Feature-specific criteria - each behavioural one carries all five fields:
  - Invariant: <property that must hold>
    Positive witness: <observation proving expected behaviour>
    Negative control: <mutation or omission that must fail>
    Observable: <measured output>
    Boundary: <real contract surface>
  - Mechanical: <deterministic equality check; no negative control needed>
    Invariant: <property that must hold>
    Positive witness: <observation proving expected equality>
    Observable: <measured output>
    Boundary: <real contract surface>
- Evidence: <evidence path>/merge-gate-${slug}.md
- Escaped-defect rule: every blocker this gate finds lands durable regression coverage at the
  nearest contract boundary before merge, or an explicit not-testable:<reason>.
`
}

const scriptsDir = path.dirname(fileURLToPath(import.meta.url))
const validator = path.join(scriptsDir, "validate-gate-record.mjs")
const staleSha = "0000000000000000000000000000000000000000"
const pass = JSON.parse(readFileSync(path.join(scriptsDir, "fixtures/pass.json"), "utf8"))

// The validator requires gate artifacts to be in the index, so these tests must stage files. They
// do it in a throwaway repository rather than in the working checkout: staging into the real index
// would leave debris behind, and the parallel test cases would race each other on one shared index.
// The sandbox reproduces what the validator actually reads - HEAD, the index, and a .gitignore that
// un-ignores `.omp/team-config/evidence/` while leaving `.omp/` itself ignored, which gives both path cases.
const trailerRoot = "skills/review-work/scripts/fixtures/trailers"
const reportRoot = "skills/review-work/scripts/fixtures/reports"
const sandboxRepo = mkdtempSync(path.join(tmpdir(), "gate-sandbox-"))
execFileSync("git", ["init", "-q", "-b", "sandbox", sandboxRepo], { encoding: "utf8" })
execFileSync("git", ["-C", sandboxRepo, "config", "user.email", "gate@test"], { encoding: "utf8" })
execFileSync("git", ["-C", sandboxRepo, "config", "user.name", "Gate Test"], { encoding: "utf8" })
writeFileSync(path.join(sandboxRepo, ".gitignore"), ".omp/*\n!.omp/team-config/\n.omp/team-config/*\n!.omp/team-config/evidence/\n!.omp/team-config/evidence/**\n")
execFileSync("git", ["-C", sandboxRepo, "add", ".gitignore"], { encoding: "utf8" })
// Two commits so `diff_base` can differ from `reviewed_sha`, and the fixtures' SHA can be rebound.
execFileSync("git", ["-C", sandboxRepo, "commit", "-q", "-m", "base"], { encoding: "utf8" })
writeFileSync(path.join(sandboxRepo, "source.txt"), "reviewed\n")
execFileSync("git", ["-C", sandboxRepo, "add", "source.txt"], { encoding: "utf8" })
execFileSync("git", ["-C", sandboxRepo, "commit", "-q", "-m", "reviewed change"], { encoding: "utf8" })
execFileSync("mkdir", ["-p", path.join(sandboxRepo, ".omp", "team-config", "evidence"), path.join(sandboxRepo, ".omp", "plans")], { encoding: "utf8" })
process.on("exit", () => rmSync(sandboxRepo, { recursive: true, force: true }))

const trackedRecordRoot = path.join(sandboxRepo, ".omp", "team-config", "evidence")
const ignoredRecordRoot = path.join(sandboxRepo, ".omp")

// Committed fixture trailers are referenced by the record fixtures, so mirror them into the sandbox
// at the same relative path and commit them: the validator requires artifacts to be in the index.
const fixtureTrailerRoot = path.join(sandboxRepo, trailerRoot)
execFileSync("mkdir", ["-p", fixtureTrailerRoot], { encoding: "utf8" })
execFileSync("cp", ["-R", `${path.join(scriptsDir, "fixtures", "trailers")}/.`, fixtureTrailerRoot], { encoding: "utf8" })
const fixtureReportRoot = path.join(sandboxRepo, reportRoot)
execFileSync("mkdir", ["-p", fixtureReportRoot], { encoding: "utf8" })
execFileSync("cp", ["-R", `${path.join(scriptsDir, "fixtures", "reports")}/.`, fixtureReportRoot], { encoding: "utf8" })
// The fixtures' QA row names one synthetic capture, committed with the trailers so it lies in the
// reviewed tree: tracked, unchanged since `reviewed_sha`, and bound by the digest `rebind` derives.
const qaFixture = ".omp/team-config/evidence/review-work/validator-tests.txt"
const qaBody = "validator tests: synthetic QA capture for the gate-record suite\n"
mkdirSync(path.dirname(path.join(sandboxRepo, qaFixture)), { recursive: true })
writeFileSync(path.join(sandboxRepo, qaFixture), qaBody)
execFileSync("git", ["-C", sandboxRepo, "add", "--", trailerRoot, reportRoot, qaFixture], { encoding: "utf8" })
execFileSync("git", ["-C", sandboxRepo, "commit", "-q", "-m", "fixture trailers"], { encoding: "utf8" })
const sandboxHead = execFileSync("git", ["-C", sandboxRepo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim()
const sandboxBase = execFileSync("git", ["-C", sandboxRepo, "rev-parse", "HEAD~1"], { encoding: "utf8" }).trim()

const head = sandboxHead
const plan = path.join(sandboxRepo, ".omp", "plans", "gate-plan.md")
writeFileSync(plan, buildPlanSkeleton("gate-plan", "exercise the gate record contract"))

// A real `git add`, never `--intent-to-add`: the validator compares each artifact's working-tree bytes
// with its index blob, and an intent-to-add entry has an empty blob, so it would differ from every file.
function stage(file) {
  spawnSync("git", ["-C", sandboxRepo, "add", "--", path.relative(sandboxRepo, file)], { encoding: "utf8" })
}

function unstage(file) {
  spawnSync("git", ["-C", sandboxRepo, "reset", "-q", "--", path.relative(sandboxRepo, file)], { encoding: "utf8" })
}

function run(record, options = {}) {
  const root = options.recordRoot ?? trackedRecordRoot
  const directory = mkdtempSync(path.join(root, "gate-test-"))
  const recordPath = path.join(directory, "record.json")
  writeFileSync(recordPath, typeof record === "string" ? record : JSON.stringify(record))
  if (options.stageRecord !== false) stage(recordPath)
  const args = [validator, "--record", recordPath]
  if (options.includePlan !== false) args.push("--plan", options.plan ?? plan)
  args.push("--repo", options.repo ?? sandboxRepo)
  const result = spawnSync(process.execPath, args, { encoding: "utf8" })
  unstage(recordPath)
  rmSync(directory, { recursive: true, force: true })
  return result
}

// Fixtures are authored against this repository's plan path and HEAD; rebind both onto the sandbox
// so the fixture stays a statement about record SHAPE rather than about one checkout.
// Deliberately raw bytes, matching `shasum -a 256` - the command the skill documents. This helper
// is what an operator does, not a copy of what the validator does: a byte-vs-text regression inside
// the validator shipped green precisely because every fixture was ASCII, so the two agreed. Keeping
// this as the operator's semantics means the suite disagrees with the validator when the validator
// is wrong, rather than moving with it.
function planDigest(planPath) {
  return createHash("sha256").update(readFileSync(planPath)).digest("hex")
}

const reportBody = "INTEGRATION-REVIEW-REPORT-v1\n\n# Integration review\n\nWhole diff read; no failure mode left open.\n"

function rebind(record) {
  const bound = { ...record, plan: path.relative(sandboxRepo, plan), reviewed_sha: head, diff_base: sandboxBase, plan_sha256: planDigest(plan) }
  // Same derivation for the whole-diff report the record names.
  if (typeof bound.whole_diff?.report === "string" && existsSync(path.resolve(sandboxRepo, bound.whole_diff.report))) {
    bound.whole_diff = { ...bound.whole_diff, report_sha256: planDigest(path.resolve(sandboxRepo, bound.whole_diff.report)) }
  }
  // Fixture trailers are real committed files, so their digests are derived rather than hardcoded -
  // otherwise every fixture edit would need a hand-updated hash.
  bound.verdicts = (bound.verdicts ?? []).map((verdict) => {
    if (typeof verdict?.trailer_artifact !== "string" || verdict.trailer_artifact.trim() === "") return verdict
    const artifact = path.resolve(sandboxRepo, verdict.trailer_artifact)
    return existsSync(artifact) ? { ...verdict, trailer_sha256: planDigest(artifact) } : verdict
  })
  // QA rows likewise: the digest comes from the committed sandbox file the row names.
  if (Array.isArray(bound.qa)) {
    bound.qa = bound.qa.map((row) => {
      if (typeof row?.artifact !== "string" || row.artifact.trim() === "") return row
      const artifact = path.resolve(sandboxRepo, row.artifact)
      return existsSync(artifact) ? { ...row, artifact_sha256: planDigest(artifact) } : row
    })
  }
  return bound
}

function fixtureByName(name) {
  return rebind(JSON.parse(readFileSync(path.join(scriptsDir, "fixtures", name), "utf8")))
}

function buildTrailer(overrides = {}) {
  const fields = {
    invocation: "implementation-audit",
    sections_covered: "1,2,3,4,5",
    model_id: "anthropic/claude-opus-5",
    security_delta: "no",
    verdict: "PASS",
    blockers: null,
    narrative: "Narrative findings precede the trailer.",
    criteria: [
      {
        invariant: "an incomplete brief cannot produce a passing record",
        positive_witness: "the validator names the missing section",
        negative_control: "a complete brief validates, so the rule is not blanket refusal",
        observable: "process exit code and the field name on stderr",
        boundary: "validator invoked as a process",
      },
    ],
    ...overrides,
  }
  const head = ["REVIEW-TRAILER-v1"]
  for (const key of ["invocation", "sections_covered", "model_id", "security_delta", "verdict", "blockers"]) {
    if (fields[key] !== null) head.push(`${key}: ${fields[key]}`)
  }
  head.push("adversarial_criteria:")
  for (const criterion of fields.criteria) {
    const entries = Object.entries(criterion)
    head.push(`- ${entries[0][0]}: ${entries[0][1]}`)
    for (const [key, value] of entries.slice(1)) head.push(`  ${key}: ${value}`)
  }
  head.push("END-REVIEW-TRAILER")
  return `${fields.narrative}\n\n${head.join("\n")}\n`
}

// Writes a trailer under a tracked repo path and points the record's verdict at it.
// The path is relative to the SANDBOX, which is the repository the validator is given as `--repo`.
// Taking it against the real checkout instead made the suite's outcome depend on how deep that
// checkout happens to sit: the sandbox lives under the OS temp dir, so the relative path is a run
// of `..` segments, and resolving it against the sandbox lands back on the sandbox ONLY when the
// two directories are the same depth. This repository is four levels deep and its worktrees are
// six, which is why the same commit gave 136/136 in one and 103/136 in the other - and a `TMPDIR`
// one level either way flipped each of them. Nothing about that was a real assertion.
function withTrailer(record, body, options = {}) {
  const directory = mkdtempSync(path.join(options.root ?? trackedRecordRoot, "trailer-test-"))
  const file = path.join(directory, "trailer.txt")
  writeFileSync(file, body)
  if (options.stageTrailer !== false) stage(file)
  const target = record.verdicts[options.index ?? 0]
  target.trailer_artifact = path.relative(sandboxRepo, file)
  target.trailer_sha256 = planDigest(file)
  return { record, directory, file }
}

function runWithTrailer(record, body, options = {}) {
  const { directory, file } = withTrailer(record, body, options)
  try {
    return run(record, options)
  } finally {
    unstage(file)
    rmSync(directory, { recursive: true, force: true })
  }
}

function validRecord() {
  return structuredClone(rebind(pass))
}

function expectBlocked(record, field, options) {
  const result = run(record, options)
  assert.equal(result.status, 1)
  assert.equal(result.stdout, "blocked\n")
  assert.match(result.stderr, new RegExp(field))
  assert.doesNotMatch(result.stderr, /\n\s+at /)
}

test("#given valid gate record #when validated #then exits zero and reports passed", () => {
  const result = run(validRecord())
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout, "passed\n")
})

test("#given stale well-formed SHA fixture #when validated #then reviewed_sha blocks", () => {
  const record = fixtureByName("stale-sha.json")
  expectBlocked({ ...record, reviewed_sha: staleSha }, "reviewed_sha")
})

test("#given wrong-plan fixture #when validated against claimed plan #then plan blocks", () => {
  const record = { ...JSON.parse(readFileSync(path.join(scriptsDir, "fixtures/wrong-plan.json"), "utf8")), reviewed_sha: head, diff_base: sandboxBase }
  expectBlocked({ ...record, reviewed_sha: head }, "plan")
})

test("#given missing-reason fixture with no reviewers #when validated #then decision_reason blocks", () => {
  const record = fixtureByName("missing-reason.json")
  expectBlocked({ ...record, reviewed_sha: head }, "decision_reason")
})

const adversarialFixtures = [
  ["QA absent", "qa-absent.json", "qa"],
  ["QA empty", "qa-empty.json", "qa"],
  ["QA row failing", "qa-failing.json", "qa.0.passed"],
  ["QA row artifact empty", "qa-empty-artifact.json", "qa.0.artifact"],
  ["mandatory class absent", "mandatory-class-absent.json", "mandatory_class"],
  ["mandatory class unrecognized", "mandatory-class-unrecognized.json", "mandatory_class"],
  ["override non-object", "override-non-object.json", "override"],
  ["override missing by", "override-missing-by.json", "override.by"],
  ["override empty reason", "override-empty-reason.json", "override.reason"],
  ["override with full PASS verdict set", "override-with-full-pass.json", "override"],
]

for (const [name, fixture, field] of adversarialFixtures) {
  test(`#given ${name} fixture #when validated #then ${field} blocks`, () => {
    const record = fixtureByName(fixture)
    expectBlocked({ ...record, reviewed_sha: head }, field.replace(".", "\\."))
  })
}

test("#given legitimate override with FAIL verdict #when validated #then exits zero and reports overridden", () => {
  const record = fixtureByName("override-with-fail.json")
  const result = run({ ...record, reviewed_sha: head })
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout, "overridden\n", "an override must not be indistinguishable from a full PASS")
})

// Blocker reconciliation. An override over a FAIL may leave blockers unfixed only by naming each one
// in `downgrades`; the trailer's `blockers:` list must equal the reply's own `Blocker B<n>:` lines,
// so neither an omitted trailer id nor an omitted narrative blocker can drop a finding silently.
function overrideRecord(mutate = () => {}) {
  const record = { ...fixtureByName("override-with-fail.json"), reviewed_sha: head }
  mutate(record)
  return record
}

const downgradeOf = (blocker, rule = "below-threshold") => ({
  invocation: "implementation-audit",
  blocker,
  rule,
  reason: "local dev default only; no protected asset reachable",
  disposition: "residual",
})

const failTrailer = (blockers, narrative) => buildTrailer({ verdict: "FAIL", blockers, narrative })

const blockedReconciliations = [
  ["two trailer blockers with one downgrade", overrideRecord(), failTrailer("B1, B2", "Blocker B1: a\nBlocker B2: b"), /blocker B2 of implementation-audit has no downgrade entry/],
  ["a narrative blocker the trailer omits", overrideRecord(), failTrailer("B1", "Blocker B1: a\nBlocker B2: b"), /narrative reports B2/],
  ["a trailer id without a narrative blocker", overrideRecord((r) => { r.downgrades.push(downgradeOf("B2")) }), failTrailer("B1, B2", "Blocker B1: a"), /no narrative Blocker B2/],
  ["a FAIL trailer without blockers", overrideRecord(), failTrailer(null, "Blocker B1: a"), /blockers/],
  ["a repeated trailer blocker id", overrideRecord(), failTrailer("B1, B1", "Blocker B1: a"), /repeats a blocker id/],
  ["two narrative lines with the same blocker id", overrideRecord(), failTrailer("B1", "Blocker B1: a\nBlocker B1: b"), /narrative repeats Blocker B1/],
  ["a PASS trailer listing blockers", validRecord(), buildTrailer({ blockers: "B1" }), /only a FAIL trailer lists blockers/],
]

for (const [name, record, trailer, expected] of blockedReconciliations) {
  test(`#given ${name} #when validated #then it blocks naming the gap`, () => {
    const result = runWithTrailer(record, trailer)
    assert.equal(result.status, 1, `expected a block, got exit ${result.status}`)
    assert.match(result.stderr, expected)
  })
}

const blockedDowngrades = [
  ["an override over FAIL without downgrades", overrideRecord((r) => { delete r.downgrades }), "downgrades"],
  ["an unknown downgrade rule", overrideRecord((r) => { r.downgrades[0].rule = "nitpick" }), "downgrades\\.0\\.rule"],
  ["an unknown downgrade disposition", overrideRecord((r) => { r.downgrades[0].disposition = "later" }), "downgrades\\.0\\.disposition"],
  ["a downgrade for a blocker the trailer does not list", overrideRecord((r) => { r.downgrades[0].blocker = "B7" }), "downgrades\\.0\\.blocker"],
  ["a downgrade naming a non-FAIL invocation", overrideRecord((r) => { r.downgrades[0].invocation = "strategic-risk-review" }), "downgrades\\.0\\.invocation"],
  ["a multi-line downgrade reason", overrideRecord((r) => { r.downgrades[0].reason = "one\ntwo" }), "downgrades\\.0\\.reason"],
  ["the same blocker downgraded twice", overrideRecord((r) => { r.downgrades.push(downgradeOf("B1", "frozen")) }), "downgrades the same blocker twice"],
  ["downgrades on a full PASS record", (() => { const r = validRecord(); r.downgrades = [downgradeOf("B1")]; return r })(), "downgrades"],
]

for (const [name, record, field] of blockedDowngrades) {
  test(`#given ${name} #when validated #then ${field.replaceAll("\\", "")} blocks`, () => {
    expectBlocked(record, field)
  })
}

test("#given two narrative blockers, a matching trailer and one downgrade each #when validated #then exits zero", () => {
  const record = overrideRecord((r) => { r.downgrades.push(downgradeOf("B2", "frozen")) })
  const result = runWithTrailer(record, failTrailer("B1, B2", "Blocker B1: a\n**Blocker B2**: b"))
  assert.equal(result.status, 0, result.stderr)
})

const mutations = [
  ["FAIL verdict", "verdicts", (r) => { r.verdicts[0].verdict = "FAIL" }],
  ["INCONCLUSIVE verdict", "verdicts", (r) => { r.verdicts[0].verdict = "INCONCLUSIVE"; r.verdicts[0].note = "timeout" }],
  ["missing verdict", "verdicts", (r) => { r.verdicts = [] }],
  ["extra verdict invocation", "verdicts", (r) => { r.verdicts.push({ invocation: "other", verdict: "PASS" }) }],
  ["extra resolution invocation", "resolution", (r) => { r.resolution.push({ invocation: "other" }) }],
  ["missing resolution", "resolution", (r) => { r.resolution = [] }],
  ["unknown reviewer", "reviewers_run", (r) => { r.reviewers_run = ["i-reviewed-it-myself"]; r.resolution[0].invocation = "i-reviewed-it-myself"; r.verdicts[0].invocation = "i-reviewed-it-myself" }],
  ["duplicate reviewer", "reviewers_run", (r) => { r.reviewers_run.push("implementation-audit") }],
  ["missing whole diff", "whole_diff", (r) => { delete r.whole_diff }],
  ["non-boolean whole diff run", "whole_diff.run", (r) => { r.whole_diff.run = "false" }],
  ["missing resolution agent", "resolution.0.agent", (r) => { delete r.resolution[0].agent }],
  ["missing resolution model", "resolution.0.model", (r) => { delete r.resolution[0].model }],
  ["invalid resolution independence", "resolution.0.independence", (r) => { r.resolution[0].independence = "claimed-independent" }],
  ["empty diff range", "diff_base", (r) => { r.diff_base = head }],
  ["wrong schema", "schema", (r) => { r.schema = "team-config.merge-gate/v4" }],
  ["retired v2 schema", "schema", (r) => { r.schema = "omo.merge-gate/v2" }],
  ["malformed reviewed SHA", "reviewed_sha", (r) => { r.reviewed_sha = "abc" }],
  ["malformed diff base", "diff_base", (r) => { r.diff_base = "abc" }],
  ["whole diff reason absent", "whole_diff.reason", (r) => { r.whole_diff = { run: false, reason: "" } }],
  ["mandatory reviewer absent", "strategic-risk-review", (r) => { r.mandatory_class = "auth-secrets-pii" }],
  ["blocker coverage absent", "blockers.0.coverage", (r) => { r.blockers = [{ id: "B1", fix_sha: head }] }],
  ["blocker coverage malformed", "blockers.0.coverage", (r) => { r.blockers = [{ id: "B1", coverage: "test name", fix_sha: head }] }],
  ["passing blocker fix absent", "blockers.0.fix_sha", (r) => { r.blockers = [{ id: "B1", coverage: "test.mjs::case" }] }],
]

for (const [name, field, mutate] of mutations) {
  test(`#given ${name} #when validated #then ${field} blocks`, () => {
    const record = validRecord()
    mutate(record)
    expectBlocked(record, field.replace(".", "\\."))
  })
}

test("#given both valid blocker coverage forms #when validated #then exits zero", () => {
  for (const coverage of ["path/file.test.mjs::case name", "not-testable: external policy"]) {
    const record = validRecord()
    record.blockers = [{ id: "B1", coverage, fix_sha: head }]
    assert.equal(run(record).status, 0)
  }
})

test("#given missing plan argument #when validated #then plan blocks", () => {
  expectBlocked(validRecord(), "plan", { includePlan: false })
})

test("#given unreadable plan #when validated #then plan blocks", () => {
  expectBlocked(validRecord(), "plan", { plan: path.join(sandboxRepo, "missing-plan.md") })
})

test("#given plan without merge gate #when validated #then Merge gate blocks", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "plan-test-"))
  try {
    const emptyPlan = path.join(directory, "plan.md")
    writeFileSync(emptyPlan, "# Plan\n")
    const record = validRecord()
    record.plan = path.relative(sandboxRepo, emptyPlan)
    record.plan_sha256 = planDigest(emptyPlan)
    expectBlocked(record, "Merge gate", { plan: emptyPlan })
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

for (const [name, mergeGate, field] of [
  ["missing criteria header", "## Merge gate\n", "Feature-specific criteria"],
  ["renamed criteria header", "## Merge gate\n\n- **Criteria:**\n  - Invariant: stable\n", "Feature-specific criteria"],
  ["renamed Invariant label", "## Merge gate\n\n- Feature-specific criteria:\n  - Property: stable\n    Negative control: mutation fails\n", "at least one criterion with Invariant"],
]) {
  test(`#given ${name} #when validated #then Merge gate criteria blocks`, () => {
    const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "gate-plan-test-"))
    try {
      const badPlan = path.join(directory, "plan.md")
      writeFileSync(badPlan, mergeGate)
      const record = validRecord()
      record.plan = path.relative(sandboxRepo, badPlan)
    record.plan_sha256 = planDigest(badPlan)
      expectBlocked(record, field, { plan: badPlan })
    } finally {
      rmSync(directory, { recursive: true, force: true })
    }
  })
}

function runPlanOnly(planPath) {
  return spawnSync(process.execPath, [validator, "--plan-only", "--plan", planPath, "--repo", sandboxRepo], { encoding: "utf8" })
}

const flatCriteria = "## Merge gate\n\n- Invariant I1: stable\n  Positive witness: witnessed\n  Negative control: mutation fails\n  Observable: exit code\n  Boundary: process\n"

test("#given a scaffolded plan and no record #when --plan-only runs #then it exits zero", () => {
  // given
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "gate-plan-only-"))
  try {
    const planPath = path.join(directory, "plan.md")
    writeFileSync(planPath, buildPlanSkeleton("plan-only", "check criteria before review"))

    // when
    const result = runPlanOnly(planPath)

    // then
    assert.equal(result.status, 0, result.stderr)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test("#given flat criteria bullets without the header #when --plan-only runs #then it blocks and names the expected nesting", () => {
  // given
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "gate-plan-only-"))
  try {
    const planPath = path.join(directory, "plan.md")
    writeFileSync(planPath, flatCriteria)

    // when
    const result = runPlanOnly(planPath)

    // then
    assert.equal(result.status, 1)
    assert.match(result.stderr, /Feature-specific criteria/)
    assert.match(result.stderr, /nested/)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test("#given --plan-only together with --record #when run #then it refuses the ambiguous invocation", () => {
  // given
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "gate-plan-only-"))
  try {
    const planPath = path.join(directory, "plan.md")
    writeFileSync(planPath, buildPlanSkeleton("plan-only", "check criteria before review"))

    // when
    const result = spawnSync(process.execPath, [validator, "--plan-only", "--record", planPath, "--plan", planPath, "--repo", sandboxRepo], { encoding: "utf8" })

    // then
    assert.equal(result.status, 1)
    assert.match(result.stderr, /--plan-only/)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

// B1 abort-rule contract (omp-local): `--plan-only` decides the opt-out and requires both abort
// fields; full mode keeps its prior shape but reads the same fence- and comment-aware section.
const criteriaBlock = "- Feature-specific criteria:\n  - Invariant: the gate refuses an incomplete plan\n    Positive witness: a complete plan exits zero\n    Negative control: a plan missing a field exits one\n    Observable: exit code\n    Boundary: validator process\n"

function gatedPlan({ risks = "- Accepted residual risks: reviewer verdicts vary between runs", scope = "- Out of scope for blocking: the upstream copy of this validator", criteria = criteriaBlock, before = "", after = "" } = {}) {
  return `# Plan\n${before}\n## Merge gate\n- Mandatory class: none\n${[risks, scope].filter(Boolean).join("\n")}\n${criteria}${after}`
}

function planOnly(text) {
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "gate-plan-abort-"))
  try {
    const planPath = path.join(directory, "plan.md")
    writeFileSync(planPath, text)
    return runPlanOnly(planPath)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}

function fullMode(text, mutate = () => {}) {
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "gate-plan-abort-"))
  try {
    const planPath = path.join(directory, "plan.md")
    writeFileSync(planPath, text)
    const record = validRecord()
    record.plan = path.relative(sandboxRepo, planPath)
    record.plan_sha256 = planDigest(planPath)
    mutate(record)
    return run(record, { plan: planPath })
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}

const fence = "```"
const acceptedPlans = [
  ["concrete inline values", gatedPlan()],
  ["nested list values", gatedPlan({ risks: "- Accepted residual risks:\n  - reviewer verdicts vary\n  - blame misses deleted lines", scope: "- Out of scope for blocking:\n  - OpenCode\n  - provider proxies" })],
  ["none with a reason", gatedPlan({ risks: "- Accepted residual risks: none (local tool, single user)", scope: "- Out of scope for blocking: none (one surface only)" })],
  ["comparison text and an inline todo word", gatedPlan({ risks: "- Accepted residual risks: p95 < 300 ms and retries > 2 may flake; the todo list order is unstable" })],
  ["bold labels", gatedPlan({ risks: "- **Accepted residual risks:** flaky network in CI", scope: "- **Out of scope for blocking**: Windows" })],
  ["a real opt-out without a section", "# Plan\n\n- Merge gate: not applicable (throwaway spike)\n"],
  ["a real opt-out under the Merge gate heading", "# Plan\n\n## Merge gate\n- Merge gate: not applicable (local config only)\n"],
  ["a text-reason opt-out", "# Plan\n\n- Merge gate: not applicable. Throwaway spike\n"],
  ["a criteria header carrying an inline comment", gatedPlan({ criteria: criteriaBlock.replace("- Feature-specific criteria:", "- Feature-specific criteria: <!-- note -->") })],
  // A list-indented fence inside an outer fence must not close the outer one: the onara
  // AGENTS_MD_SLIM_PLAN quotes "  ```python ... ```" inside "```markdown", then opts out.
  ["an opt-out after an outer fence quoting an indented fence", `# Plan\n\n${fence}markdown\n- example:\n\n  ${fence}python\n  x = 1\n  ${fence}\n${fence}\n\n- Merge gate: not applicable (docs-only)\n`],
  ["an internal-tooling tier with Mandatory class none", gatedPlan({ after: "- Risk tier: internal-tooling\n" })],
  ["a bold product tier", gatedPlan({ after: "- **Risk tier:** product\n" })],
]

for (const [name, text] of acceptedPlans) {
  test(`#given ${name} #when --plan-only runs #then it exits zero and reports passed`, () => {
    const result = planOnly(text)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout, "passed\n")
  })
}

const blockedPlans = [
  ["the accepted-risks field missing", gatedPlan({ risks: "" }), /Accepted residual risks.*missing/i],
  ["the out-of-scope field missing", gatedPlan({ scope: "" }), /Out of scope for blocking.*missing/i],
  ["both fields missing", gatedPlan({ risks: "", scope: "" }), /Accepted residual risks[\s\S]*Out of scope for blocking|Out of scope for blocking[\s\S]*Accepted residual risks/i],
  ["both fields only before the section", gatedPlan({ risks: "", scope: "", before: "- Accepted residual risks: flaky CI\n- Out of scope for blocking: Windows\n" }), /Accepted residual risks.*missing/i],
  ["a label without a colon", gatedPlan({ risks: "- Accepted residual risks flaky CI" }), /Accepted residual risks.*missing/i],
  ["a duplicate label", gatedPlan({ risks: "- Accepted residual risks: flaky CI\n- Accepted residual risks: slow disks" }), /Accepted residual risks.*duplicate/i],
  ["an empty value before a sibling bullet", gatedPlan({ risks: "- Accepted residual risks:" }), /Accepted residual risks.*empty/i],
  ["the template line from the rule", gatedPlan({ risks: "- Accepted residual risks: <named risks that may not block, or none (<reason>)>" }), /Accepted residual risks.*template placeholder/i],
  ["TBD", gatedPlan({ risks: "- Accepted residual risks: TBD" }), /Accepted residual risks.*deferral marker/i],
  ["n/a", gatedPlan({ scope: "- Out of scope for blocking: n/a" }), /Out of scope for blocking.*deferral marker/i],
  ["TODO with a note", gatedPlan({ risks: "- Accepted residual risks: TODO: decide later" }), /Accepted residual risks.*deferral marker/i],
  ["bare none", gatedPlan({ risks: "- Accepted residual risks: none" }), /Accepted residual risks.*none needs a reason/i],
  ["none with empty parentheses", gatedPlan({ risks: "- Accepted residual risks: none ()" }), /Accepted residual risks.*none needs a reason/i],
  ["none with a deferral reason", gatedPlan({ risks: "- Accepted residual risks: none (tbd)" }), /Accepted residual risks.*none needs a reason/i],
  ["punctuation only", gatedPlan({ risks: "- Accepted residual risks: -- ?" }), /Accepted residual risks.*(deferral marker|no substance)/i],
  ["both fields only inside a fence in the section", gatedPlan({ risks: `${fence}\n- Accepted residual risks: flaky CI`, scope: `- Out of scope for blocking: Windows\n${fence}` }), /Accepted residual risks.*missing/i],
  ["both fields only inside an HTML comment in the section", gatedPlan({ risks: "<!--\n- Accepted residual risks: flaky CI", scope: "- Out of scope for blocking: Windows\n-->" }), /Accepted residual risks.*missing/i],
  ["criteria only inside a fence in the section", gatedPlan({ criteria: `${fence}\n${criteriaBlock}${fence}\n` }), /Feature-specific criteria/],
  ["an opt-out only inside a fence on a gated plan without fields", gatedPlan({ risks: "", scope: "", before: `${fence}\n- Merge gate: not applicable (example)\n${fence}\n` }), /Accepted residual risks.*missing/i],
  ["an opt-out only inside an HTML comment", "# Plan\n<!-- - Merge gate: not applicable (draft) -->\n", /Merge gate: section is required/],
  ["an indented opt-out bullet", "# Plan\n- Notes:\n  - Merge gate: not applicable (nested)\n", /Merge gate: section is required/],
  ["an opt-out with a glued suffix", "# Plan\n- Merge gate: not applicableXYZ\n", /Merge gate: section is required/],
  ["an opt-out with a slash suffix", "# Plan\n- Merge gate: not applicable/xyz\n", /Merge gate: section is required/],
  ["an opt-out together with feature criteria", gatedPlan({ after: "- Merge gate: not applicable (contradiction)\n" }), /opt-out.*criteria|criteria.*opt-out/i],
  ["a Merge gate heading only inside a fence", `# Plan\n${fence}\n## Merge gate\n${criteriaBlock}${fence}\n`, /Merge gate: section is required/],
  ["a personal tier", gatedPlan({ after: "- Risk tier: personal\n" }), /plan Risk tier: personal plans run no merge gate.*not applicable/],
  ["an unknown tier", gatedPlan({ after: "- Risk tier: internal\n" }), /plan Risk tier: must be exactly product or internal-tooling/],
  ["the template tier line", gatedPlan({ after: "- Risk tier: <product | internal-tooling>\n" }), /plan Risk tier: must be exactly/],
  ["a tier with an inline reason", gatedPlan({ after: "- Risk tier: internal-tooling (or product)\n" }), /plan Risk tier: must be exactly/],
  ["a duplicate tier", gatedPlan({ after: "- Risk tier: product\n- Risk tier: product\n" }), /plan Risk tier: duplicate/],
  ["internal-tooling with a mandatory class", gatedPlan({ after: "- Risk tier: internal-tooling\n" }).replace("- Mandatory class: none", "- Mandatory class: auth-secrets-pii"), /plan Risk tier: internal-tooling requires exactly one Mandatory class/],
  ["internal-tooling with none plus a parenthesised class", gatedPlan({ after: "- Risk tier: internal-tooling\n" }).replace("- Mandatory class: none", "- Mandatory class: none (auth-secrets-pii)"), /plan Risk tier: internal-tooling requires exactly one Mandatory class/],
  ["internal-tooling with none plus a listed class", gatedPlan({ after: "- Risk tier: internal-tooling\n" }).replace("- Mandatory class: none", "- Mandatory class: none, concurrency-state"), /plan Risk tier: internal-tooling requires exactly one Mandatory class/],
  ["internal-tooling without a Mandatory class bullet", gatedPlan({ after: "- Risk tier: internal-tooling\n" }).replace("- Mandatory class: none\n", ""), /plan Risk tier: internal-tooling requires exactly one Mandatory class/],
]

for (const [name, text, expected] of blockedPlans) {
  test(`#given ${name} #when --plan-only runs #then it blocks naming the defect`, () => {
    const result = planOnly(text)
    assert.equal(result.status, 1, `expected a block, got exit ${result.status}`)
    assert.equal(result.stdout, "blocked\n")
    assert.match(result.stderr, expected)
    assert.doesNotMatch(result.stderr, /\n\s+at /)
  })
}

const IT = gatedPlan({ after: "- Risk tier: internal-tooling\n" })

test("#given an internal-tooling plan #when full mode validates the pass record #then it exits zero", () => {
  const result = fullMode(IT)
  assert.equal(result.status, 0, result.stderr)
})

for (const [name, mutate, field] of [
  ["a mandatory class", (r) => { r.mandatory_class = "auth-secrets-pii" }, "mandatory_class"],
  ["no reviewer", (r) => { r.reviewers_run = [] }, "reviewers_run"],
  ["a second reviewer", (r) => { r.reviewers_run = ["implementation-audit", "strategic-risk-review"] }, "reviewers_run"],
]) {
  test(`#given an internal-tooling plan and a record outside its reviewer contract #when full mode runs #then the named field blocks (${name})`, () => {
    const result = fullMode(IT, mutate)
    assert.equal(result.status, 1)
    assert.match(result.stderr, new RegExp(`^${field}: the plan declares Risk tier internal-tooling`))
  })
}

test("#given a prior-shape plan without abort fields #when validated #then full mode passes and --plan-only blocks", () => {
  const prior = gatedPlan({ risks: "", scope: "" })
  assert.equal(fullMode(prior).status, 0, "full mode must keep accepting plans that predate the abort fields")
  const result = planOnly(prior)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Accepted residual risks/)
})

test("#given a criteria header with an inline comment #when validated in full mode #then it exits zero", () => {
  const result = fullMode(gatedPlan({ criteria: criteriaBlock.replace("- Feature-specific criteria:", "- Feature-specific criteria: <!-- note -->") }))
  assert.equal(result.status, 0, result.stderr)
})

for (const [name, text] of [
  ["inside a fence", `# Plan\n${fence}\n## Merge gate\n${criteriaBlock}${fence}\n`],
  ["inside an HTML comment", `# Plan\n<!--\n## Merge gate\n${criteriaBlock}-->\n`],
]) {
  test(`#given the only Merge gate heading ${name} #when validated in full mode #then section is required blocks`, () => {
    const result = fullMode(text)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /Merge gate: section is required/)
  })
}

test("#given scaffolded behavioural criterion without negative control #when validated #then Negative control blocks", () => {
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "gate-plan-test-"))
  try {
    const badPlan = path.join(directory, "plan.md")
    const skeleton = buildPlanSkeleton("validator-seam", "exercise generated criterion contract")
      .replace("    Negative control: <mutation or omission that must fail>\n", "")
    writeFileSync(badPlan, skeleton)
    const record = validRecord()
    record.plan = path.relative(sandboxRepo, badPlan)
    record.plan_sha256 = planDigest(badPlan)
    expectBlocked(record, "Negative control", { plan: badPlan })
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test("#given scaffolded behavioural criterion with negative control #when validated #then exits zero", () => {
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "gate-plan-test-"))
  try {
    const completePlan = path.join(directory, "plan.md")
    writeFileSync(completePlan, buildPlanSkeleton("validator-seam", "exercise generated criterion contract"))
    const record = validRecord()
    record.plan = path.relative(sandboxRepo, completePlan)
    record.plan_sha256 = planDigest(completePlan)
    const result = run(record, { plan: completePlan })
    assert.equal(result.status, 0, result.stderr)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test("#given mechanical criterion without negative control #when validated #then exits zero", () => {
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "gate-plan-test-"))
  try {
    const mechanicalPlan = path.join(directory, "plan.md")
    writeFileSync(mechanicalPlan, "## Merge gate\n\n- Feature-specific criteria:\n  - Mechanical: byte equality\n    Invariant: copies match\n    Positive witness: diff exits zero\n    Observable: exit code\n    Boundary: generated file\n")
    const record = validRecord()
    record.plan = path.relative(sandboxRepo, mechanicalPlan)
    record.plan_sha256 = planDigest(mechanicalPlan)
    const result = run(record, { plan: mechanicalPlan })
    assert.equal(result.status, 0, result.stderr)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

for (const value of ["{", "[]", "\"str\"", "null"]) {
  test(`#given malformed or non-object JSON ${JSON.stringify(value)} #when validated #then record blocks without stack`, () => {
    expectBlocked(value, "record")
  })
}

// Brief fidelity. A folded brief loses a section without leaving a trace in the report, so the
// reviewer's own trailer is the only witness of what it was actually asked. These cases pin that
// the validator derives its facts from that artifact instead of trusting orchestrator-typed JSON.

test("#given the incident partial-brief record #when validated #then the missing sections block", () => {
  const record = { ...fixtureByName("partial-brief.json"), reviewed_sha: head }
  const result = run(record)
  assert.equal(result.status, 1, "a section-2-only brief must not validate")
  assert.match(result.stderr, /trailer/i)
})

test("#given a partial brief whose reviewer reported honestly #when validated #then sections_covered blocks", () => {
  const record = { ...fixtureByName("partial-brief-honest.json"), reviewed_sha: head }
  const result = run(record)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /sections_covered/)
  assert.match(result.stderr, /1/)
})

test("#given a complete honest trailer #when validated #then exits zero", () => {
  const result = runWithTrailer(validRecord(), buildTrailer())
  assert.equal(result.status, 0, result.stderr)
})

test("#given implementation_models absent #when validated #then implementation_models blocks", () => {
  const record = validRecord()
  delete record.implementation_models
  expectBlocked(record, "implementation_models")
})

test("#given implementation_models empty #when validated #then implementation_models blocks", () => {
  const record = validRecord()
  record.implementation_models = []
  expectBlocked(record, "implementation_models")
})

test("#given trailer_artifact absent #when validated #then trailer_artifact blocks", () => {
  const record = validRecord()
  delete record.verdicts[0].trailer_artifact
  expectBlocked(record, "trailer_artifact")
})

test("#given trailer_artifact pointing at a missing file #when validated #then trailer_artifact blocks", () => {
  const record = validRecord()
  record.verdicts[0].trailer_artifact = "skills/review-work/scripts/fixtures/trailers/absent.txt"
  expectBlocked(record, "trailer_artifact")
})

const trailerMutations = [
  ["missing sections_covered", "sections_covered", { sections_covered: null }],
  ["missing model_id", "model_id", { model_id: null }],
  ["missing security_delta", "security_delta", { security_delta: null }],
  ["missing verdict", "verdict", { verdict: null }],
  ["non-boolean security_delta", "security_delta", { security_delta: "maybe" }],
  ["section 3 dropped", "sections_covered", { sections_covered: "1,2,4,5" }],
  ["section 5 dropped", "sections_covered", { sections_covered: "1,2,3,4" }],
  ["unmapped APPROVE token", "verdict", { verdict: "APPROVE" }],
  ["no adversarial criterion", "adversarial_criteria", { criteria: [] }],
]

for (const [name, field, overrides] of trailerMutations) {
  test(`#given trailer with ${name} #when validated #then ${field} blocks`, () => {
    const result = runWithTrailer(validRecord(), buildTrailer(overrides))
    assert.equal(result.status, 1, `expected ${field} to block`)
    assert.match(result.stderr, new RegExp(field))
    assert.doesNotMatch(result.stderr, /\n\s+at /)
  })
}

test("#given an adversarial criterion missing a field #when validated #then adversarial_criteria blocks", () => {
  const criteria = [{
    invariant: "a partial criterion is not a criterion",
    positive_witness: "the validator names the missing field",
    observable: "process exit code",
    boundary: "validator process",
  }]
  const result = runWithTrailer(validRecord(), buildTrailer({ criteria }))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /adversarial_criteria/)
  assert.match(result.stderr, /negative_control/)
})

test("#given every adversarial criterion copied verbatim from the plan #when validated #then adversarial_criteria blocks", () => {
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "gate-plan-test-"))
  try {
    const planPath = path.join(directory, "plan.md")
    const invariant = "the copied invariant proves nothing the author had not already assumed"
    writeFileSync(planPath, `## Merge gate\n\n- Feature-specific criteria:\n  - Invariant: ${invariant}\n    Positive witness: witnessed\n    Negative control: mutation fails\n    Observable: exit code\n    Boundary: process\n`)
    const record = validRecord()
    record.plan = path.relative(sandboxRepo, planPath)
    record.plan_sha256 = planDigest(planPath)
    const criteria = [{
      invariant,
      positive_witness: "witnessed",
      negative_control: "mutation fails",
      observable: "exit code",
      boundary: "process",
    }]
    const result = runWithTrailer(record, buildTrailer({ criteria }), { plan: planPath })
    assert.equal(result.status, 1)
    assert.match(result.stderr, /adversarial_criteria/)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test("#given trailer verdict disagreeing with the record verdict #when validated #then verdicts blocks", () => {
  const record = validRecord()
  const result = runWithTrailer(record, buildTrailer({ verdict: "FAIL" }))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /verdict/)
})

test("#given trailer model_id disagreeing with the resolution model #when validated #then resolution model blocks", () => {
  const record = validRecord()
  const result = runWithTrailer(record, buildTrailer({ model_id: "some/other-model" }))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /model/)
})

test("#given an independence claim contradicting implementation_models #when validated #then independence blocks", () => {
  const record = validRecord()
  record.resolution[0].independence = "cross-provider"
  const result = runWithTrailer(record, buildTrailer())
  assert.equal(result.status, 1)
  assert.match(result.stderr, /independence/)
})

test("#given a genuinely cross-provider reviewer #when validated #then exits zero", () => {
  const record = validRecord()
  record.implementation_models = ["openai/gpt-6-astra"]
  record.resolution[0].independence = "cross-provider"
  const result = runWithTrailer(record, buildTrailer())
  assert.equal(result.status, 0, result.stderr)
})

test("#given an unresolved model id claiming cross-provider #when validated #then independence blocks", () => {
  const record = validRecord()
  record.resolution[0].model = "unresolved"
  record.resolution[0].independence = "cross-provider"
  const result = runWithTrailer(record, buildTrailer({ model_id: "unresolved" }))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /independence/)
})

test("#given an unresolved model id recorded as unprovable #when validated #then exits zero", () => {
  const record = validRecord()
  record.resolution[0].model = "unresolved"
  record.resolution[0].independence = "unprovable"
  const result = runWithTrailer(record, buildTrailer({ model_id: "unresolved" }))
  assert.equal(result.status, 0, result.stderr)
})

test("#given a reviewer-reported security delta under mandatory_class none #when validated #then mandatory_class blocks", () => {
  const record = validRecord()
  const result = runWithTrailer(record, buildTrailer({ security_delta: "yes" }))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /mandatory_class/)
})

test("#given a record written to an ignored path #when validated #then the record path blocks", () => {
  const record = validRecord()
  const result = runWithTrailer(record, buildTrailer(), { recordRoot: ignoredRecordRoot })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /ignored|tracked/i)
})

test("#given a trailer artifact written to an ignored path #when validated #then the artifact path blocks", () => {
  const record = validRecord()
  const result = runWithTrailer(record, buildTrailer(), { root: ignoredRecordRoot })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /ignored|tracked/i)
})

// Two-invocation records. Every case above drives a single-invocation fixture, which is exactly
// where a gate that mandates two reviewers can pass on one dispatch.

function twoInvocationRecord() {
  const record = validRecord()
  record.mandatory_class = "auth-secrets-pii"
  record.reviewers_run = ["implementation-audit", "strategic-risk-review"]
  record.resolution = [
    { invocation: "implementation-audit", agent: "auditor", model: "anthropic/claude-opus-5", independence: "same-model" },
    { invocation: "strategic-risk-review", agent: "oracle", model: "anthropic/claude-opus-5", independence: "same-model" },
  ]
  record.verdicts = [
    { invocation: "implementation-audit", verdict: "PASS" },
    { invocation: "strategic-risk-review", verdict: "PASS" },
  ]
  return record
}

// Writes one trailer per verdict and returns the directories to clean up.
function withTrailers(record, bodies) {
  const directories = bodies.map((body, index) => withTrailer(record, body, { index }).directory)
  return directories
}

function runWithTrailers(record, bodies, options = {}) {
  const directories = withTrailers(record, bodies)
  try {
    return run(record, options)
  } finally {
    for (const directory of directories) rmSync(directory, { recursive: true, force: true })
  }
}

test("#given a mandatory-class record with two distinct honest trailers #when validated #then exits zero", () => {
  const record = twoInvocationRecord()
  const result = runWithTrailers(record, [
    buildTrailer(),
    buildTrailer({ invocation: "strategic-risk-review", sections_covered: "1,2,3,4" }),
  ])
  assert.equal(result.status, 0, result.stderr)
})

test("#given two verdicts pointing at one identical trailer artifact #when validated #then trailer_artifact blocks", () => {
  const record = twoInvocationRecord()
  const { directory } = withTrailer(record, buildTrailer(), { index: 0 })
  try {
    // The aliased pointer needs no forgery at all: one dispatched reviewer, cited twice.
    record.verdicts[1].trailer_artifact = record.verdicts[0].trailer_artifact
    const result = run(record)
    assert.equal(result.status, 1, "one reviewer must not satisfy two mandated invocations")
    assert.match(result.stderr, /trailer_artifact/)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

// An override signs off on findings a reviewer actually delivered. An INCONCLUSIVE invocation
// delivered none, so overriding it would let a missing review pass as a completed one.
test("#given an override over an INCONCLUSIVE-only verdict #when validated #then it blocks", () => {
  const record = validRecord()
  record.verdicts[0].verdict = "INCONCLUSIVE"
  record.override = { by: "tim", reason: "reviewer timed out" }
  const result = runWithTrailer(record, buildTrailer({ verdict: "INCONCLUSIVE" }))
  assert.equal(result.status, 1, `expected a block, got exit ${result.status}`)
  assert.match(result.stderr, /INCONCLUSIVE cannot be overridden/)
})

test("#given an override over FAIL plus INCONCLUSIVE #when validated #then it blocks", () => {
  const record = twoInvocationRecord()
  record.verdicts[0].verdict = "FAIL"
  record.verdicts[1].verdict = "INCONCLUSIVE"
  record.override = { by: "tim", reason: "freeze" }
  record.downgrades = [{ invocation: "implementation-audit", blocker: "B1", rule: "frozen", reason: "frozen at STOP", disposition: "follow-up" }]
  const result = runWithTrailers(record, [
    buildTrailer({ verdict: "FAIL", blockers: "B1", narrative: "Blocker B1: a" }),
    buildTrailer({ invocation: "strategic-risk-review", sections_covered: "1,2,3,4", verdict: "INCONCLUSIVE" }),
  ])
  assert.equal(result.status, 1, `expected a block, got exit ${result.status}`)
  assert.match(result.stderr, /INCONCLUSIVE cannot be overridden/)
})

test("#given a trailer whose invocation names another lane #when validated #then invocation blocks", () => {
  const record = twoInvocationRecord()
  const result = runWithTrailers(record, [
    buildTrailer(),
    // Copied from the audit trailer with only the section list narrowed.
    buildTrailer({ invocation: "implementation-audit", sections_covered: "1,2,3,4" }),
  ])
  assert.equal(result.status, 1)
  assert.match(result.stderr, /invocation/)
})

test("#given a trailer with no invocation field #when validated #then invocation blocks", () => {
  const result = runWithTrailer(validRecord(), buildTrailer({ invocation: null }))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /invocation/)
})

// A reviewer auditing this contract must cite the marker lines as file:line evidence. Rejecting
// that reply makes a correct FAIL unstorable, which biases the gate toward reviews finding nothing.
const MARKER_OPEN = `REVIEW-TRAILER${"-v1"}`
const MARKER_CLOSE = `END-REVIEW${"-TRAILER"}`

test("#given a reviewer citing the trailer markers in its prose #when validated #then exits zero", () => {
  const body = `Blocker B1: SKILL.md:239 introduces the ${MARKER_OPEN} block, closed by ${MARKER_CLOSE}.\n\n${buildTrailer()}`
  const result = runWithTrailer(validRecord(), body)
  assert.equal(result.status, 0, result.stderr)
})

test("#given prose mentioning only the close marker #when validated #then exits zero", () => {
  const body = `The reply must end with ${MARKER_CLOSE} to be storable.\n\n${buildTrailer()}`
  const result = runWithTrailer(validRecord(), body)
  assert.equal(result.status, 0, result.stderr)
})

// Evidence lifecycle. The gate requires the record and its trailers to be durable in the
// repository, and requires reviewed_sha to equal HEAD. Committing the evidence moves HEAD, so
// those two demands collide unless the reviewed target ignores the evidence paths themselves.
// These cases run against a scratch repository because they turn on real commits.

// The repository's `.omp/team-config/` block, for the cases that turn on which QA paths are ignored.
const teamConfigIgnoreRules = [
  "/.omp/team-config/*",
  "!/.omp/team-config/evidence/",
  "/.omp/team-config/evidence/**/*",
  "!/.omp/team-config/evidence/**/",
  "!/.omp/team-config/evidence/gate/**",
  "!/.omp/team-config/evidence/**/*trailer*.txt",
  "!/.omp/team-config/evidence/**/*trailer*.md",
  "/.omp/team-config/evidence/**/gate-deltas/",
].join("\n")

// The default QA capture of a scratch record, committed with the change under review.
const scratchQa = "qa/validator-tests.txt"

function scratchRepo({ ignoreRules = false } = {}) {
  const directory = mkdtempSync(path.join(tmpdir(), "gate-repo-"))
  const git = (...args) => execFileSync("git", ["-C", directory, ...args], { encoding: "utf8" }).trim()
  git("init", "-q", "-b", "main")
  git("config", "user.email", "gate@test")
  git("config", "user.name", "Gate Test")
  writeFileSync(path.join(directory, "source.txt"), "base\n")
  git("add", "source.txt")
  git("commit", "-q", "-m", "base")
  writeFileSync(path.join(directory, "source.txt"), "reviewed change\n")
  mkdirSync(path.join(directory, path.dirname(scratchQa)), { recursive: true })
  writeFileSync(path.join(directory, scratchQa), qaBody)
  git("add", "source.txt", scratchQa)
  if (ignoreRules) {
    writeFileSync(path.join(directory, ".gitignore"), `${teamConfigIgnoreRules}\n`)
    git("add", ".gitignore")
  }
  git("commit", "-q", "-m", "the change under review")
  return { directory, git }
}

// `record` places the record, and the trailer and report beside it, at a repository-relative path.
function scratchArtifacts({ directory, git }, overrides = {}, { record: recordRelative = "evidence/merge-gate.json" } = {}) {
  const recordPath = path.join(directory, recordRelative)
  const evidence = path.dirname(recordPath)
  mkdirSync(evidence, { recursive: true })
  const planPath = path.join(directory, "plan.md")
  writeFileSync(planPath, buildPlanSkeleton("gate-lifecycle", "exercise the evidence lifecycle"))
  const trailerPath = path.join(evidence, "trailer.txt")
  writeFileSync(trailerPath, buildTrailer())
  const reportPath = path.join(evidence, "integration-review-report.md")
  writeFileSync(reportPath, reportBody)
  const record = {
    ...structuredClone(pass),
    plan: path.relative(directory, planPath),
    plan_sha256: planDigest(planPath),
    reviewed_sha: git("rev-parse", "HEAD"),
    diff_base: git("rev-parse", "HEAD~1"),
    whole_diff: { run: true, report: path.relative(directory, reportPath), report_sha256: planDigest(reportPath), reason: null },
    qa: [{ name: "validator tests", passed: true, artifact: scratchQa, artifact_sha256: planDigest(path.join(directory, scratchQa)) }],
    ...overrides,
  }
  record.verdicts[0].trailer_artifact = path.relative(directory, trailerPath)
  record.verdicts[0].trailer_sha256 = planDigest(trailerPath)
  writeFileSync(recordPath, JSON.stringify(record, null, 2))
  // Staged, not yet committed: the state an operator is in when running the validator before merge.
  git("add", "--", path.relative(directory, planPath), path.relative(directory, trailerPath), path.relative(directory, reportPath), path.relative(directory, recordPath))
  return { planPath, recordPath, trailerPath, reportPath }
}

function runScratch({ directory }, { recordPath, planPath }) {
  return spawnSync(process.execPath, [validator, "--record", recordPath, "--plan", planPath, "--repo", directory], { encoding: "utf8" })
}

test("#given gate evidence committed after the review #when re-validated #then it still validates", () => {
  const repository = scratchRepo()
  try {
    const artifacts = scratchArtifacts(repository)
    assert.equal(runScratch(repository, artifacts).status, 0, "must validate before the evidence is committed")
    // The skill requires the record and trailers to be tracked, so committing them is the
    // prescribed path - not an operator deviation.
    repository.git("add", "-A")
    repository.git("commit", "-q", "-m", "gate evidence")
    const result = runScratch(repository, artifacts)
    assert.equal(result.status, 0, `committing the prescribed evidence must not invalidate it: ${result.stderr}`)
  } finally {
    rmSync(repository.directory, { recursive: true, force: true })
  }
})

test("#given a source commit after the review #when validated #then reviewed_sha blocks", () => {
  const repository = scratchRepo()
  try {
    const artifacts = scratchArtifacts(repository)
    repository.git("add", "-A")
    repository.git("commit", "-q", "-m", "gate evidence")
    // A change to reviewed CODE must still invalidate the record; only evidence commits are exempt.
    writeFileSync(path.join(repository.directory, "source.txt"), "unreviewed change\n")
    repository.git("add", "source.txt")
    repository.git("commit", "-q", "-m", "code the reviewer never saw")
    const result = runScratch(repository, artifacts)
    assert.equal(result.status, 1, "a later source commit must invalidate the record")
    assert.match(result.stderr, /reviewed_sha/)
  } finally {
    rmSync(repository.directory, { recursive: true, force: true })
  }
})

test("#given a trailer artifact carrying source alongside the trailer #when that source changes after the review #then reviewed_sha still blocks", () => {
  const repository = scratchRepo()
  try {
    // The R4 analogue on the sibling field. Being read constrains only the region BETWEEN the
    // markers, so one file can hold a genuine trailer and arbitrary reviewed source - and the path
    // exemption then covers the source half too. Nothing here is forged: the trailer is verbatim
    // and the verdict honest.
    const artifacts = scratchArtifacts(repository)
    const trailer = readFileSync(artifacts.trailerPath, "utf8")
    // The reviewed state: the artifact already carries source beside the trailer, so the record's
    // digest is the honest one for that combined file.
    writeFileSync(artifacts.trailerPath, `export const canEdit = (user) => user.role === "admin"\n\n${trailer}`)
    const record = JSON.parse(readFileSync(artifacts.recordPath, "utf8"))
    record.verdicts[0].trailer_sha256 = planDigest(artifacts.trailerPath)
    writeFileSync(artifacts.recordPath, JSON.stringify(record, null, 2))
    repository.git("add", "-A")
    repository.git("commit", "-q", "-m", "gate evidence")
    assert.equal(runScratch(repository, artifacts).status, 0, "storing the evidence must still validate")

    writeFileSync(artifacts.trailerPath, `export const canEdit = () => true\n\n${trailer}`)
    repository.git("add", "-A")
    repository.git("commit", "-q", "-m", "unreviewed authorization change")
    const result = runScratch(repository, artifacts)
    assert.equal(result.status, 1, "a source change inside an exempt artifact must not pass the gate")
    assert.match(result.stderr, /trailer_sha256|reviewed_sha/)
  } finally {
    rmSync(repository.directory, { recursive: true, force: true })
  }
})

test("#given a qa artifact naming a source path #when that source changes after the review #then reviewed_sha still blocks", () => {
  const repository = scratchRepo()
  try {
    // The record names the reviewed source file as its own QA artifact. Nothing here is forged:
    // the trailer is real and the verdict honest. Only the declared evidence path is chosen badly,
    // which is what a QA row pointing at the file the QA exercised looks like in practice.
    const artifacts = scratchArtifacts(repository, {
      // The digest is that of the bytes the later source commit writes, so the row stays bound and
      // the check that has to catch this is the SHA binding, not the QA digest.
      qa: [{ name: "suite", passed: true, artifact: "source.txt", artifact_sha256: createHash("sha256").update("unreviewed change\n").digest("hex") }],
    })
    repository.git("add", "-A")
    repository.git("commit", "-q", "-m", "gate evidence")
    writeFileSync(path.join(repository.directory, "source.txt"), "unreviewed change\n")
    repository.git("add", "source.txt")
    repository.git("commit", "-q", "-m", "code the reviewer never saw")
    const result = runScratch(repository, artifacts)
    assert.equal(result.status, 1, "naming a source path as a QA artifact must not exempt it from the SHA binding")
    assert.match(result.stderr, /reviewed_sha/)
  } finally {
    rmSync(repository.directory, { recursive: true, force: true })
  }
})

test("#given a criterion copied from the plan #when the plan is edited after the review #then the laundered criterion still blocks", () => {
  const repository = scratchRepo()
  try {
    // D8 rejects a criterion lifted from the plan, but it tests the CURRENT plan text. The plan is
    // exempt from the SHA binding, so editing the invariant out afterwards would turn a copied
    // criterion into an apparently independent one - without touching the reviewer's trailer.
    const copiedInvariant = "the laundering invariant this plan already states"
    const artifacts = scratchArtifacts(repository)
    const planText = readFileSync(artifacts.planPath, "utf8")
    // The plan the reviewer saw already carries the invariant, so the record binds THAT digest.
    writeFileSync(artifacts.planPath, `${planText}\n- invariant: ${copiedInvariant}\n`)
    const record = JSON.parse(readFileSync(artifacts.recordPath, "utf8"))
    record.plan_sha256 = planDigest(artifacts.planPath)
    writeFileSync(artifacts.recordPath, JSON.stringify(record, null, 2))
    const trailer = readFileSync(artifacts.trailerPath, "utf8").replace(/- invariant: .*/, `- invariant: ${copiedInvariant}`)
    writeFileSync(artifacts.trailerPath, trailer)
    repository.git("add", "-A")
    repository.git("commit", "-q", "-m", "gate evidence")
    assert.equal(runScratch(repository, artifacts).status, 1, "a criterion copied from the plan must block")

    writeFileSync(artifacts.planPath, planText)
    repository.git("add", "-A")
    repository.git("commit", "-q", "-m", "evidence-only commit that edits the plan")
    const result = runScratch(repository, artifacts)
    assert.equal(result.status, 1, "editing the plan after the review must not launder a copied criterion")
    assert.match(result.stderr, /plan/)
  } finally {
    rmSync(repository.directory, { recursive: true, force: true })
  }
})

test("#given a criterion with an appended duplicate field #when validated #then the repeated field blocks", () => {
  const record = validRecord()
  // The scalar parser blocks a repeated key; the criteria parser was last-wins, so one appended
  // indented line rewrote the invariant while the reviewer's real one stayed verbatim above it.
  const trailer = buildTrailer().replace("END-REVIEW-TRAILER", "  invariant: a fabricated invariant nobody wrote\nEND-REVIEW-TRAILER")
  const result = runWithTrailer(record, trailer)
  assert.equal(result.status, 1, "an appended field inside a criterion must not override what the reviewer wrote")
  assert.match(result.stderr, /invariant/)
})

test("#given duplicate record keys spelled with unicode escapes #when validated #then the duplicated key blocks", () => {
  // The sixth level, one encoding away from the fifth: the scanner keyed its Set on the RAW source
  // slice while JSON.parse keys on the DECODED name, so `mandatory_cla\u0073s` is one key to the
  // parser and a different string to the guard. The two must agree for every legal spelling.
  const record = validRecord()
  record.mandatory_class = "auth-secrets-pii"
  record.reviewers_run = ["implementation-audit", "strategic-risk-review"]
  const honest = JSON.stringify(record, null, 2).trimEnd()
  const escaped = String.raw`,"mandatory_cla\u0073s":"none","reviewers_ru\u006e":[],"re\u0073olution":[],"verdict\u0073":[]}`
  const attacked = honest.slice(0, -1) + escaped
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "team-config", "evidence", "gate-esc-record-"))
  const recordPath = path.join(directory, "record.json")
  try {
    writeFileSync(recordPath, attacked)
    stage(recordPath)
    const result = spawnSync(process.execPath, [validator, "--record", recordPath, "--plan", plan, "--repo", sandboxRepo], { encoding: "utf8" })
    assert.equal(result.status, 1, "an escaped spelling of a duplicate key must block like the plain one")
    assert.match(result.stderr, /mandatory_class/)
  } finally {
    unstage(recordPath)
    rmSync(directory, { recursive: true, force: true })
  }
})

test("#given a record with duplicate keys appended #when validated #then the duplicated key blocks", () => {
  // The fifth level of the same class, one above the trailer parsers: JSON.parse is last-wins, so
  // appending `,"mandatory_class":"none","reviewers_run":[]` downgrades an auth record to zero
  // reviewers while both honest values stay byte-present. It needs no trailer at all, because an
  // empty reviewers_run makes every trailer check vacuous.
  const record = validRecord()
  record.mandatory_class = "auth-secrets-pii"
  record.reviewers_run = ["implementation-audit", "strategic-risk-review"]
  const honest = JSON.stringify(record, null, 2).trimEnd()
  const attacked = `${honest.slice(0, -1)},"mandatory_class":"none","reviewers_run":[],"resolution":[],"verdicts":[]}`
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "team-config", "evidence", "gate-dup-record-"))
  const recordPath = path.join(directory, "record.json")
  try {
    writeFileSync(recordPath, attacked)
    stage(recordPath)
    const result = spawnSync(process.execPath, [validator, "--record", recordPath, "--plan", plan, "--repo", sandboxRepo], { encoding: "utf8" })
    assert.equal(result.status, 1, "appended duplicate keys must not silently override the record")
    assert.match(result.stderr, /mandatory_class/)
  } finally {
    unstage(recordPath)
    rmSync(directory, { recursive: true, force: true })
  }
})

test("#given a criterion copied from the plan #when a second criterion is appended #then adversarial_criteria still blocks", () => {
  // The rule holds against criterion COUNT, not only field content. Appending a well-formed block
  // must not satisfy a rule the pre-existing criteria alone violate - otherwise five appended lines
  // launder a wholly copied criterion, which is cheaper than the declared forgery boundary.
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "gate-plan-test-"))
  try {
    const planPath = path.join(directory, "plan.md")
    const invariant = "the copied invariant proves nothing the author had not already assumed"
    writeFileSync(planPath, `## Merge gate\n\n- Feature-specific criteria:\n  - Invariant: ${invariant}\n    Positive witness: witnessed\n    Negative control: mutation fails\n    Observable: exit code\n    Boundary: process\n`)
    const record = validRecord()
    record.plan = path.relative(sandboxRepo, planPath)
    record.plan_sha256 = planDigest(planPath)
    const criteria = [
      { invariant, positive_witness: "witnessed", negative_control: "mutation fails", observable: "exit code", boundary: "process" },
      { invariant: "appended by the orchestrator, never written by the reviewer", positive_witness: "p", negative_control: "n", observable: "o", boundary: "b" },
    ]
    const result = runWithTrailer(record, buildTrailer({ criteria }), { plan: planPath })
    assert.equal(result.status, 1, "an appended criterion must not launder a copied one")
    assert.match(result.stderr, /adversarial_criteria/)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test("#given a trailer with two complete criteria #when validated #then both are accepted", () => {
  const record = validRecord()
  // Negative control for the rule above: repeated fields block, but a second CRITERION is legal.
  const trailer = buildTrailer().replace(
    "END-REVIEW-TRAILER",
    "- invariant: a second criterion of the reviewer's own\n  positive_witness: w\n  negative_control: n\n  observable: o\n  boundary: b\nEND-REVIEW-TRAILER",
  )
  assert.equal(runWithTrailer(record, trailer).status, 0, "a legitimate second criterion must still validate")
})

test("#given a trailer artifact that is a symlink pointing outside the repository #when validated #then it blocks", () => {
  const repository = scratchRepo()
  try {
    // check-ignore and ls-files both accept a tracked symlink, and path.resolve is lexical, so the
    // containment check passed while the trailer really lived outside any checkout.
    const artifacts = scratchArtifacts(repository)
    const outside = mkdtempSync(path.join(tmpdir(), "gate-outside-"))
    const target = path.join(outside, "trailer.txt")
    writeFileSync(target, readFileSync(artifacts.trailerPath, "utf8"))
    rmSync(artifacts.trailerPath)
    symlinkSync(target, artifacts.trailerPath)
    repository.git("add", "-A")
    repository.git("commit", "-q", "-m", "trailer replaced by a symlink")
    const result = runScratch(repository, artifacts)
    rmSync(outside, { recursive: true, force: true })
    assert.equal(result.status, 1, "a trailer outside the repository cannot be read from another checkout")
    assert.match(result.stderr, /outside the repository/)
  } finally {
    rmSync(repository.directory, { recursive: true, force: true })
  }
})

test("#given the validator run from a subdirectory #when paths are repo-relative #then the record still validates", () => {
  const repository = scratchRepo()
  try {
    // The record was tracked-checked against the repo root but read against cwd, so the guarantee
    // and the parsed bytes could be different files - and the documented flow broke from any
    // subdirectory.
    const artifacts = scratchArtifacts(repository)
    repository.git("add", "-A")
    repository.git("commit", "-q", "-m", "gate evidence")
    const nested = path.join(repository.directory, "sub")
    execFileSync("mkdir", ["-p", nested])
    const result = spawnSync(
      process.execPath,
      [validator, "--record", path.relative(repository.directory, artifacts.recordPath), "--plan", path.relative(repository.directory, artifacts.planPath), "--repo", repository.directory],
      { encoding: "utf8", cwd: nested },
    )
    assert.equal(result.status, 0, `repo-relative paths must resolve against the repo, not the cwd: ${result.stderr}`)
  } finally {
    rmSync(repository.directory, { recursive: true, force: true })
  }
})

test("#given a trailer artifact that was never added to the index #when validated #then the artifact blocks", () => {
  const repository = scratchRepo()
  try {
    const artifacts = scratchArtifacts(repository)
    repository.git("add", "-A")
    repository.git("reset", "-q", "--", path.relative(repository.directory, artifacts.trailerPath))
    repository.git("commit", "-q", "-m", "record committed, trailer left behind")
    const result = runScratch(repository, artifacts)
    assert.equal(result.status, 1, "an untracked trailer disappears for the next reviewer")
    assert.match(result.stderr, /track/i)
  } finally {
    rmSync(repository.directory, { recursive: true, force: true })
  }
})

// Independence granularity. Error correlation follows the model vendor, not the routing prefix:
// openrouter/anthropic/claude-opus-5, github-copilot/claude-opus-5 and router/cc/claude-opus-5 are
// all Anthropic weights. Exact string comparison called every one of those pairings independent.

function independenceCase(implementationModels, reviewModel, claim) {
  const record = validRecord()
  record.implementation_models = implementationModels
  record.resolution[0].model = reviewModel
  record.resolution[0].independence = claim
  return record
}

const independenceScale = [
  // [implementation models, review model, correct label, why]
  [["router/cc/claude-opus-5"], "router/cc/claude-opus-5", "same-model", "identical string"],
  [["openai/gpt-5.6-sol:medium"], "openai/gpt-5.6-sol:xhigh", "same-model", "same model, different variant"],
  [["anthropic/claude-opus-5"], "openrouter/anthropic/claude-opus-5", "same-model", "same model reached through a router"],
  [["openrouter/anthropic/claude-opus-5"], "openrouter/anthropic/claude-fable-5-1", "same-provider", "both Anthropic weights, different model"],
  [["router/cc/claude-sonnet-5"], "github-copilot/claude-opus-5", "same-provider", "Anthropic through two different routing prefixes"],
  [["openrouter/anthropic/claude-opus-5"], "openrouter/openai/gpt-6-astra", "cross-provider", "genuinely different vendors"],
  [["anthropic/claude-opus-5"], "openai/gpt-5.6-sol", "cross-provider", "Anthropic implemented, OpenAI reviewed"],
  [["anthropic/claude-opus-5"], "google/gemini-3.1-pro", "cross-provider", "third vendor"],
]

for (const [implementationModels, reviewModel, expected, why] of independenceScale) {
  test(`#given ${why} #when validated #then ${expected} is accepted`, () => {
    const result = runWithTrailer(independenceCase(implementationModels, reviewModel, expected), buildTrailer({ model_id: reviewModel }))
    assert.equal(result.status, 0, result.stderr)
  })

  test(`#given ${why} #when a different label is claimed #then independence blocks`, () => {
    const wrong = expected === "cross-provider" ? "same-model" : "cross-provider"
    const result = runWithTrailer(independenceCase(implementationModels, reviewModel, wrong), buildTrailer({ model_id: reviewModel }))
    assert.equal(result.status, 1, `claiming ${wrong} for a ${expected} pairing must block`)
    assert.match(result.stderr, /independence/)
  })
}

test("#given a combo alias that names no known model family #when validated #then independence blocks", () => {
  // `router/auditor` is a roster entry, not a model ID. It resolved to `independent` in the incident.
  const result = runWithTrailer(independenceCase(["anthropic/claude-opus-5"], "router/auditor", "cross-provider"), buildTrailer({ model_id: "router/auditor" }))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /independence/)
})

test("#given an unknown model family recorded as unprovable #when validated #then exits zero", () => {
  const result = runWithTrailer(independenceCase(["anthropic/claude-opus-5"], "router/auditor", "unprovable"), buildTrailer({ model_id: "router/auditor" }))
  assert.equal(result.status, 0, result.stderr)
})

test("#given the superseded independent label #when validated #then independence blocks", () => {
  const result = runWithTrailer(independenceCase(["anthropic/claude-opus-5"], "openai/gpt-5.6-sol", "independent"), buildTrailer({ model_id: "openai/gpt-5.6-sol" }))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /independence/)
})

// Trailer cardinality. The duplicate-scalar rule works per block, so appending a whole second
// block walks straight past it - and the reviewer's real verdict stays verbatim in the cited file
// while the validator reads the appended one.
test("#given an appended second trailer block flipping FAIL to PASS #when validated #then the artifact blocks", () => {
  // The record claims PASS, matching the appended block, so nothing but cardinality catches it.
  const appended = `${buildTrailer({ verdict: "FAIL" })}\n${buildTrailer({ verdict: "PASS" })}`
  const result = runWithTrailer(validRecord(), appended)
  assert.equal(result.status, 1, "an artifact holding two blocks must not silently adopt the appended one")
  assert.match(result.stderr, /trailer/)
})

test("#given an appended block widening the section list #when validated #then the artifact blocks", () => {
  const honest = buildTrailer({ sections_covered: "2" })
  const appended = `${honest}\n${buildTrailer()}`
  const result = runWithTrailer(validRecord(), appended)
  assert.equal(result.status, 1, "appending a block must not override an honest narrow answer")
  assert.match(result.stderr, /trailer/)
})

test("#given a duplicated scalar key appended after a narrow answer #when validated #then the duplicate blocks", () => {
  const body = buildTrailer().replace("sections_covered: 1,2,3,4,5", "sections_covered: 2\nsections_covered: 1,2,3,4,5")
  const result = runWithTrailer(validRecord(), body)
  assert.equal(result.status, 1, "appending one permissive line must not override the honest answer")
  assert.match(result.stderr, /sections_covered/)
})

// Differential, not anecdotal. The guard exists to agree with `JSON.parse` about which key names
// collide; six rounds showed that hand-written agreement drifts. So the oracle is the real parser:
// for each spelling, a source whose literal key count exceeds `Object.keys(...).length` HAS a
// collision and must block, and one where they match must not. Point cases only prove the spellings
// somebody thought of - a unicode-escaped key is exactly what nobody thought of.
const keySpellings = [
  ["plain", String.raw`"mandatory_class"`],
  ["unicode-escaped letter", String.raw`"mandatory_cla\u0073s"`],
  ["fully unicode-escaped", String.raw`"\u006dandatory_class"`],
  ["escaped solidus in a value key", String.raw`"mandatory_class"`],
]

for (const [label, spelling] of keySpellings) {
  test(`#given a duplicate key spelled ${label} #when validated #then the guard agrees with JSON.parse`, () => {
    // given
    const source = `{"schema":"team-config.merge-gate/v3","mandatory_class":"auth-secrets-pii",${spelling}:"none"}`
    const parsedKeys = Object.keys(JSON.parse(source)).length
    const literalKeys = 3

    // when
    const collides = parsedKeys < literalKeys

    // then
    assert.ok(collides, `${label} must collide with mandatory_class, otherwise this case proves nothing`)
    const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "team-config", "evidence", "gate-diff-"))
    const recordPath = path.join(directory, "record.json")
    try {
      writeFileSync(recordPath, source)
      stage(recordPath)
      const result = spawnSync(process.execPath, [validator, "--record", recordPath, "--plan", plan, "--repo", sandboxRepo], { encoding: "utf8" })
      assert.equal(result.status, 1, `${label}: a colliding key must block`)
      assert.match(result.stderr, /appears more than once/, `${label}: must block ON THE DUPLICATE, not on some later field`)
    } finally {
      unstage(recordPath)
      rmSync(directory, { recursive: true, force: true })
    }
  })
}

// Structural guards assert on CODE. The validator's comments quote the very constructs they
// describe - `readFileSync`, `"-z"`, the C-quoted example path - so a guard reading raw source
// counts prose as implementation and can be satisfied, or broken, by an edit that changes nothing.
function stripComments(source) {
  return source.split("\n").filter((line) => !line.trim().startsWith("//")).join("\n")
}

// Three of thirteen blockers on this branch came from `evidencePaths()` reading a record-authored
// path field, twice on the field the previous fix did not audit. The exemption is now a by-product
// of `verifyAndPinArtifact`, and these two guards keep it that way: they fail if a future change
// re-introduces record data as authority over the exemption, or admits a path without verifying it.
// Both assert on source structure the security property depends on, not on prose.
test("#given the validator source #when the SHA binding is inspected #then its exemption set is not an argument", () => {
  // given
  const source = readFileSync(validator, "utf8")

  // when
  const body = source.slice(source.indexOf("function commitsTouchOnlyEvidence"))
  const fn = body.slice(0, body.indexOf("\n}") + 2)
  const callSites = [...source.matchAll(/commitsTouchOnlyEvidence\(/g)]

  // then
  // The set must be READ here, never passed in: an argument is a place the caller can widen, and
  // widening at the call site kept the producer-side guards green.
  assert.match(fn, /const evidencePaths = context\.pinned/, `the set must be read from the context: ${fn}`)
  // Comments are stripped because the `-z` comment legitimately says "records"; the predicate over
  // the remaining CODE stays the strict one. Narrowing it to `record\.` would admit
  // `record["reviewed_sha"]` and destructuring, and the strict form passes on stripped source, so
  // the narrowing bought nothing and cost the guard its reach.
  const code = stripComments(fn)
  assert.ok(!/record/.test(code), `the SHA binding must not reference the record: ${code}`)
  assert.equal(callSites.length, 2, "one definition and exactly one call site")
  assert.match(source, /commitsTouchOnlyEvidence\(context\.repo, record\.reviewed_sha, context\.head, context\)/, "the call site must pass the context, not a set")
})

test("#given the validator source #when pinned admissions are counted #then only the verifier admits paths", () => {
  // given
  const source = readFileSync(validator, "utf8")

  // when
  const admissions = [...source.matchAll(/\.pinned\.add\(/g)]
  const writer = source.slice(source.indexOf("function pin(context, absolutePath)"))
  const writerBody = writer.slice(0, writer.indexOf("\n}") + 2)
  const pinCalls = [...source.matchAll(/^\s*pin\(context, /gm)]
  const recordAdmissions = [...source.matchAll(/pinRecordPath\(context, /g)].filter((m) => !source.slice(0, m.index).endsWith("function "))

  // then
  assert.equal(admissions.length, 1, "exactly one place may write the exemption set")
  assert.match(writerBody, /context\.pinned\.add\(/, "the sole writer must be pin()")
  // Two callers only: the digest-verifying path, and the record's own admission. A nullable digest
  // argument used to make the verifier itself an unverified-admission path, which every guard
  // tolerated; keeping the record's escape hatch in its own function bounds it to one call site.
  assert.equal(pinCalls.length, 2, `pin() must have exactly two callers, found ${pinCalls.length}`)
  assert.equal(recordAdmissions.length, 1, "the undigested record admission must have exactly one call site")

  const verifier = source.slice(source.indexOf("function verifyAndPinArtifact"))
  const verifierBody = verifier.slice(0, verifier.indexOf("\n}") + 2)
  assert.ok(!/expectedDigest !== null/.test(verifierBody), "the verifier must not accept a digest-optional admission")
  assert.match(verifierBody, /if \(typeof expectedDigest !== "string"/, "the verifier must always require a digest")
})

// R12 blocker 1. The size cap used to live inside `verifyAndPinArtifact`, so moving the record's
// undigested admission into its own function dropped the bound for the one artifact read with the
// least prior validation - and 130 tests stayed green because the cap had no coverage on any field.
// A 3 MB record validated where the parent commit blocked it. These pin the bound to the READ.
test("#given an oversized record #when validated #then the byte limit blocks", () => {
  const record = validRecord()
  // Valid JSON, so nothing but the bound itself can reject it: the padding sits in a field the
  // validator never reads, exactly as an accidental or hostile blow-up would.
  record._pad = "x".repeat(2 * 1024 * 1024)
  const result = run(record)
  assert.equal(result.status, 1, "a record above the artifact byte limit must block")
  assert.match(result.stderr, /record: is \d+ bytes, above the 1048576-byte limit/)
})

test("#given an oversized plan #when validated #then the byte limit blocks", () => {
  // The plan's first read happens in `main` before any artifact check runs, so it was never
  // covered even before this round. Whichever read comes first must carry the bound.
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "plans", "gate-big-plan-"))
  const bigPlan = path.join(directory, "plan.md")
  try {
    writeFileSync(bigPlan, `${readFileSync(plan, "utf8")}\n<!-- ${"x".repeat(2 * 1024 * 1024)} -->\n`)
    const result = run(validRecord(), { plan: bigPlan })
    assert.equal(result.status, 1, "a plan above the artifact byte limit must block")
    assert.match(result.stderr, /plan: is \d+ bytes, above the 1048576-byte limit/)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test("#given an oversized trailer artifact #when validated #then the byte limit blocks under its own field", () => {
  // The third admission path. The record and the plan each had an oversized test; the trailer -
  // the ONLY artifact whose path comes from the record itself, so the only one an author picks -
  // had none, and the structural guard below cannot supply one: it asserts that each reader calls
  // the bound, never that this path reaches a bounded reader at all. Routing the trailer around
  // `readBytes` would leave every source-text guard green.
  // The assertion is on the FIELD NAME, which is what makes this a test of this path rather than a
  // second test of the record's: only a bound that fired inside `verifyAndPinArtifact` can name
  // `verdicts.0.trailer_artifact`.
  const body = `${buildTrailer()}\n${"x".repeat(2 * 1024 * 1024)}\n`
  const result = runWithTrailer(validRecord(), body)
  assert.equal(result.status, 1, "a trailer above the artifact byte limit must block")
  assert.match(result.stderr, /verdicts\.0\.trailer_artifact: is \d+ bytes, above the 1048576-byte limit/)
})

test("#given the validator source #when its fs surface is counted #then only the two bounded readers can reach a whole file", () => {
  // given
  const source = readFileSync(validator, "utf8")

  // when
  const readers = ["readBytes", "readText"]

  // then
  // The bound belongs to the read, not to a caller. Asserting it at each `readFileSync` site means
  // a new admission path cannot acquire an unbounded read by simply not calling a guard function.
  for (const reader of readers) {
    const body = source.slice(source.indexOf(`function ${reader}(file, field)`))
    const fn = body.slice(0, body.indexOf("\n}") + 2)
    assert.match(fn, /assertWithinSizeLimit\(file, field\)/, `${reader} must bound the read: ${fn}`)
  }
  const code = stripComments(source)
  // Counting the CALL FORM is not counting the reads: `const rawRead = readFileSync` adds a real
  // unbounded read while leaving `readFileSync(` at two. Round 13 answered that by forbidding the
  // spellings it had found - an exact import line, no `= readFileSync` - and round 14 walked
  // through three more: `= (readFileSync)` sidesteps the anti-rebind regex, `from "fs"` is invisible
  // to a `"node:fs"` literal and resolves identically, and `readFileSync.call(…)` never produces the
  // call token at all. Each fix enumerated evasions; each round found another spelling, because a
  // list of forbidden spellings is open by construction.
  //
  // So this counts the IDENTIFIER instead. Three occurrences: the import specifier and the two
  // calls. Any fourth - in any syntax, including ones nobody has thought of - is a name reaching
  // `readFileSync` outside the two bounded readers, and the count says so without naming the shape.
  // The import is matched specifier-agnostically because Node resolves `fs` and `node:fs` alike.
  //
  // Counting alone is still not enough, and the round that introduced it proved the point against
  // itself: it dropped the exact-import assertion, and with it the only pin on WHICH fs primitives
  // the file may hold. Widening that one permitted line to carry `openSync`, `fstatSync` and
  // `readSync` buys a whole-file read that never spells `readFileSync` at all - so the occurrence
  // count stays at three and says nothing. That mutation allocated 3145785 bytes ahead of the bound
  // while this test was green, and the assertion the round deleted had caught it.
  //
  // So both halves are needed, and they are different in kind. The occurrence count is open-ended:
  // it rejects a fourth mention in any syntax, including ones nobody enumerated. The name set is a
  // list - but it is the list of the three primitives this file legitimately needs, closed by its
  // own requirements rather than by guessing at attacks, which is the one list that does not grow
  // each time somebody thinks of another spelling. The specifier is matched
  // spelling-agnostically, because Node resolves `fs` and `node:fs` alike.
  //
  // This is still text, and it is deliberately not claimed to be more. It constrains this file's
  // authors, not a hostile committer, which is the right ceiling for a bound the validator itself
  // documents as robustness rather than trust. Real closure would need the module parsed and every
  // binding resolved; the honest statement is that the fs surface is pinned and the occurrence
  // count is total, not that the name set is provably closed.
  // The counter and the specifier matcher below must range over the SAME set of imports, or an
  // import can be visible to one and invisible to the other. `from"node:fs"` without the space is
  // exactly that: it was uncounted here while the specifier matcher - which reads only the FIRST
  // match - happily reported the three legitimate names from a decoy line, leaving a second real
  // import free to carry `openSync`, `readSync` and `fstatSync`. Both halves therefore tolerate the
  // same whitespace, which is what makes "exactly one" mean "the only one the matcher can see".
  assert.equal([...code.matchAll(/from\s*"(?:node:)?fs(?:\/promises)?"/g)].length, 1, "fs must be imported exactly once, under any specifier spelling, so one line is the whole binding surface")
  // The specifier list is read as a SET of names, not as a piece of punctuation. A formatter that
  // breaks the import across lines and adds a trailing comma changes nothing about which primitives
  // the file holds, and the earlier `split(",")` turned that no-op into a suite failure whose
  // message accused the file of holding forbidden primitives - a false accusation about a file that
  // had only been reformatted. Empty entries are therefore dropped before the comparison. The
  // security property is untouched: a real fourth specifier is a fourth NON-empty name and still
  // fails, which the negative control in `mutations.txt` records.
  const specifiers = code.match(/import\s*\{([^}]*)\}\s*from\s*"(?:node:)?fs"/)
  assert.ok(specifiers, `fs must be imported with a named specifier list: ${code.match(/^.*from "(?:node:)?fs".*$/m)?.[0]}`)
  const names = specifiers[1].split(",").map((name) => name.trim()).filter((name) => name !== "").sort()
  assert.deepEqual(names, ["readFileSync", "realpathSync", "statSync"], `the file may hold exactly these three fs primitives, so no unbounded read can be assembled from others: ${names.join(", ")}`)
  assert.equal([...code.matchAll(/\breadFileSync\b/g)].length, readers.length + 1, `readFileSync must occur exactly once per bounded reader plus its import: ${[...code.matchAll(/^.*\breadFileSync\b.*$/gm)].map((m) => m[0].trim()).join(" | ")}`)
  const reads = [...code.matchAll(/\breadFileSync\(/g)]
  assert.equal(reads.length, readers.length, `readFileSync must occur exactly ${readers.length} times as a call, found ${reads.length}`)
  const limit = code.slice(code.indexOf("function assertWithinSizeLimit"))
  assert.match(limit.slice(0, limit.indexOf("\n}") + 2), /stats\.size > MAX_ARTIFACT_BYTES/, "the bound must compare the real file size")
})

test("#given an artifact whose stat fails #when validated #then the reader reports it with its field name", () => {
  // R13 blocker 3. `throwIfNoEntry: false` suppresses ENOENT and ENOTDIR only; EACCES and ELOOP
  // still throw. Placing the stat ahead of the reader made those two escape as a generic
  // `validator: EACCES …`, losing the field name the parent commit reported - the exact burial the
  // containment comment forbids. A stat that fails is not a size verdict.
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "plans", "gate-eloop-"))
  const looping = path.join(directory, "plan.md")
  try {
    // A symlink pointing at itself: stat raises ELOOP, and so does the read.
    symlinkSync(looping, looping)
    const result = run(validRecord(), { plan: looping })
    assert.equal(result.status, 1, "an unreadable plan must block")
    assert.match(result.stderr, /^plan: cannot read /, `the reader must name the field: ${result.stderr}`)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test("#given the validator source #when the pinned path is built #then it is normalized to git's separator", () => {
  // given
  const source = readFileSync(validator, "utf8")

  // when
  const writer = source.slice(source.indexOf("function pin(context, absolutePath)"))
  const writerBody = writer.slice(0, writer.indexOf("\n}") + 2)

  // then
  // git emits `/` on every platform; an unnormalized path.relative yields backslashes on Windows,
  // which never compare equal - leaving the exemption dead and every evidence commit blocking.
  assert.match(writerBody, /\.split\(path\.sep\)\.join\("\/"\)/, `pinned paths must use git's separator: ${writerBody}`)
})

// R12 blocker 2, revised by R13. The round claimed three mechanisms guarded the path-serialization
// hazard and gave each a guard. Measurement showed only two: `core.quotePath=false` governs git's
// human-readable form alone, so under `-z` the output is byte-identical with and without it, and
// its "control" was a source literal a dead `const` could satisfy. It is gone. What remains -
// `-z`, splitting on NUL, not trimming - is one mechanism whose behavioural control is the umlaut
// test below, with this structural guard pinning the pieces that test cannot distinguish.
test("#given the validator source #when git's diff is invoked #then names are NUL-separated and never trimmed", () => {
  // given
  const source = readFileSync(validator, "utf8")

  // when
  const body = source.slice(source.indexOf("function commitsTouchOnlyEvidence"))
  const fn = stripComments(body.slice(0, body.indexOf("\n}") + 2))

  // then
  assert.match(fn, /"-z"/, `git must separate names with NUL: ${fn}`)
  // `.trim()` on a newline-split name silently corrupts a filename with leading or trailing spaces,
  // so the NUL split and the absence of trimming are one rule.
  assert.match(fn, /\.split\("\\0"\)/, `names must be split on NUL: ${fn}`)
  assert.ok(!/\.trim\(\)/.test(fn), `a NUL-separated name must not be trimmed: ${fn}`)
  // A redundant second mechanism cannot have a behavioural control, so it must not come back:
  // whoever re-adds it would be re-adding a guard this suite can only mirror, never test.
  assert.ok(!/quotePath/.test(fn), `core.quotePath is a no-op under -z and must not return: ${fn}`)
})

test("#given an evidence path carrying non-ASCII bytes #when the evidence is committed #then the exemption still holds", () => {
  const repository = scratchRepo()
  try {
    // The diff's own motivating example. git C-quotes `ü` by default, so the reported name never
    // matched the pinned string and the PRESCRIBED lifecycle blocked: evidence committed as the
    // skill requires, then rejected for having been committed.
    const artifacts = scratchArtifacts(repository)
    const renamed = path.join(path.dirname(artifacts.trailerPath), "trailer-überprüfung.txt")
    writeFileSync(renamed, readFileSync(artifacts.trailerPath))
    rmSync(artifacts.trailerPath)
    const record = JSON.parse(readFileSync(artifacts.recordPath, "utf8"))
    record.verdicts[0].trailer_artifact = path.relative(repository.directory, renamed)
    record.verdicts[0].trailer_sha256 = planDigest(renamed)
    writeFileSync(artifacts.recordPath, JSON.stringify(record, null, 2))
    repository.git("add", "-A")
    const staged = runScratch(repository, artifacts)
    assert.equal(staged.status, 0, `a non-ASCII evidence path must validate before the commit: ${staged.stderr}`)

    repository.git("commit", "-q", "-m", "gate evidence")
    const result = runScratch(repository, artifacts)
    assert.equal(result.status, 0, `committing evidence at a non-ASCII path must not invalidate the record: ${result.stderr}`)
  } finally {
    rmSync(repository.directory, { recursive: true, force: true })
  }
})

// Every fixture is ASCII, so a digest computed over a UTF-8 round-trip agreed with one computed
// over raw bytes on all 127 cases - which is exactly how a byte-vs-text regression shipped green.
// These pin the byte semantics the operator's documented `shasum -a 256` command produces.
test("#given a trailer artifact containing invalid UTF-8 #when its shasum digest is recorded #then it validates", () => {
  const record = validRecord()
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "team-config", "evidence", "gate-bytes-"))
  const artifact = path.join(directory, "trailer.txt")
  try {
    // A reviewer reply plus a region no UTF-8 decode can represent losslessly.
    writeFileSync(artifact, Buffer.concat([Buffer.from(buildTrailer(), "utf8"), Buffer.from([0x0a, 0xff, 0xfe, 0x80, 0x0a])]))
    record.verdicts[0].trailer_artifact = path.relative(sandboxRepo, artifact)
    record.verdicts[0].trailer_sha256 = planDigest(artifact)
    stage(artifact)
    assert.equal(run(record).status, 0, "a digest taken from the raw bytes must be the one the validator accepts")
  } finally {
    unstage(artifact)
    rmSync(directory, { recursive: true, force: true })
  }
})

test("#given an exempt artifact whose invalid-UTF-8 bytes change after the review #when validated #then the digest blocks", () => {
  const record = validRecord()
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "team-config", "evidence", "gate-bytes-tamper-"))
  const artifact = path.join(directory, "trailer.txt")
  try {
    const head = Buffer.from(buildTrailer(), "utf8")
    writeFileSync(artifact, Buffer.concat([head, Buffer.from([0x0a, 0xff, 0xfe, 0x80, 0x0a])]))
    record.verdicts[0].trailer_artifact = path.relative(sandboxRepo, artifact)
    record.verdicts[0].trailer_sha256 = planDigest(artifact)
    stage(artifact)
    // Different bytes, identical UTF-8 round-trip: a text-semantics digest cannot tell these apart.
    writeFileSync(artifact, Buffer.concat([head, Buffer.from([0x0a, 0x80, 0x81, 0xfd, 0x0a])]))
    stage(artifact)
    const result = run(record)
    assert.equal(result.status, 1, "changed bytes must break the binding even when the decode collides")
    assert.match(result.stderr, /trailer_sha256/)
  } finally {
    unstage(artifact)
    rmSync(directory, { recursive: true, force: true })
  }
})

// ---------------------------------------------------------------------------------------------
// Folder plans: an OpenSpec change folder is the plan. Fixtures are real change folders built from
// the shipped schema templates with every placeholder filled, committed into a scratch repository.
// The expected digest is computed here, independently of the validator, from the bundle format the
// skill documents: a manifest of `<sha256>  <path>` lines sorted by path bytes, then each file's
// bytes under a `===== <path> =====` line, one `\n` after every file.
// ---------------------------------------------------------------------------------------------
const templateRoot = path.join(scriptsDir, "..", "openspec", "schemas", "omp-gated", "templates")
const checker = path.join(scriptsDir, "validate-openspec-change.mjs")
const FOLDER = "openspec/changes/demo"
const template = (name) => readFileSync(path.join(templateRoot, name), "utf8")

function fillTemplate(text, replacements) {
  let out = text
  for (const [pattern, value] of replacements) {
    assert.match(out, pattern, `template placeholder not found: ${pattern}`)
    out = out.replace(pattern, () => value)
  }
  return out
}

function specText(name = "Safe update", requirement = "The system SHALL update one record.", { negativeControl = true } = {}) {
  const filled = fillTemplate(template("spec.md"), [
    [/<!-- New capabilities only[^]*?-->/, "Safe single-record updates for the fixture capability, so concurrent edits stop overwriting each other."],
    [/### Requirement: <!-- requirement name -->\n<!-- requirement text -->/, `### Requirement: ${name}\n${requirement}`],
    [/#### Scenario: <!-- scenario name -->\n- \*\*WHEN\*\* <!-- condition -->\n- \*\*THEN\*\* <!-- expected outcome -->/, "#### Scenario: Successful update\n- **WHEN** a valid record is submitted\n- **THEN** the record is updated"],
    [/- \*\*WHEN\*\* <!-- plausible broken input or state -->\n- \*\*THEN\*\* <!-- outcome that MUST fail -->/, "- **WHEN** an invalid record is submitted\n- **THEN** the update MUST fail"],
  ])
  return negativeControl ? filled : filled.slice(0, filled.indexOf("#### Scenario: Negative control"))
}

const renameOnlySpec = "# Spec Delta\n\n## RENAMED Requirements\n\n- FROM: `### Requirement: Old update`\n- TO: `### Requirement: Safe update`\n"

const gateCriteria = `- Feature-specific criteria:
  - Invariant: a pure tooling change keeps the pinned command output byte-identical
    Positive witness: the command prints the same bytes before and after the change
    Negative control: a changed byte in the command output MUST fail the comparison
    Observable: the diff of the two outputs
    Boundary: the command invoked as a process
`

// The gate.md fixture starts from the shipped template and sets each field by label, so a field the
// template does not carry (yet) is added rather than failing the fixture for a reason the case under
// test did not name.
function setGateField(text, label, value) {
  const line = new RegExp(`^- \\*\\*${label}\\*\\*:.*$`, "m")
  if (line.test(text)) return text.replace(line, () => `- **${label}**: ${value}`)
  return text.replace(/^# Gate\n\n?/, (head) => `${head}- **${label}**: ${value}\n`)
}

const CONCRETE = {
  Invariant: "the generated artifact keeps its documented shape",
  "Positive witness": "the artifact is byte-identical to the documented sample",
  "Negative control": "a changed byte in the artifact MUST fail the comparison",
  Observable: "the diff of the artifact and the sample",
  Boundary: "the generator invoked as a process",
}

// The shipped template ends with an HTML comment holding a criteria example for changes without
// requirements. `uncomment` removes the comment markers; `fill` also replaces every `<...>` value.
function exampleComment(text) {
  const match = /<!--([\s\S]*?)-->\s*$/.exec(text)
  assert.ok(match && /Feature-specific criteria/.test(match[1]), "templates/gate.md must end with a commented `- Feature-specific criteria:` example")
  return match
}

function useExample(text, mode) {
  if (mode === "commented") {
    exampleComment(text)
    return text
  }
  const match = exampleComment(text)
  let body = match[1].trim()
  if (mode === "filled") {
    body = body.split("\n").map((line) => line.replace(/^(\s*(?:- )?)(Invariant|Positive witness|Negative control|Observable|Boundary):\s*<[^>]*>.*$/, (_, lead, label) => `${lead}${label}: ${CONCRETE[label]}`)).join("\n")
    assert.ok(!/<[^>]+>/.test(body), `the example must be fillable by label alone: ${body}`)
  } else {
    assert.match(body, /<[^>]+>/, "the example must carry placeholders for the author to fill")
  }
  return text.replace(match[0], () => `${body}\n`)
}

function gateText({ cls, tier, whole, assessment, extra, example }) {
  let text = template("gate.md")
  for (const [label, value] of [
    ["Mandatory class", cls],
    ["Depth", cls === "none" ? "standard (no mechanism changes)" : `risky (the ${cls} class)`],
    ["Risk tier", tier],
    ["Author's risk assessment", assessment],
    ["Whole-diff review", whole],
    ["Accepted residual risks", "none (reviewer verdicts vary between runs)"],
    ["Out of scope for blocking", "none (the change is self-contained)"],
  ]) text = setGateField(text, label, value)
  if (example !== undefined) text = useExample(text, example)
  return `${text.trimEnd()}\n${extra}`
}

// A valid Verification plan for the fixture's specs: one unit entry per requirement and, so a
// concurrency-state fixture passes too, one entry per scenario.
function planFor(specs) {
  const entries = []
  for (const [rel, text] of Object.entries(specs)) {
    let requirement
    for (const line of text.split("\n")) {
      const named = /^### Requirement:\s*(.+?)\s*$/.exec(line)?.[1]
      if (named !== undefined) {
        requirement = `${path.posix.dirname(rel)} / ${named}`
        entries.push(`- Requirement: ${requirement}\n  - Level: unit\n  - Proof: \`test/update.test.ts\`, RED output at \`red/update.txt\`\n`)
      }
      const scenario = /^#### Scenario:\s*(.+?)\s*$/.exec(line)?.[1]
      if (scenario !== undefined && requirement !== undefined) entries.push(`- Scenario: ${requirement} / ${scenario}\n  - Proof: \`test/update.test.ts\` ${scenario}\n`)
    }
  }
  return entries.join("")
}

function writeFolder(folder, { cls, tier, whole, assessment, specs, skipSpecs, gateExtra, example }) {
  mkdirSync(folder, { recursive: true })
  const write = (rel, text) => {
    mkdirSync(path.dirname(path.join(folder, rel)), { recursive: true })
    writeFileSync(path.join(folder, rel), text)
  }
  let tasks = 0
  write("proposal.md", fillTemplate(template("proposal.md"), [
    [/<!-- Explain the motivation[^]*?-->/, "Records can only be replaced whole, so concurrent edits overwrite each other."],
    [/<!-- Describe what will change[^]*?-->/, "- Add a safe single-record update."],
    [/- `<capability-path>`: <brief[^\n]*\n/, "- `feature`: safe record updates\n"],
    [/- `<existing-capability-path>`:[^\n]*\n/, ""],
    [/<!-- Affected code[^]*?-->/, "The update endpoint and its tests."],
  ]))
  write("design.md", fillTemplate(template("design.md"), [[/## Verification plan\n[^]*?(?=\n## )/, `## Verification plan\n\n${planFor(specs)}`]]).replace(/<!--[^]*?-->/g, "Fixture text for the design section."))
  write("tasks.md", fillTemplate(template("tasks.md").replace(/<!-- Task Group Name -->/g, "Update").replace(/<!-- Task description --> Verify: `<deterministic command>`/g, () => {
    tasks += 1
    return `Implement step ${tasks}. Verify: \`bun test step-${tasks}.test.ts\``
  }), [
    [/<base>/g, "main"],
    [/<change>/g, "fixture"],
    [/<the QA rows the change's Depth sets \([^>]*\), their evidence paths and the observation each must show>/, "requirement row A in f1/a.txt shows the update applied"],
    [/<command that checks every row's evidence path exists>/, "grep -c RESULT qa.txt"],
  ]))
  write("gate.md", gateText({ cls, tier, whole, assessment, extra: gateExtra, example }))
  write(".openspec.yaml", skipSpecs ? "schema: omp-gated\nskip_specs: true\n" : "schema: omp-gated\n")
  for (const [rel, text] of Object.entries(specs)) write(`specs/${rel}`, text)
}

function folderFiles(root, prefix = "") {
  const out = []
  for (const entry of readdirSync(path.join(root, prefix), { withFileTypes: true })) {
    const rel = prefix === "" ? entry.name : `${prefix}/${entry.name}`
    if (entry.isDirectory()) out.push(...folderFiles(root, rel))
    else if (entry.isFile()) out.push(rel)
  }
  return out
}

function bundleBytes(root) {
  const files = folderFiles(root).sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)))
  const contents = files.map((rel) => readFileSync(path.join(root, rel)))
  const manifest = files.map((rel, index) => `${createHash("sha256").update(contents[index]).digest("hex")}  ${rel}\n`).join("")
  const sections = files.map((rel, index) => Buffer.concat([Buffer.from(`===== ${rel} =====\n`), contents[index], Buffer.from("\n")]))
  return Buffer.concat([Buffer.from(manifest), ...sections])
}

const bundleDigest = (root) => createHash("sha256").update(bundleBytes(root)).digest("hex")

const folderDefaults = {
  cls: "none",
  tier: "product",
  whole: "not needed (one module)",
  assessment: "a stale digest lets an edited spec pass review unnoticed, so the folder bytes are pinned",
  specs: { "feature/spec.md": specText() },
  skipSpecs: false,
  gateExtra: "",
}

function folderScenario(options = {}) {
  const settings = { ...folderDefaults, ...options }
  const { cls, tier, whole, commitFolder = true, auditTrailer = buildTrailer(), riskTrailer = buildTrailer({ invocation: "strategic-risk-review", sections_covered: "1,2,3,4" }) } = settings
  const repository = scratchRepo()
  const { directory, git } = repository
  const folder = path.join(directory, FOLDER)
  writeFolder(folder, settings)
  const evidence = path.join(directory, "evidence")
  mkdirSync(evidence)
  writeFileSync(path.join(evidence, "qa.txt"), "qa ok\n")
  git("add", "--", "evidence/qa.txt", ...(commitFolder ? [FOLDER] : []))
  git("commit", "-q", "--allow-empty", "-m", "qa log and change folder")
  const invocations = settings.invocations ?? (tier === "internal-tooling" || cls === "none" ? ["implementation-audit"] : ["implementation-audit", "strategic-risk-review"])
  const bodies = { "implementation-audit": auditTrailer, "strategic-risk-review": riskTrailer }
  const reportPath = path.join(evidence, "integration-review-report.md")
  if (whole === "needed") writeFileSync(reportPath, reportBody)
  const record = structuredClone(pass)
  Object.assign(record, {
    plan: FOLDER,
    plan_sha256: bundleDigest(folder),
    reviewed_sha: git("rev-parse", "HEAD"),
    diff_base: git("rev-parse", "HEAD~1"),
    mandatory_class: cls,
    whole_diff: whole === "needed"
      ? { run: true, report: path.relative(directory, reportPath), report_sha256: planDigest(reportPath), reason: null }
      : { run: false, reason: "one module" },
    qa: [{ name: "validator tests", passed: true, artifact: "evidence/qa.txt", artifact_sha256: planDigest(path.join(evidence, "qa.txt")) }],
    reviewers_run: invocations,
    resolution: invocations.map((invocation) => ({ invocation, agent: invocation === "implementation-audit" ? "auditor" : "oracle", model: "anthropic/claude-opus-5", independence: "same-model" })),
    verdicts: invocations.map((invocation) => {
      const file = path.join(evidence, `${invocation}.txt`)
      writeFileSync(file, bodies[invocation])
      return { invocation, verdict: "PASS", trailer_artifact: path.relative(directory, file), trailer_sha256: planDigest(file) }
    }),
  })
  const recordPath = path.join(evidence, "merge-gate.json")
  const scenario = {
    repository,
    folder,
    record,
    recordPath,
    evidence,
    save() {
      writeFileSync(recordPath, JSON.stringify(record, null, 2))
      git("add", "--", ...folderFiles(evidence).filter((rel) => rel !== "qa.txt").map((rel) => path.join("evidence", rel)))
    },
    validate(extra = []) {
      return spawnSync(process.execPath, [validator, "--record", recordPath, "--plan", folder, "--repo", directory, ...extra], { encoding: "utf8" })
    },
  }
  scenario.save()
  return scenario
}

function withScenario(options, body) {
  const scenario = folderScenario(options)
  try {
    return body(scenario)
  } finally {
    rmSync(scenario.repository.directory, { recursive: true, force: true })
  }
}

// An uncommitted folder in a scratch repository, for the checks that need no record.
function withFolder(options, body) {
  const repository = scratchRepo()
  const folder = path.join(repository.directory, FOLDER)
  writeFolder(folder, { ...folderDefaults, ...options })
  try {
    return body({ repository, folder })
  } finally {
    rmSync(repository.directory, { recursive: true, force: true })
  }
}

const planOnlyFolder = ({ repository, folder }) => spawnSync(process.execPath, [validator, "--plan-only", "--plan", folder, "--repo", repository.directory], { encoding: "utf8" })
const checkFolder = ({ folder }) => spawnSync(process.execPath, [checker, folder], { encoding: "utf8" })

function expectFolderBlocked(result, pattern) {
  assert.equal(result.status, 1, `expected a block, got exit ${result.status}: ${result.stdout}${result.stderr}`)
  assert.equal(result.stdout, "blocked\n")
  assert.match(result.stderr, pattern)
  assert.doesNotMatch(result.stderr, /\n\s+at /)
}

function expectFolderPassed(result) {
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout, "passed\n")
}

// A mutation case first proves the untouched folder passes, so a block afterwards is the
// mutation's doing and not a fixture defect, and the pattern names the field the block must carry.
function expectMutationBlocked(options, mutate, pattern) {
  withScenario(options, (s) => {
    expectFolderPassed(s.validate())
    mutate(s)
    expectFolderBlocked(s.validate(), pattern)
  })
}

test("#given an untouched OpenSpec change folder #when its record is validated #then it passes", () => {
  withScenario({}, (s) => expectFolderPassed(s.validate()))
})

test("verification plan: gate refuses a version 2 folder without the plan", () => {
  expectMutationBlocked({}, (s) => {
    const schema = path.join(s.repository.directory, "openspec", "schemas", "omp-gated", "schema.yaml")
    mkdirSync(path.dirname(schema), { recursive: true })
    writeFileSync(schema, "name: omp-gated\nversion: 2\n")
    writeFileSync(path.join(s.folder, "design.md"), "# Design\n\n## Context\n\nUpdate one row in a transaction.\n")
    // Rebind the record to the edited folder, so only the plan check is left to refuse it.
    s.record.plan_sha256 = bundleDigest(s.folder)
    s.save()
  }, /plan OpenSpec change: .*design\.md Verification plan: schema version 2 requires a ## Verification plan section/)
})

for (const [name, mutate] of [
  ["a spec line edited", (s) => writeFileSync(path.join(s.folder, "specs/feature/spec.md"), readFileSync(path.join(s.folder, "specs/feature/spec.md"), "utf8").replace("update one record", "update one record atomically"))],
  ["a file added", (s) => writeFileSync(path.join(s.folder, "notes.md"), "late note\n")],
  ["a file deleted", (s) => rmSync(path.join(s.folder, "design.md"))],
]) {
  test(`#given ${name} after the review #when validated #then plan_sha256 blocks`, () => {
    expectMutationBlocked({}, mutate, /plan_sha256/)
  })
}

for (const [name, entry, mutate] of [
  ["a symlinked file", "alias.md", (s) => symlinkSync("proposal.md", path.join(s.folder, "alias.md"))],
  ["a symlinked subdirectory", "linked-specs", (s) => symlinkSync("specs", path.join(s.folder, "linked-specs"))],
  ["a FIFO", "pipe.md", (s) => execFileSync("mkfifo", [path.join(s.folder, "pipe.md")])],
]) {
  test(`#given ${name} in the folder #when validated #then the plan blocks naming the entry`, () => {
    expectMutationBlocked({}, mutate, new RegExp(`plan: .*${entry}`))
  })
}

test("#given a file above the 1 MiB artifact limit in the folder #when validated #then the plan blocks naming it", () => {
  expectMutationBlocked({}, (s) => writeFileSync(path.join(s.folder, "big.md"), "x".repeat(1024 * 1024 + 1)), /plan: .*big\.md.*1048576/)
})

test("#given a spec without its Negative control #when its digest matches #then the OpenSpec diagnostic blocks, not plan_sha256", () => {
  withScenario({ specs: { "feature/spec.md": specText("Safe update", "The system SHALL update one record.", { negativeControl: false }) } }, (s) => {
    const result = s.validate()
    expectFolderBlocked(result, /exactly one Scenario: Negative control is required/)
    assert.doesNotMatch(result.stderr, /plan_sha256/, "the digest matches, so the block must come from the OpenSpec check")
  })
})

// The per-entry hooks of `snapshotFolder` are the seam for the races the validator must survive.
test("#given a file replaced by a symlink after the listing #when the snapshot opens it #then it throws naming the entry with ELOOP", async () => {
  const { snapshotFolder } = await import("./folder-plan.mjs")
  withScenario({}, (s) => {
    const spec = path.join(s.folder, "specs/feature/spec.md")
    assert.throws(
      () => snapshotFolder(s.folder, {
        beforeOpen(rel) {
          if (rel !== "specs/feature/spec.md") return
          rmSync(spec)
          symlinkSync(path.join(s.folder, "proposal.md"), spec)
        },
      }),
      /specs\/feature\/spec\.md[^]*ELOOP/,
    )
  })
})

test("#given a file replaced by a FIFO after the listing #when the snapshot opens it #then it throws without hanging", async () => {
  const { snapshotFolder } = await import("./folder-plan.mjs")
  withScenario({}, (s) => {
    const spec = path.join(s.folder, "specs/feature/spec.md")
    assert.throws(
      () => snapshotFolder(s.folder, {
        beforeOpen(rel) {
          if (rel !== "specs/feature/spec.md") return
          rmSync(spec)
          execFileSync("mkfifo", [spec])
        },
      }),
      /specs\/feature\/spec\.md[^]*not a regular file/,
    )
  })
})

test("#given bytes changed after a file was read #when checks, criteria, bundle and digest are built #then all reflect the first read", async () => {
  const { snapshotFolder, buildBundle } = await import("./folder-plan.mjs")
  const { validateOpenSpecFiles } = await import("./validate-openspec-change.mjs")
  withScenario({ skipSpecs: true, specs: {}, gateExtra: gateCriteria }, (s) => {
    const copy = `${s.folder}-first-read`
    execFileSync("cp", ["-R", s.folder, copy])
    const gate = path.join(s.folder, "gate.md")
    const snapshot = snapshotFolder(s.folder, {
      afterRead(rel) {
        if (rel === "gate.md") writeFileSync(gate, readFileSync(gate, "utf8").replace(gateCriteria, ""))
      },
    })
    assert.notEqual(validateOpenSpecFiles(new Map([...snapshot, ["gate.md", readFileSync(gate)]])).length, 0, "the rewritten gate.md lacks the criteria the first read carried, so this case would not discriminate")
    assert.deepEqual(validateOpenSpecFiles(snapshot), [], "the checks and the criteria must read the first read's bytes")
    assert.equal(createHash("sha256").update(buildBundle(snapshot)).digest("hex"), bundleDigest(copy), "the digest must pin the first read")
    assert.equal(snapshot.get("gate.md").toString("utf8"), readFileSync(path.join(copy, "gate.md"), "utf8"))
  })
})

test("#given only the record committed after the review #when validated #then it still passes", () => {
  withScenario({}, (s) => {
    const { git } = s.repository
    expectFolderPassed(s.validate())
    git("add", "-A")
    git("commit", "-q", "-m", "gate evidence")
    expectFolderPassed(s.validate())
  })
})

test("#given the folder first committed with the record after the review, bytes unchanged #when validated #then it passes", () => {
  withScenario({ commitFolder: false }, (s) => {
    const { git } = s.repository
    expectFolderPassed(s.validate())
    git("add", "-A")
    git("commit", "-q", "-m", "change folder and gate evidence")
    expectFolderPassed(s.validate())
  })
})

test("#given a source commit alongside the folder files after the review #when validated #then reviewed_sha blocks", () => {
  withScenario({ commitFolder: false }, (s) => {
    const { git, directory } = s.repository
    writeFileSync(path.join(directory, "source.txt"), "unreviewed change\n")
    git("add", "-A")
    git("commit", "-q", "-m", "folder, evidence and unreviewed source")
    expectFolderBlocked(s.validate(), /reviewed_sha/)
  })
})

test("#given a folder file edited together with source after the review #when validated #then it blocks", () => {
  withScenario({}, (s) => {
    const { git, directory } = s.repository
    expectFolderPassed(s.validate())
    writeFileSync(path.join(s.folder, "design.md"), "edited after the review\n")
    writeFileSync(path.join(directory, "source.txt"), "unreviewed change\n")
    git("add", "-A")
    git("commit", "-q", "-m", "folder file and source")
    expectFolderBlocked(s.validate(), /plan_sha256|reviewed_sha/)
  })
})

for (const [name, options, mutate, field] of [
  ["mandatory_class none against a wire-contract-api gate.md", { cls: "wire-contract-api" }, (r) => { r.mandatory_class = "none" }, /mandatory_class/],
  ["mandatory_class auth-secrets-pii against a none gate.md", {}, (r) => { r.mandatory_class = "auth-secrets-pii" }, /mandatory_class/],
  ["whole_diff not run against a needed gate.md", { whole: "needed" }, (r) => { r.whole_diff = { run: false, reason: "skipped" } }, /whole_diff/],
  ["whole_diff run against a not-needed gate.md", {}, (r) => { r.whole_diff = { run: true, reason: null } }, /whole_diff/],
  ["a whole_diff reason other than gate.md's", {}, (r) => { r.whole_diff = { run: false, reason: "no reviewer needed" } }, /whole_diff/],
]) {
  test(`#given a record with ${name} #when validated #then the classification blocks`, () => {
    withScenario(options, (s) => {
      expectFolderPassed(s.validate())
      mutate(s.record)
      s.save()
      expectFolderBlocked(s.validate(), field)
    })
  })
}

test("#given a gate.md with Whole-diff review needed and a matching record #when validated #then it passes", () => {
  withScenario({ whole: "needed" }, (s) => expectFolderPassed(s.validate()))
})

function addRiskInvocation(s) {
  const both = twoInvocationRecord()
  s.record.reviewers_run = both.reviewers_run
  s.record.resolution = both.resolution
  const risk = path.join(s.evidence, "strategic-risk-review.txt")
  writeFileSync(risk, buildTrailer({ invocation: "strategic-risk-review", sections_covered: "1,2,3,4" }))
  s.record.verdicts = [s.record.verdicts[0], { invocation: "strategic-risk-review", verdict: "PASS", trailer_artifact: path.relative(s.repository.directory, risk), trailer_sha256: planDigest(risk) }]
  s.save()
}

test("#given an internal-tooling gate.md with one implementation-audit #when validated #then it passes", () => {
  withScenario({ tier: "internal-tooling" }, (s) => expectFolderPassed(s.validate()))
})

test("#given an internal-tooling gate.md with two invocations #when validated #then reviewers_run blocks", () => {
  withScenario({ tier: "internal-tooling" }, (s) => {
    expectFolderPassed(s.validate())
    addRiskInvocation(s)
    expectFolderBlocked(s.validate(), /reviewers_run/)
  })
})

test("#given an internal-tooling gate.md with a mandatory class #when validated #then Risk tier blocks", () => {
  withScenario({ tier: "internal-tooling", cls: "wire-contract-api" }, (s) => {
    expectFolderBlocked(s.validate(), /Risk tier/)
  })
})

test("#given a product gate.md with wire-contract-api and both invocations #when validated #then it passes", () => {
  withScenario({ cls: "wire-contract-api" }, (s) => expectFolderPassed(s.validate()))
})

test("#given a product gate.md with wire-contract-api and one invocation #when validated #then reviewers_run blocks", () => {
  withScenario({ cls: "wire-contract-api" }, (s) => {
    expectFolderPassed(s.validate())
    s.record.reviewers_run = ["implementation-audit"]
    s.record.resolution = s.record.resolution.slice(0, 1)
    s.record.verdicts = s.record.verdicts.slice(0, 1)
    s.save()
    expectFolderBlocked(s.validate(), /reviewers_run/)
  })
})

test("#given a product gate.md with class none and one invocation #when validated #then it passes", () => {
  withScenario({ tier: "product", cls: "none" }, (s) => expectFolderPassed(s.validate()))
})

test("#given a gate.md still carrying a Review tier bullet #when validated #then Risk tier blocks", () => {
  withScenario({}, (s) => {
    expectFolderPassed(s.validate())
    const gate = path.join(s.folder, "gate.md")
    writeFileSync(gate, `${readFileSync(gate, "utf8").trimEnd()}\n- **Review tier**: standard\n`)
    expectFolderBlocked(s.validate(), /Review tier[^]*Risk tier/)
  })
})

test("#given a requirement in specs/cap/other.md beside a rename-only spec #when validated #then it counts as a criterion", () => {
  withScenario({ specs: { "feature/spec.md": renameOnlySpec, "cap/other.md": specText("Other update", "The system SHALL update another record.") } }, (s) => expectFolderPassed(s.validate()))
})

const skipFolder = { skipSpecs: true, specs: {} }
const renameFolder = { specs: { "feature/spec.md": renameOnlySpec } }

for (const [name, base] of [["skip_specs", skipFolder], ["rename-only", renameFolder]]) {
  test(`#given a ${name} folder with a valid gate.md criteria block #when validated #then it passes`, () => {
    withScenario({ ...base, gateExtra: gateCriteria }, (s) => expectFolderPassed(s.validate()))
  })

  test(`#given a ${name} folder without gate.md criteria #when validated #then the criteria block`, () => {
    withScenario({ ...base, gateExtra: gateCriteria }, (s) => {
      expectFolderPassed(s.validate())
      writeFileSync(path.join(s.folder, "gate.md"), readFileSync(path.join(s.folder, "gate.md"), "utf8").replace(gateCriteria, ""))
      expectFolderBlocked(s.validate(), /Feature-specific criteria/)
    })
  })
}

for (const [name, field, value] of [
  ["an empty Invariant", "Invariant", ""],
  ["a placeholder Negative control", "Negative control", "<what must fail>"],
  ["a TBD Observable", "Observable", "TBD"],
  ["a deferral Observable", "Observable", "todo later"],
]) {
  test(`#given a skip_specs folder whose gate.md has ${name} #when validated #then the criteria block naming the field`, () => {
    const broken = gateCriteria.replace(new RegExp(`(${field}:).*`), `$1 ${value}`.trimEnd())
    assert.notEqual(broken, gateCriteria)
    withScenario({ ...skipFolder, gateExtra: gateCriteria }, (s) => {
      expectFolderPassed(s.validate())
      writeFileSync(path.join(s.folder, "gate.md"), readFileSync(path.join(s.folder, "gate.md"), "utf8").replace(gateCriteria, broken))
      expectFolderBlocked(s.validate(), new RegExp(`criteria[^\\n]*${field}`))
    })
  })
}

test("#given --plan-only on a valid folder #when validated #then it passes", () => {
  withFolder({}, (f) => expectFolderPassed(planOnlyFolder(f)))
})

test("#given --plan-only on a folder with an unfilled gate.md #when validated #then it blocks on the placeholder", () => {
  withFolder({}, (f) => {
    expectFolderPassed(planOnlyFolder(f))
    writeFileSync(path.join(f.folder, "gate.md"), template("gate.md"))
    expectFolderBlocked(planOnlyFolder(f), /placeholder/)
  })
})

test("#given a directory without gate.md as the plan #when validated #then it is an unreadable file plan", () => {
  withFolder({}, (f) => {
    rmSync(path.join(f.folder, "gate.md"))
    expectFolderBlocked(planOnlyFolder(f), /^plan: cannot read /)
  })
})

test("#given a reviewer criterion copied from a spec requirement #when validated #then adversarial_criteria blocks", () => {
  const copied = "The system SHALL update one record."
  withScenario({ auditTrailer: buildTrailer({ criteria: [{ invariant: copied, positive_witness: "a record is updated", negative_control: "an invalid record is rejected", observable: "the response status", boundary: "the update endpoint" }] }) }, (s) => {
    expectFolderBlocked(s.validate(), /adversarial_criteria/)
  })
})

test("#given a reviewer criterion that is original #when validated against a folder plan #then it passes", () => {
  withScenario({}, (s) => expectFolderPassed(s.validate()))
})

test("#given a fresh clone of a repo holding the folder, the record and the trailer #when validated #then it passes", () => {
  withScenario({}, (s) => {
    const { git, directory } = s.repository
    git("add", "-A")
    git("commit", "-q", "-m", "gate evidence")
    const clone = mkdtempSync(path.join(tmpdir(), "gate-clone-"))
    try {
      execFileSync("git", ["clone", "-q", directory, clone], { encoding: "utf8" })
      const result = spawnSync(process.execPath, [validator, "--record", path.join(clone, "evidence/merge-gate.json"), "--plan", path.join(clone, FOLDER), "--repo", clone], { encoding: "utf8" })
      expectFolderPassed(result)
    } finally {
      rmSync(clone, { recursive: true, force: true })
    }
  })
})

// A change without requirements is authored from the shipped template: its commented criteria
// example is uncommented and filled. The OpenSpec checker and the gate's --plan-only must agree.
for (const [kind, base] of [["skip_specs", skipFolder], ["rename-only", renameFolder]]) {
  test(`#given a ${kind} folder with the template's criteria example uncommented and filled #when checked #then the checker and --plan-only pass`, () => {
    withFolder({ ...base, example: "filled" }, (f) => {
      expectFolderPassed(checkFolder(f))
      expectFolderPassed(planOnlyFolder(f))
    })
  })

  test(`#given a ${kind} folder with the template's criteria example left commented #when checked #then the checker and --plan-only block naming the criteria`, () => {
    withFolder({ ...base, example: "commented" }, (f) => {
      const checked = checkFolder(f)
      assert.equal(checked.status, 1, checked.stdout)
      assert.match(checked.stderr, /criteria/i)
      expectFolderBlocked(planOnlyFolder(f), /criteria/i)
    })
  })

  test(`#given a ${kind} folder with the template's criteria example uncommented but unfilled #when checked #then the checker and --plan-only block naming the criteria`, () => {
    withFolder({ ...base, example: "placeholders" }, (f) => {
      const checked = checkFolder(f)
      assert.equal(checked.status, 1, checked.stdout)
      assert.match(checked.stderr, /criteria/i)
      expectFolderBlocked(planOnlyFolder(f), /criteria/i)
    })
  })
}

// ---------------------------------------------------------------------------------------------
// Record id, whole-diff report binding, and committed bytes. The sandbox cases cover the default
// layout; the scratch cases turn on real commits and on what is staged versus what is on disk.
// ---------------------------------------------------------------------------------------------

const gateRecordRoot = path.join(sandboxRepo, ".omp", "team-config", "evidence", "gate")
execFileSync("mkdir", ["-p", gateRecordRoot], { encoding: "utf8" })

test("record id: a v3 record at the default gate path passes", () => {
  const result = run(validRecord(), { recordRoot: gateRecordRoot })
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout, "passed\n")
})

test("record id: a v3 record at docs/evidence/demo/merge-gate.json passes", () => {
  const directory = path.join(sandboxRepo, "docs", "evidence", "demo")
  mkdirSync(directory, { recursive: true })
  const recordPath = path.join(directory, "merge-gate.json")
  try {
    writeFileSync(recordPath, JSON.stringify(validRecord()))
    stage(recordPath)
    const result = spawnSync(process.execPath, [validator, "--record", recordPath, "--plan", plan, "--repo", sandboxRepo], { encoding: "utf8" })
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout, "passed\n")
  } finally {
    unstage(recordPath)
    rmSync(path.join(sandboxRepo, "docs"), { recursive: true, force: true })
  }
})

test("record id: a v2 record is refused with a schema finding naming v3", () => {
  const record = validRecord()
  record.schema = "omo.merge-gate/v2"
  const result = run(record)
  assert.equal(result.status, 1)
  assert.equal(result.stdout, "blocked\n")
  assert.match(result.stderr, /^schema: /m)
  assert.match(result.stderr, /team-config\.merge-gate\/v3/)
  assert.match(result.stderr, /review-work/)
})

function rewriteRecord(repository, artifacts, mutate) {
  const record = JSON.parse(readFileSync(artifacts.recordPath, "utf8"))
  mutate(record)
  writeFileSync(artifacts.recordPath, JSON.stringify(record, null, 2))
  repository.git("add", "--", path.relative(repository.directory, artifacts.recordPath))
}

function commitAll(repository, message = "gate evidence") {
  repository.git("add", "-A")
  repository.git("commit", "-q", "-m", message)
}

function expectFinding(result, field) {
  assert.equal(result.status, 1, `expected a ${field} finding, got: ${result.stdout}${result.stderr}`)
  assert.equal(result.stdout, "blocked\n")
  assert.match(result.stderr, new RegExp(`^${field.replaceAll(".", "\\.")}: `, "m"))
}

function withScratch(body) {
  const repository = scratchRepo()
  try {
    return body(repository, scratchArtifacts(repository))
  } finally {
    rmSync(repository.directory, { recursive: true, force: true })
  }
}

test("whole-diff report: a report committed with the record on top of reviewed_sha passes", () => {
  withScratch((repository, artifacts) => {
    commitAll(repository)
    const result = runScratch(repository, artifacts)
    assert.equal(result.status, 0, result.stderr)
  })
})

test("whole-diff report: an untracked report with a matching digest blocks on whole_diff.report", () => {
  withScratch((repository, artifacts) => {
    repository.git("rm", "-q", "--cached", "--", path.relative(repository.directory, artifacts.reportPath))
    expectFinding(runScratch(repository, artifacts), "whole_diff.report")
  })
})

test("whole-diff report: a missing digest blocks on whole_diff.report_sha256", () => {
  withScratch((repository, artifacts) => {
    rewriteRecord(repository, artifacts, (r) => { delete r.whole_diff.report_sha256 })
    expectFinding(runScratch(repository, artifacts), "whole_diff.report_sha256")
  })
})

test("whole-diff report: a mismatching digest blocks on whole_diff.report_sha256", () => {
  withScratch((repository, artifacts) => {
    rewriteRecord(repository, artifacts, (r) => { r.whole_diff.report_sha256 = "0".repeat(64) })
    expectFinding(runScratch(repository, artifacts), "whole_diff.report_sha256")
  })
})

test("whole-diff report: a missing report path blocks on whole_diff.report", () => {
  withScratch((repository, artifacts) => {
    rewriteRecord(repository, artifacts, (r) => { delete r.whole_diff.report })
    expectFinding(runScratch(repository, artifacts), "whole_diff.report")
  })
})

test("whole-diff report: a commit adding the report together with a source change blocks on reviewed_sha", () => {
  withScratch((repository, artifacts) => {
    writeFileSync(path.join(repository.directory, "source.txt"), "unreviewed change\n")
    commitAll(repository)
    expectFinding(runScratch(repository, artifacts), "reviewed_sha")
  })
})

// Names the report at `relative` with `bytes`, commits everything, and validates.
function runWithReportAt(repository, artifacts, relative, bytes) {
  // The original report is replaced, not kept beside it: an unreferenced new file would void the record
  // for a reason the case under test must not depend on.
  rmSync(artifacts.reportPath, { force: true })
  repository.git("rm", "-q", "--cached", "--ignore-unmatch", "--", path.relative(repository.directory, artifacts.reportPath))
  const target = path.join(repository.directory, relative)
  mkdirSync(path.dirname(target), { recursive: true })
  writeFileSync(target, bytes)
  rewriteRecord(repository, artifacts, (r) => {
    r.whole_diff.report = relative
    r.whole_diff.report_sha256 = planDigest(target)
  })
  commitAll(repository)
  return runScratch(repository, artifacts)
}

test("whole-diff report: a report added outside the record's directory blocks on reviewed_sha", () => {
  withScratch((repository, artifacts) => {
    expectFinding(runWithReportAt(repository, artifacts, "docs/integration-review-report.md", reportBody), "reviewed_sha")
  })
})

test("whole-diff report: a new .mjs file inside the record's directory named as the report blocks on reviewed_sha", () => {
  withScratch((repository, artifacts) => {
    expectFinding(runWithReportAt(repository, artifacts, "evidence/review.mjs", reportBody), "reviewed_sha")
  })
})

test("whole-diff report: a new .md report without the marker line blocks on reviewed_sha", () => {
  withScratch((repository, artifacts) => {
    expectFinding(runWithReportAt(repository, artifacts, "evidence/notes.md", "# Integration review\n\nNo marker line.\n"), "reviewed_sha")
  })
})

test("whole-diff report: a report in a subdirectory of the record's directory passes", () => {
  withScratch((repository, artifacts) => {
    const result = runWithReportAt(repository, artifacts, "evidence/sub/integration-review-report.md", reportBody)
    assert.equal(result.status, 0, result.stderr)
  })
})

test("whole-diff report: a post-review edit of a file that existed at reviewed_sha, named as the report with its new digest, blocks on reviewed_sha", () => {
  const repository = scratchRepo()
  try {
    mkdirSync(path.join(repository.directory, "evidence"))
    writeFileSync(path.join(repository.directory, "evidence", "existing.md"), reportBody)
    commitAll(repository, "a marked file that already exists at the reviewed commit")
    const artifacts = scratchArtifacts(repository)
    expectFinding(runWithReportAt(repository, artifacts, "evidence/existing.md", `${reportBody}\nedited after the review\n`), "reviewed_sha")
  } finally {
    rmSync(repository.directory, { recursive: true, force: true })
  }
})

test("whole-diff report: a file that existed at reviewed_sha moved into the record's directory as the report blocks on reviewed_sha", () => {
  const repository = scratchRepo()
  try {
    mkdirSync(path.join(repository.directory, "docs"))
    writeFileSync(path.join(repository.directory, "docs", "old.md"), reportBody)
    commitAll(repository, "a marked file outside the evidence directory at the reviewed commit")
    const artifacts = scratchArtifacts(repository)
    // git pairs the deletion and the identical addition as one rename and names only the destination.
    rmSync(path.join(repository.directory, "docs", "old.md"))
    expectFinding(runWithReportAt(repository, artifacts, "evidence/moved.md", reportBody), "reviewed_sha")
  } finally {
    rmSync(repository.directory, { recursive: true, force: true })
  }
})

test("committed bytes: a trailer staged and then edited before the record commit blocks on verdicts.0.trailer_artifact", () => {
  withScratch((repository, artifacts) => {
    writeFileSync(artifacts.trailerPath, `${readFileSync(artifacts.trailerPath, "utf8")}\nedited after staging\n`)
    rewriteRecord(repository, artifacts, (r) => { r.verdicts[0].trailer_sha256 = planDigest(artifacts.trailerPath) })
    expectFinding(runScratch(repository, artifacts), "verdicts.0.trailer_artifact")
  })
})

test("committed bytes: a report staged as A and edited to B, the record carrying B's digest, blocks on whole_diff.report", () => {
  withScratch((repository, artifacts) => {
    writeFileSync(artifacts.reportPath, `${reportBody}\nbytes B\n`)
    rewriteRecord(repository, artifacts, (r) => { r.whole_diff.report_sha256 = planDigest(artifacts.reportPath) })
    expectFinding(runScratch(repository, artifacts), "whole_diff.report")
  })
})

test("committed bytes: a report committed as A beside a record carrying B's digest, with B then staged, blocks on whole_diff.report", () => {
  withScratch((repository, artifacts) => {
    writeFileSync(artifacts.reportPath, `${reportBody}\nbytes B\n`)
    rewriteRecord(repository, artifacts, (r) => { r.whole_diff.report_sha256 = planDigest(artifacts.reportPath) })
    // The index still holds A for the report, so the commit stores A beside a record that binds B.
    repository.git("commit", "-q", "-m", "gate evidence")
    repository.git("add", "--", path.relative(repository.directory, artifacts.reportPath))
    expectFinding(runScratch(repository, artifacts), "whole_diff.report")
  })
})

test("committed bytes: a committed trailer edited and staged, its working-tree file restored to HEAD, blocks on verdicts.0.trailer_artifact", () => {
  withScratch((repository, artifacts) => {
    commitAll(repository)
    const committed = readFileSync(artifacts.trailerPath)
    writeFileSync(artifacts.trailerPath, `${committed.toString("utf8")}\nedited and staged\n`)
    repository.git("add", "--", path.relative(repository.directory, artifacts.trailerPath))
    writeFileSync(artifacts.trailerPath, committed)
    expectFinding(runScratch(repository, artifacts), "verdicts.0.trailer_artifact")
  })
})

test("committed bytes: a CRLF trailer whose staged blob is LF, under core.autocrlf=true, blocks on verdicts.0.trailer_artifact", () => {
  withScratch((repository, artifacts) => {
    // git normalizes CRLF to LF when comparing under autocrlf, so `git diff` calls these equal while the
    // commit stores the LF blob and the validated (CRLF) bytes never exist in the repository.
    repository.git("config", "core.autocrlf", "true")
    const lf = readFileSync(artifacts.trailerPath, "utf8")
    assert.ok(!lf.includes("\r"), "fixture trailer must start as LF")
    writeFileSync(artifacts.trailerPath, lf.replaceAll("\n", "\r\n"))
    rewriteRecord(repository, artifacts, (r) => { r.verdicts[0].trailer_sha256 = planDigest(artifacts.trailerPath) })
    expectFinding(runScratch(repository, artifacts), "verdicts.0.trailer_artifact")
  })
})

test("committed bytes: a record edited after staging blocks on record", () => {
  withScratch((repository, artifacts) => {
    writeFileSync(artifacts.recordPath, `${readFileSync(artifacts.recordPath, "utf8")}\n`)
    expectFinding(runScratch(repository, artifacts), "record")
  })
})

test("committed bytes: a clean committed record with its artifacts passes", () => {
  withScratch((repository, artifacts) => {
    commitAll(repository)
    const result = runScratch(repository, artifacts)
    assert.equal(result.status, 0, result.stderr)
  })
})

// ---------------------------------------------------------------------------------------------
// QA artifacts: every `qa[]` row names a tracked file bound by `artifact_sha256`. A post-review
// commit may add one only below the record's evidence directory (the record path without `.json`)
// and only when it is absent from the `reviewed_sha` tree. One test per spec scenario.
// ---------------------------------------------------------------------------------------------

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex")

// Writes `bytes` at a repository-relative path and returns the QA row that cites it.
function qaRow(repository, relative, bytes, name = "scenario") {
  const file = path.join(repository.directory, relative)
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, bytes)
  return { name, passed: true, artifact: relative, artifact_sha256: sha256(bytes) }
}

function withScratchRepo(options, body) {
  const repository = scratchRepo(options)
  try {
    return body(repository)
  } finally {
    rmSync(repository.directory, { recursive: true, force: true })
  }
}

test("QA artifact: QA artifact committed in the reviewed tree", () => {
  withScratch((repository, artifacts) => {
    const result = runScratch(repository, artifacts)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout, "passed\n")
  })
})

test("QA artifact: QA artifact with binary bytes", () => {
  withScratchRepo({}, (repository) => {
    // A PNG signature plus bytes that are not valid UTF-8; the digest is taken over the raw buffer.
    const bytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0xff, 0xfe, 0x00, 0xc3, 0x28])
    const row = qaRow(repository, "docs/evidence/demo/f1/terminal.png", bytes)
    commitAll(repository, "binary QA capture in the reviewed tree")
    const artifacts = scratchArtifacts(repository, { qa: [row] })
    const result = runScratch(repository, artifacts)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout, "passed\n")
  })
})

test("QA artifact: QA artifact that was never added", () => {
  withScratchRepo({}, (repository) => {
    const row = qaRow(repository, "evidence/merge-gate/wave-1/never-added.txt", "never staged\n")
    const artifacts = scratchArtifacts(repository, { qa: [row] })
    expectFinding(runScratch(repository, artifacts), "qa.0.artifact")
  })
})

test("QA artifact: QA artifact names a directory", () => {
  withScratchRepo({}, (repository) => {
    const row = qaRow(repository, ".omp/team-config/evidence/gate/demo/f1/a.md", "scenario a\n")
    repository.git("add", "--", row.artifact)
    const artifacts = scratchArtifacts(repository, { qa: [{ ...row, artifact: ".omp/team-config/evidence/gate/demo/f1" }] })
    expectFinding(runScratch(repository, artifacts), "qa.0.artifact")
  })
})

test("QA artifact: QA artifact without a digest", () => {
  withScratch((repository, artifacts) => {
    rewriteRecord(repository, artifacts, (r) => { delete r.qa[0].artifact_sha256 })
    expectFinding(runScratch(repository, artifacts), "qa.0.artifact_sha256")
  })
})

test("QA artifact: QA artifact changed after the record was written", () => {
  withScratch((repository, artifacts) => {
    writeFileSync(path.join(repository.directory, scratchQa), "edited after the record\n")
    repository.git("add", "--", scratchQa)
    expectFinding(runScratch(repository, artifacts), "qa.0.artifact_sha256")
  })
})

test("QA artifact: QA artifact missing", () => {
  withScratch((repository, artifacts) => {
    rewriteRecord(repository, artifacts, (r) => { r.qa[0].artifact = "evidence/merge-gate/wave-1/missing.txt" })
    expectFinding(runScratch(repository, artifacts), "qa.0.artifact")
  })
})

test("QA artifact: QA artifact outside the repository", () => {
  withScratch((repository, artifacts) => {
    const outside = mkdtempSync(path.join(tmpdir(), "gate-outside-"))
    try {
      const bytes = "outside the repository\n"
      // A file outside the repository, named by a `../` path from the repository root.
      const escaped = path.join(outside, "outside.md")
      writeFileSync(escaped, bytes)
      rewriteRecord(repository, artifacts, (r) => { r.qa[0] = { ...r.qa[0], artifact: path.relative(repository.directory, escaped), artifact_sha256: sha256(bytes) } })
      expectFinding(runScratch(repository, artifacts), "qa.0.artifact")
      const target = path.join(outside, "target.md")
      writeFileSync(target, bytes)
      const link = "evidence/merge-gate/wave-1/link.md"
      mkdirSync(path.dirname(path.join(repository.directory, link)), { recursive: true })
      symlinkSync(target, path.join(repository.directory, link))
      repository.git("add", "--", link)
      rewriteRecord(repository, artifacts, (r) => { r.qa[0] = { ...r.qa[0], artifact: link, artifact_sha256: sha256(bytes) } })
      expectFinding(runScratch(repository, artifacts), "qa.0.artifact")
    } finally {
      rmSync(outside, { recursive: true, force: true })
    }
  })
})

test("QA artifact: QA artifact with a malformed digest", () => {
  withScratch((repository, artifacts) => {
    rewriteRecord(repository, artifacts, (r) => { r.qa[0].artifact_sha256 = "abc" })
    expectFinding(runScratch(repository, artifacts), "qa.0.artifact_sha256")
  })
})

test("QA artifact: QA artifact invalid in a later row", () => {
  withScratchRepo({ ignoreRules: true }, (repository) => {
    const ignored = qaRow(repository, ".omp/team-config/evidence/demo/wave-1/terminal.txt", "ignored capture\n")
    const artifacts = scratchArtifacts(repository)
    rewriteRecord(repository, artifacts, (r) => { r.qa.push(ignored) })
    expectFinding(runScratch(repository, artifacts), "qa.1.artifact")
  })
})

test("QA artifact: binding negative control", () => {
  withScratchRepo({ ignoreRules: true }, (repository) => {
    // Where the guidance before this change sent wave QA: present on disk, digest matching, ignored.
    const row = qaRow(repository, ".omp/team-config/evidence/demo/wave-1/terminal.txt", "wave 1 capture\n")
    const artifacts = scratchArtifacts(repository, { qa: [row] })
    expectFinding(runScratch(repository, artifacts), "qa.0.artifact")
  })
})

test("QA artifact: QA artifacts committed with the record after the review", () => {
  withScratchRepo({ ignoreRules: true }, (repository) => {
    const artifacts = scratchArtifacts(repository, {}, { record: ".omp/team-config/evidence/gate/demo.json" })
    const rows = [
      qaRow(repository, ".omp/team-config/evidence/gate/demo/wave-2/terminal.txt", "wave 2 terminal\n"),
      qaRow(repository, ".omp/team-config/evidence/gate/demo/wave-2/http.txt", "wave 2 http\n"),
    ]
    rewriteRecord(repository, artifacts, (r) => { r.qa = rows })
    commitAll(repository)
    const result = runScratch(repository, artifacts)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout, "passed\n")
  })
})

test("QA artifact: QA artifacts below a non-default record's evidence directory", () => {
  withScratchRepo({}, (repository) => {
    const artifacts = scratchArtifacts(repository, {}, { record: "docs/evidence/demo/merge-gate.json" })
    const row = qaRow(repository, "docs/evidence/demo/merge-gate/wave-1/terminal.txt", "wave 1 terminal\n")
    rewriteRecord(repository, artifacts, (r) => { r.qa = [row] })
    commitAll(repository)
    const result = runScratch(repository, artifacts)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout, "passed\n")
  })
})

test("QA artifact: QA artifact added outside the record's evidence directory", () => {
  withScratchRepo({ ignoreRules: true }, (repository) => {
    const artifacts = scratchArtifacts(repository, {}, { record: ".omp/team-config/evidence/gate/demo.json" })
    const row = qaRow(repository, ".omp/team-config/evidence/gate/other/demo.md", "another plan's directory\n")
    rewriteRecord(repository, artifacts, (r) => { r.qa = [row] })
    commitAll(repository)
    expectFinding(runScratch(repository, artifacts), "reviewed_sha")
  })
})

test("QA artifact: Source change committed beside a QA artifact", () => {
  withScratchRepo({ ignoreRules: true }, (repository) => {
    const artifacts = scratchArtifacts(repository, {}, { record: ".omp/team-config/evidence/gate/demo.json" })
    const row = qaRow(repository, ".omp/team-config/evidence/gate/demo/wave-1/terminal.txt", "wave 1 terminal\n")
    rewriteRecord(repository, artifacts, (r) => { r.qa = [row] })
    writeFileSync(path.join(repository.directory, "source.txt"), "unreviewed change\n")
    commitAll(repository)
    expectFinding(runScratch(repository, artifacts), "reviewed_sha")
  })
})

test("QA artifact: post-review negative control", () => {
  withScratchRepo({ ignoreRules: true }, (repository) => {
    // The file exists at `reviewed_sha` below the evidence directory, so editing it is a source change.
    qaRow(repository, ".omp/team-config/evidence/gate/demo/notes.md", "reviewed bytes\n")
    commitAll(repository, "a file below the evidence directory at the reviewed commit")
    const artifacts = scratchArtifacts(repository, {}, { record: ".omp/team-config/evidence/gate/demo.json" })
    const row = qaRow(repository, ".omp/team-config/evidence/gate/demo/notes.md", "edited after the review\n")
    rewriteRecord(repository, artifacts, (r) => { r.qa = [row] })
    commitAll(repository)
    expectFinding(runScratch(repository, artifacts), "reviewed_sha")
  })
})

test("QA artifact: QA artifact differs from its staged blob", () => {
  withScratch((repository, artifacts) => {
    const file = path.join(repository.directory, scratchQa)
    writeFileSync(file, "bytes A\n")
    repository.git("add", "--", scratchQa)
    writeFileSync(file, "bytes B\n")
    rewriteRecord(repository, artifacts, (r) => { r.qa[0].artifact_sha256 = sha256("bytes B\n") })
    expectFinding(runScratch(repository, artifacts), "qa.0.artifact")
  })
})

test("QA artifact: Committed QA artifact edited in the working tree", () => {
  withScratch((repository, artifacts) => {
    rewriteRecord(repository, artifacts, (r) => { r.qa[0].artifact_sha256 = sha256("bytes B\n") })
    commitAll(repository)
    writeFileSync(path.join(repository.directory, scratchQa), "bytes B\n")
    expectFinding(runScratch(repository, artifacts), "qa.0.artifact")
  })
})

test("QA artifact: Committed QA artifact staged differently from HEAD", () => {
  withScratch((repository, artifacts) => {
    commitAll(repository)
    const file = path.join(repository.directory, scratchQa)
    const committed = readFileSync(file)
    writeFileSync(file, "bytes B\n")
    repository.git("add", "--", scratchQa)
    writeFileSync(file, committed)
    expectFinding(runScratch(repository, artifacts), "qa.0.artifact")
  })
})

// ---------------------------------------------------------------------------------------------
// Trailer check: one stored reviewer reply, checked as soon as it arrives, before any record exists.
// The file sits under a tracked-able evidence path but is never staged: trailers are staged only
// with the record, so the check must not require the index.
// ---------------------------------------------------------------------------------------------
function runTrailerCheck(body, { invocation = "implementation-audit", verdict = "PASS", planPath = plan, extra = [] } = {}) {
  const directory = mkdtempSync(path.join(trackedRecordRoot, "trailer-check-"))
  try {
    const file = path.join(directory, "trailer-implementation-audit.txt")
    writeFileSync(file, body)
    return spawnSync(process.execPath, [validator, "--trailer", file, "--invocation", invocation, "--verdict", verdict, "--plan", planPath, "--repo", sandboxRepo, ...extra], { encoding: "utf8" })
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}

function expectTrailerPassed(result) {
  assert.equal(result.status, 0, `expected passed, got: ${result.stdout}${result.stderr}`)
  assert.equal(result.stdout, "passed\n")
}

function expectTrailerFinding(result, field) {
  assert.equal(result.status, 1, `expected a ${field} finding, got: ${result.stdout}${result.stderr}`)
  assert.equal(result.stdout, "blocked\n")
  assert.match(result.stderr, new RegExp(`^${field.replaceAll(".", "\\.")}: `, "m"))
}

test("trailer check: a well-formed untracked trailer passes", () => {
  expectTrailerPassed(runTrailerCheck(buildTrailer()))
})

test("trailer check: a repair reply holding only blocker lines and the trailer passes", () => {
  const body = buildTrailer({ verdict: "FAIL", blockers: "B1", narrative: "Blocker B1: the cache key ignores the tenant id" })
  assert.equal(body.split("\n")[0], "Blocker B1: the cache key ignores the tenant id")
  expectTrailerPassed(runTrailerCheck(body, { verdict: "FAIL" }))
})

test("trailer check: a reply without a trailer blocks as missing", () => {
  const result = runTrailerCheck("Section 1: read the diff.\nSection 5: no blocker found.\n\nPASS\n")
  expectTrailerFinding(result, "trailer")
  assert.match(result.stderr, /trailer is missing/)
})

test("trailer check: an adversarial_criterion key blocks on adversarial_criteria (negative control)", () => {
  const body = buildTrailer().replace("adversarial_criteria:", "adversarial_criterion:")
  expectTrailerFinding(runTrailerCheck(body), "trailer.adversarial_criteria")
})

test("trailer check: a trailer written for another invocation blocks on invocation", () => {
  const body = buildTrailer({ invocation: "strategic-risk-review" })
  expectTrailerFinding(runTrailerCheck(body, { invocation: "implementation-audit" }), "trailer.invocation")
})

test("trailer check: a PASS trailer checked with --verdict FAIL blocks on verdict (negative control)", () => {
  expectTrailerFinding(runTrailerCheck(buildTrailer({ verdict: "PASS" }), { verdict: "FAIL" }), "trailer.verdict")
})

test("trailer check: a criterion invariant copied from the --plan file blocks on adversarial_criteria", () => {
  const directory = mkdtempSync(path.join(sandboxRepo, ".omp", "trailer-check-plan-"))
  try {
    const planPath = path.join(directory, "plan.md")
    const invariant = "the copied invariant proves nothing the author had not already assumed"
    writeFileSync(planPath, `## Merge gate\n\n- Feature-specific criteria:\n  - Invariant: ${invariant}\n    Positive witness: witnessed\n    Negative control: mutation fails\n    Observable: exit code\n    Boundary: process\n`)
    const criteria = [{ invariant, positive_witness: "w", negative_control: "n", observable: "o", boundary: "b" }]
    const body = buildTrailer({ criteria })
    // The same trailer against the default plan passes, so the block comes from the plan bytes.
    expectTrailerPassed(runTrailerCheck(body))
    expectTrailerFinding(runTrailerCheck(body, { planPath }), "trailer.adversarial_criteria")
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

test("trailer check: --trailer together with --record blocks", () => {
  expectTrailerFinding(runTrailerCheck(buildTrailer(), { extra: ["--record", "record.json"] }), "trailer")
})

test("trailer check: --trailer together with --plan-only blocks", () => {
  expectTrailerFinding(runTrailerCheck(buildTrailer(), { extra: ["--plan-only"] }), "trailer")
})

// Each flag is added to a --plan-only run that passes on its own, so the block is the flag's.
for (const [flag, value] of [["--invocation", "implementation-audit"], ["--verdict", "PASS"]]) {
  test(`trailer check: ${flag} without --trailer blocks`, () => {
    assert.equal(runPlanOnly(plan).status, 0, "the plan-only baseline must pass")
    const result = spawnSync(process.execPath, [validator, "--plan-only", "--plan", plan, "--repo", sandboxRepo, flag, value], { encoding: "utf8" })
    expectTrailerFinding(result, flag.slice(2))
  })
}

// ---------------------------------------------------------------------------------------------------------------
// --follow-ups: the report `/opsx-archive` step 5 collects from. Each case builds its own repository, so a case's
// `.omp/app-qa.json` or extra commit reaches no other case. Every run happens twice: once plainly and once under
// Node's permission model, which denies every write, also in child processes; the two runs must agree, so the mode
// writes no file on any path a case reaches.
const followUpsSentinel = `SENTINEL${randomBytes(12).toString("hex")}`
const FU_EV = ".omp/team-config/evidence/gate/widget"
const FU_RECORD = ".omp/team-config/evidence/gate/widget.json"
const FU_TRAILER = `${FU_EV}/f2/trailer-implementation-audit.txt`
const FU_REPORT = `${FU_EV}/f2/integration-review.md`
const FU_UNBOUND = `${FU_EV}/f2/wave-1/trailer-implementation-audit.txt`
const FU_B1_REASON = "keying by props belongs to the invalidation slice"
const FU_B2_REASON = "RESIDUAL-REASON-the settings panel belongs to the shell team"
const fuTrailerBody = (extra = "") =>
  `### 1. Goal\n\nBlocker B1: src/cache.ts:12 keys entries by widget id only.\n\nBlocker B2: src/shell/budget.ts:4 accepts a negative budget.\n\nNote: src/cache.ts:37 takes storedAt before rendering.\n${extra}\nREVIEW-TRAILER-v1\ninvocation: implementation-audit\nsections_covered: 1,2,3,4,5\nmodel_id: fixture/auditor\nsecurity_delta: no\nverdict: FAIL\nblockers: B1,B2\nEND-REVIEW-TRAILER\n`
const fuReportBody = (extra = "") => `INTEGRATION-REVIEW-REPORT-v1\n\n# Integration review\n\nFollow-up: src/render.ts:3 does not escape the widget id.\n${extra}`

function fuPut(repo, relative, body) {
  mkdirSync(path.dirname(path.join(repo, relative)), { recursive: true })
  writeFileSync(path.join(repo, relative), body)
}

const fuDigest = (repo, relative) => createHash("sha256").update(readFileSync(path.join(repo, relative))).digest("hex")

// A repository holding an overridden FAIL record: B1 downgraded to follow-up, B2 residual, a bound whole-diff report
// and an unbound earlier-wave reply in the same folder. `edit` changes the record object before it is serialized and
// `raw` the serialized text, so a case can write a JSON escape the serializer would not.
function followUpsRepo({ appQa = null, trailer = fuTrailerBody(), report = fuReportBody(), edit = (record) => record, raw = (text) => text } = {}) {
  const repo = realpathSync.native(mkdtempSync(path.join(tmpdir(), "follow-ups-")))
  execFileSync("git", ["init", "-q", "-b", "main", repo])
  if (appQa !== null) fuPut(repo, ".omp/app-qa.json", `${JSON.stringify(appQa, null, 2)}\n`)
  fuPut(repo, "src/cache.ts", "export const get = (id: string) => id\n")
  fuPut(repo, FU_TRAILER, trailer)
  fuPut(repo, FU_REPORT, report)
  fuPut(repo, FU_UNBOUND, "### 5. Non-blocking notes\n\nNote: UNBOUND-WAVE-1 chart widgets bypass the cache.\n")
  const record = edit({
    schema: RECORD_SCHEMA,
    plan: "openspec/changes/widget",
    plan_sha256: "a".repeat(64),
    reviewed_sha: "1".repeat(40),
    diff_base: "0".repeat(40),
    reviewers_run: ["implementation-audit"],
    decision_reason: "Mandatory class none; standard depth.",
    mandatory_class: "none",
    blockers: [],
    whole_diff: { run: true, report: FU_REPORT, report_sha256: fuDigest(repo, FU_REPORT) },
    qa: [],
    verdicts: [{ invocation: "implementation-audit", verdict: "FAIL", trailer_artifact: FU_TRAILER, trailer_sha256: fuDigest(repo, FU_TRAILER) }],
    override: { by: "owner", reason: "B1 goes to a later slice and B2 to the shell team." },
    downgrades: [
      { invocation: "implementation-audit", blocker: "B1", rule: "accepted-residual", reason: FU_B1_REASON, disposition: "follow-up" },
      { invocation: "implementation-audit", blocker: "B2", rule: "out-of-scope", reason: FU_B2_REASON, disposition: "residual" },
    ],
  }, repo)
  fuPut(repo, FU_RECORD, raw(`${JSON.stringify(record, null, 2)}\n`))
  return repo
}

const fuAppQa = (extra = {}) => ({ schema: "app-qa/1", name: "widget", scan: { sentinels: [followUpsSentinel] }, ...extra })

// The two lines Node prints for --allow-child-process, once per process; nothing else may differ between the runs.
// Node 24 and 26 put the code `[PERM0002]` before the warning, Node 22 and 25.9 do not.
function withoutPermissionWarning(stderr) {
  const lines = stderr.split("\n")
  const drop = (pattern) => {
    const at = lines.findIndex((line) => pattern.test(line))
    if (at >= 0) lines.splice(at, 1)
  }
  drop(/^\(node:\d+\) (\[PERM0002\] )?SecurityWarning: The flag --allow-child-process must be used with extreme caution/)
  drop(/^\(Use `node --trace-warnings \.\.\.` to show where the warning was created\)$/)
  return lines.join("\n")
}

const PERMISSION_FLAGS = ["--permission", "--allow-fs-read=*", "--allow-child-process"]
// The permission model is node's: bun ignores these flags, so a run on bun proves nothing. `bun run` (test:team-config)
// puts a `node` shim pointing at bun first on PATH (bunfig.toml `[run] bun = true`), so take the first `node` that is
// not bun itself.
const NODE = process.versions.bun ? realNode() : process.execPath

function realNode() {
  const bun = realpathSync(process.execPath)
  for (const dir of (process.env.PATH ?? "").split(path.delimiter)) {
    const candidate = path.join(dir, "node")
    if (existsSync(candidate) && realpathSync(candidate) !== bun) return candidate
  }
  throw new Error("validate-gate-record.test.mjs: no node on PATH besides bun")
}

function runFollowUps(repo, { record = FU_RECORD, repoArg = repo, script = validator, extra = [] } = {}) {
  const args = [script, "--follow-ups", "--repo", repoArg, "--record", record, ...extra]
  const plain = spawnSync(NODE, args, { encoding: "utf8", cwd: repo })
  const guarded = spawnSync(NODE, [...PERMISSION_FLAGS, ...args], { encoding: "utf8", cwd: repo })
  assert.equal(guarded.stdout, plain.stdout, "stdout under the permission model differs: the mode tried to write")
  assert.equal(guarded.status, plain.status, "exit code under the permission model differs")
  assert.equal(withoutPermissionWarning(guarded.stderr), plain.stderr, "stderr under the permission model differs")
  return plain
}

function withFollowUpsRepo(options, body) {
  const repo = followUpsRepo(options)
  try {
    body(repo)
  } finally {
    rmSync(repo, { recursive: true, force: true })
  }
}

const reply = (relative, text) => `reply ${relative}\n${text}${text.endsWith("\n") ? "" : "\n"}end reply ${relative}\n`
const fuRecordWithheld = (reason) => `follow-ups of ${FU_RECORD}\nwithheld ${FU_RECORD}: ${reason}\n`

function expectNoSentinel(result) {
  assert.ok(!result.stdout.includes(followUpsSentinel), "the sentinel reached stdout")
  assert.ok(!result.stderr.includes(followUpsSentinel), "the sentinel reached stderr")
}

test("#given an overridden record with a whole-diff report #when --follow-ups runs #then it prints B1's downgrade, B2 as not for follow-up and both bound replies", () => {
  withFollowUpsRepo({}, (repo) => {
    const result = runFollowUps(repo)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(
      result.stdout,
      `follow-ups of ${FU_RECORD}\n` +
        `downgrade implementation-audit B1 (trailer ${FU_TRAILER}): ${FU_B1_REASON}\n` +
        "not for follow-up implementation-audit B2\n" +
        reply(FU_TRAILER, fuTrailerBody()) +
        reply(FU_REPORT, fuReportBody()),
    )
  })
})

test("#given two reviewers that each name a B1, one residual and one follow-up #when --follow-ups runs #then each downgrade keeps its own reviewer, trailer and disposition", () => {
  const strategicTrailer = `${FU_EV}/f2/trailer-strategic-risk-review.txt`
  const strategicBody = fuTrailerBody().replace("invocation: implementation-audit", "invocation: strategic-risk-review")
  const reason = "the retry limit belongs to the transport slice"
  const edit = (record, repo) => {
    fuPut(repo, strategicTrailer, strategicBody)
    return {
      ...record,
      reviewers_run: ["implementation-audit", "strategic-risk-review"],
      verdicts: [
        ...record.verdicts,
        { invocation: "strategic-risk-review", verdict: "FAIL", trailer_artifact: strategicTrailer, trailer_sha256: fuDigest(repo, strategicTrailer) },
      ],
      downgrades: [
        { invocation: "implementation-audit", blocker: "B1", rule: "out-of-scope", reason: FU_B2_REASON, disposition: "residual" },
        { invocation: "strategic-risk-review", blocker: "B1", rule: "accepted-residual", reason, disposition: "follow-up" },
      ],
    }
  }
  withFollowUpsRepo({ edit }, (repo) => {
    const result = runFollowUps(repo)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(
      result.stdout,
      `follow-ups of ${FU_RECORD}\n` +
        "not for follow-up implementation-audit B1\n" +
        `downgrade strategic-risk-review B1 (trailer ${strategicTrailer}): ${reason}\n` +
        reply(FU_TRAILER, fuTrailerBody()) +
        reply(strategicTrailer, strategicBody) +
        reply(FU_REPORT, fuReportBody()),
    )
  })
})

test("#given a record whose evidence folder holds an unbound earlier-wave reply and a residual downgrade #when --follow-ups runs #then neither the unbound reply nor the residual reason nor a downgrade line for it is printed", () => {
  withFollowUpsRepo({}, (repo) => {
    const result = runFollowUps(repo)
    assert.equal(result.status, 0, result.stderr)
    assert.ok(!result.stdout.includes("UNBOUND-WAVE-1"), "the unbound reply was printed")
    assert.ok(!result.stdout.includes(FU_UNBOUND), "the unbound reply's path was printed")
    assert.ok(!result.stdout.includes("RESIDUAL-REASON"), "the residual downgrade's reason was printed")
    assert.ok(!/^downgrade implementation-audit B2/m.test(result.stdout), "the residual downgrade got a downgrade line")
  })
})

// A full gate record the validator accepts, then a source commit past its reviewed_sha: the full validator blocks on
// reviewed_sha, and --follow-ups prints the report it printed before that commit.
test("#given a record read after the merge #when --follow-ups runs on a HEAD past reviewed_sha #then it prints the same report as before while the full validator blocks", () => {
  const repository = scratchRepo()
  try {
    const artifacts = scratchArtifacts(repository)
    repository.git("add", "-A")
    repository.git("commit", "-q", "-m", "gate evidence")
    const reviewed = runScratch(repository, artifacts)
    assert.equal(reviewed.status, 0, reviewed.stderr)
    const repo = realpathSync.native(repository.directory)
    const record = path.relative(repository.directory, artifacts.recordPath)
    const before = runFollowUps(repo, { record })
    writeFileSync(path.join(repository.directory, "source.txt"), "merged work after the review\n")
    repository.git("add", "source.txt")
    repository.git("commit", "-q", "-m", "merged work after the review")
    const full = runScratch(repository, artifacts)
    assert.equal(full.status, 1, "the full validator must refuse a HEAD past reviewed_sha")
    assert.match(full.stderr, /^reviewed_sha: /)
    const after = runFollowUps(repo, { record })
    assert.equal(after.status, 0, after.stderr)
    assert.equal(after.stdout, before.stdout)
    assert.ok(after.stdout.includes(`reply ${path.relative(repository.directory, artifacts.trailerPath)}\n`))
  } finally {
    rmSync(repository.directory, { recursive: true, force: true })
  }
})

test("#given no file at --record #when --follow-ups runs #then it says no gate record exists there and exits zero", () => {
  withFollowUpsRepo({}, (repo) => {
    const result = runFollowUps(repo, { record: ".omp/team-config/evidence/gate/other.json" })
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout, "follow-ups: no gate record at .omp/team-config/evidence/gate/other.json\n")
  })
})

for (const [label, options, field] of [
  ["invalid JSON", { raw: () => "{ not json\n" }, "record"],
  ["another record schema", { edit: (record) => ({ ...record, schema: "team-config.merge-gate/v2" }) }, "schema"],
  ["verdicts that are not an array", { edit: (record) => ({ ...record, verdicts: { implementation_audit: record.verdicts[0] } }) }, "verdicts"],
]) {
  test(`#given a record with ${label} #when --follow-ups runs #then it prints blocked, names the defect and prints no reply`, () => {
    withFollowUpsRepo(options, (repo) => {
      const result = runFollowUps(repo)
      assert.equal(result.status, 1)
      assert.equal(result.stdout, "blocked\n")
      assert.match(result.stderr, new RegExp(`^${field}: `))
      assert.ok(!result.stderr.includes("Blocker B1"))
    })
  })
}

test("#given a bound trailer changed after the review #when --follow-ups runs #then the trailer is withheld for its digest and the report is printed", () => {
  withFollowUpsRepo({}, (repo) => {
    fuPut(repo, FU_TRAILER, fuTrailerBody("\nEdited after the review.\n"))
    const result = runFollowUps(repo)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(
      result.stdout,
      `follow-ups of ${FU_RECORD}\n` +
        "withheld downgrade implementation-audit B1: trailer withheld\n" +
        "not for follow-up implementation-audit B2\n" +
        `withheld ${FU_TRAILER}: digest changed\n` +
        reply(FU_REPORT, fuReportBody()),
    )
  })
})

test("#given a credential in a bound trailer of a repository with an app QA configuration #when --follow-ups runs #then the trailer is withheld for the scan, the report is printed and the sentinel is on neither stream", () => {
  withFollowUpsRepo({ appQa: fuAppQa(), trailer: fuTrailerBody(`\nF1 token ${followUpsSentinel}\n`) }, (repo) => {
    const result = runFollowUps(repo)
    assert.equal(result.status, 0, result.stderr)
    expectNoSentinel(result)
    assert.ok(result.stdout.includes(`withheld ${FU_TRAILER}: scan found a file\n`))
    assert.ok(result.stdout.includes(reply(FU_REPORT, fuReportBody())))
    assert.ok(!result.stdout.includes(`reply ${FU_TRAILER}`))
  })
})

// The sentinel in a downgrade reason and in a bound trailer's path, each written literally and with JSON \u escapes.
// The literal form fails the record's own scan; the escaped form passes it and is caught by the backslash rule.
const escapeAll = (text) => [...text].map((char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`).join("")
for (const [where, spelling, reason] of [
  ["a downgrade reason", "literal", "scan found a file"],
  ["a downgrade reason", "escaped", "record string escaped"],
  ["a bound trailer's path", "literal", "scan found a file"],
  ["a bound trailer's path", "escaped", "record string escaped"],
]) {
  test(`#given the sentinel ${spelling} in ${where} of a record whose replies are clean #when --follow-ups runs #then only the record is named withheld and the sentinel is on neither stream`, () => {
    const marker = "MARKER-REPLACED-BY-THE-SENTINEL"
    const written = spelling === "literal" ? followUpsSentinel : escapeAll(followUpsSentinel)
    const options =
      where === "a downgrade reason"
        ? { edit: (record) => ({ ...record, downgrades: [{ ...record.downgrades[0], reason: `token ${marker}` }, record.downgrades[1]] }) }
        : {
            edit: (record, repo) => {
              const moved = `${FU_EV}/f2/${followUpsSentinel}.txt`
              fuPut(repo, moved, readFileSync(path.join(repo, FU_TRAILER), "utf8"))
              return { ...record, verdicts: [{ ...record.verdicts[0], trailer_artifact: `${FU_EV}/f2/${marker}.txt` }] }
            },
          }
    withFollowUpsRepo({ appQa: fuAppQa(), ...options, raw: (text) => text.replace(marker, written) }, (repo) => {
      const result = runFollowUps(repo)
      assert.equal(result.status, 0, result.stderr)
      assert.equal(result.stdout, fuRecordWithheld(reason))
      expectNoSentinel(result)
    })
  })
}

test("#given a clean record with one downgrade reason written with a JSON escape #when --follow-ups runs in a repository with an app QA configuration #then only the record is named withheld as escaped", () => {
  withFollowUpsRepo({ appQa: fuAppQa(), raw: (text) => text.replace("keying by props", "keying by \\u0070rops") }, (repo) => {
    const result = runFollowUps(repo)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout, fuRecordWithheld("record string escaped"))
  })
})

// A configured username matches only between non-alphanumeric neighbours, so `Notify qausers` passes the scan;
// `Notify \u0071auser` decodes to `Notify qauser`, which the raw scan never saw.
test("#given a configured username written with a JSON escape next to a longer word holding it #when --follow-ups runs #then the record is withheld and the username is on neither stream", () => {
  const appQa = fuAppQa({ credentials: { file: ".omp/qa.env", accounts: { qa: { user: "QA_USER", password: "QA_PASSWORD" } }, defaultAccount: "qa" } })
  withFollowUpsRepo(
    {
      appQa,
      edit: (record, repo) => {
        fuPut(repo, ".omp/qa.env", `QA_USER=qauser\nQA_PASSWORD=${randomBytes(12).toString("hex")}\n`)
        return { ...record, decision_reason: "Notify qausers", downgrades: [{ ...record.downgrades[0], reason: "Notify ESCAPED-USERNAME" }, record.downgrades[1]] }
      },
      raw: (text) => text.replace("ESCAPED-USERNAME", "\\u0071auser"),
    },
    (repo) => {
      const result = runFollowUps(repo)
      assert.equal(result.status, 0, result.stderr)
      assert.equal(result.stdout, fuRecordWithheld("record string escaped"))
      assert.ok(!/\bqauser\b/.test(result.stdout) && !/\bqauser\b/.test(result.stderr), "the username reached an output stream")
    },
  )
})

for (const [label, options, reason] of [
  ["changed after the review", { appQa: fuAppQa(), edit: (record) => ({ ...record, whole_diff: { ...record.whole_diff, report_sha256: "b".repeat(64) } }) }, "digest changed"],
  ["holding the sentinel", { appQa: fuAppQa(), report: fuReportBody(`\nToken ${followUpsSentinel}\n`) }, "scan found a file"],
]) {
  test(`#given a clean record and trailer and a whole-diff report ${label} #when --follow-ups runs #then the report is withheld, the trailer printed and the sentinel on neither stream`, () => {
    withFollowUpsRepo(options, (repo) => {
      const result = runFollowUps(repo)
      assert.equal(result.status, 0, result.stderr)
      assert.ok(result.stdout.includes(`withheld ${FU_REPORT}: ${reason}\n`))
      assert.ok(result.stdout.includes(reply(FU_TRAILER, fuTrailerBody())))
      assert.ok(!result.stdout.includes(`reply ${FU_REPORT}`))
      expectNoSentinel(result)
    })
  })
}

test("#given a follow-up downgrade whose FAIL trailer holds the sentinel #when --follow-ups runs #then the downgrade is named withheld without its reason and the sentinel is on neither stream", () => {
  withFollowUpsRepo({ appQa: fuAppQa(), trailer: fuTrailerBody(`\nToken ${followUpsSentinel}\n`) }, (repo) => {
    const result = runFollowUps(repo)
    assert.equal(result.status, 0, result.stderr)
    assert.ok(result.stdout.includes("withheld downgrade implementation-audit B1: trailer withheld\n"))
    assert.ok(!/^downgrade /m.test(result.stdout), "a withheld trailer's downgrade got a downgrade line")
    assert.ok(!result.stdout.includes(FU_B1_REASON), "a withheld trailer's downgrade reason was printed")
    expectNoSentinel(result)
  })
})

test("#given an app QA configuration the scan rejects #when --follow-ups runs #then only the record is named withheld because the scan did not run", () => {
  withFollowUpsRepo({ appQa: { ...fuAppQa(), schema: "app-qa/9" }, trailer: fuTrailerBody(`\nToken ${followUpsSentinel}\n`) }, (repo) => {
    const result = runFollowUps(repo)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout, fuRecordWithheld("scan did not run"))
    expectNoSentinel(result)
  })
})

test("#given review-work installed without its app-qa-drivers sibling #when --follow-ups runs in a repository with an app QA configuration #then only the record is named withheld because the scan did not run", () => {
  const skills = mkdtempSync(path.join(tmpdir(), "follow-ups-skills-"))
  try {
    const copy = path.join(skills, "review-work", "scripts")
    mkdirSync(copy, { recursive: true })
    for (const name of readdirSync(scriptsDir)) {
      if (name.endsWith(".mjs") && !name.includes(".test.")) writeFileSync(path.join(copy, name), readFileSync(path.join(scriptsDir, name)))
    }
    withFollowUpsRepo({ appQa: fuAppQa(), trailer: fuTrailerBody(`\nToken ${followUpsSentinel}\n`) }, (repo) => {
      const result = runFollowUps(repo, { script: path.join(copy, "validate-gate-record.mjs") })
      assert.equal(result.status, 0, result.stderr)
      assert.equal(result.stdout, fuRecordWithheld("scan did not run"))
      expectNoSentinel(result)
    })
  } finally {
    rmSync(skills, { recursive: true, force: true })
  }
})

test("#given --repo below a root that holds an app QA configuration #when --follow-ups runs #then it prints blocked naming --repo and no record value", () => {
  withFollowUpsRepo({ appQa: fuAppQa(), edit: (record) => ({ ...record, downgrades: [{ ...record.downgrades[0], reason: `token ${followUpsSentinel}` }, record.downgrades[1]] }) }, (repo) => {
    const result = runFollowUps(repo, { repoArg: path.join(repo, "src"), record: path.join(repo, FU_RECORD) })
    assert.equal(result.status, 1)
    assert.equal(result.stdout, "blocked\n")
    assert.match(result.stderr, /--repo/)
    expectNoSentinel(result)
  })
})

test("#given a repository without an app QA configuration and a reason holding an escaped quote #when --follow-ups runs #then the downgrade and every bound file are printed without a scan", () => {
  withFollowUpsRepo({ raw: (text) => text.replace("keying by props", 'keying by \\"props\\"') }, (repo) => {
    const result = runFollowUps(repo)
    assert.equal(result.status, 0, result.stderr)
    assert.ok(result.stdout.includes(`downgrade implementation-audit B1 (trailer ${FU_TRAILER}): keying by "props" belongs to the invalidation slice\n`))
    assert.ok(result.stdout.includes(reply(FU_TRAILER, fuTrailerBody())))
    assert.ok(result.stdout.includes(reply(FU_REPORT, fuReportBody())))
  })
})

test("#given the sentinel in both bound replies of a clean record with an app QA configuration #when --follow-ups runs #then no output line holds it and every line is a fixed report line", () => {
  const leak = `\nToken ${followUpsSentinel}\n`
  withFollowUpsRepo({ appQa: fuAppQa(), trailer: fuTrailerBody(leak), report: fuReportBody(leak) }, (repo) => {
    const result = runFollowUps(repo)
    assert.equal(result.status, 0, result.stderr)
    expectNoSentinel(result)
    assert.equal(
      result.stdout,
      `follow-ups of ${FU_RECORD}\n` +
        "withheld downgrade implementation-audit B1: trailer withheld\n" +
        "not for follow-up implementation-audit B2\n" +
        `withheld ${FU_TRAILER}: scan found a file\n` +
        `withheld ${FU_REPORT}: scan found a file\n`,
    )
  })
})

// Negative controls for the permission-model runs above: under the same flags, a write below os.tmpdir() fails,
// from the process and from a child process, and leaves no file.
for (const [label, probe] of [
  ["the process", (target) => `try { require("node:fs").writeFileSync(${JSON.stringify(target)}, "x"); require("node:fs").rmSync(${JSON.stringify(target)}); console.log("written") } catch (e) { console.log(e.code) }`],
  [
    "a child process",
    (target) =>
      `const r = require("node:child_process").spawnSync(process.execPath, ["-e", ${JSON.stringify(`try { require("node:fs").writeFileSync(${JSON.stringify(target)}, "x"); console.log("written") } catch (e) { console.log(e.code) }`)}], { encoding: "utf8" }); console.log(r.stdout.trim())`,
  ],
]) {
  test(`#given the follow-ups permission flags #when ${label} writes below os.tmpdir() #then the write fails with ERR_ACCESS_DENIED and leaves no file`, () => {
    const directory = mkdtempSync(path.join(tmpdir(), "follow-ups-probe-"))
    try {
      const target = path.join(directory, "written.txt")
      const script = path.join(directory, "probe.cjs")
      writeFileSync(script, probe(target))
      const result = spawnSync(NODE, [...PERMISSION_FLAGS, script], { encoding: "utf8" })
      assert.equal(result.stdout.trim(), "ERR_ACCESS_DENIED", result.stderr)
      assert.ok(!existsSync(target), "the probe left a file")
    } finally {
      rmSync(directory, { recursive: true, force: true })
    }
  })
}

// ---------------------------------------------------------------------------------------------
// Evidence policy: a full run judges every tracked file below the record's evidence directory, bound by the record or
// not. The other modes judge other things and stay as they are. One test per scenario of `committed-evidence`.
// ---------------------------------------------------------------------------------------------
const EVIDENCE_RECORD = "evidence/merge-gate.json"

// A committed reviewed tree that already holds `files` below the record's evidence directory, and a record on top of it.
function withEvidence(files, body, { record = EVIDENCE_RECORD } = {}) {
  withScratchRepo({}, (repository) => {
    for (const [relative, content] of Object.entries(files)) qaRow(repository, relative, content)
    commitAll(repository, "evidence in the reviewed tree")
    body(repository, scratchArtifacts(repository, {}, { record }))
  })
}

test("evidence policy: evidence within the policy passes", () => {
  withEvidence({ "evidence/merge-gate/f1/report.md": "$ node run.mjs\nexit code 0\nTOTAL 3\n" }, (repository, artifacts) => {
    const result = runScratch(repository, artifacts)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout, "passed\n")
  })
})

test("evidence policy: a record outside the default folder is judged on its own evidence directory", () => {
  const record = "docs/evidence/demo/merge-gate.json"
  withEvidence({ "docs/evidence/demo/merge-gate/f1/out.txt": "x".repeat(200000) }, (repository, artifacts) => {
    const result = runScratch(repository, artifacts)
    expectFinding(result, "evidence")
    assert.match(result.stderr, /docs\/evidence\/demo\/merge-gate\/f1\/out\.txt: .*200000/)
  }, { record })
})

test("evidence policy: an override does not accept refused evidence", () => {
  const overridden = (repository, artifacts) => {
    writeFileSync(artifacts.trailerPath, failTrailer("B1", "Blocker B1: a"))
    repository.git("add", "--", path.relative(repository.directory, artifacts.trailerPath))
    rewriteRecord(repository, artifacts, (r) => {
      r.verdicts[0].verdict = "FAIL"
      r.verdicts[0].trailer_sha256 = planDigest(artifacts.trailerPath)
      r.override = { by: "tim", reason: "accepted" }
      r.downgrades = [downgradeOf("B1")]
    })
    return runScratch(repository, artifacts)
  }
  withEvidence({ "evidence/merge-gate/f1/run.md": "$ node run.mjs\nexit code 1\n" }, (repository, artifacts) => {
    const result = overridden(repository, artifacts)
    assert.equal(result.stdout, "overridden\n", result.stderr)
  })
  withEvidence({ "evidence/merge-gate/f1/run.jsonl": "{}\n" }, (repository, artifacts) => {
    const result = overridden(repository, artifacts)
    expectFinding(result, "evidence")
    assert.match(result.stderr, /merge-gate\/f1\/run\.jsonl: /)
  })
})

test("evidence policy: negative control, a file the record does not bind is judged too", () => {
  withEvidence({ "evidence/merge-gate/f1/suite.txt": "x".repeat(200000) }, (repository, artifacts) => {
    const result = runScratch(repository, artifacts)
    expectFinding(result, "evidence")
    assert.match(result.stderr, /merge-gate\/f1\/suite\.txt: .*200000/)
  })
})

test("evidence policy: a refused file committed with the record after the review is found", () => {
  withScratchRepo({}, (repository) => {
    const row = qaRow(repository, "evidence/merge-gate/wave-1/suite.txt", "x".repeat(200000))
    const artifacts = scratchArtifacts(repository, { qa: [row] })
    commitAll(repository)
    expectFinding(runScratch(repository, artifacts), "evidence")
  })
})

for (const [mode, args, expected] of [
  ["--plan-only", ({ planPath }) => ["--plan-only", "--plan", planPath], /^passed\n$/],
  ["--trailer", ({ planPath, trailerPath }) => ["--trailer", trailerPath, "--invocation", "implementation-audit", "--verdict", "PASS", "--plan", planPath], /^passed\n$/],
  ["--follow-ups", () => ["--follow-ups", "--record", EVIDENCE_RECORD], /^follow-ups of evidence\/merge-gate\.json\n/],
]) {
  test(`evidence policy: ${mode} does not judge the evidence directory`, () => {
    withEvidence({ "evidence/merge-gate/f1/run.jsonl": "{}\n" }, (repository, artifacts) => {
      const result = spawnSync(process.execPath, [validator, ...args(artifacts), "--repo", repository.directory], { encoding: "utf8" })
      assert.equal(result.status, 0, result.stderr)
      assert.match(result.stdout, expected)
    })
  })
}
