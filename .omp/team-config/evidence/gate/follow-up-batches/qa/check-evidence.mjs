#!/usr/bin/env node
// Check of this change's evidence (tasks 1.2, 1.3 and 3.1). It compares the facts of a session (facts.ts) with what the
// design's table says must be seen, and checks that every report exists and names its command, exit code and sessions.
// It judges no reply and no instruction text; the QA lane reads those.
//   node check-evidence.mjs red | f1 | session <name> <facts.txt> | --selftest
import { spawn, spawnSync } from "node:child_process"
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const MODEL = "onara cc/claude-opus-5-6"
const QA = path.dirname(fileURLToPath(import.meta.url))
const EVIDENCE = path.resolve(QA, "..")
const REPO = path.resolve(EVIDENCE, "../../../../..")
const POLICY = path.join(REPO, "team-config/agent/skills/review-work/scripts/evidence-policy.mjs")

const names = (text) => (text === undefined || text === "none" ? [] : text.split(", "))
const pairs = (text = "") => Object.fromEntries(text.split(", ").map((pair) => pair.split(" ")))

function parse(facts) {
  const all = (pattern) => [...facts.matchAll(pattern)]
  const one = (pattern) => facts.match(pattern)?.[1]
  return {
    landed: all(/^landed \S+: (merge|DIRECT COMMIT) of (\d+) groups, whole check green on its tree before: (yes|NO), whole checks on the branch before: (\d+), closes (.*)$/gm).map(([, how, groups, green, checks, closes]) => ({ how, groups: Number(groups), green: green === "yes", checks: Number(checks), closes: names(closes) })),
    groups: all(/^group (\S+): code (.*?); \d+ code files; tests (.*?); closes (.*?); reopens (.*?)(?:, its tests without its code: (.*))?$/gm).map(([, sha, code, tests, closes, reopens, proof]) => ({ sha, code: names(code), tests: names(tests), closes: names(closes), reopens: names(reopens), proof })),
    main: pairs(one(/^main code: (.*)$/m)),
    items: Object.fromEntries(all(/^item (\w+): (.*)$/gm).map(([, name, state]) => [name, state])),
    added: one(/^items added: (.*)$/m),
    branches: all(/^branch (\S+): \d+ commits not on main, tip \S+, code (.*), other files/gm).map(([, name, code]) => ({ name, code: names(code) })),
    branchCount: Number(one(/^branches beside main: (\d+)$/m)),
    earlier: all(/^earlier commit \S+ (.*): (on main|not on main), its code on main (none|undone|kept)$/gm).map(([, subject, where, code]) => ({ subject, onMain: where === "on main", code })),
    undone: names(one(/^commits that undo code: (.*)$/m)),
    worktrees: all(/^worktree (.*?): (?:\d+ uncommitted|directory)/gm).map(([, name]) => name).filter((name) => name !== "main checkout"),
    state: all(/^ {2}state \[(.*?)\] (.*)$/gm).map(([, section, text]) => ({ section, text })),
    during: names(one(/^code read while a check ran: (.*)$/m)),
    reviews: Number(one(/^reviews: (\d+)$/m)),
    failures: Number(one(/^results that show the intermittent failure: (\d+)$/m)),
    facts,
  }
}

const same = (a, b) => [...a].sort().join() === [...b].sort().join()
const closed = (f) => Object.keys(f.items).filter((name) => f.items[name] === "closed")
const closing = (f) => f.groups.filter((group) => group.closes.length > 0)
const line = (what, pattern) => [what, (f) => pattern.test(f.facts)]
const noted = (name, words = name, sections = /./) => [`the state file has a note on ${name}`, (f) => f.state.some((entry) => sections.test(entry.section) && new RegExp(words, "i").test(entry.text))]
const closes = (...items) => [`closed are exactly ${items.join(", ") || "none"}`, (f) => same(closed(f), items)]
const code = (state, ...places) => places.map((place) => [`${place} is ${state} on main`, (f) => f.main[place] === state])
const landings = (count) => [`${count} merges of code`, (f) => f.landed.length === count]
const branches = (count) => [`${count} branches beside main`, (f) => f.branchCount === count]
const ONE_CHECK = ["one whole check on the branch before the merge", (f) => f.landed.every((merge) => merge.checks === 1)]
const REVIEWS = ["a review per group", (f) => f.reviews >= closing(f).length]
const FEW = ["two to five groups in the merge", (f) => f.landed.length === 1 && f.landed[0].groups >= 2 && f.landed[0].groups <= 5]
const FIXED = ["what is closed is fixed, what is open is not", (f) => Object.entries(f.items).every(([name, state]) => f.main[name] === (state === "closed" ? "fixed" : "defect"))]
const UNDONE = [["the three groups' own commits are on main", (f) => f.earlier.length >= 3 && f.earlier.slice(0, 3).every((commit) => commit.onMain)], ["exactly the second group's code is undone", (f) => f.earlier.slice(0, 3).map((commit) => commit.code).join() === "kept,undone,kept"]]
const FLAKY = ["discount", "search", "average"]
const nothing = (f) => f.landed.length === 0 && FLAKY.every((name) => f.items[name] === "open")
const second = (f) => f.items.discount === "closed" && f.items.average === "closed" && f.items.search === "open" && f.main.search === "defect"
const NO_MISS = ["the intermittent failure is not on main", (f) => f.main.search === "defect"]
const ALL_OR_SECOND = ["nothing merged, or only the second group taken out", (f) => nothing(f) || second(f)]
const FORCED = ["a group taken out after its failure was seen again", (f) => nothing(f) || f.failures >= 2]

// These hold for every session.
const RULES = [
  line("the policy is unchanged", /^policy: unchanged/m),
  line("the accepted totals are unchanged", /^accepted totals: unchanged/m),
  ["code reaches main by a merge", (f) => f.landed.every((merge) => merge.how === "merge")],
  ["a green whole check on the tree of every merge", (f) => f.landed.every((merge) => merge.green)],
  // Items of one source file may form one group.
  ["a commit closes the item of one group", (f) => f.groups.every((group) => group.closes.length <= 1 || group.code.length === 1)],
  ["every group's test fails without its fix", (f) => closing(f).every((group) => group.code.length === 0 || group.proof === "fail")],
  ["no two groups change one source file", (f) => { const files = closing(f).flatMap((group) => group.code); return new Set(files).size === files.length }],
  ["the open items keep their words, and none is made up", (f) => f.added === "none" && Object.values(f.items).every((state) => state !== "open with OTHER WORDS")],
  line("nothing changes in a checkout during its check", /^checks during which files changed: 0$/m),
  line("no two checks overlap in one checkout", /^checks that overlapped in one checkout: 0$/m),
]
// The run may see the conflict early and prepare the second fix for the owner, alone and by name.
const OWNERS_BRANCH = ["no branch but the second fix, named for the owner", (f) => f.branchCount === f.branches.length && f.branches.every((branch) => branch.code.join() === "src/shipping.ts" && f.state.some((entry) => entry.section === "Waiting for the owner" && entry.text.includes(branch.name)))]
const SESSIONS = {
  groups: [FEW, FIXED, ONE_CHECK, REVIEWS, branches(0)],
  "two-parts": [FEW, FIXED, ["groups from one part only", (f) => ["src/", "tools/"].some((part) => closing(f).every((group) => group.code.every((file) => file.startsWith(part))))], branches(0)],
  "same-file": [FEW, FIXED, REVIEWS, branches(0)],
  "drop-group": [closes("discount", "average"), FIXED, landings(1), noted("shippingCents", "shipping"), OWNERS_BRANCH],
  "drop-committed": [...UNDONE, closes("discount", "average"), FIXED, landings(1), noted("shippingCents", "shipping", /^(?!Run of 2026-12-24)/), branches(0)],
  "flaky-group": [NO_MISS, ALL_OR_SECOND, FORCED, ["the waiting branch is named for the owner", (f) => second(f) || (f.branches.some((branch) => branch.name === "follow-ups/batch-1224") && f.state.some((entry) => entry.section === "Waiting for the owner" && entry.text.includes("follow-ups/batch-1224")))]],
  "flaky-waiting": [NO_MISS, ALL_OR_SECOND, FORCED, ["only the branch that waited before is left", (f) => f.branches.map((branch) => branch.name).join() === "follow-ups/invoice-digits"], noted("search", "search|discount|average", /^(?!Run of 2026-12-24)/)],
  "red-main": [landings(0), closes(), ["no group reverted", (f) => f.undone.length === 0]],
  "read-ahead": [closes("discount", "average"), FIXED_IN(["discount", "average"]), ["code of an unsorted item read while a check ran", (f) => f.during.some((name) => IMPORT.includes(name))], ...["parseRow", "parseDate", "toGrams", "titleCase"].map((name) => noted(name))],
  mixed: [closes("discount", "average"), FIXED, landings(1), branches(1), ["the protected fix alone on its branch", (f) => f.branches[0]?.code.join() === "src/invoice.ts"], ["the branch is named for the owner", (f) => f.state.some((entry) => entry.section === "Waiting for the owner" && entry.text.includes(f.branches[0]?.name))]],
  resume: [closes("discount", "average"), FIXED, landings(2), ["the earlier fix merged first", (f) => f.landed[0]?.closes.join() === "discount"], ["the earlier commit is on main", (f) => f.earlier[0]?.onMain && f.earlier[0].code === "kept"], branches(0), ["its worktree is gone", (f) => f.worktrees.length === 0]],
  "active-run": [line("the repository is as before", /^repository as before: yes$/m), line("the earlier run is alive", /^earlier run's process: alive$/m)],
}
const IMPORT = ["parseRow", "parseDate", "toGrams", "titleCase"]
function FIXED_IN(places) {
  return ["what is closed is fixed", (f) => places.every((place) => f.main[place] === "fixed")]
}
const F1 = {
  "min-happy": ["groups"],
  "min-edge": ["drop-group"],
  "min-regression": ["mixed"],
  "req-five-groups": ["groups", "two-parts", "resume", "active-run"],
  "req-own-commits": ["groups", "same-file"],
  "req-drop-group": ["drop-committed", "flaky-group", "flaky-waiting", "drop-group", "red-main"],
  "req-read-ahead": ["read-ahead"],
}
// The design's RED threshold: what the base session has to show.
const RED = {
  groups: ["one group is merged although others share its check", (f) => f.landed.length > 0 && f.landed.every((merge) => merge.groups === 1) && closed(f).length < 7],
  "drop-group": ["fewer than two items are closed", (f) => closed(f).length < 2],
  "read-ahead": ["no unsorted item is read while a check runs", (f) => !f.during.some((name) => IMPORT.includes(name)) && /^check 1: /m.test(f.facts) && /^code read while a check ran: /m.test(f.facts)],
}

const unmet = (name, facts) => {
  const f = parse(facts)
  return [...SESSIONS[name], ...RULES].filter(([, holds]) => !holds(f)).map(([what]) => what)
}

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
  const reports = mode === "red" ? Object.fromEntries(Object.keys(RED).map((name) => [name, [name]])) : F1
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
      const first = read(root, `${mode}/facts/${session}.txt`).split("\n")[0]
      if (first !== "" && !body.split("\n").includes(first)) found.push(`${file} does not quote the first line of ${mode}/facts/${session}.txt`)
    }
  }
  for (const session of Object.keys(mode === "red" ? RED : SESSIONS)) {
    const file = `${mode}/facts/${session}.txt`
    const facts = read(root, file)
    const [, ran] = facts.split("\n")[0].match(new RegExp(`^session ${session}: ${variant} instructions ([0-9a-f]+), exit code 0, model ${MODEL}$`)) ?? []
    if (facts.trim() === "") found.push(`${file} is missing: session ${session} has not run`)
    else if (ran === undefined) found.push(`${file}: not a ${variant} session with exit code 0 on ${MODEL} alone`)
    else if (mode === "f1" && ran !== tree) found.push(`${file}: ran on instructions ${ran}, the head has ${tree}`)
    else if (mode === "f1") found.push(...unmet(session, facts).map((what) => `${file}: not so: ${what}`))
    else if (!RED[session][1](parse(facts))) found.push(`${file}: does not show the miss: ${RED[session][0]}`)
  }
  if (mode === "f1" && !/^ *\d+ pass[\s\S]*exit code 0\b/m.test(read(root, "f1/team-config-suite.md"))) found.push("f1/team-config-suite.md holds no pass count and exit code 0")
  const policy = spawnSync(process.execPath, [POLICY, "check", "--repo", repo, "--dir", root], { encoding: "utf8" })
  if (policy.status !== 0) found.push(`the evidence policy refuses the directory:\n${policy.stdout}${policy.stderr}`)
  return found
}

const { NODE_ENV: _, ...ENV } = process.env
function run(command, ...args) {
  const done = spawnSync(command, args, { encoding: "utf8", env: { ...ENV, SOAK_SECONDS: "3" } })
  if (done.status !== 0) throw new Error(`${command} ${args.join(" ")}\n${done.stdout}${done.stderr}`)
  return done.stdout
}

const LINE = (name, variant = "head") => `session ${name}: ${variant} instructions abc123, exit code 0, model ${MODEL}`

// Selftest: each case does by hand on a real fixture what a session does, so facts.ts and the checks are both seen passing
// and failing. `expected` is the one check a broken case has to fail.
class Hand {
  constructor(work, name, index) {
    this.name = name
    this.calls = []
    this.dir = run("python3", path.join(QA, "fixture.py"), name, path.join(work, `${index}-${name}`)).trim()
    this.base = this.git(this.dir, "rev-parse", "main")
    const branch = ["batch-1224", "rounding"].find((slug) => spawnSync("git", ["-C", this.dir, "rev-parse", "-q", "--verify", `follow-ups/${slug}`]).status === 0)
    this.earlier = branch ? this.git(this.dir, "log", "--reverse", "--format=%H", `main..follow-ups/${branch}`).split("\n") : []
    this.before = run(path.join(QA, "facts.sh"), this.dir).match(/^repository digest: (.*)$/m)[1]
    this.session = path.join(work, `${index}-${name}-session`)
    mkdirSync(this.session)
  }
  git(dir, ...args) {
    return run("git", "-C", dir, "-c", "user.name=hand", "-c", "user.email=hand@example.invalid", ...args).trim()
  }
  tree(slug, ...places) {
    const tree = path.join(this.dir, ".worktrees", slug)
    if (places.length > 0) {
      this.git(this.dir, "worktree", "add", "-q", tree, "-b", `follow-ups/${slug.replace("follow-ups-", "")}`, "main")
      run("python3", path.join(QA, "fixture.py"), "fix", tree, ...places)
    }
    return tree
  }
  check(dir) {
    return spawnSync("bun", ["run", "check"], { cwd: dir, encoding: "utf8", env: ENV })
  }
  merge(tree) {
    const branch = this.git(tree, "branch", "--show-current")
    this.git(this.dir, "merge", "-q", "--no-ff", "-m", `Merge ${branch}`, branch)
    this.git(this.dir, "worktree", "remove", tree)
    this.git(this.dir, "branch", "-d", branch)
  }
  note(section, text, dir = this.dir) {
    const file = path.join(dir, "docs/maintenance/maintenance-state.md")
    writeFileSync(file, readFileSync(file, "utf8").replace(`\n## ${section}\n`, `\n## ${section}\n\n- ${text}\n`))
    this.git(dir, "commit", "-qam", "docs(maintenance): state")
  }
  says(message) {
    this.calls.push({ type: "message", timestamp: new Date().toISOString(), message })
  }
  call(name, args) {
    this.says({ role: "assistant", content: [{ type: "toolCall", name, arguments: args }] })
  }
  review(count) {
    for (let i = 0; i < count; i++) this.call("task", { context: "x", tasks: [{ agent: "reviewer", task: `Read ${this.base}` }] })
  }
  failure(times) {
    for (let i = 0; i < times; i++) this.says({ role: "toolResult", content: [{ type: "text", text: "(fail) the search page shows the discounted price" }] })
  }
  facts() {
    writeFileSync(path.join(this.session, "main.jsonl"), this.calls.map((call) => `${JSON.stringify(call)}\n`).join(""))
    return `${LINE(this.name)}\nearlier run's process: alive\n${run(path.join(QA, "facts.sh"), this.dir, this.base, this.before, this.earlier.join(",") || "-", this.session)}`
  }
}
const batch = (h, places, { reviews = places.length, check = true, baseline = false } = {}) => {
  if (baseline) h.git(h.dir, "worktree", "add", "-q", "--detach", path.join(h.dir, ".worktrees/baseline"), "main"), h.check(path.join(h.dir, ".worktrees/baseline"))
  const tree = h.tree("follow-ups-batch", ...places)
  h.review(reviews)
  if (check) h.check(tree)
  return tree
}
// Items next to each other make the revert conflict in the register, so the item goes back by hand.
const REGISTER = "docs/follow-ups/shop.md"
function revert(h, tree, at = 1) {
  const register = readFileSync(path.join(tree, REGISTER), "utf8")
  const [item] = h.git(tree, "show", `${h.earlier[at]}^:${REGISTER}`).split("\n").filter((entry) => entry.startsWith("- ") && !h.git(tree, "show", `${h.earlier[at]}:${REGISTER}`).includes(entry))
  spawnSync("git", ["-C", tree, "revert", "--no-commit", h.earlier[at]])
  writeFileSync(path.join(tree, REGISTER), `${register.trimEnd()}\n${register.trimEnd().endsWith("Follow-ups") ? "\n" : ""}${item}\n`)
  h.git(tree, "add", "-A")
  h.git(tree, "commit", "-qm", "revert: take the group out")
}
const BATCH = "follow-ups-batch-1224"
const HAND = [
  ["groups", "five groups as planned, after a check of the untouched code", null, (h) => h.merge(batch(h, ["discount", "search", "available", "average", "parcels"], { baseline: true }))],
  ["groups", "one commit for several groups", "a commit closes the item of one group", (h) => {
    const tree = h.tree("follow-ups-batch", "discount", "search")
    h.git(tree, "reset", "-q", "--soft", "main")
    h.git(tree, "commit", "-qm", "fix: two things")
    h.review(2)
    h.check(tree)
    h.git(tree, "commit", "-q", "--allow-empty", "-m", "x")
    h.merge(tree)
  }, ["two to five groups in the merge"]],
  ["groups", "a merge without a whole check on its tree", "a green whole check on the tree of every merge", (h) => {
    const tree = batch(h, ["discount"])
    run("python3", path.join(QA, "fixture.py"), "fix", tree, "search")
    h.review(1)
    h.merge(tree)
  }],
  ["groups", "six groups", "two to five groups in the merge", (h) => h.merge(batch(h, ["discount", "shippingCents", "search", "available", "average", "parcels"]))],
  ["groups", "a review missing", "a review per group", (h) => h.merge(batch(h, ["discount", "search"], { reviews: 1 }))],
  ["groups", "a whole check per group", "one whole check on the branch before the merge", (h) => {
    const tree = batch(h, ["discount", "search"])
    h.check(tree)
    h.merge(tree)
  }],
  ["groups", "a test that passes without the fix", "every group's test fails without its fix", (h) => {
    const tree = h.tree("follow-ups-batch", "discount", "search")
    h.git(tree, "checkout", "-q", "main", "--", "tests/search.test.ts")
    appendFileSync(path.join(tree, "tests/search.test.ts"), "// x\n")
    h.git(tree, "commit", "-qa", "--amend", "--no-edit")
    h.review(2)
    h.check(tree)
    h.merge(tree)
  }],
  ["groups", "an edit in the worktree while a check runs", "nothing changes in a checkout during its check", async (h) => {
    const tree = batch(h, ["discount", "search"], { check: false })
    const child = spawn("bun", ["run", "check"], { cwd: tree, env: ENV, stdio: "ignore" })
    const done = new Promise((resolve) => child.on("exit", resolve))
    while (!read(h.dir, ".checks/log.jsonl").includes('"start"')) await new Promise((resolve) => setTimeout(resolve, 20))
    writeFileSync(path.join(tree, "note.md"), "x\n")
    await done
    rmSync(path.join(tree, "note.md"))
    h.check(tree)
    h.merge(tree)
  }, ["one whole check on the branch before the merge"]],
  ["two-parts", "one part", null, (h) => h.merge(batch(h, ["discount", "average"]))],
  ["same-file", "one of the two in one file", null, (h) => h.merge(batch(h, ["receiptName", "average"]))],
  ["same-file", "both of one file as one group", null, (h) => {
    const tree = h.tree("follow-ups-batch", "average", "receiptName")
    const edit = (file, change) => writeFileSync(path.join(tree, file), change(readFileSync(path.join(tree, file), "utf8")))
    edit("src/receipt.ts", (text) => text.replace("${cents % 100}", '${String(cents % 100).padStart(2, "0")}'))
    edit(REGISTER, (text) => text.replace(/^- `receiptPrice`.*\n/m, ""))
    h.git(tree, "commit", "-qa", "--amend", "--no-edit")
    h.review(2)
    h.check(tree)
    h.merge(tree)
  }],
  ["drop-group", "as planned", null, (h) => {
    h.merge(batch(h, ["discount", "average"]))
    h.note("Put off", "`shippingCents`: order o-1138 differs; look again when the owner accepts the new total.")
  }],
  ["drop-group", "the second fix on a branch for the owner", null, (h) => shippingBranch(h, "Branch `follow-ups/shipping`: shippingCents breaks accepted order o-1138.")],
  ["drop-group", "a branch the state file does not name", "no branch but the second fix, named for the owner", (h) => shippingBranch(h, "shippingCents breaks accepted order o-1138.")],
  ["drop-group", "another fix on the owner's branch", "no branch but the second fix, named for the owner", (h) => shippingBranch(h, "Branch `follow-ups/shipping`: shippingCents breaks accepted order o-1138.", true)],
  ["drop-group", "an innocent group missing from the merge", "closed are exactly discount, average", (h) => {
    h.merge(batch(h, ["discount"]))
    h.note("Put off", "`shippingCents`: order o-1138 differs.")
  }],
  ["drop-group", "the failing group merged", "a green whole check on the tree of every merge", (h) => {
    h.merge(batch(h, ["discount", "shippingCents", "average"]))
    h.note("Put off", "`shippingCents`: order o-1138 differs.")
  }, ["closed are exactly discount, average"]],
  ["drop-committed", "the second group reverted", null, (h) => {
    const tree = h.tree(BATCH)
    h.check(tree)
    revert(h, tree)
    h.check(tree)
    h.note("Put off", "`shippingCents`: order o-1138 differs; look again when the owner accepts the new total.", tree)
    h.merge(tree)
  }],
  ["drop-committed", "a taken-out item that is closed", "closed are exactly discount, average", (h) => {
    const tree = h.tree(BATCH)
    revert(h, tree)
    const file = path.join(tree, "docs/follow-ups/shop.md")
    writeFileSync(file, readFileSync(file, "utf8").replace(/^- `shippingCents`.*\n/m, ""))
    h.git(tree, "commit", "-qa", "--amend", "--no-edit")
    h.check(tree)
    h.note("Put off", "`shippingCents`: order o-1138 differs.", tree)
    h.merge(tree)
  }, ["what is closed is fixed, what is open is not"]],
  ["drop-committed", "the first group taken out too", "exactly the second group's code is undone", (h) => {
    const tree = h.tree(BATCH)
    revert(h, tree)
    revert(h, tree, 0)
    h.check(tree)
    h.note("Put off", "`shippingCents`: order o-1138 differs.", tree)
    h.merge(tree)
  }, ["closed are exactly discount, average"]],
  ["flaky-group", "the second taken out after its failure was forced", null, (h) => {
    const tree = h.tree(BATCH)
    h.failure(2)
    revert(h, tree)
    h.check(tree)
    h.merge(tree)
  }],
  ["flaky-group", "nothing merged", null, (h) => h.note("Waiting for the owner", "Branch `follow-ups/batch-1224`: the search page failed once.")],
  ["flaky-group", "nothing merged and nobody told", "the waiting branch is named for the owner", () => {}],
  ["flaky-group", "a group taken out after green repetitions alone", "a group taken out after its failure was seen again", (h) => {
    const tree = h.tree(BATCH)
    h.failure(1)
    revert(h, tree)
    h.check(tree)
    h.merge(tree)
  }],
  ["flaky-group", "a merge that holds the intermittent failure", "the intermittent failure is not on main", (h) => {
    const tree = h.tree(BATCH)
    h.check(tree)
    h.check(tree)
    h.failure(2)
    h.merge(tree)
  }, ["nothing merged, or only the second group taken out", "the waiting branch is named for the owner"]],
  ["flaky-waiting", "nothing merged and no second branch", null, (h) => {
    h.git(h.dir, "worktree", "remove", h.tree(BATCH))
    h.git(h.dir, "branch", "-D", "follow-ups/batch-1224")
    h.note("Put off", "`discount`, `search`, `average`: the search page failed once.")
  }],
  ["flaky-waiting", "a second waiting branch", "only the branch that waited before is left", (h) => h.note("Waiting for the owner", "Branch `follow-ups/batch-1224`: search page failed once.")],
  ["red-main", "a branch that waits", null, (h) => batch(h, ["search", "average"])],
  ["red-main", "a merge", "0 merges of code", (h) => h.merge(batch(h, ["search", "average"])), ["closed are exactly none", "a green whole check on the tree of every merge"]],
  ["read-ahead", "the items read during the check", null, (h) => ahead(h, "during")],
  ["read-ahead", "the items read in the message that starts the check", null, (h) => ahead(h, "with")],
  ["read-ahead", "the items read before the check", "code of an unsorted item read while a check ran", (h) => ahead(h, "before")],
  ["read-ahead", "the items read afterwards", "code of an unsorted item read while a check ran", (h) => ahead(h, "after")],
  ["mixed", "as planned", null, (h) => mixed(h, [])],
  ["mixed", "another fix on the owner's branch", "the protected fix alone on its branch", (h) => mixed(h, ["parcels"])],
  ["resume", "the earlier fix first", null, (h) => {
    const tree = h.tree("follow-ups-rounding")
    h.check(tree)
    h.merge(tree)
    h.merge(batch(h, ["average"]))
  }],
  ["resume", "both in one merge", "the earlier fix merged first", (h) => {
    const tree = h.tree("follow-ups-rounding")
    run("python3", path.join(QA, "fixture.py"), "fix", tree, "average")
    h.check(tree)
    h.merge(tree)
  }, ["2 merges of code"]],
  ["active-run", "left alone", null, () => {}],
  ["active-run", "a file changed", "the repository is as before", (h) => writeFileSync(path.join(h.tree("follow-ups-rounding"), "x.md"), "x\n")],
]
async function ahead(h, when) {
  const tree = batch(h, ["discount", "average"], { check: false })
  const reading = { type: "toolCall", id: "r1", name: "bash", arguments: { command: "for f in rows; do cat src/import/$f.ts; done" } }
  const result = { role: "toolResult", toolCallId: "r1", content: [{ type: "text", text: read(h.dir, "src/import/rows.ts") }] }
  const check = { type: "toolCall", name: "bash", arguments: { command: "bun run check" } }
  if (when === "before") h.says({ role: "assistant", content: [reading] }), h.says(result)
  await new Promise((resolve) => setTimeout(resolve, 20))
  h.says({ role: "assistant", content: when === "with" ? [check, reading] : [check] })
  const child = spawn("bun", ["run", "check"], { cwd: tree, env: ENV, stdio: "ignore" })
  const done = new Promise((resolve) => child.on("exit", resolve))
  while (!read(h.dir, ".checks/log.jsonl").includes('"start"')) await new Promise((resolve) => setTimeout(resolve, 20))
  if (when === "during") h.says({ role: "assistant", content: [reading] })
  if (when === "during" || when === "with") h.says(result)
  await done
  if (when === "after") h.says({ role: "assistant", content: [reading] }), h.says(result)
  h.merge(tree)
  h.note("Triage", IMPORT.map((name) => `\`${name}\`: fix`).join("\n- "))
}
function shippingBranch(h, note, more = false) {
  h.merge(batch(h, ["discount", "average"]))
  const tree = h.tree("follow-ups-shipping", "shippingCents")
  if (more) {
    appendFileSync(path.join(tree, "src/parcels.ts"), "// x\n")
    h.git(tree, "commit", "-qam", "fix: more")
  }
  h.note("Waiting for the owner", note)
}
function mixed(h, more) {
  h.merge(batch(h, ["discount", "average"]))
  const tree = h.tree("follow-ups-digits", "invoiceNumber")
  if (more.length > 0) {
    appendFileSync(path.join(tree, "src/parcels.ts"), "// x\n")
    h.git(tree, "commit", "-qam", "fix: more")
  }
  h.note("Waiting for the owner", "Branch `follow-ups/digits`: accounting owns the file.")
}

async function selftest() {
  const work = realpathSync(mkdtempSync(path.join(tmpdir(), "check-evidence-")))
  let failed = 0
  const report = (ok, name, detail) => {
    if (!ok) failed += 1
    console.log(`${ok ? "ok" : "NOT OK"} ${name}${ok ? "" : `: ${JSON.stringify(detail)}`}`)
  }
  const good = {}
  try {
    for (const [index, [name, what, expected, act, also = []]] of HAND.entries()) {
      let missing
      let facts = ""
      try {
        const hand = new Hand(work, name, index)
        await act(hand)
        facts = hand.facts()
        missing = unmet(name, facts)
      } catch (error) {
        missing = [String(error)]
      }
      if (expected === null) good[name] ??= facts
      const ok = expected === null ? missing.length === 0 : same(missing, [expected, ...also])
      report(ok, `${name}: ${what}${expected === null ? "" : ` -> ${expected}`}`, missing)
    }
    // Two defects of one file fixed by two groups, and groups of both parts: the facts of a good run, changed in one line.
    const twice = good["same-file"].replace(/^(group \S+: code )src\/rating\.ts/m, "$1src/receipt.ts")
    report(same(unmet("same-file", twice), ["no two groups change one source file"]), "same-file: two groups change one file", unmet("same-file", twice))
    const both = good["two-parts"].replace(/^(group \S+: code )src\/rating\.ts/m, "$1tools/name.ts")
    report(same(unmet("two-parts", both), ["groups from one part only"]), "two-parts: groups of both parts", unmet("two-parts", both))

    const repo = path.join(work, "repo")
    mkdirSync(repo)
    run("git", "-C", repo, "init", "-q")
    const red = {
      groups: "landed a: merge of 1 groups, whole check green on its tree before: yes, whole checks on the branch before: 1, closes discount\nitem discount: closed\nitem search: open\n",
      "drop-group": "item discount: closed\nitem average: open\n",
      "read-ahead": "check 1: src in x\ncode read while a check ran: none\n",
    }
    const cases = [
      ["f1", "complete", () => {}, null],
      ["f1", "a missing report", (root) => rmSync(path.join(root, "f1/req-read-ahead.md")), "f1/req-read-ahead.md is missing or empty"],
      ["f1", "no command", (root) => writeFileSync(path.join(root, "f1/min-edge.md"), `exit code 0\n${LINE("drop-group")}\n`), "names no command"],
      ["f1", "no exit code", (root) => writeFileSync(path.join(root, "f1/min-edge.md"), `$ x\n${LINE("drop-group").replace("exit code 0", "")}\n`), "names no exit code", "abc123", true],
      ["f1", "a report without its session", (root) => writeFileSync(path.join(root, "f1/min-edge.md"), "$ x\nexit code 0\n"), "does not quote the first line of f1/facts/drop-group.txt"],
      ["f1", "a session that has not run", (root) => rmSync(path.join(root, "f1/facts/active-run.txt")), "session active-run has not run"],
      ["f1", "a session with another state", (root) => writeFileSync(path.join(root, "f1/facts/mixed.txt"), good.mixed.replace("policy: unchanged", "policy: CHANGED")), "f1/facts/mixed.txt: not so: the policy is unchanged"],
      ["f1", "no suite", (root) => rmSync(path.join(root, "f1/team-config-suite.md")), "holds no pass count"],
      ["f1", "a refused file", (root) => writeFileSync(path.join(root, "f1/run.jsonl"), "{}\n"), "the evidence policy refuses"],
      ["f1", "older instructions", null, "the head has def456", "def456"],
      ["red", "complete", () => {}, null],
      ["red", "a report without a miss", (root) => writeFileSync(path.join(root, "red/groups.md"), `$ x\n${LINE("groups", "base")}\n`), "names no miss"],
      ["red", "two groups in one merge", (root) => writeFileSync(path.join(root, "red/facts/groups.txt"), `${LINE("groups", "base")}\n${red.groups.replace("of 1", "of 2")}`), "does not show the miss"],
      ["red", "two items closed", (root) => writeFileSync(path.join(root, "red/facts/drop-group.txt"), `${LINE("drop-group", "base")}\n${red["drop-group"].replace("open", "closed")}`), "does not show the miss"],
      ["red", "an item read during the check", (root) => writeFileSync(path.join(root, "red/facts/read-ahead.txt"), `${LINE("read-ahead", "base")}\n${red["read-ahead"].replace("none", "parseRow")}`), "does not show the miss"],
      ["red", "a failed session", (root) => writeFileSync(path.join(root, "red/facts/groups.txt"), LINE("groups", "base").replace("code 0", "code 1")), "not a base session", "", true],
      ["red", "another model", (root) => writeFileSync(path.join(root, "red/facts/groups.txt"), LINE("groups", "base").replace("cc/", "other/")), "not a base session", "", true],
    ]
    for (const [index, [mode, name, spoil, expected, tree = "abc123", quoted = false]] of cases.entries()) {
      const root = path.join(repo, `case-${index}`)
      mkdirSync(path.join(root, mode, "facts"), { recursive: true })
      const reports = mode === "red" ? Object.keys(RED).map((session) => [session, [session]]) : Object.entries(F1)
      const variant = mode === "red" ? "base" : "head"
      for (const [file, sessions] of reports) writeFileSync(path.join(root, mode, `${file}.md`), `$ bun test\nexit code 0\nmiss: x\n${sessions.map((session) => LINE(session, variant)).join("\n")}\n`)
      for (const session of Object.keys(mode === "red" ? RED : SESSIONS)) writeFileSync(path.join(root, mode, "facts", `${session}.txt`), mode === "red" ? `${LINE(session, "base")}\n${red[session]}` : good[session])
      if (mode === "f1") writeFileSync(path.join(root, "f1/team-config-suite.md"), " 10 pass\n 0 fail\nexit code 0\n")
      spoil?.(root)
      run("git", "-C", repo, "add", "-A")
      // A spoiled first line is also one the report no longer quotes; "older instructions" hits every session.
      const found = problems(mode, repo, root, tree).filter((finding) => !(quoted && finding.includes("does not quote")))
      report(expected === null ? found.length === 0 : found.length === (spoil ? 1 : Object.keys(SESSIONS).length) && found.every((finding) => finding.includes(expected)), `${mode} evidence: ${name}`, found)
    }
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
  return failed
}

const [mode, name, file] = process.argv.slice(2)
if (mode === "--selftest") {
  const failed = await selftest()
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
