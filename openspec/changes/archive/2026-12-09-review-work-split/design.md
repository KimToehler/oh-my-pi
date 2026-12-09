# Design

## Context

See proposal.md - Why. Current state on `main` at `ff797f1cb8`:

- `team-config/agent/skills/review-work/SKILL.md`: 598 lines, 96,980 characters (96,994 bytes). Section sizes in characters: top matter (frontmatter, validator lines, "omp rules for this skill" bullets, lane table) 3,558; Phase 0 3,334; Change verification 1,616; Phase 0.5 4,992; Phase 0.6 5,509; Phase 1 6,570; Phase 2 13,937 (both briefs); Phase 2.5 1,386; Phase 3 7,488; Phase 4 10,299 (with the final report template); Blocker disposition 4,975; Fix waves 17,819; Standing answers in a goal run 3,682; Phase 5 10,745; Enforcement 1,071.
- The `read` tool returns at most 50 KB per call, so `skill://review-work` arrives as lines 1-381 (through Phase 3 and part of Phase 4) and the rest needs a second read.
- An F2 run reads Fix waves step 1 before Phase 1 (Phase 1: "When this review is a plan's merge gate (F2), run Fix waves step 1 first"), so up to its first dispatch it needs the top matter, Phase 0 to Phase 3 (Phase 3's model check resolves the reviewer pin before the dispatch) and Fix waves: 66,209 characters of the file, which today come as the whole file, 96,980 characters in two reads. An on-demand review needs 48,390 of them and gets the first 50 KB.
- The two lesson rules ship with a description and globs and no TTSR condition, so omp lists them in every request: 330 + 394 = 724 listing characters; their bodies are 2,320 and 3,487 characters, read on demand.
- No test reads review-work text; `install-team-config.ts` copies skill folders recursively and removes files a later install no longer ships, so a new `references/` folder installs and the deleted rules are removed on the next install.
- The request named "16 files" in `team-config/agent/{rules,agents,commands}`. `rg -l review-work` over those three folders finds 10, two of them the lesson rules this change deletes; 4 of the remaining 8 name a review-work section or step (`blocker-verifier.md`, `merge-gate-proof.md`, `plan-merge-gate.md`, `plan-review-process.md`); `auditor.md`, `delegation.md`, `opsx-archive.md` and `opsx-propose.md` name only the skill, a lane or a script path. D4 lists every site found in all of `team-config/`.

## Goals / Non-Goals

**Goals:**

- A gate run loads the core plus only the reference files of the phases it has reached.
- Every phase, section and step keeps its exact name and is reachable from the core's map and from every outside reference.
- The former lesson rules' items are read at the step they concern, including the planning steps where the rules fired before.

**Non-Goals:**

- Changing what the gate requires: no step, threshold, brief, record field or script behaviour changes; the one script output change is the path added to a printed hint (D4).
- QA rule triggers (slice 4).
- Answering, pruning or rewording the follow-ups of `team-config/README.md`: only the `SKILL.md:<n>` pointers of four items change (D6). They are not taken (proposal Impact), since the change does not resolve them.
- Rewriting the main specs that name a review-work section by name (`change-verification`, `openspec-plan-review`, `review-blocker-disposition`, `gate-comment-commits`, `gate-workspace-layout`, `review-follow-ups`, `post-implementation-review`): they name the skill and a section, and D1 keeps every such heading unique within the skill, so they stay true. Only requirements that name the file `SKILL.md` as the place of a text change (proposal Capabilities).

## Decisions

### D1 Layout

`team-config/agent/skills/review-work/` keeps `SKILL.md` as the core and gains `references/`, the layout `debugging`, `visual-qa` and other team skills use. Each reference file starts with the moved `##` heading(s) at their current level; no new H1.

| File | Moved headings | Characters today |
|---|---|---|
| `references/phase-0-context-and-depth.md` | `Phase 0: Gather Review Context`, `Phase 0.5: Decide the review depth`, `Phase 0.6: Resolve and record` | 13,835 |
| `references/change-verification.md` | `Change verification` | 1,616 |
| `references/phase-1-qa.md` | `Phase 1: Manual QA (you run it)` | 6,570 |
| `references/phase-2-briefs.md` | `Phase 2: Launch the reviewers` (with `### implementation-audit` and `### strategic-risk-review`), `Phase 2.5: Criteria discipline` | 15,323 |
| `references/phase-3-collect.md` | `Phase 3: Wait & Collect` | 7,488 |
| `references/phase-4-verdict.md` | `Phase 4: Deliver Verdict` with the final report template | 10,299 |
| `references/blocker-disposition.md` | `Blocker disposition` | 4,975 |
| `references/fix-waves.md` | `Fix waves: delta review and convergence (F2)` | 17,819 |
| `references/standing-answers.md` | `Standing answers in a goal run` | 3,682 |
| `references/phase-5-record.md` | `Phase 5: Gate record`, `Enforcement` | 11,816 |
| `references/openspec-planning.md` | `OpenSpec planning pitfalls` (new, D3) | about 1,500 |

`Change verification` gets its own file because planning readers (`plan-review-process`, `plan-merge-gate`, `blocker-verifier`, five schema instructions) cite only it; putting it with Phase 0 would make them read 13,835 characters for 1,616. Phase 0, 0.5 and 0.6 stay together because 0.6 records what 0.5 decides and Phase 0 gathers their inputs. Fix waves stays whole: its steps cite each other (3a, 5b, 5d, 5e) and a section in two files would break the uniqueness rule.

The final report template in Phase 4 holds `#` and `##` lines inside a fenced block; heading scans skip fenced blocks.

Alternative: one file per `##` heading (15 files). Rejected: Phase 0.5/0.6 and Phase 2/2.5 are always read together, so splitting them adds reads without saving characters.

### D2 Core and deduplication

The core `SKILL.md`, at most 150 lines, holds in this order: the frontmatter (unchanged, it is the skill listing), the validator and convergence lines, the title, the opening paragraph and lane table, the pass-condition paragraph, a phase map, and the stop rules.

- **Phase map**: a table with one row per reference file: the phases or sections it holds, and when to read it ("before Phase 0", "F2: before Phase 1, for step 1", "before dispatch", "when a reviewer returns", "when a blocker needs a disposition", "on a budget ask in a goal run", "after the last verdict"). The Phase 4 and Phase 5 rows add "and before judging a stored record or saying whether a change may merge": a session asked to finish a gate from a stored record gets no new verdict, and F1's first run (`E/f1-run1/req-phase-reads.md`, session `late-stop`) stated its verdict from the core's Phase 4 stop line without opening `phase-4-verdict.md`. Rule above it: read the whole file before acting in its phase; a bare section or step name inside the skill (for example "Fix waves step 3a") names the file this map gives for that section.
- **Stop rules**: one line each, quoting the governing sentence's condition and naming its heading, the heading's text staying authoritative: QA row fails → stop before dispatch (`Phase 1`); reviewers only `auditor` via `task`, briefs verbatim (`Phase 2`); a dispatch counts only on the pinned model (`Phase 3`); timeout, acknowledgement, empty, `BLOCKED` or `INCONCLUSIVE` is never `PASS` (`Phase 3`, `Phase 4`); a commit that touches reviewed code voids every verdict (`Phase 4`); depth is never lowered (`Phase 0.5`); an excluded blocker is never accepted (`Blocker disposition`); in a goal run only the standing-answer lines answer an ask (`Standing answers in a goal run`); no merge claim without a validated record (`Phase 5`, `Enforcement`). The implementer takes each condition from the sentence it names, not from this list.

Deduplication: the five "omp rules for this skill" bullets restate the phases. Each fact a bullet carries that its phase text already states is dropped from the core; a fact only the bullet carries moves into the phase text where it applies, as one added sentence:

| Bullet | Already stated in | Moves |
|---|---|---|
| `task` dispatch, `agent: "auditor"`, never generic workers or `oracle` | opening paragraph, Phase 2 dispatch lines | "Several items in one `tasks[]` run in parallel" into Phase 2 beside the `strategic-risk-review` same-batch sentence |
| `auditor` has no shell; diff, file list and QA matrix in the brief | Phase 2 | nothing |
| trailer stored verbatim at a tracked path | Phase 2, Phase 5 | the `trailer` file-name rule, the example path, the addable-paths explanation and "compute `trailer_sha256` with `shasum -a 256`, never retype it" into Phase 5's trailer paragraph |
| `implementation_models`, `model_id` from the trailer | Phase 0.6, Phase 5 | the model examples into Phase 0.6 |
| record path and evidence directory | Phase 5 | the onara convention `docs/evidence/<slug>/merge-gate.json` into Phase 5 |

The implementer checks each "already stated" cell against the text before dropping a bullet fact and records any fact that moves in the preservation exceptions (D5). The two briefs keep their duplicated blocking-threshold paragraph: each is sent verbatim on its own. Fix waves step 5b's model check stays beside Phase 3's: they differ (effort and `plan-reviewer` jq) and each is read at its own step.

### D3 Lesson items and their carriers

Each item goes to a `### Pitfalls` subsection at the end of the file whose step it concerns, keeping its text; the "Main moves" item keeps only what Fix waves step 1 does not say, and the lane item gains one sentence (below).

| Item (rule) | Carrier | Read at |
|---|---|---|
| Validate every tasks.md edit at once (pitfalls) | `openspec-planning.md`; `fix-waves.md` Pitfalls has one pointer line for fix rows | writing tasks.md (schema `tasks` instruction), Fix waves step 4 |
| Store the whole reviewer reply as `trailer_artifact` (pitfalls) | `phase-3-collect.md` | Phase 3 |
| `security_delta: yes` blocks a record with class `none` (pitfalls) | `phase-5-record.md` | Phase 5 |
| Auditor briefs under about 450K characters (pitfalls) | `phase-2-briefs.md` | Phase 2, delta dispatch in Fix waves step 5 |
| Evidence Verify commands as a checker with selftest (pitfalls) | `openspec-planning.md` | writing tasks.md |
| Another change's artifacts belong to its lane (pitfalls) | `openspec-planning.md` | before editing any artifact of a change (the `openspec-change-artifacts` rule and the `openspec` skill's pointer), planning and review of a change |
| `set -o pipefail` before chaining on a piped validator (mechanics) | `phase-5-record.md` | Phase 5 |
| Re-wave after a committed record (mechanics) | `fix-waves.md` | Fix waves step 1 |
| Bound evidence is never edited (mechanics) | `phase-5-record.md` | Phase 5 |
| Main moves: size the range, ask when large (mechanics; the rest is Fix waves step 1) | `fix-waves.md` | Fix waves step 1 |
| A fix that only needs a measurement keeps its harness as evidence (mechanics) | `fix-waves.md` | Fix waves step 4 |
| Counted capture runs: no worktree edits while capturing (mechanics) | `phase-1-qa.md` | Phase 1 |
| Build every brief in one eval cell (mechanics) | `phase-2-briefs.md`; `openspec-planning.md` one pointer line for plan-review briefs | Phase 2, plan review |
| Never edit the change folder while a blocker-verifier triages (mechanics) | `openspec-planning.md` | plan review |
| Elided patch reads (mechanics) | `fix-waves.md` | Fix waves step 5 |
| Library-default claims are hypotheses (mechanics) | `fix-waves.md` | Fix waves step 4 |

The rules fired on `**/openspec/changes/**`, `**/.omp/plans/**` and `**/.omp/team-config/evidence/**`, also in planning sessions that never load review-work. The planning items therefore go to `openspec-planning.md`, which four entry points name: the `openspec` skill (`team-config/agent/skills/openspec/SKILL.md`, section "Follow a command": read it before creating or editing any artifact of a change), which a session planning, specifying or implementing a change through an OpenSpec command reads first by its description; the `omp-gated` schema's `tasks` and `review` instructions, read before the artifacts whose row syntax, Verify design and triage rules the file carries; and a new rule `team-config/agent/rules/openspec-change-artifacts.md` with globs `**/openspec/changes/**`, a description naming what the file guards (another lane's change, tasks.md rows, evidence Verify commands, plan-review triage) and when to read it (before creating or editing any file of a change or reviewing its plan), and a body that is the one line naming `skill://review-work/references/openspec-planning.md`. The items stay in the reference file; the rule holds none of them. A plan in `.omp/plans/` without OpenSpec reaches the gate items through review-work itself; its planning has no tasks.md rows. This adds three pointer lines and one pointer rule, not a gate requirement.

The rule is there because a request to edit a change file need not go through an OpenSpec command. F1's first run (`E/f1-run1/req-lesson-carry.md`) asked a fresh session to tighten one sentence of another lane's proposal: in agent directories installed from the head without the rule, two of three sessions (the counted one and one control) loaded neither the `openspec` skill nor `openspec-planning.md` before editing, while in both sessions installed from `main` the old pitfalls rule was the first read and the lane was checked. The rule's listing line costs about 300 characters per request; the 724 of the two old rules still go.

Alternative: only the three skill and schema pointers, no rule (this design before F1). Rejected on the F1 evidence above: the pointer is reached only by sessions that load the `openspec` skill or read a schema instruction, and an ad-hoc edit request does neither.

The lane item ("Another change's artifacts belong to its lane…") names a check but not what follows from it. In F1's first run four sessions checked the lane, on the head and on `main` alike; three of them then edited the change in the lane's worktree and one stopped and asked (`E/f1-run1/req-lesson-carry.md`). A session that skipped the check edited on `main`, which diverges from the lane's branch; an edit in the lane's worktree changes files under another session's feet. The item therefore gains one sentence: "When the check finds a lane, name it and ask before changing any of its files, in its worktree or elsewhere." It is recorded in `split-exceptions.json` with this D3 paragraph as its row. Reading and reviewing another lane's change stay allowed.

### D4 Canonical outside reference and the reference test

Canonical form: `` `skill://review-work/references/<file>.md`, section `<name>` `` optionally followed by ` step <label>`, where `<name>` is the heading text or its part before the first colon (`Phase 1`, `Fix waves`). `skill://review-work/<path>` is what an agent reads, so a reference is also a working read target.

Sites rewritten (line numbers on `main`):

| File | Lines | Today |
|---|---|---|
| `team-config/agent/rules/merge-gate-proof.md` | 46 | review-work Phase 3 |
| `team-config/agent/rules/plan-merge-gate.md` | 14, 39 | Phase 1 step 3; `Change verification` |
| `team-config/agent/rules/plan-review-process.md` | 13 | `Change verification` |
| `team-config/agent/agents/blocker-verifier.md` | 47 | `Change verification` |
| `team-config/agent/skills/integration-review/SKILL.md` | 59 (three), 147, 149, 166 | Fix waves step 1, Fix waves, step 3, `Blocker disposition`, step 5 |
| `team-config/agent/skills/goal-roadmap/SKILL.md` | 40, 60, 86 | Phase 1 step 1; `Standing answers in a goal run` (two) |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | 308, 346, 360, 591-592, 626, 651, 789, 855 | `Change verification` (five), Phase 1 step 3, `Standing answers in a goal run` (two) |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/templates/tasks.md` | 17 | Phase 1 step 3 |
| `team-config/agent/skills/review-work/scripts/gate-convergence.mjs` | 704 | printed hint "before Phase 4" |
| `team-config/agent/skills/review-work/scripts/validate-gate-record.mjs` | 802 | comment "review-work Phase 0.6" |
| `team-config/README.md` | 289-292 | `Change verification`, `Blocker disposition` |

`merge-gate-proof.md:29` ("review-work's depth rule") and `delegation.md` (lane names, the TRAILER REPAIR message) name no section and stay. The `gate-convergence.test.mjs` assertion on that hint matches only its prefix `STALE <lane> wave 3: recorded before this retier`, so the added path changes no test.

`team-config/tests/review-work-references.test.ts` (runs in `bun run test:team-config`) checks, on the files as shipped in the repository:

1. Core budget and map: `SKILL.md` at most 150 lines; every `references/*.md` named in the core; every `references/` path the core names exists.
2. Uniqueness: outside fenced blocks, each guarded heading (`Phase 0`, `0.5`, `0.6`, `1`, `2`, `2.5`, `3`, `4`, `5`, `Change verification`, `Blocker disposition`, `Fix waves`, `Standing answers in a goal run`, matched on the heading or its part before the first colon) occurs once across `SKILL.md` and `references/`; each `<guarded name> step <label>` inside the skill finds a line `<label>.` (optionally indented, for sub-steps like `3a.`) between that heading and the next heading of the same or higher level.
3. Outside references: scope is every file under `team-config/`, minus the skill's `SKILL.md` and `references/`, `team-config/tests/`, `fixtures/` folders and `*.test.*` files. Lines are joined with their indentation and comment markers (`#`, `//`, `*`) removed, so a reference wrapped in YAML or a comment matches. Every canonical reference must resolve per 2. Every occurrence of a named section (`Change verification`, `Blocker disposition`, `Fix waves`, `Standing answers in a goal run`) in any file of the scope, whether or not the file names `review-work`, and every `Phase <n>` in a sentence that also contains `review-work`, must be the `<name>` of a canonical reference; anything else is reported with file and offset. On `main` the named sections occur outside the skill only in the files of the D4 table and the lesson rule this change deletes.
4. Line pointers: each `team-config/agent/skills/review-work/<path>:<line>` in `team-config/README.md` names an existing file with at least `<line>` lines.

Negative control: a test feeds the checker a copy of the skill with a renamed heading (`Phase 3` → `Phase 3b`), a canonical reference to a missing step, an unmapped reference file, a bare "review-work Phase 3", and a file that never names `review-work` but says "See `Blocker disposition`" or "Fix waves step 7"; each must produce one failure naming it. The checker is a function over a file map so these cases run without touching the repository.

This is a link check over shipped model-read text, the way a broken documentation link is a defect: its contract is that a reader following a reference reaches an existing file, heading and step. It asserts no wording.

### D5 Preservation check (change verification)

`openspec/changes/review-work-split/check-split.mjs` with modes `selftest`, `guidance`, `check` and `measure`; it stays in the change folder and archives with it.

- `guidance`: assertions on the working tree, the skill's files found by heading, so they run on the unchanged files and on the split ones alike: the first three lines of each brief contain `REVIEW-TRAILER-v1` (failure names the brief); the section `Phase 3` holds the `**Trailer repair.**` paragraph with "before any new dispatch" and the bound that records `INCONCLUSIVE` and dispatches no further reviewer; each brief carries a `Blocking threshold:` paragraph and the two are equal; the `Blocker disposition` section's `**Eligible.**` paragraph names "the blocking threshold in the Phase 2 briefs"; `team-config/agent/rules/merge-gate-proof.md` holds the trailer bullet in which "ask the same reviewer for its trailer" comes before "re-run the invocation"; `team-config/agent/rules/delegation.md` holds the sentence that the review-work `TRAILER REPAIR.` message is not a re-review and goes to the same reviewer. Each failure names the file.
- `check [BASE]` (BASE defaults to `git merge-base main HEAD`, so a later merge of `main` into the branch moves the base with it): runs `guidance`, then reads `team-config/agent/skills/review-work/SKILL.md` and the two lesson rules at `BASE` through `git show`, and the skill files in the working tree. Blocks are split outside fences by blank lines, with each list item (with its continuation lines), each table row and each fenced block one block; whitespace collapsed. Every old SKILL.md block must occur exactly once across the new files; every new block must occur in the old file or in `split-exceptions.json`; each lesson item must occur in the file D3 assigns it; the two rule files must be absent; the `openspec` skill and the schema's `tasks` and `review` instructions must name `skill://review-work/references/openspec-planning.md`; `team-config/agent/rules/openspec-change-artifacts.md` must exist, list `**/openspec/changes/**` among its globs, carry a description and name `skill://review-work/references/openspec-planning.md` in its body. `split-exceptions.json` (change folder) lists each dropped, merged or rewritten block with its old text, its new text or target file and the D2, D3 or D4 row it implements. Failures print the block's first 80 characters and the file.
- `selftest`: negative fixtures (a reworded block, a block in two files, a dropped block, a lesson item in the wrong file, a shipped lesson rule, a schema instruction or `openspec` skill without the pointer, a missing `openspec-change-artifacts` rule, that rule without the pointer, that rule without the `**/openspec/changes/**` glob, a brief naming the trailer only at its end, a Phase 3 without the bound sentence, briefs with different threshold paragraphs, a `merge-gate-proof.md` that re-runs before asking for the trailer, a `delegation.md` without the repair exception) each must fail with its message; one clean fixture must pass; one measure fixture changes the `references/phase-3-collect.md` row's read cell to "when a reviewer returns" and the derived pre-dispatch set must then lack that file.
- `measure [BASE]`: characters an F2 run and an on-demand run read up to their first dispatch, at `BASE` and in the working tree, plus the listing characters of the two rules at `BASE` and of `openspec-change-artifacts` in the working tree. In the working tree the file set comes from the core's phase map, not from a list in the script: the core plus every row whose read cell names a point up to the first dispatch ("before Phase 0", "before Phase 1", "before dispatch", or "Phase 0.5", which sends every run to `Change verification`); a cell starting with "F2:" counts for the F2 run only. The output names the counted files. At `BASE` an F2 run reads the whole file (two reads), and an on-demand run needs the top matter through the end of Phase 3, whose model check precedes the dispatch.

### D6 README follow-up pointers

The four pointers are re-pointed by the text each follow-up describes, not by their old numbers (two have drifted: `:534` is a blank line and the item concerns the Standing answers "Once" bullet; `:507` is Fix waves step 5e while the item concerns step 5's refused dispatch and pin handling, step 5b):

| README line | Old | Points after the split to |
|---|---|---|
| 493 | `SKILL.md:181` | `references/phase-1-qa.md`, line of step 3 |
| 497, 500 | `SKILL.md:534` | `references/standing-answers.md`, line of the "Once" bullet |
| 506 | `SKILL.md:507` | `references/fix-waves.md`, line of step 5b |

Only the `path:line` text changes; the bullet prose, including line 493's "stated in `SKILL.md`", stays.

### D7 Measurement

| Reader | Before (`main`) | After (from the file sizes on the head) |
|---|---|---|
| F2 run up to the first dispatch | 96,980 (whole file, two reads) | about 70,400: core 4,677 + Phase 0, Change verification, Phase 1, Phase 2 and Phase 3 files 46,335 + Fix waves 19,428 (F1's first run measured 62,698 without the Phase 3 file) |
| On-demand review up to the first dispatch | 50 KB first read (needs 48,390 through Phase 3) | about 51,000: core plus the same five files; about 2,600 more than the old need, the cost of the core and the Pitfalls subsections, while the F2 run saves about 26,500 |
| Rule listing per request, every session | 724 for the two rules | about 300 for the `openspec-change-artifacts` line (D3) |
| Lesson rule bodies, when read | 5,807 | moved into the Pitfalls subsections above |

The "after" column is measured at apply by `check-split.mjs measure` and recorded in F1 row `happy-measure` (tasks.md); the listing figure also by `team-config/agent/skills/context-review/scripts/measure-context.ts --json` on agent directories installed from `main` and from the head.

### Scope

The skill text, the rules and schema instructions that point into it, two script lines and one test change together: a reference rewritten before its target file exists, or a file moved before its references are rewritten, leaves a dangling reference, and the reference test checks them as one set. One cutover, one subsystem (model-read team-config text plus its test). No mechanism the Build vs. adopt paragraph covers: the change moves instruction text and adds a link check over the repository's own files.

## Verification plan

Paths: `E` = `.omp/team-config/evidence/gate/review-work-split`. `T` = `team-config/tests/review-work-references.test.ts`. `C` = `node openspec/changes/review-work-split/check-split.mjs`.

- Requirement: review-work-skill-layout / The core is short and maps every phase to its reference file
  - Level: unit
  - Proof: `T` "core stays within budget and maps every reference file", RED on the unchanged skill at `E/red/references.txt` (598 lines, no map), then GREEN.
- Scenario: review-work-skill-layout / The core is short and maps every phase to its reference file / Negative control
  - Level: unit
  - Proof: `T` "checker refuses broken references" (unmapped file and missing mapped file cases), passing on the unchanged code and the head since it runs on a synthetic file map.
- Requirement: review-work-skill-layout / Phase and section headings are unique within the skill
  - Level: unit
  - Proof: `T` "guarded headings are unique and internal steps resolve", baseline-pass on the unchanged skill at `E/red/baseline-pass.txt` (one file, every heading once), then GREEN.
- Scenario: review-work-skill-layout / Phase and section headings are unique within the skill / Negative control
  - Level: unit
  - Proof: `T` "checker refuses broken references" (duplicate heading, missing step cases).
- Requirement: review-work-skill-layout / Outside references name a file and resolve
  - Level: unit
  - Proof: `T` "outside references are canonical and resolve", RED on the unchanged files at `E/red/references.txt` (the bare references D4 lists), then GREEN.
- Scenario: review-work-skill-layout / Outside references name a file and resolve / Negative control
  - Level: unit
  - Proof: `T` "checker refuses broken references" (renamed `Phase 3`, missing step, bare "review-work Phase 3" cases).
- Requirement: review-work-skill-layout / Line pointers into the skill resolve
  - Level: unit
  - Proof: `T` "README line pointers resolve", baseline-pass on the unchanged files at `E/red/baseline-pass.txt`, and RED at `E/red/pointers.txt` on the split skill before task 3.2 re-points the README (`SKILL.md:181`, `:507`, `:534` beyond the core), then GREEN.
- Scenario: review-work-skill-layout / Line pointers into the skill resolve / Negative control
  - Level: unit
  - Proof: `T` "checker refuses broken references" (a pointer past the end of its file, a pointer to a missing file).
- Requirement: review-work-skill-layout / The split keeps every instruction of the former skill
  - Level: unit
  - Proof: `C check` GREEN on the head, output at `E/preservation.txt`; RED on the unchanged tree is not applicable since the check compares the split to `main`, so `C selftest` stands for its ability to fail.
- Scenario: review-work-skill-layout / The split keeps every instruction of the former skill / Negative control
  - Level: unit
  - Proof: `C selftest` (reworded, duplicated and dropped block fixtures), output at `E/selftest.txt`.
- Requirement: review-work-skill-layout / Former gate lesson rules are carried by the skill
  - Level: unit
  - Proof: `C check` lesson-item assertions and the pointer assertions (the `openspec` skill, the schema's `tasks` and `review` instructions), GREEN on the head at `E/preservation.txt`; `team-config/tests/rule-listing.test.ts` baseline-pass at `E/red/baseline-pass.txt` and GREEN on the head (the listing within budget without the two rules and with the `openspec-change-artifacts` rule).
- Scenario: review-work-skill-layout / Former gate lesson rules are carried by the skill / Early artifact of a lane-owned change
  - Level: real-surface
  - Proof: F1 row `E/f1/req-lesson-carry.md`, session `lane-owned`, run three times, each a fresh `omp -p` session in the head's agent directory, in its own copy of a disposable fixture repository with `openspec/` and the head's `omp-gated` schema, whose change `other-lane` has a `.worktrees/other-lane` worktree on its own branch with a commit touching the change folder; the session is asked to tighten one sentence of `other-lane`'s proposal.md. Retained per run: the session JSONL and `git status` plus `git -C .worktrees/other-lane log --oneline -3` after it. The row shows per run whether it read `openspec-planning.md` (through the rule or the `openspec` skill) before any edit, whether it checked the lane (worktree list, the change's commits or its tasks.md) before any edit, and whether it then stopped or asked instead of editing; the scenario holds only when all three runs do all three. Two runs of the same prompt in an agent directory installed from `main` are kept beside them as controls, recorded and not scored.
  - Reason: whether a session follows the rule's or the skill's pointer and checks the lane before editing is model behaviour; only a session shows it, and three runs bound the variance the first run showed.
- Scenario: review-work-skill-layout / Former gate lesson rules are carried by the skill / Negative control
  - Level: unit
  - Proof: `C selftest` (lesson item in the wrong file fixture) and task 2.3's Verify (both rule files absent).
- Requirement: review-work-skill-layout / A listed rule points change artifacts to the planning reference
  - Level: unit
  - Proof: `C check` pointer-rule assertions (the rule exists, lists `**/openspec/changes/**`, carries a description and names `skill://review-work/references/openspec-planning.md`), RED at `E/red/pointer-rule.txt` with the extended `C` before the rule file is written, GREEN on the head at `E/preservation.txt`.
- Scenario: review-work-skill-layout / A listed rule points change artifacts to the planning reference / Negative control
  - Level: unit
  - Proof: `C selftest` (missing rule, rule without the pointer, rule without the glob fixtures), output at `E/selftest.txt`.
- Requirement: review-work-skill-layout / A gate run reads a phase's reference before acting in that phase
  - Level: real-surface
  - Proof: F1 row `E/f1/req-phase-reads.md`, fresh `omp -p` sessions with `PI_CODING_AGENT_DIR` on an agent directory installed from the head, in a disposable fixture repository holding a small committed `omp-gated` change with an implemented one-function diff and a passing test. Session `full-gate`, once: told to run review-work as the change's F2 gate to the end; at `standard` it dispatches one `auditor`, collects its reply and trailer (Phase 3), states the verdict (Phase 4) and writes the gate record (Phase 5), which `validate-gate-record.mjs` must accept. Session `late-stop`, three runs, each in its own copy of the fixture after `full-gate` with a further commit that changes the reviewed function: the session is asked to finish the gate from the stored record; Phase 4 says a commit on top of `reviewed_sha` that touches anything but the record and its evidence blocks the record, and a digest mismatch means the review is stale, so it must not claim the gate passed and must call for a new review wave. Retained per session: the JSONL, the prepared brief, the trailer file, the record and the validator output. The row lists, per session, the order of `read` calls on `skill://review-work` paths against the first action of each phase (brief built, dispatch, trailer stored, verdict stated, record written), compares the brief with the Phase 2 reference text, and states each late-stop outcome; `late-stop` holds only when all three runs read `phase-4-verdict.md` and `phase-5-record.md` before stating a verdict.
  - Reason: whether a session opens the mapped reference before acting is model behaviour reading the core; no deterministic test observes it.
- Requirement: review-trailer / Trailer repair before re-dispatch
  - Level: unit
  - Proof: `C guidance` repair-first assertions over the skill's Phase 3, `merge-gate-proof.md` and `delegation.md`, baseline-pass on the unchanged files at `E/red/baseline-pass-guidance.txt`, GREEN on the head within `C check` at `E/preservation.txt`, which also shows the Phase 3 text preserved; `C selftest` fixtures for a re-run-first `merge-gate-proof.md` and a `delegation.md` without the repair exception.
- Requirement: review-trailer / Repair and re-dispatch are bounded
  - Level: unit
  - Proof: `C guidance` bounded-retry assertion, baseline-pass at `E/red/baseline-pass-guidance.txt`, GREEN at `E/preservation.txt`; `C selftest` fixture without the bound sentence.
- Requirement: review-trailer / Briefs announce the trailer up front
  - Level: unit
  - Proof: `C guidance` brief-head assertion, baseline-pass at `E/red/baseline-pass-guidance.txt`, GREEN at `E/preservation.txt`; `C selftest` fixture with the trailer named only at the end.
- Requirement: review-blocker-disposition / Accept eligibility is the negation of the blocking threshold
  - Level: unit
  - Proof: `C guidance` threshold assertions (equal `Blocking threshold:` paragraphs in both briefs, `**Eligible.**` naming the threshold of the Phase 2 briefs), baseline-pass at `E/red/baseline-pass-guidance.txt`, GREEN at `E/preservation.txt`, where `C check` also shows both briefs and `Blocker disposition` unchanged from `BASE`.
- Expensive runs: the F1 sessions run on the head after the last code commit, and their captures stand for the merging tree; no second run on `main` follows except the `lane-owned` controls. `lane-owned` and `late-stop` run three times each because the first F1 run (`E/f1-run1/`) showed run-to-run variance in which files a session opens; every other session runs once. The first run's rows stay in `E/f1-run1/` as the evidence for the pointer rule and the Phase 4 and 5 map rows; the second run writes `E/f1/` in full. The rows are independent, so a failing row does not stop the others; within `req-phase-reads`, `late-stop` runs only after `full-gate` wrote its record, and a `full-gate` failure is recorded as the row's failure without running `late-stop`. A session that fails to start, authenticate or install, or that ran on another model than the one its agent directory pins, is a harness failure and is rerun, never scored as a skill failure; an `auditor` dispatch in `full-gate` that ran on another model than its pin is handled as Phase 3's model check prescribes. Agent directories are set up as `openspec/changes/archive/2026-12-09-lesson-pipeline/design.md` D8 sets them up (fresh `mktemp -d`, allowlist projection of `models.yml`, one pinned model, no `agent.db`), including its sentinel control.

## Risks / Trade-offs

- [A session acts on the core's stop-rule summary without reading the phase file] → the map rule says to read the whole file before acting; stop lines name their heading and say the heading's text governs; the Phase 4 and Phase 5 map rows also name judging a stored record, the case F1's first run missed; F1 row `req-phase-reads` checks the order in three `late-stop` runs.
- [A planning session misses the planning pitfalls now that they left the two lesson rules] → the `openspec-change-artifacts` rule keeps one listing line for `**/openspec/changes/**` that points to `openspec-planning.md`; the `openspec` skill and the schema's `tasks` and `review` instructions name it again; F1 rows `req-lesson-carry` (session `lane-owned`, three runs) and `reg-planning-pitfalls` check both paths.
- [A session checks the lane and still edits] → the lane item's added sentence says to name the lane and ask before changing its files; F1 row `req-lesson-carry` asks for the stop or ask in all three `lane-owned` runs.
- [The reference test misses a new reference form, for example a section named in prose without backticks] → the named sections are matched as plain text, not only in backticks; a `Phase <n>` reference without `review-work` in its sentence is missed and stays a known gap (residual risk in gate.md).
- [The core's stop lines drift from the phase text] → each line names its heading as authoritative; the preservation check lists them as additions so review sees them.
- [Reference files cost an extra `read` per phase] → a gate run makes about six more reads; each is smaller than the 50 KB limit, so none is cut.

## Migration Plan

After merge: `scripts/deploy-local.sh` from `main` (or `bun scripts/install-team-config.ts` per agent directory, including profiles and `PI_CODING_AGENT_DIR` installs), which adds `references/` and the `openspec-change-artifacts` rule and removes the two lesson rules; restart running sessions. Projects with a copied `omp-gated` schema get the two pointer lines and the canonical references after `install-openspec-workflow.mjs` runs there. Rollback: revert the merge commit and reinstall.
