import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"

// Each test drives the command as a process against its own Git repository. The contract is the exit code, one stdout
// line per finding with the path (`check`), and the printed directory (`raw-dir`).
const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "evidence-policy.mjs")
const GATE = ".omp/team-config/evidence/gate"
const DIR = `${GATE}/demo`
const RAW_LINE = "/.omp/team-config/evidence/raw/"
const SESSION_HEADER = '{"type":"session","version":3,"id":"fixture"}'

function repository(t, { ignore = "" } = {}) {
  const repo = realpathSync.native(mkdtempSync(path.join(tmpdir(), "evidence-policy-")))
  t.after(() => rmSync(repo, { recursive: true, force: true }))
  const git = (...args) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8" }).trim()
  git("init", "-q", "-b", "main")
  git("config", "user.email", "gate@test")
  git("config", "user.name", "Gate Test")
  writeFileSync(path.join(repo, ".gitignore"), ignore)
  git("add", ".gitignore")
  git("commit", "-q", "-m", "base")
  const put = (relative, content) => {
    const file = path.join(repo, relative)
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, content)
    return file
  }
  const stage = (relative, content) => {
    put(relative, content)
    git("add", "-f", "--", relative)
  }
  // `run` takes the command's own arguments, so a test names the repository it means.
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8" })
  const check = (dir = DIR) => run("check", "--repo", repo, "--dir", dir)
  return { repo, git, put, stage, run, check }
}

const bytes = (count) => "x".repeat(count)
const findings = (result) => result.stdout.split("\n").filter(Boolean)

function expectClean(result) {
  assert.equal(result.status, 0, `expected no finding, got: ${result.stdout}${result.stderr}`)
  assert.equal(result.stdout, "")
}

// One finding per pattern, in any order, and no other.
function expectFindings(result, patterns) {
  assert.equal(result.status, 1, `expected findings, got: ${result.stdout}${result.stderr}`)
  const lines = findings(result)
  assert.equal(lines.length, patterns.length, result.stdout)
  for (const pattern of patterns) assert.ok(lines.some((line) => pattern.test(line)), `${pattern} matches none of:\n${result.stdout}`)
}

test("type and size: evidence within the limits passes", (t) => {
  const s = repository(t)
  s.stage(`${DIR}/report.md`, bytes(131072))
  s.stage(`${DIR}/screen.PNG`, bytes(524288))
  expectClean(s.check())
})

test("type and size: files above the limit are named with their size", (t) => {
  const s = repository(t)
  s.stage(`${DIR}/run.txt`, bytes(131073))
  s.stage(`${DIR}/screen.png`, bytes(524289))
  expectFindings(s.check(), [/demo\/run\.txt: .*131073/, /demo\/screen\.png: .*524289/])
})

test("type and size: types that are not listed are refused", (t) => {
  const s = repository(t)
  s.stage(`${DIR}/run.jsonl`, "{}\n")
  s.stage(`${DIR}/capture.html`, "<p>\n")
  s.stage(`${DIR}/noextension`, "text\n")
  s.stage(`${DIR}/.md`, "a dotfile has no extension\n")
  expectFindings(s.check(), [/demo\/run\.jsonl: /, /demo\/capture\.html: /, /demo\/noextension: /, /demo\/\.md: /])
})

test("type and size: a symlink is refused whatever its name", (t) => {
  const s = repository(t)
  s.stage(`${DIR}/target.md`, "target\n")
  symlinkSync("target.md", path.join(s.repo, DIR, "report.md"))
  s.git("add", "--", `${DIR}/report.md`)
  expectFindings(s.check(), [/demo\/report\.md: /])
})

test("type and size: a file git does not track is not judged", (t) => {
  const s = repository(t)
  s.stage(`${DIR}/report.md`, "small\n")
  s.put(`${DIR}/untracked.txt`, bytes(1024 * 1024))
  expectClean(s.check())
})

test("type and size: negative control, the staged bytes count, not the working tree", (t) => {
  const s = repository(t)
  s.stage(`${DIR}/run.txt`, bytes(200000))
  s.put(`${DIR}/run.txt`, bytes(10))
  expectFindings(s.check(), [/demo\/run\.txt: .*200000/])
})

test("total: a directory at both bounds passes", (t) => {
  const s = repository(t)
  // 4194304 = 199 * 20971 + 21075
  for (let i = 0; i < 199; i++) s.put(`${DIR}/f${i}.txt`, bytes(20971))
  s.put(`${DIR}/last.txt`, bytes(21075))
  s.git("add", "-A")
  assert.equal(s.git("ls-files", "--", DIR).split("\n").length, 200)
  expectClean(s.check())
})

test("total: too many files are one finding on the directory", (t) => {
  const s = repository(t)
  for (let i = 0; i < 201; i++) s.put(`${DIR}/f${i}.txt`, bytes(10))
  s.git("add", "-A")
  expectFindings(s.check(), [/gate\/demo\/: .*\b201\b/])
})

test("total: a neighbouring directory with the same prefix is not counted", (t) => {
  const s = repository(t)
  for (let i = 0; i < 150; i++) {
    s.put(`${DIR}/f${i}.txt`, bytes(10))
    s.put(`${DIR}-two/f${i}.txt`, bytes(10))
  }
  s.git("add", "-A")
  expectClean(s.check())
})

test("total: negative control, many files within their own limit exceed the total", (t) => {
  const s = repository(t)
  for (let i = 0; i < 40; i++) s.put(`${DIR}/f${i}.txt`, bytes(110000))
  s.git("add", "-A")
  expectFindings(s.check(), [/gate\/demo\/: .*4400000/])
})

test("transcript: a report that quotes a header line passes", (t) => {
  const s = repository(t)
  s.stage(`${DIR}/report.md`, `The file starts with ${SESSION_HEADER}, as expected.\n\n  ${SESSION_HEADER}\n`)
  expectClean(s.check())
})

test("transcript: a header after a title line is found", (t) => {
  const s = repository(t)
  s.stage(`${DIR}/calls.txt`, `{"type":"title","v":1}\n${SESSION_HEADER}\n`)
  expectFindings(s.check(), [/demo\/calls\.txt: .*session transcript/])
})

test("transcript: negative control, a renamed session file is found although Git calls it binary", (t) => {
  const s = repository(t)
  s.stage(`${DIR}/session.txt`, `${SESSION_HEADER}\n${bytes(5 * 1024)}\n\0\n`)
  expectFindings(s.check(), [/demo\/session\.txt: .*session transcript/])
})

test("transcript: the user's git grep settings do not hide it", (t) => {
  const s = repository(t)
  s.git("config", "grep.patternType", "perl")
  s.git("config", "grep.fullName", "true")
  s.git("config", "color.grep", "always")
  s.stage(`${DIR}/session.txt`, `${SESSION_HEADER}\n`)
  expectFindings(s.check(), [/demo\/session\.txt: .*session transcript/])
})

test("check: a directory outside the repository and an unreadable index are errors, not a pass", (t) => {
  const s = repository(t)
  const outside = s.check("../elsewhere")
  assert.equal(outside.status, 1)
  assert.match(outside.stderr, /outside the repository/)
  s.stage(`${DIR}/report.md`, "small\n")
  writeFileSync(path.join(s.repo, ".git", "index"), "not an index")
  const broken = s.check()
  assert.equal(broken.status, 1)
  assert.match(broken.stderr, /git ls-files/)
})

// A main worktree with the ignore line and a linked worktree on its own branch.
function linked(t, options = { ignore: `${RAW_LINE}\n` }) {
  const s = repository(t, options)
  const worktree = path.join(s.repo, ".worktrees", "demo")
  s.git("worktree", "add", "-q", worktree, "-b", "feat/demo")
  const rawDir = (repo, slug) => s.run("raw-dir", "--repo", repo, "--slug", slug)
  return { ...s, worktree, rawDir, raw: path.join(s.repo, ".omp/team-config/evidence/raw") }
}

test("raw-dir: run from a linked worktree, the capture outlives that worktree", (t) => {
  const s = linked(t)
  const result = s.rawDir(s.worktree, "demo")
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout, `${path.join(s.raw, "demo")}\n`)
  const file = path.join(s.raw, "demo", "run.txt")
  writeFileSync(file, "complete output\n")
  s.git("worktree", "remove", s.worktree)
  assert.equal(existsSync(s.worktree), false)
  assert.equal(readFileSync(file, "utf8"), "complete output\n")
})

test("raw-dir: a directory that already exists is printed again and left unchanged", (t) => {
  const s = linked(t)
  const first = s.rawDir(s.repo, "demo")
  assert.equal(first.status, 0, first.stderr)
  const file = path.join(s.raw, "demo", "run.txt")
  writeFileSync(file, "kept\n")
  const second = s.rawDir(s.worktree, "demo")
  assert.equal(second.status, 0, second.stderr)
  assert.equal(second.stdout, first.stdout)
  assert.equal(readFileSync(file, "utf8"), "kept\n")
})

test("raw-dir: a slug that is not one plain path segment is refused and creates nothing", (t) => {
  const s = linked(t)
  for (const slug of ["../gate", "a/b", "..", ".", "", " ", "demo\n", "-demo", "a\\b"]) {
    const result = s.run("raw-dir", "--repo", s.worktree, `--slug=${slug}`)
    assert.equal(result.status, 1, JSON.stringify(slug))
    assert.equal(result.stdout, "", JSON.stringify(slug))
    assert.match(result.stderr, /slug/, JSON.stringify(slug))
  }
  assert.equal(existsSync(path.join(s.repo, ".omp")), false)
})

test("raw-dir: negative control, an addable directory is refused, names the missing line and creates nothing", (t) => {
  // The ignore block projects have today: raw/ is not named, so a file called *trailer* below it is addable.
  const block = ["/.omp/team-config/*", "!/.omp/team-config/evidence/", "/.omp/team-config/evidence/**/*", "!/.omp/team-config/evidence/**/", "!/.omp/team-config/evidence/**/*trailer*"]
  for (const ignore of ["", `${block.join("\n")}\n`]) {
    const s = linked(t, { ignore })
    const result = s.rawDir(s.worktree, "demo")
    assert.equal(result.status, 1)
    assert.equal(result.stdout, "")
    assert.ok(result.stderr.includes(RAW_LINE), result.stderr)
    assert.equal(existsSync(path.join(s.repo, ".omp")), false)
  }
})

test("raw-dir: the main worktree's ignore rules decide, not the linked worktree's", (t) => {
  const s = linked(t, { ignore: "" })
  writeFileSync(path.join(s.worktree, ".gitignore"), `${RAW_LINE}\n`)
  const result = s.rawDir(s.worktree, "demo")
  assert.equal(result.status, 1)
  assert.ok(result.stderr.includes(RAW_LINE), result.stderr)
  assert.equal(existsSync(s.raw), false)
})

test("raw-dir: a bare main repository has no place for it", (t) => {
  const s = repository(t, { ignore: `${RAW_LINE}\n` })
  const bare = path.join(s.repo, "bare.git")
  s.git("clone", "-q", "--bare", s.repo, bare)
  const worktree = path.join(s.repo, "linked")
  execFileSync("git", ["-C", bare, "worktree", "add", "-q", worktree, "-b", "feat/demo"])
  const result = s.run("raw-dir", "--repo", worktree, "--slug", "demo")
  assert.equal(result.status, 1)
  assert.match(result.stderr, /bare/)
  assert.equal(existsSync(path.join(bare, ".omp")), false)
})
