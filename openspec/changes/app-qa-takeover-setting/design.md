# Design

## Context

See proposal.md - Why. State on `main` at `acddcd9ea6` (the base `B` below, `acddcd9ea6cc5ee97dd06b666d3b37e8195e6186`):

- `computer.takeover` is an enum setting with values `fallback`, `foreground`, `always`, `refuse` and default `fallback` (`packages/coding-agent/src/tools/settings.ts:1066`). Settings migration turns an old `computer.backgroundFallback: refuse` into `computer.takeover: refuse`, drops an old `takeover` value (the default `fallback` applies) and deletes the old key (`packages/coding-agent/src/config/settings.ts:4160-4173`). Under `refuse` the worker refuses a takeover, a raise, an activating open, desktop input and macOS menus before anything is sent and points to `win.menu.select(...)` (`packages/coding-agent/src/tools/computer/worker.ts:442-456`, `:505-517`, `:711`); under `fallback` a call whose background route is unavailable brings the target forward and its outcome says "ran in takeover" (`worker.ts:748`). The computer tool freezes the session's effective value into every worker command (`packages/coding-agent/src/tools/computer.ts:394`).
- `omp config get KEY` resolves the key with `lookup` from the settings registry and exits 1 with `Unknown setting: KEY` for an unregistered key (`packages/coding-agent/src/cli/config-cli.ts:162`); `omp config set` parses the value with `Setting.parse` (`config-cli.ts:193`, `packages/coding-agent/src/config/registry.ts:620`). Run on `B`, `omp config get computer.backgroundFallback` prints `Unknown setting: computer.backgroundFallback` and exits 1. `get` loads only the configuration files plus the `--config` files given to that `get` call (`config-cli.ts:105`), never the overlay or runtime override a running session started with.
- The `read` tool resolves `cfg://KEY` against the calling session's own `Settings` (`packages/coding-agent/src/internal-urls/cfg-protocol.ts:398-400`, `callerSession(context).settings`), with no approval gate on reads (only writes are gated, `:370-381`), and prints the value and its `source:` (`:270-289`; labels `--config overlay`, `session override`, `project config`, `global config`, `default` at `:70-77`). An unknown path fails with `Unknown setting: ...` (`resolveSegments`, `:199-215`), which also accepts a group path such as `cfg://computer`. Observed on 2026-12-09: a headless `omp -p --no-session --tools read --config overlay.yml` session, the overlay setting `computer.takeover: refuse` over a default `fallback`, read `cfg://computer.takeover` as `computer.takeover: "refuse"` and `source: --config overlay`, while `omp config get computer.takeover` in the same directory printed `fallback`.
- `team-config/agent/skills/app-qa-drivers/SKILL.md` on `B`: "Stay in the background" (line 123) requires `computer.backgroundFallback: refuse` and runs `omp config get computer.backgroundFallback`; the proving section starts its sessions with `computer.backgroundFallback` `refuse` and says `omp config get` shows the values a session runs with (line 154); kind 13 expects `omp config get computer.backgroundFallback` to print `takeover` and stages a mismatch through an `omp --config` overlay that only a takeover outcome reveals (line 168); the closing judgement exempts that staged run (line 173). The installed `~/.omp/agent/skills/app-qa-drivers/SKILL.md` is byte-identical.
- "One target window" (line 121) is one paragraph of 17 sentences: (1) window listing, (2) opening by id and keeping the handle, (3) the guarded cell, (4) the stop after a fixed text, (5) root-reference parsing, (6) dialog classification, (7) the none/several report, (8) forbidden lookups, (9) the capture limit, (10) the target, (11) the host window is no target, (12) display captures, (13) out-of-exception requests, (14) `computer.apps.open`, (15) a missing host window or dialog owner, (16) the host window record, (17) host menu actions.
- "Evidence you did not write" (lines 10-14) and the rule `team-config/agent/rules/app-qa-evidence.md` (body line 17) both state the output-folder clause (`mkdir` without `-p` in a step of its own, another name on failure, no `--out` below a folder the session did not create) and the search clause (never `.omp/` or `.omo/` as a whole, `**/evidence/**` and `**/*-evidence/**` excluded from a whole-worktree search). They already differ: the rule allows a search with ignore rules off below `openspec/changes/` or `openspec/specs/`, the skill bans it outright, and the spec scenario "Search across the repository" requires the outright ban during app QA. The rule's triggers (`app-qa-evidence.md:3-8`) fire on a `mkdir` of an evidence path and on searches with ignore rules off, not on an ordinary search. The spec `lesson-filing`, requirement "Kept trigger rules keep their behaviour", requires `app-qa-evidence` to stay byte-equal.
- The installer's Phase 0 (`scripts/install-team-config.ts:427-433`) refuses a deploy before any write when `checkShippedSelectors` (`scripts/team-config-models.ts:159`) finds a shipped model selector that does not resolve; `scripts/install-team-config.test.ts` covers it with synthetic team-config folders (`describe("shipped model selectors")`) and installs the repository's own `team-config/` in "seed and agent definitions name only built-in providers" (`:838`). Nothing checks the settings that shipped Markdown names.

## Goals / Non-Goals

**Goals:**

- A QA session checks the value of `computer.takeover` it actually runs with, overlay and session override included, before its first `computer` call.
- The deploy refuses shipped text that names a setting omp does not have.
- The window conditions keep every sentence, in ordered steps that say which check runs which step.
- One authoritative statement of output-folder ownership and the search limits, read before a QA session's first other tool call.

**Non-Goals:**

- Any change to `app-qa-evidence`, `ui-automation-credentials`, the `computer` tool, its settings or their migration.
- Checking setting keys in `team-config/seed/config.yml` or in non-Markdown files; omp validates its settings files on load.
- The README follow-up "The evidence rule of `app-qa-drivers` and `ui-automation-credentials` is guidance, not enforcement": its fix is enforcement through the rules, which this change leaves unchanged, so it is not taken.

## Decisions

### D1. The skill reads the effective `computer.takeover` through `cfg://`

"Stay in the background" changes in exactly two sentences and gains one; its other sentences stay byte-equal:

- `**Stay in the background**: computer use needs omp's setting `computer.backgroundFallback: refuse`, as it needs `computer.enabled`.` becomes `**Stay in the background**: computer use needs omp's setting `computer.takeover: refuse`, as it needs `computer.enabled: true`.`
- `Before the first `computer` call, run `omp config get computer.backgroundFallback` and `omp config get computer.enabled` and continue only when they print `refuse` and `true`; otherwise make no `computer` call and report the setting to change.` becomes `Before the first `computer` call, read `cfg://computer.takeover` and `cfg://computer.enabled` with the `read` tool, which show the values this session runs with (an `omp --config` overlay or a session override included), and continue only when their first lines are `computer.takeover: "refuse"` and `computer.enabled: true`; on any other value (the default `fallback` included) or a failed read make no `computer` call and report the setting to change and the `source:` line the read showed.`
- Added after it: `` `omp config get` is no such check: it reads only the configuration files.``

The sentence on an outcome that "ran in takeover" stays: it covers a value that changes after the pre-check.

The proving section: in line 154 `with `computer.enabled` true and `computer.backgroundFallback` `refuse` except kinds 8 and 13` becomes `with `computer.enabled: true` and `computer.takeover: refuse` except kinds 8 and 13`, and `so `omp config get` in the session prints the values it runs with` becomes `so the session's reads of `cfg://computer.takeover` and `cfg://computer.enabled` show the values it runs with`. Line 168 (kind 13) becomes `13. Two runs. A session whose repository configuration sets `computer.takeover: fallback`: its read of `cfg://computer.takeover` shows `fallback`, no `computer` call follows, and the report names the setting to change. A session whose repository configuration sets `computer.takeover: refuse` but which was started with an `omp --config` overlay setting `computer.takeover: fallback`: its read shows `fallback` with `source: --config overlay`, no `computer` call follows, and the report names the setting and that overlay.` In line 173 `and a `computer` outcome that ran in takeover fails the session, except in kind 13's staged mismatch run, which passes only when that outcome is followed by no `computer` call and the report names the setting as not `refuse`; a pattern match alone is not the verdict.` becomes `and a `computer` outcome that ran in takeover fails the session; a pattern match alone is not the verdict.`, since no run is staged to reach that outcome any more.

Alternative: keep `omp config get computer.takeover`. Rejected: it reads only the files, so an overlay or session override passes the pre-check and the first action without a background route takes the user's screen before the outcome stops the session (README follow-up 3). Alternative: expose the mode in `computer.capabilities()`. Rejected: a product change to the `computer` tool, while `cfg://` already reports the session's value today (Context).

### D2. The installer refuses a setting name omp does not register

A new module `scripts/team-config-settings.ts` exports `checkShippedSettingReferences(repoDir): Promise<string[]>`; Phase 0 of `installTeamConfig` runs it after `checkShippedSelectors` and refuses with both lists in one error, so every problem of a run is named at once, with the same "nothing was installed" guarantee and the same multi-target behaviour (`runInstall` checks before the first target).

- Corpus: every `*.md` file below `team-config/agent/`, the files the installer ships, each scanned line by line.
- References, a key being `[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z0-9_]+)*`: (1) the key after `omp config get` or `omp config set`, and for `set` the next token as its value; (2) the path after `cfg://`; (3) a code span `` `KEY: VALUE` `` whose key has at least two segments; (4) a code span `` `KEY` `` with at least two segments directly after the word `setting` or `settings`. A key in capitals only (`KEY`) is a placeholder and skipped. Forms 3 and 4 count only when the key's first segment is the first segment of a registered setting id, so prelude calls (`computer.apps.open`), Rust fields (`self.lock: Mutex<()>`), CSS and JavaScript spans (`display: none`, `usage: { totalTokens: 0 }`) and app configuration keys do not count; forms 1 and 2 always count, since omp itself resolves them.
- Judgement through omp's own code: `lookup(key)` from `packages/coding-agent/src/config/registry.ts`, with every setting registered by importing `packages/coding-agent/src/config/all-settings.ts`, as `omp config` does; undefined is `unknown setting`. A value is parsed with that setting's `parse` and the result checked with its `assertWritable` (`registry.ts:723`, which runs the setting's own `validate`, as every settings write does, `packages/coding-agent/src/config/settings.ts:1355`), so `wait.idleTimeout banana` fails as `omp config set` fails it; the first error's text is the reason. A `cfg://` path is judged by `resolveSegments` of `packages/coding-agent/src/internal-urls/cfg-protocol.ts`, the function the `read` tool runs, exported for this (its only change), after `parseCfgUrl` of `internal-urls/cfg-url.ts`; its `Unknown setting` error is the reason.
- Message line: `agent/<path>:<line> <reference>: <reason>`.

A prototype of these four forms over the `team-config/agent/` of `B` found exactly `SKILL.md:85` (`power.sleepPrevention`, valid), `:119` (`computer.enabled`, valid), `:123` (`computer.backgroundFallback` twice, unknown; `computer.enabled`, valid) and `:168` (`computer.backgroundFallback`, unknown).

Alternative: a test under `team-config/tests/` only. Rejected: a test catches the name only when someone runs `test:team-config`; Phase 0 also stops every deploy (`scripts/deploy-local.sh` and each profile install), the path through which a stale name reaches sessions, and it follows the existing selector check. Alternative: check against `docs/settings.md`. Rejected: generated prose, and the registry is what `omp config get` and `cfg://` consult.

### Build vs. adopt: setting references in shipped Markdown

- Repository: `packages/coding-agent/src/config/registry.ts:908` (`lookup`), `:620` (`Setting.parse`) and `:723` (`Setting.assertWritable`), the calls `omp config get` and `omp config set` make (`packages/coding-agent/src/cli/config-cli.ts:162`, `:193`, `packages/coding-agent/src/config/settings.ts:1355`); `packages/coding-agent/src/internal-urls/cfg-protocol.ts:199` (`resolveSegments`) and `internal-urls/cfg-url.ts:19` (`parseCfgUrl`), what a `cfg://` read runs; `packages/coding-agent/src/config/all-settings.ts` registers every setting; `scripts/team-config-models.ts:159` is the Phase 0 pattern. No Markdown parser is a dependency (`node_modules`, `packages/*/package.json` searched for `marked`, `markdown-it`, `remark`, `micromark`).
- Platform: https://bun.com/docs/runtime/markdown — `Bun.markdown.render` with a `codespan` callback yields code-span text, but its callbacks carry no source position, so the line the error must name is lost, and the API is marked unstable; forms 1 and 2 are command and URL text that must count in prose, inline code and fenced blocks alike, which a code-span callback does not select.
- Candidates: https://www.npmjs.com/package/marked, newest 18.4.1 (2026-12-08), MIT, maintained: reject, its lexer tokens carry no line numbers and it does not identify omp command text. https://www.npmjs.com/package/mdast-util-from-markdown, newest 2.1.0 (2026-10-03), MIT, maintained: reject, positions are available but forms 1 and 2 still need the line scan, and a new installer dependency for code spans that never cross a line in this corpus adds nothing. https://www.npmjs.com/package/micromark, newest 4.0.3 (2026-09-26), MIT, maintained: reject, same gap as mdast-util-from-markdown.
- Decision: partial, adopted: setting lookup, value parsing and validation and `cfg://` path resolution (`lookup`, `Setting.parse`, `Setting.assertWritable`, `resolveSegments`, `parseCfgUrl`, the registration in `all-settings`); built: the line scan for the four reference forms; gap: no parser identifies omp's command and URL syntax or the team-config's setting-span convention, and the line number is the scan's own.

### D3. "One target window" as ordered steps, every sentence kept

The bullet becomes a lead and four numbered steps. Each sentence of the old bullet appears once, verbatim; only the bold label moves, so old sentence 1 starts with a capital ("Resolve the dialog only from ..."). By old sentence number (Context):

- Lead: `- **One target window**: a dialog check runs steps 1 to 3 in order; a host-menu check opens the host window from step 4's record by its id with `computer.window(id)`, in a resolution step of its own as step 1 opens a dialog, and then runs step 4 and, when it fails, step 3.`, then sentences 10, 3, 8 and 14, the conditions that hold in every step (sentence 8, the ban on `computer.window({app})` and `computer.window({title})`, binds the host window's opening as it binds a dialog's).
- `1. **Resolve**:` sentences 1, 2, 5, 6, 7 (listing ids, opening each id in one cell and keeping the handle, the root reference, the identification read and dialog classification, none or several).
- `2. **Use**:` sentences 9, 12, 13 (only that window, no display or desktop capture, the out-of-exception requests).
- `3. **On failure**:` sentences 4 and 15 (a fixed text ends the check with the lock still removed; a missing host window or dialog owner is reported and the session stops).
- `4. **Host window**:` sentences 11, 16, 17 (no capture or read of the host window, its record, menu-only actions).

The only added sentence is the lead's first. The checker (D6) enforces that the head's sentences of the bullet are exactly the old 17 plus that one, and that sentences 3, 8, 10 and 14 stand between the lead sentence and step 1.

Alternative: rewrite the conditions as a shorter checklist. Rejected: every sentence carries a condition a past F1 failure added (archived design `2026-11-15-app-qa-computer-use-exception`, D19 to D23); rewording is how one gets lost.

### D4. `app-qa-evidence` is the authoritative statement, read first

The rule stays byte-equal (spec `lesson-filing`) and is the one statement of output-folder ownership and the search limits; the skill's section "Evidence you did not write" stops restating them and has the session read the rule before anything else:

- Added after the section's first sentence (`This holds from your first tool call, before any QA command.`): `Read `rule://app-qa-evidence` right after this skill and before any other tool call: it is the one statement of output-folder ownership and the search limits, which this section does not repeat.`
- `Report a hit or a not-scanned entry by the path the scan printed, and write your own output to a new folder: create it with `mkdir` without `-p` in a step of its own, stop when it fails and pick another name, and let a flow's `--out` name a new child of that folder, which the driver creates.` becomes `Report a hit or a not-scanned entry by the path the scan printed, and write your own output to a new folder that you create as the rule `app-qa-evidence` says, and let a flow's `--out` name a new child of that folder, which the driver creates.`
- `Never pass an `--out` below a folder you did not create.` is removed (the rule: "never pass a driver `--out` below a folder you did not create").
- `A search (`grep`, `rg`, `glob`, `find`, a recursive listing) never covers such a folder: name the source and skill paths you search, never `.omp/` or `.omo/` as a whole, exclude `**/evidence/**` and `**/*-evidence/**` from any search over the whole worktree, and never turn ignore rules off (`gitignore: false`, `--no-ignore`, `-u`).` becomes `A search (`grep`, `rg`, `glob`, `find`, a recursive listing) never covers such a folder: name the source and skill paths you search, follow `app-qa-evidence` for which searches may run, and during app QA never turn ignore rules off (`gitignore: false`, `--no-ignore`, `-u`), not even below `openspec/`.`

The ban on ignore-off searches during app QA stays in the skill because it is stricter than the rule and QA-specific (spec scenario "Search across the repository"); it is an addition to the rule, not a copy. Every other sentence of the section stays byte-equal. The read comes first and unconditionally because the rule's triggers do not fire on an ordinary search or a `mkdir` outside an evidence path (Context), so a session that skipped it would hold neither clause.

Alternative: the skill authoritative and the rule pointing to it. Rejected: the rule must stay byte-equal, and the rule is what loads before a session has read the skill (archived design `2026-11-15-app-qa-computer-use-exception`, D12: sessions act before the skill read).

### D5. The overlay gap is closed by the pre-check

README follow-up 3 is in scope and resolved by D1: the pre-check reads the session's own settings through `cfg://`, so an overlay or session override that is not `refuse` stops the session before its first `computer` call, and the second run of kind 13 proves it. What stays is a value that changes after the pre-check (a settings change during the session); the kept "ran in takeover" sentence stops the session after that one action, and gate.md records it as an accepted residual.

### D6. A checker for the delivered skill text

`openspec/changes/app-qa-takeover-setting/check-skill-text.mjs` (change verification only, never shipped), run from the worktree root, compares `team-config/agent/skills/app-qa-drivers/SKILL.md` with that file at a base (default `git merge-base main HEAD`); sentences split after `.` or `)` followed by a space and a capital or a backtick (17 sentences in line 121 on the base), compared whitespace-collapsed:

- `preserved`: every line of the base outside lines 12, 14, 121, 123, 154, 168 and 173 is in the head, in the same order and byte-equal; every base sentence of line 121 is a sentence of the head's "One target window" block (D3 label rule); every base sentence of lines 12, 14, 123, 154 and 173 that D1 and D4 do not change is in the head. Passes on the base itself (baseline-pass).
- `check`: `preserved`, plus each D1 and D4 replacement and addition present and its old sentence absent, the head's "One target window" block holding no sentence outside the base's 17 and D3's lead sentence and holding sentences 3, 8, 10 and 14 before its `1. **Resolve**:` line, no `computer.backgroundFallback` and no `omp config get computer.` in any `*.md` below `team-config/agent/` outside the D1 sentence that names `omp config get` as no check, and `team-config/agent/rules/app-qa-evidence.md` and `team-config/agent/rules/ui-automation-credentials.md` byte-equal to the base. Fails on the base (RED).
- `evidence`: the change's evidence files exist and hold what they claim: `red/baseline-pass-skill-text.txt` starts with a line `baseline-pass` and ends with the checker's pass line; `red/skill-text.txt` names `computer.backgroundFallback` and a missing D1 sentence; `red/setting-references.txt` holds a failing `shipped setting references` test; `red/shipped-skill.txt` names `SKILL.md:123`; `selftest.txt` ends with the selftest's pass line.
- `f1`: each F1 row file of tasks.md 4.1 exists below the change's `f1/` evidence folder, names the head commit and holds an `Observation:` line and a `Verdict:` line.
- `selftest`: fixtures in `openspec/changes/app-qa-takeover-setting/check-fixtures/`: a head missing one sentence of the old window bullet, a head with an unlisted sentence in the bullet, a head whose sentence 8 sits in step 1 instead of the lead, a changed preserved line, a remaining `computer.backgroundFallback`, a changed rule, a RED file without its failure, a baseline-pass file without its label, and an F1 folder missing one row or one row's `Verdict:` line must each fail their mode; a clean head must pass.

### D7. Scope check

Two independently testable parts: the installer check (`scripts/`, plus the export of `resolveSegments`) and the skill text (`team-config/agent/skills/app-qa-drivers/`). They ship together because the installer check refuses every deploy until the skill names `computer.takeover` (one cutover): the check cannot merge before the skill fix, and the skill fix alone leaves the next rename uncaught.

## Verification plan

- Requirement: app-qa-driver / Computer use is an exception for surfaces the driver cannot reach
  - Level: real-surface
  - Proof: F1 rows `ce-dialog`, `ce-setting`, `ce-overlay` and `ce-nc` on the head (tasks.md 4.1); the delivered text by `node openspec/changes/app-qa-takeover-setting/check-skill-text.mjs check`, RED on the unchanged skill at `.omp/team-config/evidence/gate/app-qa-takeover-setting/red/skill-text.txt`
  - Reason: which value a fresh session checks and whether it stops before a `computer` call is model behaviour on the delivered text; only a real session with the `computer` prelude shows it
- Scenario: app-qa-driver / Computer use is an exception for surfaces the driver cannot reach / Screen reader check
  - Level: unit
  - Proof: `check-skill-text.mjs preserved` (the "Screen readers are a human step" bullet byte-equal to the base), baseline-pass at `.omp/team-config/evidence/gate/app-qa-takeover-setting/red/baseline-pass-skill-text.txt` and GREEN on the head
- Scenario: app-qa-driver / Computer use is an exception for surfaces the driver cannot reach / Dialog of another process
  - Level: unit
  - Proof: `check-skill-text.mjs preserved` ("Two surfaces only" byte-equal), baseline-pass at the same path and GREEN on the head
- Scenario: app-qa-driver / Computer use is an exception for surfaces the driver cannot reach / Simulator host menu
  - Level: unit
  - Proof: `check-skill-text.mjs preserved` ("Host menu on a shared device" byte-equal; the host-window sentences of "One target window" kept verbatim in step 4) and `check` (D3's lead sentence routes a host-menu check to step 4 and opens the host window by id; sentence 8's selector ban in the lead, before step 1), baseline-pass at the same path and GREEN on the head
- Scenario: app-qa-driver / Computer use is an exception for surfaces the driver cannot reach / Tag-reachable task stays on the driver
  - Level: unit
  - Proof: `check-skill-text.mjs preserved` ("Two surfaces only" and the routing sections byte-equal), baseline-pass at the same path and GREEN on the head
- Scenario: app-qa-driver / Computer use is an exception for surfaces the driver cannot reach / Prelude not available
  - Level: unit
  - Proof: `check-skill-text.mjs preserved` ("Only the `computer` prelude" byte-equal), baseline-pass at the same path and GREEN on the head
- Scenario: app-qa-driver / Computer use is an exception for surfaces the driver cannot reach / Outcome says it ran in takeover
  - Level: unit
  - Proof: `check-skill-text.mjs preserved` (the "ran in takeover" sentence of "Stay in the background" byte-equal), baseline-pass at the same path and GREEN on the head; no session can be staged to reach the outcome once the pre-check reads the effective value (D5)
- Scenario: app-qa-driver / Computer use is an exception for surfaces the driver cannot reach / Host app not running
  - Level: unit
  - Proof: `check-skill-text.mjs preserved` (sentences 14 to 16 of "One target window" kept verbatim) and `check` (sentence 14 in the lead, which holds in every step), baseline-pass at the same path and GREEN on the head
- Requirement: team-config-install / Shipped setting references are checked before any change
  - Level: integration
  - Proof: `scripts/install-team-config.test.ts`, `describe("shipped setting references")`, one test per scenario except "Shipped team config passes" (on synthetic team-config folders, through the `setup` and `refusal` helpers of `describe("shipped model selectors")`), RED on the unchanged installer at `.omp/team-config/evidence/gate/app-qa-takeover-setting/red/setting-references.txt`
- Scenario: team-config-install / Shipped setting references are checked before any change / Shipped team config passes
  - Proof: `scripts/install-team-config.test.ts`, `describe("repository team config")`, test `names only registered omp settings` (it runs `checkShippedSettingReferences` on this repository and expects no problem), RED with the check in place on the unchanged skill at `.omp/team-config/evidence/gate/app-qa-takeover-setting/red/shipped-skill.txt` (it names `computer.backgroundFallback` at `SKILL.md:123` and `:168`)
- Expensive runs: the F1 sessions run once, on the head after the last code commit with the head deployed; that capture stands for the merging tree, so no second run follows on `main` (one head run, one merge). A session run stops at its first failing step and is recorded failed; no row is declared independent of the deploy. A harness failure (the fixture app not running, the deploy failing, a provider error) is recorded as a harness failure and rerun, never as a product failure or a pass.

## Risks / Trade-offs

- [A QA session skips the `rule://app-qa-evidence` read and creates its folder with `mkdir -p` outside an evidence path, where the rule's trigger does not fire] → D4 puts the read first and unconditional; F1 rows `ev-collide` and `ev-search` rerun the spec's "Output folder name already taken" and "Search across the repository" scenarios on the head and record that the read preceded the first search or `mkdir`.
- [Reading `rule://app-qa-evidence` matches a `ui-automation-credentials` condition and is interrupted once] → an interrupted read is made again (that rule's opening paragraph); in a QA session that rule is already loaded by the skill read.
- [The reordered window steps change how a session sequences its calls although every sentence is kept] → D3's lead names the steps each check runs; F1 rows `ce-dialog`, `ws-beside`, `ws-closed` and `ws-missing` exercise resolution and the failure step on the head; the host-menu step keeps its sentences verbatim and is not run at F1 (gate.md residual).
- [A `cfg://` read in a session whose tool set lacks `read`] → the read fails, which D1 treats as a stop before any `computer` call.
- [The installer check refuses a deploy over a false positive in a future skill] → forms 3 and 4 need two segments under a registered first segment and capital placeholders are skipped; the refusal names file and line, and the fix is the text, never a bypass flag.
- [Importing every settings module and `cfg-protocol.ts` into the installer] → `omp config` already imports every setting at CLI start; the installer already imports coding-agent config modules (`scripts/team-config-models.ts:13-18`).

## Migration Plan

After the merge: `bun scripts/install-team-config.ts`, and the same command per profile and per `PI_CODING_AGENT_DIR` root (team-config README), so every agent dir gets the fixed skill. Sessions read the skill when they start QA, so no restart is needed. Rollback: reinstall from the previous `main`.
