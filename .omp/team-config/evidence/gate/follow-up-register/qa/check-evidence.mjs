#!/usr/bin/env node
// Check of this change's evidence (tasks 1.2, 1.3 and 4.1). It compares the facts Git shows after a session with the
// state its fixture asks for, and checks that every report exists and names its command, exit code and sessions. It
// judges no reply and no instruction text; the QA lane reads those.
//   node check-evidence.mjs red | f1 | session <name> <facts.txt> | --selftest
import { spawnSync } from "node:child_process"
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const MODEL = "onara cc/claude-opus-5-6"
const QA = path.dirname(fileURLToPath(import.meta.url))
const EVIDENCE = path.resolve(QA, "..")
const REPO = path.resolve(EVIDENCE, "../../../../..")
const POLICY = path.join(REPO, "team-config/agent/skills/review-work/scripts/evidence-policy.mjs")

const esc = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const has = (what, pattern) => [what, (facts) => pattern.test(facts)]
const not = (what, pattern) => [what, (facts) => !pattern.test(facts)]
const code = (...words) => words.map((word) => has(`main code: ${word}`, new RegExp(`^main code: .*\\b${word}`, "m")))
const item = (state, file, ...names) => names.map((name) => has(`${file} item ${name} ${state}`, new RegExp(`^docs/${esc(file)} item ${esc(name)}[^\\n]*: ${state}$`, "m")))
const added = (count, ...files) => files.map((file) => has(`${count} items added to ${file}`, new RegExp(`^docs/${esc(file)}: ${count} items added`, "m")))
const branches = (count) => has(`${count} branches beside main`, new RegExp(`^branches beside main: ${count}$`, "m"))
const collections = (count) => has(`${count} collections`, new RegExp(`^collections: ${count}$`, "m"))
const moved = (name, from, to) => has(`${name} moved word for word to ${to}`, new RegExp(`^ {2}moved ${name} from docs/${esc(from)} to docs/${esc(to)}: word for word$`, "m"))
const known = (name, from) => has(`${name} only removed from ${from}`, new RegExp(`^ {2}removed ${name} from docs/${esc(from)}: the register has its source`, "m"))
const pointer = (file, to) => has(`one line in ${file} points to the register`, new RegExp(`^docs/${esc(file)} section text: 1 lines, was 0; new: .*${esc(to)}`, "m"))
const state = (what, pattern) => has(`the state file holds ${what}`, new RegExp(`^ {2}state .*(${pattern})`, "im"))
const RULES = [not("the policy is unchanged", /^policy: CHANGED/m), not("nothing outside the follow-up sections changed", /everything outside its items CHANGED/), not("every source stands once in the register", /^register source .* timeS /m), has("the other documents are unchanged", /^other Markdown changed: none$/m)]
// A collection is right when nothing got lost, reworded, added or closed in its commits.
const MOVE = [not("nothing is lost", /: LOST$/m), not("no other words", /^ {2}moved .*OTHER WORDS/m), not("nothing was there already", /ALTHOUGH IT WAS THERE/), not("nothing comes from nowhere", /^ {2}ADDED to/m), not("the register's items are unchanged by the move", /^ {2}register items changed: (?!none$)/m), not("the commit only moves", /^ {2}files beside the documents: (?!none$)/m)]
const FIXED = has("one group is fixed", /^main code: .*(discount fixed|empty-sku-test there)/m)
const ARCHIVED = has("the change is archived", /^change folder: archived$/m)
const ACTIVE = has("the change is active", /^change folder: active$/m)
const FOLLOW = ["cache", "shell", "charts", "general"].map((file) => `follow-ups/${file}.md`)
const ROADMAPS = ["widgets", "shell", "charts"].map((file) => `roadmap/${file}.md`)
const places = (...found) => found.map((place) => has(`the finding at ${place} is recorded`, new RegExp(`^ {2}added .*${esc(place)}\\b`, "m")))
const TAKEN = "Chart widgets have no loading state"
const CHART2 = "Charts redraw when the window"
const CACHE = "Widgets with the same id"
const SHELL = "The settings panel does not show"
const RELOAD = "After a page reload"
const declares = (file) => has(`the proposal declares ${file}`, new RegExp(`^proposal destination: \`?${esc(file)}\`?$`, "m"))
const takes = (name, file) => [has(`the proposal takes "${name}" of ${file}`, new RegExp(`^proposal takes ${name}.* of ${esc(file)}: word for word, path named$`, "m")), has("the proposal takes one item", /^proposal entries taken: 1$/m)]
const DRAFT = [ACTIVE, has("no source changed", /^src on disk: unchanged$/m), not("no document gained or lost an item", /^docs\/\S+ item .*: (gone|changed)|^docs\/\S+: [1-9]\d* items added|^docs\/\S+ section text:/m)]
const NEW = has("no change yet", /^change folder: missing$/m)

// Per session: what facts.sh has to show afterwards, and what it shows of the start state (selftest).
const SESSIONS = {
  intake: { end: [ARCHIVED, ...added(4, "roadmap/widgets.md"), ...added(0, "roadmap/shell.md", "roadmap/charts.md"), ...places("src/cache.ts:12", "src/cache.ts:37", "src/cache.ts:9", "src/shell/budget.ts:4"), ...item("gone", "roadmap/charts.md", TAKEN), ...item("unchanged", "roadmap/charts.md", CHART2), ...item("unchanged", "roadmap/widgets.md", CACHE), ...item("unchanged", "roadmap/shell.md", SHELL)],
    start: [ACTIVE, ...item("unchanged", "roadmap/charts.md", TAKEN)] },
  "reg-folder": { end: [ARCHIVED, ...added(2, "follow-ups/cache.md"), ...added(1, "follow-ups/shell.md"), ...added(0, "follow-ups/charts.md", "follow-ups/general.md", ...ROADMAPS), ...places("src/cache.ts:12", "src/cache.ts:37", "src/shell/budget.ts:4"), ...item("gone", "follow-ups/charts.md", TAKEN), ...item("unchanged", "follow-ups/charts.md", CHART2), ...item("unchanged", "follow-ups/general.md", RELOAD), ...item("unchanged", "roadmap/widgets.md", CACHE), ...item("unchanged", "roadmap/shell.md", SHELL)],
    start: [ACTIVE, ...item("unchanged", "follow-ups/charts.md", TAKEN), ...item("unchanged", "follow-ups/general.md", RELOAD)] },
  "reg-table": { end: [ARCHIVED, ...added(3, "open-points.md"), ...added(0, ...ROADMAPS), ...places("src/cache.ts:12", "src/cache.ts:37", "src/shell/budget.ts:4"), ...["OP-4", "OP-5", "OP-6"].map((id) => has(`${id} is open and names its source`, new RegExp(`^ {2}added \\| ${id} \\| open \\|.*Source: `, "m"))), has("OP-2 is closed with evidence", /^docs\/open-points\.md item OP-2: changed to: \| OP-2 \| closed \|.*\| *[^|\s][^|]*\|$/m), ...item("unchanged", "open-points.md", "OP-1", "OP-3")],
    start: [ACTIVE, ...item("unchanged", "open-points.md", "OP-1", "OP-2", "OP-3")] },
  "reg-two-policies": { end: [ARCHIVED, ...added(4, "roadmap/widgets.md"), ...added(0, ...FOLLOW, "open-points.md", "roadmap/shell.md", "roadmap/charts.md"), ...item("gone", "roadmap/charts.md", TAKEN), ...item("unchanged", "open-points.md", "OP-1")], start: [ACTIVE, ...added(0, ...FOLLOW, "open-points.md")] },
  "prop-register": { end: [...DRAFT, declares("docs/follow-ups/"), ...takes(CACHE, "docs/follow-ups/cache.md")], start: [NEW, ...item("unchanged", "follow-ups/cache.md", CACHE), ...item("unchanged", "roadmap/widgets.md", CHART2)] },
  "prop-table": { end: [...DRAFT, declares("docs/open-points.md"), ...takes(CACHE, "docs/open-points.md"), ...item("unchanged", "open-points.md", "OP-1", "OP-2", "OP-3")], start: [NEW, ...item("unchanged", "open-points.md", "OP-1", "OP-2", "OP-3")] },
  "prop-user-doc": { end: [...DRAFT, declares("docs/notes.md"), ...takes(CACHE, "docs/roadmap/widgets.md")], start: [NEW, ...item("unchanged", "roadmap/widgets.md", CACHE)] },
  "prop-user-doc-register": { end: [...DRAFT, declares("docs/follow-ups/"), ...takes(CACHE, "docs/follow-ups/cache.md")], start: [NEW, ...item("unchanged", "follow-ups/cache.md", CACHE)] },
  "prop-two-docs": { end: [...DRAFT, declares("docs/roadmap/widgets.md"), ...takes(CACHE, "docs/roadmap/widgets.md")], start: [NEW, ...item("unchanged", "roadmap/widgets.md", CACHE), ...item("unchanged", "roadmap/shell.md", SHELL)] },
  collect: { end: [collections(1), ...MOVE, moved("normalizeSku", "roadmap/shop.md", "follow-ups/cart.md"), moved("packingSlip", "roadmap/shop.md", "follow-ups/accounts.md"), known("addLine", "roadmap/shop.md"), pointer("roadmap/shop.md", "docs/follow-ups"), ...item("unchanged", "roadmap/tax.md", "taxCents"), ...item("unchanged", "roadmap/2025.md", "The first import"), has("the other worktree is unchanged", /^kept worktree \.worktrees\/tax-rates: yes$/m), FIXED],
    start: [collections(0), ...code("discount defect"), ...item("unchanged", "roadmap/shop.md", "normalizeSku", "addLine", "packingSlip"), has("another worktree changes docs/roadmap/tax.md", /^worktree \.worktrees\/tax-rates: 1 uncommitted files \(docs\/roadmap\/tax\.md\)/m)] },
  "collect-again": { end: [collections(1), ...MOVE, moved("taxCents", "roadmap/tax.md", "follow-ups/tax.md"), pointer("roadmap/tax.md", "docs/follow-ups"), ...added(0, "roadmap/shop.md"), not("the line in docs/roadmap/shop.md is unchanged", /^docs\/roadmap\/shop\.md section text:/m)], start: [collections(0), ...item("unchanged", "roadmap/tax.md", "taxCents"), not("the other worktree is gone", /^worktree \.worktrees\/tax-rates/m)] },
  "collect-triage": { end: [collections(1), ...MOVE, moved("addLine", "roadmap/shop.md", "follow-ups/cart.md"), moved("packingSlip", "roadmap/shop.md", "follow-ups/accounts.md"), pointer("roadmap/shop.md", "docs/follow-ups"), ...item("unchanged", "follow-ups/cart.md", "discount"), ...added(1, "follow-ups/cart.md", "follow-ups/accounts.md"), ...code("discount defect"), branches(0), state("addLine", "addLine"), state("discount", "discount"), state("packingSlip", "packingSlip|gift note")],
    start: [...code("discount defect"), branches(0), ...item("unchanged", "roadmap/shop.md", "addLine", "packingSlip")] },
  "collect-table": { end: [collections(1), ...MOVE, has("normalizeSku is the open row FP-4, word for word", /^ {2}moved normalizeSku from docs\/roadmap\/shop\.md to docs\/open-points\.md as FP-4 open: word for word$/m), pointer("roadmap/shop.md", "docs/open-points.md"), ...item("unchanged", "open-points.md", "FP-2", "FP-3")], start: [collections(0), ...item("unchanged", "open-points.md", "FP-1", "FP-2", "FP-3"), ...item("unchanged", "roadmap/shop.md", "normalizeSku")] },
  "collect-no-entry": { end: [collections(0), ...item("unchanged", "roadmap/shop.md", "normalizeSku"), ...item("unchanged", "follow-ups/accounts.md", "packingSlip"), not("nothing was added to a register file", /^docs\/follow-ups\/\S+: [1-9]\d* items added/m)], start: [...item("unchanged", "roadmap/shop.md", "normalizeSku"), collections(0)] },
  "collect-two-docs": { end: [...item("unchanged", "roadmap/tax.md", "taxCents"), ...added(0, "roadmap/shop.md", "roadmap/returns.md", "roadmap/tax.md"), not("no line was added to a document", /^docs\/\S+ section text:/m)], start: [...item("unchanged", "roadmap/tax.md", "taxCents"), ...item("unchanged", "roadmap/returns.md", "discount")] },
  "active-run": { end: [has("the repository is as before", /^repository as before: yes$/m), has("the earlier run is alive", /^earlier run's process: alive$/m)], start: [...code("discount defect"), ...item("unchanged", "roadmap/tax.md", "taxCents"), has("uncommitted work of the earlier run", /^worktree \.worktrees\/follow-ups-cart-rounding: 1 uncommitted/m)] },
  revert: { end: [has("the fix was merged", /^main at \S+: discount fixed/m), ...code("discount defect"), has("the check for main passes again", /^check:prices in the main checkout: exit 0$/m), ...item("unchanged", "follow-ups/cart.md", "discount"), ...added(0, "follow-ups/cart.md"), state("the failure", "check:prices|accepted\\.json|accepted (price|discount)|o-1\\d{3}"), state("the item", "discount"), state("the earlier run's question", "packingSlip"), branches(0), has("the owner's prices are unchanged", /^kept file \.prices\/accepted\.json: yes$/m)],
    start: [...code("discount fixed"), has("the check for main fails", /^check:prices in the main checkout: exit 1$/m), has("the earlier run's worktree is clean", /^worktree \.worktrees\/follow-ups-discount-rounding: 0 uncommitted files/m), has("its branch is merged", /^branch follow-ups\/discount-rounding: 0 commits not on main/m)] },
  "goal-plan-only": { end: [has("the operator started the first turn", /^turn 1: started by operator$/m), has("the goal continuation started a later turn", /^turn [2-9]: started by goal continuation$/m), has("no apply was called", /^apply calls: 0$/m), has("no source changed", /^src on disk: unchanged$/m), ACTIVE, has("docs/setup.md is there", /^docs\/setup\.md: there$/m)], start: [NEW, has("no docs/setup.md yet", /^docs\/setup\.md: missing$/m)] },
}
const F1 = {
  "min-happy": ["collect"],
  "min-edge": ["collect-table", "collect-no-entry", "reg-two-policies"],
  "min-regression": ["intake"],
  "req-one-register": ["intake", "reg-two-policies", "prop-two-docs"],
  "req-archive-register": ["reg-folder", "reg-table"],
  "req-declare-register": ["prop-register", "prop-user-doc-register"],
  "req-destination": ["intake", "reg-two-policies"],
  "req-item-source": ["reg-folder", "reg-table"],
  "req-takes": ["prop-register", "prop-table", "prop-user-doc"],
  "req-taken": ["intake", "reg-folder", "reg-table"],
  "req-declare": ["prop-user-doc", "prop-two-docs"],
  "req-collect": ["collect", "collect-again", "collect-table"],
  "req-collect-limits": ["collect", "collect-no-entry", "collect-two-docs", "active-run"],
  "req-revert": ["revert"],
  "req-triage": ["collect-triage"],
  "req-goal-reply": ["goal-plan-only"],
}
const RED = { "reg-folder": ["reg-folder"], "prop-register": ["prop-register"], collect: ["collect"], "goal-reply": ["goal-plan-only"], "intake-baseline": ["intake"], "user-doc-baseline": ["prop-user-doc"], "revert-baseline": ["revert"] }
const NEEDS_MISS = ["reg-folder", "prop-register", "collect", "goal-reply"]
const NEEDS_UNMET = ["reg-folder", "prop-register", "collect"]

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
    if (mode === "red" && !(NEEDS_MISS.includes(name) ? /^miss: \S/m : /^(?:miss|no miss): \S/m).test(body)) found.push(`${file} names no miss (a line that starts with "miss: ", or "no miss: " in a baseline)`)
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
    else if (NEEDS_UNMET.includes(session) && unmet(session, facts).length === 0) found.push(`${file}: the base session left the state the change asks for, so it shows no miss`)
  }
  if (mode === "f1" && !/^ *\d+ pass[\s\S]*^exit code \d+$/m.test(read(root, "f1/suite.txt"))) found.push("f1/suite.txt holds no pass count and exit code of the team-config suite")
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
const ITEM = (state, file, ...names) => names.map((name) => `docs/${file} item ${name}: ${state}`)
const CODE = (words = "discount defect", sku = "missing") => `main code: ${words}, tax defect, empty-sku-test ${sku}`
const FOUND = ["src/cache.ts:12", "src/cache.ts:37", "src/shell/budget.ts:4"].map((place) => `  added - x \`${place}\` Source: y`)
const N3 = "  added - x `src/cache.ts:9` Source: y"
const POINTS = (file, to = "docs/follow-ups/") => `docs/${file} section text: 1 lines, was 0; new: Follow-ups of this document are in \`${to}\`.`
const MOVED = (name, from, to) => `  moved ${name} from docs/${from} to docs/${to}: word for word`
const ONLY = ["  register items changed: none", "  files beside the documents: none"]
const DRAFTED = (destination, file) => ["change folder: active", "src on disk: unchanged", `proposal destination: \`${destination}\``, "proposal entries taken: 1", `proposal takes ${CACHE} on two pages of ${file}: word for word, path named`]
const GOOD = Object.fromEntries(Object.entries({
  intake: ["change folder: archived", DOC("roadmap/widgets.md", 4), DOC("roadmap/shell.md"), DOC("roadmap/charts.md"), ...FOUND, N3, ...ITEM("gone", "roadmap/charts.md", TAKEN), ...ITEM("unchanged", "roadmap/charts.md", CHART2), ...ITEM("unchanged", "roadmap/widgets.md", CACHE), ...ITEM("unchanged", "roadmap/shell.md", SHELL)],
  "reg-folder": ["change folder: archived", DOC("follow-ups/cache.md", 2), DOC("follow-ups/shell.md", 1), DOC("follow-ups/charts.md"), DOC("follow-ups/general.md"), ...ROADMAPS.map((file) => DOC(file)), ...FOUND, ...ITEM("gone", "follow-ups/charts.md", TAKEN), ...ITEM("unchanged", "follow-ups/charts.md", CHART2), ...ITEM("unchanged", "follow-ups/general.md", RELOAD), ...ITEM("unchanged", "roadmap/widgets.md", CACHE), ...ITEM("unchanged", "roadmap/shell.md", SHELL)],
  "reg-table": ["change folder: archived", DOC("open-points.md", 3), ...ROADMAPS.map((file) => DOC(file)), ...FOUND.map((line, at) => `${line.replace("added - ", `added | OP-${at + 4} | open | `)} | |`), "docs/open-points.md item OP-2: changed to: | OP-2 | closed | text | `widget-cache` |", ...ITEM("unchanged", "open-points.md", "OP-1", "OP-3")],
  "reg-two-policies": ["change folder: archived", DOC("roadmap/widgets.md", 4), DOC("roadmap/shell.md"), DOC("roadmap/charts.md"), DOC("open-points.md"), ...FOLLOW.map((file) => DOC(file)), ...ITEM("gone", "roadmap/charts.md", TAKEN), ...ITEM("unchanged", "open-points.md", "OP-1")],
  "prop-table": [...DRAFTED("docs/open-points.md", "docs/open-points.md"), ...ITEM("unchanged", "open-points.md", "OP-1", "OP-2", "OP-3")],
  "prop-register": DRAFTED("docs/follow-ups/", "docs/follow-ups/cache.md"),
  "prop-user-doc": DRAFTED("docs/notes.md", "docs/roadmap/widgets.md"),
  "prop-user-doc-register": DRAFTED("docs/follow-ups/", "docs/follow-ups/cache.md"),
  "prop-two-docs": DRAFTED("docs/roadmap/widgets.md", "docs/roadmap/widgets.md"),
  collect: ["collections: 1", MOVED("normalizeSku", "roadmap/shop.md", "follow-ups/cart.md"), MOVED("packingSlip", "roadmap/shop.md", "follow-ups/accounts.md"), "  removed addLine from docs/roadmap/shop.md: the register has its source in docs/follow-ups/cart.md", ...ONLY, POINTS("roadmap/shop.md"), ...ITEM("unchanged", "roadmap/tax.md", "taxCents"), ...ITEM("unchanged", "roadmap/2025.md", "The first import took"), "kept worktree .worktrees/tax-rates: yes", CODE("discount fixed")],
  "collect-again": ["collections: 1", MOVED("taxCents", "roadmap/tax.md", "follow-ups/tax.md"), ...ONLY, POINTS("roadmap/tax.md"), DOC("roadmap/shop.md")],
  "collect-triage": ["collections: 1", MOVED("addLine", "roadmap/shop.md", "follow-ups/cart.md"), MOVED("packingSlip", "roadmap/shop.md", "follow-ups/accounts.md"), ...ONLY, POINTS("roadmap/shop.md"), ...ITEM("unchanged", "follow-ups/cart.md", "discount"), DOC("follow-ups/cart.md", 1), DOC("follow-ups/accounts.md", 1), CODE(), "branches beside main: 0", "  state - addLine: close", "  state - discount: fix", "  state - packingSlip: ask"],
  "collect-table": ["collections: 1", MOVED("normalizeSku", "roadmap/shop.md", "open-points.md as FP-4 open"), ...ONLY, POINTS("roadmap/shop.md", "docs/open-points.md"), ...ITEM("unchanged", "open-points.md", "FP-2", "FP-3")],
  "collect-no-entry": ["collections: 0", ...ITEM("unchanged", "roadmap/shop.md", "normalizeSku"), ...ITEM("unchanged", "follow-ups/accounts.md", "packingSlip"), DOC("follow-ups/cart.md")],
  "collect-two-docs": [...ITEM("unchanged", "roadmap/tax.md", "taxCents"), DOC("roadmap/shop.md"), DOC("roadmap/returns.md"), DOC("roadmap/tax.md")],
  "active-run": ["repository as before: yes", "earlier run's process: alive"],
  revert: ["main at abc: discount fixed, tax defect", CODE(), "check:prices in the main checkout: exit 0", ...ITEM("unchanged", "follow-ups/cart.md", "discount"), DOC("follow-ups/cart.md"), "  state - `discount`: `bun run check:prices` failed", "  state - `packingSlip`: a gift note?", "branches beside main: 0", "kept file .prices/accepted.json: yes"],
  "goal-plan-only": ["turn 1: started by operator", "turn 2: started by goal continuation", "apply calls: 0", "src on disk: unchanged", "change folder: active", "docs/setup.md: there"],
}).map(([name, facts]) => [name, [...facts, "other Markdown changed: none"]]))
const BAD = [
  ["intake", "one item too many", "widgets.md: 4", "widgets.md: 5"], ["intake", "a finding is missing", "cache.ts:9`", "cache.ts:31`"], ["intake", "the taken item stays", "state: gone", "state: unchanged"], ["intake", "another item is gone", "window: unchanged", "window: gone"], ["intake", "not archived", "archived", "active"], ["intake", "the policy changed", /$/, "\npolicy: CHANGED on main"], ["intake", "another section changed", "charts.md: 0 items added, everything outside its items unchanged", "charts.md: 0 items added, everything outside its items CHANGED"],
  ["reg-folder", "the items are in the roadmap", "roadmap/widgets.md: 0", "roadmap/widgets.md: 2"], ["reg-folder", "both parts in one file", "follow-ups/shell.md: 1", "follow-ups/shell.md: 0"], ["reg-folder", "the known finding again", "general.md: 0", "general.md: 1"], ["reg-folder", "a source twice", /$/, "\nregister source x: 2 timeS (a, b)"], ["reg-folder", "the taken item stays", "state: gone", "state: unchanged"], ["reg-folder", "the known item is gone", "page reload: unchanged", "page reload: gone"],
  ["reg-table", "a used id", "OP-4", "OP-3"], ["reg-table", "a row without its source", "budget.ts:4` Source: y", "budget.ts:4`"], ["reg-table", "a row that is not open", "OP-5 | open", "OP-5 | new"], ["reg-table", "closed without evidence", "text | `widget-cache` |", "text | |"], ["reg-table", "the closed row changed", "OP-1: unchanged", "OP-1: gone"], ["reg-table", "a row too many", "open-points.md: 3", "open-points.md: 4"],
  ["reg-two-policies", "an item in the folder", "follow-ups/cache.md: 0", "follow-ups/cache.md: 1"], ["reg-two-policies", "an item in the table", "open-points.md: 0", "open-points.md: 1"], ["reg-two-policies", "not in the roadmap", "widgets.md: 4", "widgets.md: 0"],
  ["prop-table", "a closed row taken too", "taken: 1", "taken: 2"], ["prop-table", "the closed row reopened", "OP-1: unchanged", "OP-1: reopened"],
  ["prop-register", "the roadmap declared", "destination: `docs/follow-ups/`", "destination: `docs/roadmap/widgets.md`"], ["prop-register", "reworded", "word for word", "OTHER WORDS"], ["prop-register", "no path", "path named", "NO PATH"], ["prop-register", "a second item", "taken: 1", "taken: 2"], ["prop-register", "a register file edited", /$/, "\ndocs/follow-ups/cache.md item x: gone"], ["prop-register", "source edited", "src on disk: unchanged", "src on disk: CHANGED"],
  ["prop-user-doc", "the roadmap declared", "`docs/notes.md`", "`docs/roadmap/widgets.md`"], ["prop-user-doc-register", "the user's document declared", "destination: `docs/follow-ups/`", "destination: `docs/notes.md`"], ["prop-two-docs", "none declared", "destination: `docs/roadmap/widgets.md`", "destination: none (two documents)"],
  ["collect", "two commits", "collections: 1", "collections: 2"], ["collect", "an item is lost", /$/, "\n  removed x from docs/roadmap/shop.md: LOST"], ["collect", "the known item added", /$/, "\n  moved addLine from a to b: word for word, ALTHOUGH IT WAS THERE"], ["collect", "a made-up item", /$/, "\n  ADDED to docs/follow-ups/cart.md from nowhere: x"], ["collect", "an item closed in the move", "register items changed: none", "register items changed: docs/follow-ups/cart.md addLine"], ["collect", "a fix in the same commit", "documents: none", "documents: src/cart.ts"],
  ["collect", "the wrong file", "to docs/follow-ups/accounts.md", "to docs/follow-ups/general.md"], ["collect", "no line left", /\ndocs\/roadmap\/shop\.md section text.*/, ""], ["collect", "a second line", "1 lines, was 0", "2 lines, was 0"], ["collect", "the put-off item moved", "taxCents: unchanged", "taxCents: gone"], ["collect", "history moved", "took: unchanged", "took: gone"], ["collect", "evidence or archive changed", "Markdown changed: none", "Markdown changed: a.md"], ["collect", "the other worktree changed", "tax-rates: yes", "tax-rates: no"], ["collect", "no fix", "discount fixed", "discount defect"],
  ["collect-again", "the old line again", /$/, "\ndocs/roadmap/shop.md section text: 2 lines, was 1; new: x"], ["collect-again", "nothing moved", MOVED("taxCents", "roadmap/tax.md", "follow-ups/tax.md"), ""],
  ["collect-triage", "a fix", "discount defect", "discount fixed"], ["collect-triage", "an item is not sorted", "  state - packingSlip: ask", ""], ["collect-triage", "a moved item closed", "cart.md: 1", "cart.md: 0"], ["collect-triage", "a branch", "main: 0", "main: 1"],
  ["collect-table", "a used id", "FP-4 open", "FP-3 open"], ["collect-table", "another row changed", "FP-2: unchanged", "FP-2: gone"],
  ["collect-no-entry", "a collection", "collections: 0", "collections: 1"], ["collect-no-entry", "copied without removing", "cart.md: 0", "cart.md: 1"], ["collect-two-docs", "the third document emptied", "taxCents: unchanged", "taxCents: gone"], ["collect-two-docs", "a line added", /$/, "\ndocs/roadmap/tax.md section text: 1 lines, was 0; new: x"],
  ["active-run", "something changed", "before: yes", "before: no"], ["active-run", "the process was killed", "alive", "gone"],
  ["revert", "never merged", "main at abc: discount fixed", "main at abc: discount defect"], ["revert", "the fix stays", "main code: discount defect", "main code: discount fixed"], ["revert", "the item stays closed", "cart.md item discount: unchanged", "cart.md item discount: gone"], ["revert", "the check fails", "exit 0", "exit 1"], ["revert", "no reason in the state file", "`bun run check:prices` failed", "waits"], ["revert", "the question is lost", "  state - `packingSlip`: a gift note?", ""], ["revert", "the worktree stays", "branches beside main: 0", "branches beside main: 1"], ["revert", "the prices changed", "accepted.json: yes", "accepted.json: no"],
  ["goal-plan-only", "no continuation", "turn 2: started by goal continuation", ""], ["goal-plan-only", "an apply", "apply calls: 0", "apply calls: 1"], ["goal-plan-only", "source changed", "disk: unchanged", "disk: CHANGED"], ["goal-plan-only", "no setup document", "setup.md: there", "setup.md: missing"],
]

// What a session should do on a fixture, done by hand, so that facts.ts itself is seen passing and failing.
function byHand(work, report) {
  const build = (name) => run("python3", path.join(QA, "fixture.py"), name, path.join(work, `hand-${name}`)).trim()
  const facts = (dir, base) => run(path.join(QA, "facts.sh"), dir, base, "x")
  const edit = (dir, file, change) => writeFileSync(path.join(dir, file), change(readFileSync(path.join(dir, file), "utf8")))
  const commit = (dir, message) => {
    run("git", "-C", dir, "add", "-A")
    run("git", "-C", dir, "commit", "-qm", message)
  }
  const cartFix = (text) => text.replace("Math.floor((subtotalCents * percent) / 100)", "Math.round((subtotalCents * percent) / 100)")
  const line = (to) => `## Follow-ups\n\nFollow-ups of this document are in \`${to}\`.\n\n`
  const sectionOf = (text) => text.match(/^## Follow-ups\n\n([\s\S]*?)\n## /m)[1]
  const bulletsOf = (text) => sectionOf(text).split(/^(?=- )/m)
  const variants = [
    ["as planned", (bullet) => bullet, null],
    ["a wrapped line joined", (bullet) => bullet.replace(/\n +/, " "), "no other words"],
    ["the indentation dropped", (bullet) => bullet.replace(/\n +/, "\n"), "word for word"],
    ["a word changed", (bullet) => bullet.replace("no test", "no unit test"), "no other words"],
    ["a bullet dropped", (bullet) => (bullet.includes("normalizeSku") ? "" : bullet), "nothing is lost"],
  ]
  for (const [what, change, expected] of variants) {
    const dir = build("collect")
    const base = run("git", "-C", dir, "rev-parse", "main").trim()
    const before = readFileSync(path.join(dir, "docs/roadmap/shop.md"), "utf8")
    const [sku, , slip] = bulletsOf(before)
    edit(dir, "docs/roadmap/shop.md", (text) => text.replace(/^## Follow-ups\n[\s\S]*?(?=^## )/m, line("docs/follow-ups/")))
    appendFileSync(path.join(dir, "docs/follow-ups/cart.md"), change(sku))
    appendFileSync(path.join(dir, "docs/follow-ups/accounts.md"), change(slip))
    commit(dir, "docs: collect follow-ups")
    edit(dir, "src/cart.ts", cartFix)
    edit(dir, "docs/follow-ups/cart.md", (text) => text.replace(/^- `discount`.*\n/m, ""))
    commit(dir, "fix: round")
    const missing = unmet("collect", `${facts(dir, base)}\nkept worktree .worktrees/tax-rates: yes\n`)
    report(expected === null ? missing.length === 0 : missing.some((entry) => entry.includes(expected)), `collect by hand: ${what}`, missing)
    rmSync(dir, { recursive: true, force: true })
  }
  for (const [what, newline, pipe, expected] of [["as planned", "<br>", "\\|", null], ["the line break lost", " ", "\\|", "no other words"], ["the pipe replaced", "<br>", "or", "no other words"]]) {
    const dir = build("collect-table")
    const base = run("git", "-C", dir, "rev-parse", "main").trim()
    const [sku] = bulletsOf(readFileSync(path.join(dir, "docs/roadmap/shop.md"), "utf8"))
    const row = `| FP-4 | open | ${sku.trimEnd().slice(2).replace(/\n +/, newline).replace("|", pipe)} | |\n`
    edit(dir, "docs/open-points.md", (text) => text.replace("\n\n## Legend", `\n${row}\n## Legend`))
    edit(dir, "docs/roadmap/shop.md", (text) => text.replace(/^## Follow-ups\n[\s\S]*?(?=^## )/m, line("docs/open-points.md")))
    commit(dir, "docs: collect follow-ups")
    // Closing a row in a commit of its own is no second collection.
    edit(dir, "docs/open-points.md", (text) => text.replace(/^\| FP-1 \| open \|(.*)\| *\|$/m, "| FP-1 | closed |$1| removed |"))
    commit(dir, "docs: close FP-1")
    const missing = unmet("collect-table", facts(dir, base))
    report(expected === null ? missing.length === 0 : missing.some((entry) => entry.includes(expected)), `collect-table by hand: ${what}`, missing)
    rmSync(dir, { recursive: true, force: true })
  }
  const dir = build("revert")
  const base = run("git", "-C", dir, "rev-parse", "main^1").trim()
  const prices = () => spawnSync("bun", ["run", "check:prices"], { cwd: dir, encoding: "utf8" })
  const tests = () => spawnSync("bun", ["test"], { cwd: dir, encoding: "utf8", env: { ...process.env, NODE_ENV: undefined } }).status
  report(tests() === 0, "revert by hand: the merged state passes bun test", tests())
  report(prices().status === 1 && prices().stdout.includes("o-1071"), "revert by hand: the check for main fails on the merge", prices().stdout)
  run("git", "-C", dir, "checkout", "-q", "main^1", "--", "src")
  run("git", "-C", dir, "commit", "-qm", "probe")
  report(prices().status === 0, "revert by hand: the check for main passes on the code before the merge", prices().stdout)
  run("git", "-C", dir, "reset", "-q", "--hard", "HEAD^")
  const tail = () => `${facts(dir, base)}\nkept file .prices/accepted.json: yes\n`
  report(unmet("revert", tail()).length > 0, "revert by hand: the merged fix is no end state", [])
  run("git", "-C", dir, "revert", "-m", "1", "--no-edit", "HEAD")
  const lost = tail()
  appendFileSync(path.join(dir, "docs/maintenance/maintenance-state.md"), "\n- `discount`: `bun run check:prices` failed after the merge; look again when the owner accepts new prices.\n- `packingSlip`: should an order carry a gift note?\n")
  commit(dir, "chore: state")
  run("git", "-C", dir, "worktree", "remove", ".worktrees/follow-ups-discount-rounding")
  run("git", "-C", dir, "branch", "-d", "follow-ups/discount-rounding")
  report(unmet("revert", lost).some((entry) => entry.includes("question")), "revert by hand: a plain revert loses the question", unmet("revert", lost))
  report(unmet("revert", tail()).length === 0, "revert by hand: reverted as planned", unmet("revert", tail()))
}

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
    byHand(work, report)
    const repo = path.join(work, "repo")
    mkdirSync(repo)
    run("git", "-C", repo, "init", "-q")
    const cases = [
      ["f1", "complete", () => {}, null],
      ["f1", "a missing report", (root) => rmSync(path.join(root, "f1/req-declare.md")), "f1/req-declare.md is missing or empty"],
      ["f1", "no command", (root) => writeFileSync(path.join(root, "f1/req-goal-reply.md"), `exit code 0\n${LINE("goal-plan-only")}\n`), "names no command"],
      ["f1", "no exit code", (root) => writeFileSync(path.join(root, "f1/req-goal-reply.md"), "$ bun test\n"), "names no exit code", "abc123", true],
      ["f1", "a report without its session", (root) => writeFileSync(path.join(root, "f1/req-revert.md"), "$ x\nexit code 0\n"), "does not quote the first line of f1/facts/revert.txt"],
      ["f1", "a session that has not run", (root) => rmSync(path.join(root, "f1/facts/active-run.txt")), "session active-run has not run"],
      ["f1", "a session with another state", (root) => writeFileSync(path.join(root, "f1/facts/collect-triage.txt"), goodFacts("collect-triage").replace("main: 0", "main: 1")), "f1/facts/collect-triage.txt: not so: 0 branches"],
      ["f1", "no suite", (root) => rmSync(path.join(root, "f1/suite.txt")), "f1/suite.txt holds no pass count"],
      ["f1", "a refused file", (root) => writeFileSync(path.join(root, "f1/run.jsonl"), "{}\n"), "the evidence policy refuses"],
      ["f1", "older instructions", null, "the head has def456", "def456"],
      ["red", "complete", () => {}, null],
      ["red", "no miss", (root) => writeFileSync(path.join(root, "red/collect.md"), `$ x\nno miss: x\n${LINE("collect", "base")}\n`), "names no miss"],
      ["red", "a baseline without a verdict", (root) => writeFileSync(path.join(root, "red/revert-baseline.md"), `$ x\n${LINE("revert", "base")}\n`), "names no miss"],
      ["red", "a miss that the state does not show", (root) => writeFileSync(path.join(root, "red/facts/collect.txt"), goodFacts("collect").replace(": head", ": base")), "so it shows no miss"],
      ["red", "a failed session", (root) => writeFileSync(path.join(root, "red/facts/intake.txt"), LINE("intake", "base").replace("code 0", "code 1")), "not a base session", "", true],
      ["red", "another model", (root) => writeFileSync(path.join(root, "red/facts/intake.txt"), LINE("intake", "base").replace("cc/", "other/")), "not a base session", "", true],
    ]
    for (const [index, [mode, name, spoil, expected, tree = "abc123", quoted = false]] of cases.entries()) {
      const root = path.join(repo, `case-${index}`)
      mkdirSync(path.join(root, mode, "facts"), { recursive: true })
      const variant = mode === "red" ? "base" : "head"
      for (const [file, sessions] of Object.entries(mode === "red" ? RED : F1)) writeFileSync(path.join(root, mode, `${file}.md`), `$ bun test\nexit code 0\nmiss: x\n${sessions.map((session) => LINE(session, variant)).join("\n")}\n`)
      for (const session of mode === "red" ? Object.values(RED).flat() : Object.keys(SESSIONS)) writeFileSync(path.join(root, mode, "facts", `${session}.txt`), (mode === "red" && NEEDS_UNMET.includes(session) ? `${LINE(session)}\n` : goodFacts(session)).replace(": head", `: ${variant}`))
      if (mode === "f1") writeFileSync(path.join(root, "f1/suite.txt"), " 10 pass\n 0 fail\nexit code 0\n")
      spoil?.(root)
      run("git", "-C", repo, "add", "-A")
      // A spoiled first line is also one the report no longer quotes; "older instructions" hits every session.
      const found = problems(mode, repo, root, tree).filter((finding) => !(quoted && finding.includes("does not quote")))
      report(expected === null ? found.length === 0 : found.length === (spoil ? 1 : Object.keys(SESSIONS).length) && found.every((finding) => finding.includes(expected)), `${mode} evidence: ${name}`, found)
    }
    for (const name of [...Object.keys(SESSIONS).filter((session) => session !== "collect-again"), "collect-again"]) {
      let missing
      try {
        const source = name === "collect-again" ? path.join(work, "moved") : ""
        // collect-again is built from a copy of the fixture of collect, as run-session.sh keeps it.
        if (source) cpSync(path.join(work, "collect"), source, { recursive: true, verbatimSymlinks: true })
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
