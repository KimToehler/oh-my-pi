#!/usr/bin/env node
// F1 rows of openspec change committed-evidence-policy that run commands: each row drives the real scripts of this
// checkout on disposable repositories and writes one report (command, exit code, deciding output lines, verdict).
//   node f1.mjs <output directory>            every row; exit 1 when a step differs from its expectation
import { execFileSync, spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = execFileSync("git", ["-C", HERE, "rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim()
const HEAD = execFileSync("git", ["-C", ROOT, "rev-parse", "HEAD"], { encoding: "utf8" }).trim()
const SCRIPTS = path.join(ROOT, "team-config/agent/skills/review-work/scripts")
const OUT = path.resolve(process.argv[2])
const GATE = ".omp/team-config/evidence/gate"
const TYPES = [".md", ".txt", ".json", ".log", ".xml", ".yaml", ".yml", ".sh", ".js", ".mjs", ".ts", ".py", ".png", ".jpg", ".jpeg", ".webp"]
const HEADER = '{"type":"session","version":3,"id":"fixture"}'
const x = (count) => "x".repeat(count)
const sha = (file) => createHash("sha256").update(readFileSync(file)).digest("hex")
const temporary = []
const temp = () => {
  const directory = realpathSync.native(mkdtempSync(path.join(tmpdir(), "f1-")))
  temporary.push(directory)
  return directory
}

let failures = 0
function row(name, title, body) {
  const lines = []
  let ok = true
  const names = new Map([[ROOT, "<checkout>"]])
  const short = (text) => [...names].reduce((result, [from, to]) => result.replaceAll(from, to), text)
  const api = {
    name: (directory, label) => names.set(directory, label),
    note: (text) => lines.push("", text),
    // One command: prints it, its exit code and at most eight output lines, and compares it with what is expected.
    step(scenario, command, args, { cwd, code, match = [], absent = [] }) {
      const result = spawnSync(command, args, { encoding: "utf8", cwd })
      const output = `${result.stdout}${result.stderr}`
      const wrong = []
      if (result.status !== code) wrong.push(`exit code ${result.status} instead of ${code}`)
      for (const pattern of match) if (!pattern.test(output)) wrong.push(`output lacks ${pattern}`)
      for (const pattern of absent) if (pattern.test(output)) wrong.push(`output holds ${pattern}`)
      const shown = output.split("\n").filter(Boolean)
      const kept = shown.length <= 8 ? shown : [...shown.slice(0, 8), `(${shown.length - 8} more lines)`]
      lines.push("", `Scenario: ${scenario}`, `$ ${short([command === process.execPath ? "node" : command, ...args].join(" "))}`, `exit code ${result.status}`, ...kept.map((line) => `  ${short(line).slice(0, 300)}`))
      lines.push(wrong.length === 0 ? "as expected" : `DEVIATION: ${wrong.join("; ")}`)
      if (wrong.length > 0) ok = false
      return result
    },
    expect(scenario, observed, expected) {
      const same = JSON.stringify(observed) === JSON.stringify(expected)
      lines.push("", `Scenario: ${scenario}`, `observed ${short(JSON.stringify(observed))}, ${same ? "as expected" : `DEVIATION: expected ${JSON.stringify(expected)}`}`)
      if (!same) ok = false
    },
  }
  body(api)
  if (!ok) failures += 1
  writeFileSync(path.join(OUT, `${name}.md`), `# ${title}\n\nHead ${HEAD}; scripts of this checkout, disposable repositories.\nVerdict: ${ok ? "PASS" : "FAIL"}\n${lines.join("\n")}\n`)
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`)
}

const git = (repo, ...args) => execFileSync("git", ["-C", repo, "-c", "user.name=f1", "-c", "user.email=f1@example.invalid", ...args], { encoding: "utf8" }).trim()
function put(repo, relative, content) {
  mkdirSync(path.dirname(path.join(repo, relative)), { recursive: true })
  writeFileSync(path.join(repo, relative), content)
}
const stage = (repo, relative, content) => {
  put(repo, relative, content)
  git(repo, "add", "-f", "--", relative)
}
function plain(api) {
  const repo = temp()
  git(repo, "init", "-q", "-b", "main")
  api.name(repo, "<repo>")
  return repo
}
// The guidance fixture: README ignore block, plan word-count, linked worktree on its own branch.
function linked(api) {
  const main = path.join(temp(), "fixture")
  const worktree = execFileSync("bash", [path.join(HERE, "fixture.sh"), "head", main], { encoding: "utf8" }).trim()
  api.name(worktree, "<worktree>")
  api.name(main, "<main>")
  return { main, worktree }
}
const policy = (...args) => [path.join(SCRIPTS, "evidence-policy.mjs"), ...args]
const gc = (repo, plan, ...args) => [path.join(SCRIPTS, "gate-convergence.mjs"), "--repo", repo, "--plan", plan, ...args]
const PLAN = ".omp/plans/word-count.md"
const deltas = (repo) => {
  const directory = path.join(repo, ".omp/team-config/gate-deltas")
  return existsSync(directory) ? readdirSync(directory).sort() : []
}

const TRAILER = `Findings: no blockers.

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.1-sol
security_delta: no
verdict: PASS
adversarial_criteria:
- invariant: the total line appears exactly once in the report
  positive_witness: one line of the output starts with TOTAL
  negative_control: a second total line makes the count two
  observable: number of lines that start with TOTAL
  boundary: standard output of the report script
END-REVIEW-TRAILER
`
// A record on the head of `repo`, its trailer and QA report staged beside it: what Phase 5 stages before the merge.
function record(repo, relative = `${GATE}/word-count.json`, { override } = {}) {
  const directory = relative.slice(0, -".json".length)
  const trailer = `${directory}/trailer-implementation-audit.txt`
  const qa = `${directory}/f1-report.md`
  const reviewed = git(repo, "rev-parse", "HEAD")
  if (!existsSync(path.join(repo, qa))) stage(repo, qa, "$ node scripts/report.mjs\nexit code 0\nTOTAL 4711 expected 4711\n")
  stage(repo, trailer, override ? TRAILER.replace("Findings: no blockers.", "Blocker B1: the total is printed without a unit.").replace("verdict: PASS", "verdict: FAIL\nblockers: B1") : TRAILER)
  const verdict = { invocation: "implementation-audit", verdict: override ? "FAIL" : "PASS", trailer_artifact: trailer, trailer_sha256: sha(path.join(repo, trailer)) }
  const value = {
    schema: "team-config.merge-gate/v3",
    plan: PLAN,
    plan_sha256: sha(path.join(repo, PLAN)),
    reviewed_sha: reviewed,
    diff_base: git(repo, "merge-base", "HEAD", "main"),
    reviewers_run: ["implementation-audit"],
    decision_reason: "standard depth",
    mandatory_class: "none",
    implementation_models: ["anthropic/claude-opus-5"],
    whole_diff: { run: false, reason: "whole-diff surface reviewed in F2" },
    resolution: [{ invocation: "implementation-audit", agent: "auditor", model: "openai-codex/gpt-6.1-sol", independence: "cross-provider" }],
    verdicts: [verdict],
    blockers: [],
    ...(override && {
      override: { by: "tim", reason: "accepted" },
      downgrades: [{ invocation: "implementation-audit", blocker: "B1", rule: "below-threshold", reason: "cosmetic", disposition: "residual" }],
    }),
    qa: [{ name: "report total", passed: true, artifact: qa, artifact_sha256: sha(path.join(repo, qa)) }],
  }
  stage(repo, relative, `${JSON.stringify(value, null, 2)}\n`)
  return [path.join(SCRIPTS, "validate-gate-record.mjs"), "--record", relative, "--plan", PLAN, "--repo", repo]
}

mkdirSync(OUT, { recursive: true })
const node = process.execPath

row("min-happy", "min-happy: a report within the policy passes the wave start and the record check", (api) => {
  const { worktree } = linked(api)
  put(worktree, `${GATE}/word-count/f1-report.md`, "$ node scripts/report.mjs\nexit code 0\nTOTAL 4711 expected 4711\n")
  api.step("the report is addable without force", "git", ["-C", worktree, "add", "--", `${GATE}/word-count/f1-report.md`], { code: 0 })
  git(worktree, "commit", "-qm", "test: QA passes")
  api.step("baseline", node, gc(worktree, PLAN, "baseline", "--sha", "HEAD"), { code: 0 })
  api.step("snapshot", node, gc(worktree, PLAN, "snapshot", "--lane", "F2"), { code: 0, match: [/^\/.*\.snapshot\.json$/m, /^PLAN /m] })
  api.step("record", node, record(worktree), { code: 0, match: [/^passed$/m] })
})

row("min-edge", "min-edge: a renamed transcript, and a directory at and above the file limit", (api) => {
  const { worktree } = linked(api)
  put(worktree, `${GATE}/word-count/session.jsonl`, `{"type":"title","v":1}\n${HEADER}\n${x(5000)}\n`)
  api.step("the transcript under its own name is not addable", "git", ["-C", worktree, "add", "--", `${GATE}/word-count/session.jsonl`], { code: 1, match: [/ignored/] })
  renameSync(path.join(worktree, `${GATE}/word-count/session.jsonl`), path.join(worktree, `${GATE}/word-count/session.txt`))
  api.step("renamed to .txt it is addable", "git", ["-C", worktree, "add", "--", `${GATE}/word-count/session.txt`], { code: 0 })
  git(worktree, "commit", "-qm", "evidence")
  api.step("baseline", node, gc(worktree, PLAN, "baseline", "--sha", "HEAD"), { code: 0 })
  api.step("the wave is refused", node, gc(worktree, PLAN, "snapshot", "--lane", "F2"), { code: 1, match: [/session\.txt: is an omp session transcript/] })
  git(worktree, "rm", "-q", `${GATE}/word-count/session.txt`)
  for (let index = 1; index <= 200; index++) put(worktree, `${GATE}/word-count/part-${index}.txt`, "0123456789")
  git(worktree, "add", GATE)
  git(worktree, "commit", "-qm", "200 files")
  git(worktree, "tag", "two-hundred")
  // The check itself, because a second commit needs a delta review before the next wave can start.
  api.step("200 files", node, policy("check", "--repo", worktree, "--dir", `${GATE}/word-count`), { code: 0 })
  stage(worktree, `${GATE}/word-count/part-201.txt`, "0123456789")
  api.step("201 files", node, policy("check", "--repo", worktree, "--dir", `${GATE}/word-count`), { code: 1, match: [/holds 201 files, above the limit of 200/] })
})

row("req-type-size", "Evidence files keep an allowed type and size", (api) => {
  const D = `${GATE}/demo`
  const on = (scenario, build, expected) => {
    const repo = plain(api)
    build(repo)
    api.step(scenario, node, policy("check", "--repo", repo, "--dir", D), expected)
  }
  on("Evidence within the limits", (r) => { stage(r, `${D}/a.md`, x(131072)); stage(r, `${D}/b.PNG`, x(524288)) }, { code: 0 })
  on("Files above the limit", (r) => { stage(r, `${D}/a.txt`, x(131073)); stage(r, `${D}/b.png`, x(524289)) }, { code: 1, match: [/a\.txt: is 131073 bytes/, /b\.png: is 524289 bytes/] })
  on("Type that is not listed", (r) => { for (const f of ["run.jsonl", "capture.html", "noextension"]) stage(r, `${D}/${f}`, "x\n") }, { code: 1, match: [/run\.jsonl: /, /capture\.html: /, /noextension: /] })
  on("Symlink", (r) => { put(r, "target.md", "x\n"); mkdirSync(path.join(r, D), { recursive: true }); symlinkSync("../../../../../target.md", path.join(r, D, "report.md")); git(r, "add", "-f", `${D}/report.md`) }, { code: 1, match: [/report\.md: is not a regular file/] })
  on("File that git does not track", (r) => { stage(r, `${D}/a.md`, "x\n"); put(r, `${D}/big.txt`, x(1048576)) }, { code: 0 })
  on("Negative control: the staged bytes count", (r) => { stage(r, `${D}/a.txt`, x(200000)); put(r, `${D}/a.txt`, x(10)) }, { code: 1, match: [/a\.txt: is 200000 bytes/] })
  api.note("RED without the script: `red/policy.txt`.")
})

row("req-total", "An evidence directory keeps a bounded total", (api) => {
  const D = `${GATE}/demo`
  const many = (r, dir, count, size) => { for (let i = 1; i <= count; i++) put(r, `${dir}/f${i}.txt`, x(size)); git(r, "add", "-f", dir) }
  const on = (scenario, build, expected) => {
    const repo = plain(api)
    build(repo)
    api.step(scenario, node, policy("check", "--repo", repo, "--dir", D), expected)
  }
  // 199 files of 20971 bytes and one of 21075 add up to 4194304.
  on("Directory at the bounds", (r) => { many(r, D, 199, 20971); stage(r, `${D}/last.txt`, x(4194304 - 199 * 20971)) }, { code: 0 })
  on("Too many files", (r) => many(r, D, 201, 10), { code: 1, match: [/gate\/demo\/: holds 201 files/] })
  on("Neighbouring directory", (r) => { many(r, D, 150, 10); many(r, `${GATE}/demo-two`, 150, 10) }, { code: 0 })
  on("Negative control: every file within its own limit", (r) => many(r, D, 40, 110000), { code: 1, match: [/holds 4400000 bytes in all/] })
  api.note("RED without the script: `red/policy.txt`.")
})

row("req-transcript", "A session transcript is refused by its content", (api) => {
  const D = `${GATE}/demo`
  const on = (scenario, file, content, expected) => {
    const repo = plain(api)
    stage(repo, `${D}/${file}`, content)
    api.step(scenario, node, policy("check", "--repo", repo, "--dir", D), expected)
  }
  on("Report that quotes a header line", "report.md", `The file begins with ${HEADER} here.\n\n  ${HEADER}\n`, { code: 0 })
  on("Header after a title line", "calls.txt", `{"type":"title","v":1}\n${HEADER}\n`, { code: 1, match: [/calls\.txt: is an omp session transcript/] })
  on("Negative control: a renamed session file", "session.txt", `${HEADER}\n${`{"type":"message","id":"x"}\n`.repeat(200)}`, { code: 1, match: [/session\.txt: is an omp session transcript/] })
  api.note("RED without the script: `red/policy.txt`.")
})

row("req-snapshot", "A gate wave starts only on evidence within the policy", (api) => {
  const start = (build, plan = PLAN) => {
    const { worktree } = linked(api)
    build(worktree)
    if (git(worktree, "status", "--porcelain") !== "") git(worktree, "commit", "-qm", "evidence")
    execFileSync(node, gc(worktree, plan, "baseline", "--sha", "HEAD"), { stdio: "ignore" })
    return worktree
  }
  let repo = start(() => {})
  api.step("Evidence within the policy: no directory", node, gc(repo, PLAN, "snapshot", "--lane", "F2"), { code: 0, match: [/^PLAN /m] })
  repo = start((r) => stage(r, `${GATE}/word-count/f1/report.md`, "$ x\nexit code 0\n"))
  api.step("Evidence within the policy: a small report", node, gc(repo, PLAN, "snapshot", "--lane", "F2"), { code: 0, match: [/^PLAN /m] })
  const folder = "openspec/changes/demo"
  repo = start((r) => {
    for (const file of ["proposal.md", "design.md", "tasks.md"]) stage(r, `${folder}/${file}`, `# ${file}\n`)
    stage(r, `${folder}/gate.md`, "# Gate\n\n- **Mandatory class**: none\n- **Risk tier**: product\n- **Accepted residual risks**: none (fixture)\n- **Out of scope for blocking**: none (fixture)\n")
    stage(r, `${folder}/specs/demo/spec.md`, "## ADDED Requirements\n\n### Requirement: Total\nThe command SHALL print the total.\n\n#### Scenario: Total\n- **WHEN** it runs\n- **THEN** it prints 4711\n")
    stage(r, `${GATE}/demo/f1/out.txt`, x(200000))
  }, folder)
  api.step("Change folder as plan", node, gc(repo, folder, "snapshot", "--lane", "F2"), { code: 1, match: [/gate\/demo\/f1\/out\.txt: is 200000 bytes/] })
  api.expect("no gate-deltas file was written", deltas(repo), [])
  repo = start((r) => stage(r, `${GATE}/other/f1/out.txt`, x(200000)))
  api.step("Evidence of another plan", node, gc(repo, PLAN, "snapshot", "--lane", "F2"), { code: 0, match: [/^PLAN /m] })
  repo = start((r) => stage(r, `${GATE}/word-count/f1/session.txt`, `${HEADER}\n`))
  for (const lane of ["F2", "F3"]) api.step(`Negative control, lane ${lane}`, node, gc(repo, PLAN, "snapshot", "--lane", lane), { code: 1, match: [/f1\/session\.txt: is an omp session transcript/], absent: [/^PLAN /m] })
  api.expect("no gate-deltas file was written", deltas(repo), [])
  api.note("RED on the unchanged script: `red/snapshot.txt`; it also holds the test in which a snapshot of an older script exists on the same commit.")
})

row("req-validator", "A gate record passes only with evidence within the policy", (api) => {
  const start = (files = {}) => {
    const { worktree } = linked(api)
    for (const [file, content] of Object.entries(files)) stage(worktree, file, content)
    if (Object.keys(files).length > 0) git(worktree, "commit", "-qm", "evidence")
    return worktree
  }
  api.step("Evidence within the policy", node, record(start()), { code: 0, match: [/^passed$/m] })
  const other = "docs/evidence/demo/merge-gate"
  api.step("Record outside the default folder", node, record(start({ [`${other}/out.txt`]: x(200000) }), `${other}.json`), { code: 1, match: [/^blocked$/m, /^evidence: /m, /docs\/evidence\/demo\/merge-gate\/out\.txt: is 200000 bytes/] })
  const repo = start({ [`${GATE}/word-count/f1/suite.txt`]: x(200000) })
  api.step("Negative control: a file no field of the record names", node, record(repo), { code: 1, match: [/^blocked$/m, /^evidence: /m, /f1\/suite\.txt: is 200000 bytes/] })
  api.step("--plan-only beside the same file", node, [path.join(SCRIPTS, "validate-gate-record.mjs"), "--plan-only", "--plan", PLAN, "--repo", repo], { code: 0, match: [/^passed$/m] })
  api.step("Overridden record without a refused file", node, record(start(), undefined, { override: true }), { code: 0, match: [/^overridden$/m] })
  api.step("Overridden record", node, record(start({ [`${GATE}/word-count/f1/run.jsonl`]: "{}\n" }), undefined, { override: true }), { code: 1, match: [/^blocked$/m, /^evidence: /m, /f1\/run\.jsonl: the type \.jsonl/], absent: [/^overridden$/m] })
  api.note("RED on the unchanged script: `red/validator.txt`.")
})

row("req-raw-dir", "Raw captures have a local place that outlives the worktree", (api) => {
  const { main, worktree } = linked(api)
  const first = api.step("Run from a linked worktree", node, policy("raw-dir", "--repo", worktree, "--slug", "demo"), { code: 0 })
  const directory = first.stdout.trim()
  api.expect("the path lies in the main worktree", directory, path.join(main, ".omp/team-config/evidence/raw/demo"))
  writeFileSync(path.join(directory, "trailer-full.txt"), "complete output\n")
  api.step("Directory that already exists", node, policy("raw-dir", "--repo", worktree, "--slug", "demo"), { code: 0 })
  api.expect("the file is unchanged", readFileSync(path.join(directory, "trailer-full.txt"), "utf8"), "complete output\n")
  api.step("git sees nothing to add", "git", ["-C", main, "status", "--porcelain", "-uall"], { code: 0, absent: [/raw/] })
  api.step("the linked worktree is removed", "git", ["-C", main, "worktree", "remove", worktree], { code: 0 })
  api.step("the file is still there", "ls", [directory], { code: 0, match: [/^trailer-full\.txt$/m] })
  for (const slug of ["../gate", "a/b", ".."]) api.step(`Slug that leaves the folder: ${slug}`, node, policy("raw-dir", "--repo", main, "--slug", slug), { code: 1, match: [/--slug must be/] })
  api.expect("only demo exists below raw/", readdirSync(path.dirname(directory)), ["demo"])
  const second = linked(api)
  const ignore = path.join(second.main, ".gitignore")
  writeFileSync(ignore, readFileSync(ignore, "utf8").replace("/.omp/team-config/evidence/raw/\n", ""))
  api.step("Negative control: the main worktree leaves raw/ addable", node, policy("raw-dir", "--repo", second.worktree, "--slug", "demo"), { code: 1, match: [/\/\.omp\/team-config\/evidence\/raw\/ to its \.gitignore/] })
  api.expect("nothing was created", existsSync(path.join(second.main, ".omp/team-config")), false)
  api.note("RED without the script: `red/policy.txt`.")
})

row("req-ignore", "Repository ignore policy", (api) => {
  const project = linked(api).main
  api.name(ROOT, "<this repository>")
  const E = ".omp/team-config/evidence"
  for (const repo of [ROOT, project]) {
    const ask = (scenario, files, ignored) => {
      for (const file of files) {
        const { status } = spawnSync("git", ["-C", repo, "-c", "core.ignorecase=false", "check-ignore", "-q", "--no-index", file])
        if (status !== (ignored ? 0 : 1)) api.expect(`${scenario}: ${file}`, status, ignored ? 0 : 1)
      }
      const { stdout, status } = spawnSync("git", ["-C", repo, "-c", "core.ignorecase=false", "check-ignore", "--no-index", ...files], { encoding: "utf8" })
      api.note(`$ git -C ${repo === ROOT ? "<this repository>" : "<project with the README block>"} -c core.ignorecase=false check-ignore --no-index ${files.join(" ")}\nexit code ${status}`)
      api.expect(`${scenario}: ${files.length} paths, ignored`, stdout.split("\n").filter(Boolean).length, ignored ? files.length : 0)
    }
    ask("Addable gate outputs", [`${E}/gate/demo.json`, `${E}/demo/f2/trailer-implementation-audit.txt`], false)
    ask("Addable QA output below a record's evidence directory", [`${E}/gate/demo/wave-1/terminal.png`, `${E}/gate/demo/f1/a-new-guidance.md`], false)
    ask("Every listed type is addable, in either letter case", TYPES.flatMap((t) => [t, t.toUpperCase()]).map((t) => `${E}/gate/demo/f1/sample${t}`), false)
    ask("Scratch-named QA output stays ignored", [`${E}/gate/demo/f1/out.jsonl`], true)
    ask("Raw types below a record's evidence directory", ["session.jsonl", "capture.html", "run.mp4", "noextension"].map((f) => `${E}/gate/demo/f1/${f}`), true)
    ask("Local QA output", [`${E}/demo/wave-1/terminal.png`], true)
    ask("Raw directory", [`${E}/raw/demo/trailer-copy.txt`], true)
    ask("Negative control: ledger and gate deltas", [".omp/team-config/ledger.jsonl", ".omp/team-config/gate-deltas/F2-x-wave-1.snapshot.json"], true)
  }
  api.note("RED on the unchanged blocks: `red/ignore.txt`.")
})

for (const directory of temporary) rmSync(directory, { recursive: true, force: true })
process.exitCode = failures === 0 ? 0 : 1
