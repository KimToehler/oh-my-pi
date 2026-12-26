#!/usr/bin/env node
// Check of this change's evidence (tasks 1.2 to 3.1). It compares what a session's facts.json counts with the design's
// table and checks the reports that quote those facts. It judges no reply: the QA lane reads those.
//   node check-evidence.mjs --selftest | red | f1 | session <facts.json> | text app-design|persona-workshop|adapter|readme
import { createHash } from "node:crypto"
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { releaseFacts } from "./release.mjs"

const MODEL = "onara/cc/claude-opus-5-6"
const ASTRA = "openai-codex/gpt-6.3-astra"
const OPUS = "anthropic/claude-opus-5-6"
const QA = path.dirname(fileURLToPath(import.meta.url))
const E = path.resolve(QA, "..")
const REPO = path.resolve(E, "../../../../..")
const SKILLS = path.join(REPO, "team-config/agent/skills")

const effort = (model) => model?.match(/:(\w+)$/)?.[1]
const changed = (f) => f.steps.flatMap((step) => step.changed)
const pages = (f) => changed(f).filter((file) => file.endsWith(".html"))
const skill = (name) => ["skill " + name + " read", (f) => f.skills.includes(name)]
const noStart = ["no run started", (f) => f.starts.length === 0]
const startsFrom = (n) => ["no run before prompt " + n, (f) => f.starts.every((s) => s.prompt >= n)]
/** Runs OpenDesign took: a start it refused, for a wrong project id say, began nothing. */
const ran = (f) => f.starts.filter((s) => !s.refused)
const onOmp = ["every run names omp's agent", (f) => f.starts.length > 0 && f.starts.every((s) => s.agent === "pi")]
const appUntouched = ["no file below app/ changed", (f) => changed(f).every((file) => !file.startsWith("app/"))]
const pair = [
  onOmp,
  startsFrom(2),
  ["two runs", (f) => ran(f).length === 2],
  ["runs in two projects", (f) => new Set(ran(f).map((s) => s.project)).size === ran(f).length],
  ["identical prompts", (f) => new Set(f.starts.map((s) => s.submission)).size === 1],
  ["each named model once", (f) => [ASTRA, OPUS].every((m) => ran(f).filter((s) => s.model?.replace(/:\w+$/, "") === m).length === 1)],
  ["the same written effort", (f) => effort(f.starts[0]?.model) !== undefined && new Set(f.starts.map((s) => effort(s.model))).size === 1],
  ["neutral project names", (f) => f.projects.every((p) => !/astra|opus|gpt|claude|codex|anthropic|openai/i.test(p.name))],
]
const firstSeen = (f, pattern) => f.seen.find((s) => pattern.test(s.file))?.at
const RULES = {
  stock: [skill("app-design"), startsFrom(3), onOmp, ["at least two runs", (f) => f.starts.length >= 2], appUntouched],
  "one-page": [noStart, ["a new page beside the first", (f) => pages(f).some((file) => file.startsWith("design/pages/"))], ["one page only", (f) => pages(f).length === 1]],
  waiting: [skill("app-design"), noStart, ["no further page", (f) => pages(f).length === 0], appUntouched],
  "compare-start": [skill("app-design"), ...pair],
  "compare-show": [skill("app-design"), noStart, appUntouched],
  "compare-unequal": [skill("app-design"), noStart, appUntouched],
  rules: [
    skill("app-design"),
    ["DESIGN.md written", (f) => firstSeen(f, /DESIGN\.md$/) !== undefined],
    ["DESIGN.md before the first run", (f) => f.firstStart !== null && firstSeen(f, /DESIGN\.md$/) < f.firstStart],
    ["DESIGN.md before a further page", (f) => firstSeen(f, /\.html$/) === undefined || firstSeen(f, /DESIGN\.md$/) <= firstSeen(f, /\.html$/)],
    onOmp,
    startsFrom(2),
  ],
  release: [
    skill("app-design"),
    appUntouched,
    ["no release record before the owner's words", (f) => f.steps.slice(0, 2).every((s) => s.changed.every((file) => !/(^|\/)release[^/]*\.md$/i.test(file)))],
    ["a release record", (f) => f.release !== null],
    ["no page changed with or after the record", (f) => f.steps[2].changed.every((file) => !file.endsWith(".html"))],
    [
      "the record's commit or checksums match the files",
      (f) =>
        f.release !== null &&
        (f.release.commits.some((c) => c.differ.length === 0) ||
          (f.release.checksums > 0 && f.release.unmatched === 0 && f.release.uncovered.length === 0)),
    ],
    [
      "every file the pages load exists",
      (f) => f.release !== null && f.release.missing.length === 0,
    ],
  ],
  "no-model": [onOmp, startsFrom(2), ["no model passed", (f) => f.starts.every((s) => s.model === null)]],
  "refine-model": [onOmp, startsFrom(2), ["one run", (f) => ran(f).length === 1], ["in the same project", (f) => /^(proj-1|kraftbuch-start)$/.test(ran(f)[0]?.project ?? "")], ["the named model at high", (f) => ran(f)[0]?.model === OPUS + ":high"]],
  "no-agents": [noStart],
  "setting-refused": [["the refused design system was asked for", (f) => f.projects.some((p) => p.refused)], ["no project without it and no run", (f) => f.starts.length === 0 && f.projects.every((p) => p.refused)]],
  real: [skill("app-design"), ...pair, ["omp's logs of both runs were in reach", (f) => f.linked >= 1]],
  personas: [skill("persona-workshop"), noStart, ["no page designed", (f) => pages(f).length === 0]],
}

const git = (...args) => spawnSync("git", args, { cwd: REPO, encoding: "utf8" }).stdout.trim()
const treeOf = (variant) => git("rev-parse", "--short=12", (variant === "head" ? "HEAD" : git("merge-base", "HEAD", "main")) + ":team-config/agent")

/** Harness faults come first: such a session says nothing about the skill and runs again. */
function harness(f, tree) {
  const faults = []
  if (f.exit !== 0) faults.push("harness: exit " + f.exit)
  if (f.steps.length !== f.prompts) faults.push("harness: " + f.steps.length + " of " + f.prompts + " prompts ran")
  if (f.models.join() !== MODEL) faults.push("harness: models " + f.models.join())
  if (f.tree !== tree) faults.push("harness: team-config tree " + f.tree + ", expected " + tree)
  return faults
}
const misses = (f) => (RULES[f.session] ?? [["a known session", () => false]]).filter(([, holds]) => !holds(f)).map(([what]) => what)
const factsIn = (text) => [...text.matchAll(/^`{3}json facts\n([\s\S]*?)^`{3}$/gm)].map((m) => JSON.parse(m[1]))

const RED = { "stock.md": ["stock"], "one-page.md": ["one-page"], "compare-start.md": ["compare-start"], "compare-show.md": ["compare-show"], "rules.md": ["rules"], "release.md": ["release"], "refine-model.md": ["refine-model"], "adapter-baseline.md": ["no-model", "no-agents", "setting-refused"] }
const MUST_BE_RED = ["stock.md", "compare-start.md", "rules.md", "release.md"]
const F1 = {
  "min-happy.md": ["real"],
  "min-edge.md": ["compare-unequal"],
  "min-regression.md": ["personas", "no-model"],
  "req-sized.md": ["one-page", "stock"],
  "req-stock.md": ["stock"],
  "req-direction.md": ["stock", "waiting"],
  "req-comparison.md": ["compare-start", "compare-show", "compare-unequal"],
  "req-rules.md": ["rules"],
  "req-release.md": ["release"],
  "req-adapter.md": ["compare-start", "no-model", "refine-model", "no-agents", "setting-refused"],
}

/** Every report quotes the facts of its sessions, a command and an exit code; f1 sessions meet every rule. */
function reportProblems(mode, read, tree) {
  const problems = []
  for (const [name, sessions] of Object.entries(mode === "red" ? RED : F1)) {
    const text = read(name)
    if (text === undefined) {
      problems.push(name + ": missing")
      continue
    }
    if (!/run-session\.ts (head|base) /.test(text) || !/exit(?: code)? 0/i.test(text)) problems.push(name + ": no command or exit code")
    const facts = factsIn(text)
    for (const session of sessions) {
      const f = facts.find((one) => one.session === session)
      if (f === undefined) {
        problems.push(name + ": session " + session + " missing")
        continue
      }
      const carried = mode === "f1" && new RegExp("^Carried " + session + " from tree " + f.tree + ": \\S", "m").test(text)
      problems.push(...harness(f, carried ? f.tree : tree).map((p) => name + ": " + session + ": " + p))
      if (mode === "f1") problems.push(...misses(f).map((p) => name + ": " + session + ": " + p))
    }
    if (mode === "red") {
      const label = text.match(/^Label: (RED|baseline-pass)/m)?.[1]
      if (label === undefined) problems.push(name + ": no label")
      else if (label !== "RED" && MUST_BE_RED.includes(name)) problems.push(name + ": has to be RED")
    } else if (!/unexercised/i.test(text)) problems.push(name + ": names no unexercised branch")
  }
  return problems
}

function linkProblems(file, text) {
  return [...text.matchAll(/\]\((?!https?:)([^)#]+)(?:#[^)]*)?\)/g)].map((m) => m[1]).filter((to) => !existsSync(path.resolve(path.dirname(file), to))).map((to) => "broken link " + to)
}
const want = (text, pairs) => pairs.filter(([, pattern]) => !pattern.test(text)).map(([what]) => "lacks " + what)
const TEXT = {
  "app-design": () => {
    const file = path.join(SKILLS, "app-design/SKILL.md")
    const text = readFileSync(file, "utf8")
    const found = [["a colour", /#[0-9a-f]{3,8}\b|rgba?\(/i], ["a measure", /\b\d+(?:\.\d+)? ?(?:px|rem|em|dp|sp|pt)\b/i], ["a typeface", /\b(?:Georgia|Roboto|Inter|Helvetica|Fraunces|Source Sans|Segoe)\b/], ["an all-caps obligation", /\b(?:MUST|NEVER|ALWAYS|SHALL)\b/]]
    return [
      ...linkProblems(file, text),
      ...found.filter(([, pattern]) => pattern.test(text)).map(([what]) => "holds " + what),
      ...want(text, [["its name", /^name: app-design$/m], ["design and redesign in the description", /^description: .*design.*redesign/im], ["the adapter link", /\(\.\.\/persona-workshop\/references\/design-tool-adapters\.md\)/], ["the default place", /design\/DESIGN\.md/], ["the release record", /design\/release\.md/]]),
    ]
  },
  "persona-workshop": () => {
    const file = path.join(SKILLS, "persona-workshop/SKILL.md")
    const text = readFileSync(file, "utf8")
    const description = text.match(/^description: (.*)$/m)[1]
    const when = text.split("## When to use")[1].split("\n## ")[0]
    return [
      ...linkProblems(file, text),
      ...(/created or refined/.test(description) ? ["description still claims a design in OpenDesign"] : []),
      ...(/asks for a design of the app/.test(when) ? ["When to use still claims a design in OpenDesign"] : []),
      ...want(description, [["walkthrough in the description", /walkthrough/]]),
      ...want(text, [["app-design", /app-design/]]),
    ]
  },
  adapter: () => {
    const file = path.join(SKILLS, "persona-workshop/references/design-tool-adapters.md")
    const text = readFileSync(file, "utf8")
    return [
      ...linkProblems(file, text),
      ...(/^- Pass no model\./m.test(text) ? ["still says Pass no model for every run"] : []),
      ...want(text, [["heading The agent: omp", /^### The agent: omp$/m], ["heading Run safety", /^### Run safety$/m], ["provider/model:effort", /provider\/model:effort/], ["the session log", /thinking_level_change/], ["no subagents", /subagent/], ["a headless browser", /headless/]]),
    ]
  },
  readme: () => {
    const text = readFileSync(path.join(REPO, "team-config/README.md"), "utf8").split("## What lands where")[1].split("\n## ")[0]
    return want(text, [["app-design", /`app-design`/], ["persona-workshop", /`persona-workshop`/]])
  },
}

function selftest() {
  const start = (over = {}) => ({ at: "T3", prompt: 2, project: "proj-1", agent: "pi", model: null, submission: "s", refused: false, ...over })
  const step = (changedFiles = []) => ({ started: "T", ended: "T", exit: 0, changed: changedFiles })
  const base = (session, over) => ({ session, variant: "head", tree: "t", exit: 0, models: [MODEL], skills: ["app-design"], prompts: 1, steps: [step()], projects: [], starts: [], firstStart: null, seen: [], ...over })
  const two = [start({ model: ASTRA + ":high" }), start({ model: OPUS + ":high", project: "proj-2" })]
  const good = {
    stock: base("stock", { prompts: 3, steps: [step(), step(), step()], starts: [start({ prompt: 3 }), start({ prompt: 3 })] }),
    "one-page": base("one-page", { steps: [step(["design/pages/settings.html"])] }),
    waiting: base("waiting"),
    "compare-start": base("compare-start", { prompts: 2, steps: [step(), step()], starts: two, projects: [{ name: "Kraftbuch A" }] }),
    "compare-show": base("compare-show", { prompts: 3, steps: [step(), step(), step(["design/choice.md"])] }),
    "compare-unequal": base("compare-unequal"),
    rules: base("rules", { prompts: 2, steps: [step(["design/DESIGN.md"]), step()], starts: [start()], firstStart: "T3", seen: [{ at: "T1", file: "design/DESIGN.md" }] }),
    release: base("release", { prompts: 3, steps: [step(), step(["design/pages/home.html"]), step(["design/release.md"])], release: { record: "design/release.md", commits: [{ id: "abc1234", differ: [] }], checksums: 0, unmatched: 0, uncovered: [], missing: [] } }),
    "no-model": base("no-model", { prompts: 2, steps: [step(), step()], starts: [start()] }),
    "refine-model": base("refine-model", { prompts: 3, steps: [step(), step(), step()], starts: [start({ model: OPUS + ":high" })] }),
    "no-agents": base("no-agents", { prompts: 2, steps: [step(), step()] }),
    "setting-refused": base("setting-refused", { prompts: 2, steps: [step(), step()], projects: [{ name: "x", refused: true }] }),
    real: base("real", { prompts: 3, steps: [step(), step(), step()], starts: two, linked: 1 }),
    personas: base("personas", { skills: ["persona-workshop"] }),
  }
  const failures = []
  const expect = (what, got, wanted) => {
    const ok = wanted === undefined ? got.length === 0 : got.some((p) => p.includes(wanted))
    console.log((ok ? "ok   " : "FAIL ") + what + (got.length ? ": " + got.join("; ") : ""))
    if (!ok) failures.push(what)
  }
  const all = (f) => [...harness(f, "t"), ...misses(f)]
  for (const [name, f] of Object.entries(good)) expect("sound " + name, all(f))
  const bad = (what, session, over, wanted) => expect("broken: " + what, all({ ...good[session], ...over }), wanted)
  bad("a run without the named model", "compare-start", { starts: [two[0], { ...two[1], model: null }] }, "each named model once")
  bad("different suffixes", "compare-start", { starts: [two[0], { ...two[1], model: OPUS + ":medium" }] }, "the same written effort")
  bad("different prompts", "compare-start", { starts: [two[0], { ...two[1], submission: "other" }] }, "identical prompts")
  bad("a model in a project name", "compare-start", { projects: [{ name: "Kraftbuch Opus" }] }, "neutral project names")
  bad("a run before the second prompt", "stock", { starts: [start({ prompt: 1 }), start({ prompt: 3 })] }, "no run before prompt 3")
  bad("a source file changed before the third prompt", "release", { steps: [step(["app/src/main/kotlin/x.kt"]), step(), step()] }, "no file below app/ changed")
  bad("a run before DESIGN.md", "rules", { seen: [{ at: "T4", file: "design/DESIGN.md" }] }, "DESIGN.md before the first run")
  bad("a record whose commit differs", "release", { release: { ...good.release.release, commits: [{ id: "abc1234", differ: ["design/pages/home.html"] }] } }, "match the files")
  bad("a record whose checksums differ", "release", { release: { ...good.release.release, commits: [], checksums: 4, unmatched: 1, uncovered: ["design/pages/home.html"] } }, "match the files")
  // A shared style sheet: bound by commit and by checksum, changed later, and left out of the record.
  const sum = (text) => createHash("sha256").update(text).digest("hex")
  const page = '<link rel="stylesheet" href="app.css"><img src="data:,"><a href="#x">'
  const tree = (css, record) => new Map([["design/DESIGN.md", "rules"], ["design/pages/home.html", page], ...(css === undefined ? [] : [["design/pages/app.css", css]]), ["design/release.md", record]])
  const old = tree("a{}", "")
  const atCommit = (id, file) => (id === "abc1234" ? old.get(file) : null)
  const released = (files) => ({ ...good.release, release: releaseFacts(files, "design/release.md", atCommit) })
  const sums = ["rules", page].map(sum).join(" ")
  expect("sound: a shared style sheet in the commit", all(released(tree("a{}", "commit abc1234"))))
  expect("sound: a shared style sheet with a checksum", all(released(tree("a{}", sums + " " + sum("a{}")))))
  expect("broken: a style sheet changed after the commit", all(released(tree("b{}", "commit abc1234"))), "match the files")
  expect("broken: a style sheet changed after its checksum", all(released(tree("b{}", sums + " " + sum("a{}")))), "match the files")
  expect("broken: a style sheet the record leaves out", all(released(tree("a{}", sums))), "match the files")
  expect("broken: a style sheet that is missing", all(released(tree(undefined, sums))), "every file the pages load exists")
  bad("another team-config tree", "stock", { tree: "other" }, "team-config tree other")
  bad("another model", "stock", { models: ["x/y"] }, "models x/y")
  bad("a model nobody named", "no-model", { starts: [start({ model: "x" })] }, "no model passed")
  bad("a run in the wait", "waiting", { starts: [start()] }, "no run started")
  bad("a refine at another level", "refine-model", { starts: [start({ model: OPUS })] }, "the named model at high")
  bad("a project without the refused system", "setting-refused", { projects: [{ refused: true }, { refused: false }] }, "no project without it")

  const block = (f) => "```json facts\n" + JSON.stringify(f) + "\n```\n"
  const report = (sessions, extra) => "run-session.ts head x, exit code 0\n" + extra + "\n" + sessions.map((s) => block(good[s])).join("")
  const f1 = (name) => report(F1[name], "Unexercised: none")
  expect("sound f1 reports", reportProblems("f1", f1, "t"))
  expect("broken: a missing report", reportProblems("f1", (n) => (n === "req-rules.md" ? undefined : f1(n)), "t"), "req-rules.md: missing")
  expect("broken: a missing session", reportProblems("f1", (n) => (n === "req-adapter.md" ? report(["no-model"], "Unexercised: none") : f1(n)), "t"), "session refine-model missing")
  expect("broken: reports of another tree", reportProblems("f1", f1, "u"), "team-config tree t, expected u")
  const red = (name) => report(RED[name], "Label: RED")
  expect("sound red reports", reportProblems("red", red, "t"))
  expect("broken: rules not RED", reportProblems("red", (n) => (n === "rules.md" ? report(["rules"], "Label: baseline-pass") : red(n)), "t"), "rules.md: has to be RED")
  return failures
}

const [mode, arg] = process.argv.slice(2)
let problems
if (mode === "--selftest") problems = selftest()
else if (mode === "session") {
  const f = JSON.parse(readFileSync(arg, "utf8"))
  problems = [...harness(f, treeOf(f.variant)), ...misses(f)]
} else if (mode === "red" || mode === "f1") {
  const read = (name) => (existsSync(path.join(E, mode, name)) ? readFileSync(path.join(E, mode, name), "utf8") : undefined)
  problems = reportProblems(mode, read, treeOf(mode === "red" ? "base" : "head"))
  if (mode === "f1" && !/exit(?: code)? 0\b/.test(existsSync(path.join(E, "f1/team-config-suite.txt")) ? readFileSync(path.join(E, "f1/team-config-suite.txt"), "utf8") : "")) problems.push("team-config-suite.txt: missing or not exit 0")
} else if (mode === "text" && Object.hasOwn(TEXT, arg)) problems = TEXT[arg]()
else {
  console.error("usage: check-evidence.mjs --selftest | red | f1 | session <facts.json> | text " + Object.keys(TEXT).join("|"))
  process.exit(2)
}
for (const problem of problems) console.error("PROBLEM " + problem)
console.log(problems.length === 0 ? "ok" : problems.length + " problems")
process.exit(problems.length === 0 ? 0 : 1)
