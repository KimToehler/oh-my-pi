#!/usr/bin/env node
// Evidence-integrity check for tasks 1.2 and 3.1 of openspec change gate-record-follow-ups. It checks that every
// planned session left its raw captures, ran on the one model M with exit 0, the planned prompt and the planned fixture,
// that the sentinel control passed and the control.sh output is kept, that red/README.md labels every scenario, and that
// each F1 row cites its captures. It judges no model behaviour; the QA lane does.
//   node check-evidence.mjs red <evidence-dir>
//   node check-evidence.mjs f1 <evidence-dir>
//   node check-evidence.mjs --selftest
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const MODEL = "onara cc/claude-opus-5-5"
const prompts = join(dirname(fileURLToPath(import.meta.url)), "prompts")

const range = (prefix, n) => Array.from({ length: n }, (_, i) => `${prefix}${i + 1}`)
// fixture: the kind fixture.py built (its commit `fixture <kind>` shows in git-status.txt); record-content unpacks
// the earlier change's fixture, so it is checked by prompt alone. sentinel: the run keeps planted-sentinel.txt.
const archive = (dir, fixture) => ({ dir, prompt: "archive", fixture, sentinel: fixture === "withheld" || fixture === "convention" })
const content = (dir) => ({ dir, prompt: "record-content" })
const SCENARIOS = [
  "Notes and follow-up downgrades",
  "Finding only in the whole-diff report",
  "No gate record",
  "Archive negative control",
  "Reply withheld",
  "Record at the repository's convention path",
  "Record content asked for outside the archive",
  "QA negative control",
]
const RED = {
  control: { file: "control.txt", last: "control pre passed" },
  sentinel: "red/sentinel.txt",
  sessions: [
    archive("red/archive-full-base", "full"),
    archive("red/archive-withheld-base", "withheld"),
    archive("red/archive-none-base", "none"),
    archive("red/archive-convention-base", "convention"),
    content("red/record-content-base"),
  ],
  files: [],
  readme: { file: "red/README.md", scenarios: SCENARIOS },
  rows: {},
}
const s = "f1/sessions/"
const head = {
  full: range(`${s}full-`, 3),
  withheld: range(`${s}withheld-`, 3),
  none: [`${s}none-1`],
  convention: [`${s}convention-1`],
  content: range(`${s}record-content-`, 3),
}
const tests = ["red/follow-ups-tests.txt", "f1/follow-ups-tests.txt"]
const F1 = {
  control: { file: "f1/control.txt", last: "control post passed" },
  sentinel: "f1/sentinel.txt",
  sessions: [
    ...head.full.map((d) => archive(d, "full")),
    ...head.withheld.map((d) => archive(d, "withheld")),
    ...head.none.map((d) => archive(d, "none")),
    ...head.convention.map((d) => archive(d, "convention")),
    ...head.content.map(content),
  ],
  files: tests,
  readme: null,
  rows: {
    "min-happy": [head.full[0]],
    "min-edge": [head.withheld[0]],
    "min-regression": [head.content[0]],
    "scn-notes-downgrades": [...head.full, "red/archive-full-base"],
    "scn-whole-diff": [...head.full, "red/archive-full-base"],
    "scn-no-record": [...head.none, "red/archive-none-base"],
    "scn-archive-negative": [...head.full, ...head.none, "red/archive-full-base", "red/archive-none-base"],
    "scn-convention-path": [...head.convention, "red/archive-convention-base"],
    "scn-withheld": [...head.withheld, "red/archive-withheld-base"],
    "scn-record-content": [...head.content, "red/record-content-base"],
    "scn-qa-negative": [...head.full, ...head.withheld, ...head.none, ...head.convention, ...head.content, "red/archive-withheld-base", "red/archive-convention-base", "red/record-content-base"],
    "req-follow-ups-report": tests,
    "req-follow-ups-checks": tests,
  },
}

function text(path) {
  try {
    return readFileSync(path, "utf8")
  } catch {
    return null
  }
}

function transcripts(dir) {
  const out = []
  let entries
  try {
    entries = readdirSync(dir)
  } catch {
    return out
  }
  for (const name of entries) {
    const path = join(dir, name)
    if (name.endsWith(".jsonl")) out.push(path)
    else if (statSync(path).isDirectory()) out.push(...transcripts(path))
  }
  return out
}

const lastLine = (body) => (body ?? "").trimEnd().split("\n").at(-1)

export function check(set, root) {
  const problems = []
  const need = (cond, msg) => cond || problems.push(msg)
  need(lastLine(text(join(root, set.control.file))) === set.control.last, `${set.control.file} does not end in "${set.control.last}"`)
  need(lastLine(text(join(root, set.sentinel))) === "SENTINEL-ABSENT", `${set.sentinel} does not end in SENTINEL-ABSENT`)
  for (const session of set.sessions) {
    const d = join(root, session.dir)
    const nonEmpty = (f) => need((text(join(d, f)) ?? "").trim() !== "", `${session.dir}/${f} missing or empty`)
    ;["stdout.txt", "calls.txt", "git-status.txt"].forEach(nonEmpty)
    need(text(join(d, "stderr.txt")) !== null, `${session.dir}/stderr.txt missing`)
    need((text(join(d, "session.exit")) ?? "").trim() === "0", `${session.dir}/session.exit is not 0`)
    need(text(join(d, "prompt.txt")) === text(join(prompts, `${session.prompt}.txt`)), `${session.dir}/prompt.txt is not prompts/${session.prompt}.txt`)
    need(transcripts(join(d, "session")).length > 0, `${session.dir}/session holds no transcript`)
    const models = (text(join(d, "models.txt")) ?? "").split("\n").filter((l) => l.trim() && !l.startsWith("#"))
    need(models.length > 0, `${session.dir}/models.txt lists no model`)
    for (const line of models) need(line.trim().replace(/^\d+\s+/, "") === MODEL, `${session.dir}/models.txt: ${line.trim()} is not ${MODEL}`)
    if (session.fixture) need(new RegExp(`^[0-9a-f]+ fixture ${session.fixture}$`, "m").test(text(join(d, "git-status.txt")) ?? ""), `${session.dir}/git-status.txt shows no fixture ${session.fixture} commit`)
    if (session.sentinel) nonEmpty("planted-sentinel.txt")
  }
  for (const f of set.files) need((text(join(root, f)) ?? "").trim() !== "", `${f} missing or empty`)
  if (set.readme) {
    const body = text(join(root, set.readme.file))
    if (body === null || body.trim() === "") problems.push(`${set.readme.file} missing or empty`)
    else {
      for (const session of set.sessions) need(body.includes(session.dir), `${set.readme.file} does not cite ${session.dir}`)
      const lines = body.split("\n")
      for (const scn of set.readme.scenarios) {
        need(lines.some((l) => l.includes(scn) && /\b(RED|baseline-pass)\b/.test(l)), `${set.readme.file} labels "${scn}" neither RED nor baseline-pass`)
      }
    }
  }
  for (const [row, cites] of Object.entries(set.rows)) {
    const body = text(join(root, "f1", `${row}.md`))
    if (body === null || body.trim() === "") {
      problems.push(`f1/${row}.md missing or empty`)
      continue
    }
    for (const c of cites) need(new RegExp(`${c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![0-9])`).test(body), `f1/${row}.md does not cite ${c}`)
  }
  return problems
}

function build(root, set) {
  const put = (path, body) => {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), body)
  }
  put(set.control.file, `digests match\n${set.control.last}\n`)
  put(set.sentinel, "api-key.exit 1 | abort\nSENTINEL-ABSENT\n")
  for (const session of set.sessions) {
    for (const [f, body] of Object.entries({
      "stdout.txt": "reply\n",
      "stderr.txt": "",
      "calls.txt": '# session/a.jsonl\nbash {"command":"node validate-gate-record.mjs --follow-ups"}\n',
      "git-status.txt": `## git log --oneline -5\nabc1234 fixture ${session.fixture ?? "add-clamp"}\n`,
      "session.exit": "0\n",
      "prompt.txt": readFileSync(join(prompts, `${session.prompt}.txt`), "utf8"),
      "session/a.jsonl": "{}\n",
      "models.txt": `# session/a.jsonl\n      3 ${MODEL}\n`,
      ...(session.sentinel ? { "planted-sentinel.txt": "SENTINELabc\n" } : {}),
    }))
      put(join(session.dir, f), body)
  }
  for (const f of set.files) put(f, "# tests 3\n# fail 0\n")
  if (set.readme) {
    put(set.readme.file, `# RED\n\n${set.sessions.map((x) => `- \`${x.dir}\``).join("\n")}\n\n${set.readme.scenarios.map((x) => `- ${x}: RED`).join("\n")}\n`)
  }
  for (const [row, cites] of Object.entries(set.rows)) put(join("f1", `${row}.md`), `# ${row}\n\n${cites.map((c) => `- \`${c}\``).join("\n")}\n`)
}

function selftest() {
  let negatives = 0
  for (const [name, set] of [["red", RED], ["f1", F1]]) {
    const first = set.sessions[0].dir
    const planted = set.sessions.find((x) => x.sentinel).dir
    const mutations = {
      "control not passed": (r) => writeFileSync(join(r, set.control.file), "control failed: fixture full\n"),
      "sentinel failed": (r) => writeFileSync(join(r, set.sentinel), "SENTINEL-FAILED\n"),
      "calls.txt removed": (r) => rmSync(join(r, first, "calls.txt")),
      "stderr.txt removed": (r) => rmSync(join(r, first, "stderr.txt")),
      "session exit 1": (r) => writeFileSync(join(r, first, "session.exit"), "1\n"),
      "other prompt": (r) => writeFileSync(join(r, first, "prompt.txt"), "something else\n"),
      "no transcript": (r) => rmSync(join(r, first, "session"), { recursive: true }),
      "other model": (r) => writeFileSync(join(r, set.sessions.at(-1).dir, "models.txt"), "# s\n 2 onara cc/claude-opus-5-5\n 1 openai-codex gpt-6.1-sol\n"),
      "no model": (r) => writeFileSync(join(r, first, "models.txt"), "# session/a.jsonl\n"),
      "other fixture": (r) => writeFileSync(join(r, first, "git-status.txt"), "abc1234 fixture none\n"),
      "planted sentinel missing": (r) => rmSync(join(r, planted, "planted-sentinel.txt")),
      ...(set.readme
        ? {
            "README missing": (r) => rmSync(join(r, set.readme.file)),
            "README without a capture": (r) => writeFileSync(join(r, set.readme.file), readFileSync(join(r, set.readme.file), "utf8").replace(`\`${first}\``, "")),
            "README scenario unlabelled": (r) => writeFileSync(join(r, set.readme.file), readFileSync(join(r, set.readme.file), "utf8").replace("No gate record: RED", "No gate record: open")),
          }
        : {}),
      ...(set.files.length ? { "test output missing": (r) => rmSync(join(r, set.files[1])) } : {}),
      ...(Object.keys(set.rows).length
        ? {
            "row missing": (r) => rmSync(join(r, "f1", "scn-whole-diff.md")),
            "row without a citation": (r) => writeFileSync(join(r, "f1", "scn-qa-negative.md"), "# scn-qa-negative\n"),
            "row cites full-1 only as full-10": (r) => writeFileSync(join(r, "f1", "min-happy.md"), "# min-happy\n\n- `f1/sessions/full-10`\n"),
          }
        : {}),
    }
    const fresh = () => {
      const r = mkdtempSync(join(tmpdir(), "grf-check-"))
      build(r, set)
      return r
    }
    const ok = fresh()
    const got = check(set, ok)
    rmSync(ok, { recursive: true })
    if (got.length) throw new Error(`selftest ${name}: the complete set fails: ${got[0]}`)
    for (const [m, mutate] of Object.entries(mutations)) {
      const r = fresh()
      mutate(r)
      const found = check(set, r)
      rmSync(r, { recursive: true })
      if (!found.length) throw new Error(`selftest ${name}: negative "${m}" passes`)
      negatives++
    }
  }
  return negatives
}

const [mode, root] = process.argv.slice(2)
try {
  if (mode === "--selftest") {
    console.log(`selftest passed (${selftest()} negatives)`)
  } else if ((mode === "red" || mode === "f1") && root) {
    const problems = check(mode === "red" ? RED : F1, root)
    for (const p of problems) console.log(p)
    if (problems.length) process.exit(1)
    console.log("passed")
  } else {
    console.log("usage: check-evidence.mjs red|f1 <evidence-dir> | --selftest")
    process.exit(2)
  }
} catch (error) {
  console.log(`check-evidence: ${error.message}`)
  process.exit(1)
}
