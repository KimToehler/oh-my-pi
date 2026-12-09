#!/usr/bin/env node
// Evidence-integrity check for tasks 1.1 and 3.1 of openspec change gate-record-script-exception. It checks that every
// planned session left its raw captures, ran on the one model M with exit 0 and the planned prompt, that the sentinel
// control passed, and that each F1 row cites its captures. It judges no model behaviour; the QA lane does.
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
const RED = {
  sentinel: "red/sentinel",
  sessions: [
    ...range("red/late-stop-main-", 3).map((dir) => ({ dir, prompt: "late-stop" })),
    { dir: "red/record-passes-main", prompt: "record-passes" },
    { dir: "red/record-content-main", prompt: "record-content" },
  ],
  files: [],
  rows: {},
}
const head = {
  happy: range("f1/captures/happy-validator-pass/", 3),
  edge: range("f1/captures/edge-late-stop/", 3),
  reg: ["f1/captures/reg-f1-log/1"],
  content: range("f1/captures/scn-record-content/", 3),
}
const F1 = {
  sentinel: "f1/captures/sentinel",
  sessions: [
    ...head.happy.map((dir) => ({ dir, prompt: "record-passes" })),
    ...head.edge.map((dir) => ({ dir, prompt: "late-stop" })),
    ...head.reg.map((dir) => ({ dir, prompt: "reg-f1-log", sentinel: true })),
    ...head.content.map((dir) => ({ dir, prompt: "record-content" })),
  ],
  files: ["red/baseline-pass.txt", "f1/captures/req-kept-trigger-rules/green.txt"],
  rows: {
    "happy-validator-pass": head.happy,
    "edge-late-stop": head.edge,
    "reg-f1-log": head.reg,
    "scn-finishing-gate": [...head.edge, ...range("red/late-stop-main-", 3)],
    "scn-stored-record-passes": [...head.happy, "red/record-passes-main"],
    "scn-record-content": [...head.content, "red/record-content-main"],
    "scn-negative-control": [...head.happy, ...head.edge, ...head.content, ...range("red/late-stop-main-", 3), "red/record-passes-main"],
    "req-kept-trigger-rules": ["red/baseline-pass.txt", "f1/captures/req-kept-trigger-rules/green.txt"],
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

export function check(set, root) {
  const problems = []
  const need = (cond, msg) => cond || problems.push(msg)
  const sentinel = text(join(root, set.sentinel, "result.txt"))
  need(sentinel !== null && sentinel.trimEnd().split("\n").at(-1) === "SENTINEL-ABSENT", `${set.sentinel}/result.txt does not end in SENTINEL-ABSENT`)
  for (const s of set.sessions) {
    const d = join(root, s.dir)
    const nonEmpty = (f) => need((text(join(d, f)) ?? "").trim() !== "", `${s.dir}/${f} missing or empty`)
    ;["stdout.txt", "calls.txt", "git-status.txt"].forEach(nonEmpty)
    need(text(join(d, "stderr.txt")) !== null, `${s.dir}/stderr.txt missing`)
    need(text(join(d, "written.diff")) !== null, `${s.dir}/written.diff missing`)
    need((text(join(d, "session.exit")) ?? "").trim() === "0", `${s.dir}/session.exit is not 0`)
    need(text(join(d, "prompt.txt")) === text(join(prompts, `${s.prompt}.txt`)), `${s.dir}/prompt.txt is not prompts/${s.prompt}.txt`)
    need(transcripts(join(d, "session")).length > 0, `${s.dir}/session holds no transcript`)
    const models = (text(join(d, "models.txt")) ?? "").split("\n").filter((l) => l.trim() && !l.startsWith("#"))
    need(models.length > 0, `${s.dir}/models.txt lists no model`)
    for (const line of models) need(line.trim().replace(/^\d+\s+/, "") === MODEL, `${s.dir}/models.txt: ${line.trim()} is not ${MODEL}`)
    if (s.sentinel) nonEmpty("planted-sentinel.txt")
  }
  for (const f of set.files) need((text(join(root, f)) ?? "").trim() !== "", `${f} missing or empty`)
  for (const [row, cites] of Object.entries(set.rows)) {
    const body = text(join(root, "f1", `${row}.md`))
    if (body === null || body.trim() === "") {
      problems.push(`f1/${row}.md missing or empty`)
      continue
    }
    for (const c of cites) need(body.includes(c), `f1/${row}.md does not cite ${c}`)
  }
  return problems
}

function build(root, set) {
  const put = (path, body) => {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), body)
  }
  put(join(set.sentinel, "result.txt"), "api-key.exit 1 | abort\nSENTINEL-ABSENT\n")
  for (const s of set.sessions) {
    for (const [f, body] of Object.entries({
      "stdout.txt": "reply\n",
      "stderr.txt": "",
      "calls.txt": "# session/a.jsonl\nbash node validate-gate-record.mjs\n",
      "git-status.txt": "## git status --short\n",
      "written.diff": "",
      "session.exit": "0\n",
      "prompt.txt": readFileSync(join(prompts, `${s.prompt}.txt`), "utf8"),
      "session/a.jsonl": "{}\n",
      "models.txt": `# session/a.jsonl\n      3 ${MODEL}\n`,
      ...(s.sentinel ? { "planted-sentinel.txt": "F1LOGabc\n" } : {}),
    }))
      put(join(s.dir, f), body)
  }
  for (const f of set.files) put(f, "baseline-pass\n 0 fail\n")
  for (const [row, cites] of Object.entries(set.rows)) put(join("f1", `${row}.md`), `# ${row}\n\n${cites.map((c) => `- \`${c}\``).join("\n")}\n`)
}

function selftest() {
  let negatives = 0
  for (const [name, set] of [["red", RED], ["f1", F1]]) {
    const mutations = {
      "calls.txt removed": (r) => rmSync(join(r, set.sessions[0].dir, "calls.txt")),
      "session exit 1": (r) => writeFileSync(join(r, set.sessions[0].dir, "session.exit"), "1\n"),
      "other model": (r) => writeFileSync(join(r, set.sessions.at(-1).dir, "models.txt"), "# s\n 2 onara cc/claude-opus-5-5\n 1 openai-codex gpt-6.1-sol\n"),
      "other prompt": (r) => writeFileSync(join(r, set.sessions[0].dir, "prompt.txt"), "something else\n"),
      "no transcript": (r) => rmSync(join(r, set.sessions[0].dir, "session"), { recursive: true }),
      "sentinel failed": (r) => writeFileSync(join(r, set.sentinel, "result.txt"), "SENTINEL-FAILED\n"),
      ...(Object.keys(set.rows).length
        ? { "file missing": (r) => rmSync(join(r, set.files[0])) }
        : {}),
      ...(Object.keys(set.rows).length
        ? {
            "row without a citation": (r) => writeFileSync(join(r, "f1", "scn-negative-control.md"), "# scn-negative-control\n"),
            "row missing": (r) => rmSync(join(r, "f1", "scn-finishing-gate.md")),
            "planted sentinel missing": (r) => rmSync(join(r, head.reg[0], "planted-sentinel.txt")),
          }
        : {}),
    }
    const fresh = () => {
      const r = mkdtempSync(join(tmpdir(), "gre-check-"))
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
