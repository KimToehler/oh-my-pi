# S6 Instruction audit

Question: which parts of the team's instruction text (rules, agents, commands, skills) are dated, unexplained or contradictory, and does applying the audit's dispositions leave every kept all-caps obligation with its condition and reason?
Plan: `openspec/changes/instruction-audit` (proposal, design, specs, tasks, gate) and its audit folder.

## Inputs

Base commit: 14a57e7e2383b46299611b6d1f0f2537dc584bb5

- Scope: the 152 in-scope files of design.md, Context (root `AGENTS.md`, `team-config/agent/AGENTS.md`, rules, agents, `opsx-*` commands, skills without `angular-developer/**` and `frontend/references/**`, the `omp-gated` schema and OpenSpec config).
- Area reports: `openspec/changes/instruction-audit/audit/A-rules.md`, `B-agents-extensions.md`, `C-commands.md`, `D-review-work.md`, `E-programming.md`, `F-debugging-and-review-skills.md`, `G-small-skills.md`; dispositions: `audit/dispositions.md`; audit brief: `audit/BRIEF.md`.
- Checker: `bun openspec/changes/instruction-audit/check-audit.ts check` (checks boundary, findings, applied, kept, decision; design.md, Decision 2).

## Numbers

|Area|Findings|Applied|Rejected|
|---|---|---|---|
|A rules and AGENTS.md|10|3|7|
|B agents and extensions|13|2|11|
|C commands|8|0|8|
|D review-work|19|13|6|
|E programming|12|8|4|
|F workflow skills|29|13|16|
|G small skills|13|6|7|
|M obligations without a reason (Decision 3)|21|21|0|
|Total|125|66|59|

|Measure|Base `14a57e7e23`|Head|
|---|---|---|
|Lines with an all-caps `MUST`/`NEVER` in scope|104|95|
|Words in the 152 in-scope files|193,456|193,648|
|Kept `MUST`/`NEVER` rows (fork, upstream, boundary)|-|94 (65, 28, 1)|

The head adds 192 words net: the reasons the M rows and A-04/B-07 add outweigh the dated text the other findings remove. The audit's aim was explained obligations and no dated or contradictory text, not a shorter text.

## Findings

| ID | Disposition | Reason |
|---|---|---|
| A-01 | applied | conflict with root `AGENTS.md` "Never use tsc": `--showConfig` prints the file list and does not type-check, so the rewrite says so and both stay true |
| A-02 | applied | numeric output ceiling on reviewer notes (Group 1f); Opus 5.5 follows caps literally and drops notes past them |
| A-03 | rejected | rejected: boundary rule, kept byte-identical by the roadmap (S6 negative control) |
| A-05 | rejected | rejected: boundary rule, kept byte-identical by the roadmap (S6 negative control) |
| A-06 | rejected | rejected: boundary rule, kept byte-identical by the roadmap (S6 negative control) |
| A-04 | applied | supplies the missing why for three fork-owned MUST lines (S6 requirement: each kept MUST/NEVER says when and why) |
| A-07 | rejected | rejected: low confidence and no missing when/why to supply; the text works as is; the incident paragraph is the rule's only concrete reason for `"files": []` |
| A-08 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: the upstream-PR route conflicts only with a personal memory note, not with repository text |
| A-09 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: owner-set review gate (independent cold readers); prompt-audit flags review gates a person set up |
| A-10 | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| B-01 | rejected | rejected for this change: fail-open handling in `merge-gate.ts` is a code behaviour change of the stop gate, not dated instruction text; it needs its own change with tests (reported to the owner as a follow-up) |
| B-02 | rejected | rejected: `measure` finding (timeouts are class 3 values); an audit never sets a new value without a measurement |
| B-03 | rejected | rejected for this change: code behaviour change of the stop gate (killed `git rev-parse`), same follow-up as B-01 |
| B-04 | rejected | rejected for this change: the denial message lives in extension code next to B-01/B-03; it goes into the same follow-up so `merge-gate.test.ts` covers it |
| B-05 | rejected | rejected for this change: code change to validator output handling, same follow-up as B-01 |
| B-06 | rejected | rejected: `measure` finding (effort pins are class 3 values set per reviewer; no sweep exists to justify a new value) |
| B-07 | applied | supplies the missing why for the all-caps obligations of `architecture-oracle.md` (Fable 5.2 pin: absolute rules without a reason pile up caution) |
| B-08 | applied | `review_scope item 4` and `CHECK 1` are undefined for the verifier; the rewrite names what they are |
| B-09 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: the blocking-threshold copies are review-gate criteria; aligning them changes what blocks a gate |
| B-10 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: review-gate condition built from past waves; consolidating it needs a measured triage run |
| B-11 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: error mapping in extension code; part of the B-01 follow-up |
| B-12 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: the narrow phrase list is deliberate (status updates must not trigger the gate) |
| B-13 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: whether the reviewer fallback `anthropic/claude-opus-5` is meant or stale is a seed decision outside the instruction text |
| D-01 | applied | the named spec exists only in this repository (`openspec/specs/openspec-plan-review/spec.md:120`) while the skill is installed into every repository; the sentence states the rule itself, so the rewrite points at the schema's gate instruction |
| D-02 | applied | Phase 5 "write no human-readable summary" conflicts with Phase 4's report template; the rewrite says Phase 5 means no summary file |
| D-03 | applied | conflicts with the same instruction's deterministic `Verify:` rule (validator-enforced) |
| D-04 | applied | the `HEAD~1` default disagrees with the record's merge-base `diff_base` |
| D-05 | applied | the verbatim brief names "Phase 2.5", which the auditor cannot read; the rewrite names the five fields |
| D-06 | applied | boosters (`IMPORTANT`, `CRITICAL`) next to their own reasons (Group 1a) |
| D-07 | rejected | rejected: the per-file progress line has an owner-stated reason (the user sees progress, an interrupted run keeps its files); not a dated workaround |
| D-08 | applied | padding sentences that restate each artifact's first line (Group 1c) |
| D-09 | applied | history narrative (a diff against a past brief design) in place of the rule's reason |
| D-10 | applied | incident numbers (15,715 green tests) as the rule's reason; the reason stays without them |
| D-11 | applied | history narrative; the invariant stays |
| D-12 | applied | all-caps NEVER on a statement of fact about extension code, not an obligation |
| D-13 | applied | pinned model value that rots when `auditor.md` changes; `reviewer-pin.mjs` resolves the real pin |
| D-14 | applied | migration-relative phrasing ("used to", "now"); the boundary statement stays |
| D-15 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: the 450K brief limit carries its verified reason |
| D-16 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: research citations behind the depth classes; removing them changes the review policy's stated basis |
| D-17 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: legacy-plan instruction pinned by `validate-gate-record.test.mjs` |
| D-18 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: accreted conditionals each enforced by a script; no rewrite is shown safe without a measured gate run |
| D-19 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: illustrative model id also used as test data by two scripts |
| C-01 | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| C-02 | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| C-03 | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| C-04 | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| C-05 | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| C-06 | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| C-07 | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| C-08 | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| E-01 | applied | the `refactor` and `remove-ai-slops` skills do not exist in the repository or the installed agent dirs |
| E-02 | applied | named script `new-project.go` does not exist; the script is `scripts/go/new-project.py` |
| E-03 | applied | named scripts live under `scripts/python/` |
| E-04 | applied | Phase 0 makes every on-demand reference mandatory reading, while the language READMEs say load on demand; the rewrite keeps the README rule |
| E-05 | applied | all-caps boosters and "no exceptions" pressure (Group 1a); the obligations stay in plain words |
| E-06 | applied | mandatory 11-item recital in every reply (Group 1f output choreography); the checks stay |
| E-07 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: manifest-wins versus "only acceptable setup": which one governs is the owner's toolchain policy |
| E-08 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: Go "don't refactor" versus the 250-line split rule: the owner decides which wins |
| E-09 | applied | pinned, partly retired model ids in an example table (Group 2 volatile specifics) |
| E-10 | applied | the skill covers four languages, the heading says three |
| E-11 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: example model names in a test illustration; harmless |
| E-12 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: year in a heading; harmless |
| F-01 | applied | the cited path does not exist; the adapter defaults are in `packages/coding-agent/src/dap/defaults.json` |
| F-02 | applied | no `security-research` skill exists |
| F-03 | applied | no `security-research` skill exists |
| F-04 | applied | no `writing-plans` skill exists |
| F-05 | applied | the fork's integration branch is `main`; there is no `dev` |
| F-06 | applied | "short"/"a minute" is false for 533-3,238-word references |
| F-07 | applied | the module count is stale (15 modules, not 12) |
| F-08 | applied | shouted pressure heading (Group 1a) |
| F-09 | applied | "MANDATORY"/"Non-negotiable" boosters next to per-row reasons (Group 1a) |
| F-10 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: safety invariant list; kept |
| F-11 | applied | pressure language around the tool rule (Group 1a); the rule stays in plain words |
| F-12 | applied | duplicate MUST of `debugging/SKILL.md` (Group 1c) |
| F-13 | applied | standing fan-out mandate (Group 1d); the rewrite delegates only independent, sizeable hypotheses |
| F-14 | rejected | rejected: the three orthogonal oracles are the skill's documented method, named in its description; changing their number is a method change that needs a measurement, not a wording fix |
| F-15 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: independent visual review is a real check (keep-list 12); needs an eval before any cut |
| F-16 | rejected | rejected: the text is read by the `oracle` agent, whose seed pin is a non-Claude model; Claude thinking-depth guidance does not apply |
| F-17 | rejected | rejected: low confidence and no missing when/why to supply; the text works as is |
| F-18 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: reviewer skepticism; keep unless an eval shows false positives |
| F-19 | applied | conflicts with `debugging/SKILL.md` and `08-qa.md`, which prefer omp's `browser`; booster removed |
| F-20 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: platform scope of pwndbg; harmless |
| F-22 | rejected | rejected: low confidence and no missing when/why to supply; the text works as is |
| F-23 | rejected | rejected: low confidence and no missing when/why to supply; the text works as is |
| F-24 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: diff-size heuristic; no over-scoping observed |
| F-25 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: test scope in the fix phase; the owner decides |
| F-26 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: commit mechanism depends on the harness |
| F-27 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: cleanup example; low risk |
| F-28 | rejected | rejected: low confidence and no missing when/why to supply; the text works as is |
| F-29 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: needs a routing eval |
| F-30 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: examples inside a verbatim brief |
| G-01 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: credential-safety prohibition in `app-qa-drivers/SKILL.md`, a file the open `credentials-rule-scope` change edits |
| G-02 | applied | the CLI finds `data/` itself (`core.py:14`) |
| G-03 | applied | hardcoded counts (70, 83) contradicted by the directory |
| G-04 | applied | `$SKILL_DIR` is used and never defined, so the commands resolve to `/scripts/...` |
| G-05 | applied | the axiom contradicts the file's own branch 4 |
| G-06 | rejected | rejected for this change: `app-qa-drivers/SKILL.md` is edited by the open `credentials-rule-scope` change; the move waits for that merge |
| G-07 | applied | trigger restatement in the body, duplicate of the description (Group 3 split) |
| G-08 | applied | argues against a phantom "two-wave cap" (Group 1c anchoring) |
| G-09 | rejected | rejected: adds new design guidance; this change applies removals and rewrites only (candidate for a frontend follow-up) |
| G-10 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: quality-bar register; never measured |
| G-11 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: roadmap execution-policy lines; recurrence unknown |
| G-12 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: external counts; harmless |
| G-13 | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: approval gate whose setter is unrecorded |
| M-01 | applied | Line 66 (`MUST NOT block a gate wave`) gave no reason; the section only says the criteria are the abort rule. Added: the plan's own template (line 22) defines accepted residual risks as risks "that may not block a gate wave", i.e. already accepted by the plan. |
| M-02 | applied | Line 87 (`MUST NOT carry both`) gave no reason. Added the reason from `team-config/agent/skills/review-work/scripts/validate-gate-record.mjs:444`, which blocks a plan that declares the opt-out and Feature-specific criteria (tested at `validate-gate-record.test.mjs:576`). |
| M-03 | applied | Line 29 (`MUST write outside the repo`) gave only "adding to .gitignore is not enough". Added the stated mechanism from the file's first paragraph (lines 13-15): tools walk the directory tree themselves, so a gitignored directory inside the repo is still loaded. |
| M-20 | applied | Kept line 5 (`Every requirement has exactly one Scenario named "Negative control"`) gave no reason in its section (the `rules:` block); added the reason, taken from schema.yaml:111 ("a restatement of a happy path is invalid"). |
| M-21 | applied | spec.md:17 (`outcome that MUST fail`) sat in a section of two lines with no condition or reason; added the reason from schema.yaml:111. Inserted after the THEN line because validate-gate-record.test.mjs:1777 replaces the exact WHEN/THEN template lines. |
| M-22 | applied | schema.yaml:99 (`REMOVED ... MUST include **Reason** and **Migration**`) named no reason; added what the two fields tell its users, from the example at schema.yaml:150-155. |
| M-23 | applied | schema.yaml:107 gave no reason; added it from OpenSpec's own validator message `Requirement must contain SHALL or MUST keyword` (@fission-ai/openspec dist/core/validation/constants.js:24). |
| M-24 | applied | schema.yaml:110 gave no reason; added it from OpenSpec's validator message `Requirement must have at least one scenario` (constants.js:25). |
| M-40 | applied | SKILL.md line 71 (Integration row of the test pyramid): The row says what an integration test is but not why a unit test cannot stand in for it. Added reason follows from the row's own definition ("The real adapter against the real downstream"). |
| M-41 | applied | SKILL.md lines 150-151 (Cross-language iron list): Lines 150 (`NEVER bare asyncio`) and 151 (`NEVER bare fetch in prod`) give no reason in their section. Reasons added from `references/python/async-anyio.md:9` (task groups guarantee child tasks finish) and `references/python/README.md:167` (never fire-and-forget with `asyncio.create_task`), and from `references/typescript/README.md:114` (the HTTP client rule). |
| M-42 | applied | SKILL.md lines 170, 172 (Modern ecosystem table): Lines 170 and 172 give no reason in their section. Reasons added from `references/go/libraries.md:142` ("superseded", for new code) and `references/python/data-processing.md:5` (weaker types, slower; the 10-50x figure is left out because it cannot be verified here). |
| M-43 | applied | SKILL.md line 185 (Modern toolchain table): Line 185 (`NEVER pip/poetry/conda`) gives no reason. The added reason is the repository's own: `references/python/README.md:233-237` makes PEP 723 inline metadata mandatory for all scripts and runs them with `uv run`. |
| M-44 | applied | SKILL.md line 331 (Python jump table): Line 331 is a pointer label in the Python jump table; the capitals only repeat the rule stated with its reason at line 172 and in `references/python/data-processing.md:5`. Rewritten as ordinary wording, the obligation stays in those two places. |
| M-45 | applied | go/bootstrap.md line 53: The capitals stress a statement of fact (the Go compiler enforces `internal/` visibility), not an instruction to the agent. Ordinary wording. |
| M-46 | applied | go/concurrency.md line 59: Line 59 gives no reason in its section. Added reason is visible in the section's own code (`ctx.Value(requestIDKey).(string)` asserts out of `any`). |
| M-47 | applied | logging.md line 16: Row says "Irrelevant" but not why a second framework is bad. Reason from the same section (line 22): bypassing the project's logger escapes stage routing, formatting, redaction and shipping. |
| M-48 | applied | python/README.md line 255: Line 255 is a loading-table row without a reason. Added the reason already stated in the section below it (`python/README.md:265`: "A bare `httpx2.AsyncClient()` is a bug"). |
| M-49 | applied | python/one-liners.md line 63: No reason in the section. Added the reason stated at `python/one-liners.md:5` ("The script IS the environment spec. No venv, no requirements.txt, no setup.py"). |
| M-50 | applied | python/textual-tui.md line 96: Reason not written. Added the general asyncio fact (a blocked event loop stops input handling and redraw); the file's own remedy (`@work`, `run_worker`) exists for this reason. |
| M-60 | applied | The ANTI-PATTERNS line forbade a hand edit of `visual-qa.mjs` but its section gave no reason; the reason (the file is the bun-build bundle of `cli.ts`; editing one without the other makes tests and runtime disagree) comes from the BUNDLE/SOURCE DUALITY section of the same file. |
| M-80 | applied | Line 69 (Layer A table, imagegen row): the all-caps NEVER has no when or why in its section and only states what the imagegen files do (they produce images, and the row itself says "Image-only output"; the redirect to `image-to-code-skill.md` stays). Rewritten as a statement of fact; the fact comes from the row text itself. |

## Applied texts

| ID | File | Removed | New |
|---|---|---|---|
| A-01 | `team-config/agent/rules/tool-scope-hygiene.md` | `tsc -p <config> --showConfig` lists the files a project really contains. Count them before and after the change. | `tsc -p <config> --showConfig` prints the resolved file list and does not type-check, so a repository rule that forbids calling `tsc` for checking (oh-my-pi: "always `bun check`") does not cover it. Count the files before and after the change. |
| A-02 | `team-config/agent/rules/delegation.md` | at most 5 notes | notes only where they change what the author does next |
| A-04 | `team-config/agent/rules/plan-merge-gate.md` | before implementation; the plan records the decision and who made it. | before implementation, because an open assumption only defers the decision into execution; the plan records the decision and who made it. |
| A-04 | `team-config/agent/rules/plan-merge-gate.md` | this plan or become its own plan. | this plan or become its own plan, because plan review rejects a fallback subsystem that no plan designs (`plan-review-process.md`, PROCESS 2). |
| A-04 | `team-config/agent/rules/plan-merge-gate.md` | the parts cannot ship separately. | the parts cannot ship separately, because plan review rejects such a plan without the cut or that reason (`plan-review-process.md`, PROCESS 3). |
| M-01 | `team-config/agent/rules/plan-merge-gate.md` | MUST NOT block a gate wave. | MUST NOT block a gate wave, because the plan already accepted that risk or put that area out of scope. |
| M-02 | `team-config/agent/rules/plan-merge-gate.md` | A plan MUST NOT carry both the opt-out and feature-specific criteria. | A plan MUST NOT carry both the opt-out and feature-specific criteria, because the validator rejects the combination. |
| M-03 | `team-config/agent/rules/tool-scope-hygiene.md` | the build output dir). Adding the dir to `.gitignore` alone is not enough. | the build output dir), because every tool that walks the tree loads it, gitignored or not. Adding the dir to `.gitignore` alone is not enough. |
| B-07 | `team-config/agent/agents/architecture-oracle.md` | You MUST read the supplied plan and the relevant existing implementation. You MUST ground findings in the supplied files, with path:line evidence. You NEVER edit, run code, delegate, browse the web, or access files outside the repository root and change directory the brief names; those are your only read roots. | You MUST read the supplied plan and the relevant existing implementation, because the advice has to rest on the code as it is. You MUST ground each finding in the supplied files with path:line evidence, so a reader can verify it without a follow-up conversation. You are read-only (your tools are read, grep and glob): you NEVER edit, run code, delegate, browse the web, or access files outside the repository root and change directory the brief names, because those are your only read roots. |
| B-07 | `team-config/agent/agents/architecture-oracle.md` | You NEVER invent a finding to fill a quota. A useful simplification MUST preserve the requirements and name the unnecessary mechanism it removes. | There is no finding quota: report only what you can substantiate, and a plan with no substantiated defect gets zero findings, so you NEVER invent a finding. A useful simplification MUST preserve the requirements and name the unnecessary mechanism it removes, because a simplification that drops a requirement is a defect. |
| B-07 | `team-config/agent/agents/architecture-oracle.md` | NEVER submit it as incremental sections. | NEVER submit it as incremental sections: `yield` is terminal, so a section sent alone would end the run without the rest. |
| B-07 | `team-config/agent/agents/architecture-oracle.md` | An INCONCLUSIVE report MUST name the missing prerequisite. | An INCONCLUSIVE report MUST name the missing prerequisite, because that is what the reader needs to unblock the consultation. |
| B-07 | `team-config/agent/agents/architecture-oracle.md` | You NEVER claim to have executed tests. | You have no way to run tests, so you NEVER claim to have executed any. |
| B-08 | `team-config/agent/agents/blocker-verifier.md` | or its area is review_scope item 4 or CHECK 1, independent of the result. | or when its area is security and privacy (the reviewers' review_scope item 4) or the holders and sinks of a protected value (the reviewers' CHECK 1), independent of the result. |
| G-02 | `team-config/agent/skills/frontend/SKILL.md` | The CLI (run from the ruleset directory so it finds `data/`): | The CLI finds its `data/` directory itself, so it runs from any directory: |
| G-03 | `team-config/agent/skills/frontend/SKILL.md` | 12 taste skills (Layer A — *how to execute*), and 70 brand design systems (Layer B — *what it should look like*) | the Layer A taste skills (*how to execute*), and the Layer B brand design systems (*what it should look like*) |
| G-03 | `team-config/agent/skills/frontend/SKILL.md` | `_INDEX.md` catalogs all 83 files with | `_INDEX.md` catalogs the files with |
| G-03 | `team-config/agent/skills/frontend/SKILL.md` | Brand/style not among the 70 in `references/design/` | Brand/style not among the Layer B brand systems in `references/design/` |
| G-04 | `team-config/agent/skills/frontend/SKILL.md` | (none) | Set `SKILL_DIR=$(realpath skill://frontend)` in the shell before running the commands in this file and in `references/perfection/README.md`; omp's bash resolves `skill://` to the directory of the loaded skill, whichever root loaded it. |
| G-05 | `team-config/agent/skills/frontend/SKILL.md` | **No design system = no UI work.** `DESIGN.md` exists before components do; every color, font size, and spacing value traces back to a token in it. | **No design system, no new UI.** `DESIGN.md` exists before components do; every color, font size, and spacing value traces back to a token in it. The one exception is an existing project with UI and no `DESIGN.md` where the user chose to preserve the current look (branch 4 of Design System and Component Workflow). |
| G-07 | `team-config/agent/skills/frontend/SKILL.md` | ## Activation Use for any frontend, web UI, UX, visual, design, styling, layout, animation, performance, accessibility, or SEO work — building, redesigning, auditing, or generating mockups. Not for backend, CLI, or pure-logic tasks with no visual surface. | (none) |
| G-08 | `team-config/agent/skills/frontend/SKILL.md` | named deliverables — not exploration to be budgeted. Exploration-stop instincts ("enough exploration", two-wave caps) do not apply here. Fire every research lane IN PARALLEL before | named deliverables. Fire every research lane in parallel before |
| M-80 | `team-config/agent/skills/frontend/SKILL.md` | These NEVER write code — switch to | These produce images, not code — switch to |
| D-01 | `team-config/agent/skills/review-work/references/phase-0-context-and-depth.md` | `gate.md`, the same field and rules as `openspec-plan-review` "Review depth follows the change's risk". A plan-mode plan has no such field: derive it here by the same rule. | `gate.md`; the `gate` artifact instruction of the `omp-gated` schema defines the field. A plan-mode plan has no such field: derive it here. |
| D-02 | `team-config/agent/skills/review-work/references/phase-5-record.md` | Write no human-readable summary of the gate: the record | Write no Markdown summary file of the gate (the Phase 4 final report is your reply, not a file): the record |
| D-03 | `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Each task MUST state how to verify completion (a test, command, observable behavior, or delivered artifact). Put the verification in that task's checkbox description. | Each task states how to verify completion in its own `Verify:` command. |
| D-04 | `team-config/agent/skills/review-work/references/phase-0-context-and-depth.md` | - **CHANGED_FILES**: Auto-collect via `git diff --name-only HEAD~1` or against the appropriate base (branch point, specific commit). | - **CHANGED_FILES**: Auto-collect via `git diff --name-only <diff_base>...HEAD`, where `<diff_base>` is the merge-base with the default branch (the record's `diff_base`). |
| D-04 | `team-config/agent/skills/review-work/references/phase-0-context-and-depth.md` | - **DIFF**: Auto-collect via `git diff HEAD~1` or against the appropriate base. | - **DIFF**: Auto-collect via `git diff <diff_base>...HEAD`. |
| D-04 | `team-config/agent/skills/review-work/references/phase-0-context-and-depth.md` | git diff --name-only HEAD~1 # or: git diff --name-only main...HEAD | git diff --name-only <diff_base>...HEAD |
| D-04 | `team-config/agent/skills/review-work/references/phase-0-context-and-depth.md` | git diff HEAD~1 # or: git diff main...HEAD | git diff <diff_base>...HEAD |
| D-05 | `team-config/agent/skills/review-work/references/phase-2-briefs.md` | of your own using Phase 2.5 fields, and | of your own, with the five fields of the `adversarial_criteria` block in the trailer below, and |
| D-06 | `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | IMPORTANT: The Capabilities section is critical. It creates the contract between proposal and specs phases. | The Capabilities section creates the contract between proposal and specs phases. |
| D-06 | `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | - **CRITICAL**: Scenarios MUST use exactly 4 hashtags (`####`). Using 3 hashtags or bullets will fail silently. | - Scenarios use exactly 4 hashtags (`####`); 3 hashtags or bullets fail silently. |
| D-06 | `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | **IMPORTANT: Follow the template below for tracked tasks.** The apply phase parses checkbox format to track progress. | Follow the template below for tracked tasks: the apply phase parses the checkbox format to track progress. |
| D-08 | `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | This is the foundation - specs, design, and tasks all build on this. | (none) |
| D-08 | `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Good design docs explain the "why" behind technical decisions. | (none) |
| D-08 | `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Reference specs for what needs to be built, design for how to build it. | (none) |
| D-09 | `team-config/agent/skills/review-work/references/phase-2-briefs.md` | Folding five lanes into one brief removed the trace a dropped lane used to leave: an omitted section produces no missing row, so the reviewer answers what it received, returns `PASS`, and nothing on disk records that a third of the assignment was absent. Paraphrasing or summarising the section list reintroduces exactly that hole. | An omitted section leaves no missing row: the reviewer answers what it received, returns `PASS`, and nothing on disk records that part of the assignment was absent. Paraphrasing or summarising the section list creates exactly that hole. |
| D-10 | `team-config/agent/skills/review-work/references/phase-2-briefs.md` | Root cause: each verification was built by same person, in same sitting, from same mental model as fix. A test derived from a belief tests belief. Those defects survived 15,715 green tests, clean typecheck, mutation testing, and real-harness probe. | Reason: a verification built by the same person, in the same sitting, from the same mental model as the fix tests that belief, so a defect the model shares passes unit tests, typecheck, mutation testing and a real-harness probe alike. |
| D-11 | `team-config/agent/skills/review-work/references/phase-5-record.md` | applied at every level of the structure - and each level was found only after the previous fix left the next one open, so treat the rule as the invariant rather than the list as complete. | applied at every level of the structure; treat the rule, not the list above, as the invariant. |
| D-12 | `team-config/agent/skills/review-work/references/phase-5-record.md` | it NEVER substitutes a newer record by mtime | it does not substitute a newer record by mtime |
| D-13 | `team-config/agent/skills/review-work/references/phase-0-context-and-depth.md` | directory (the team definition says `openai-codex/gpt-6.1-sol:high`), with | directory, with |
| D-13 | `team-config/agent/skills/review-work/references/phase-0-context-and-depth.md` | On the team definition, a diff written by Claude models (main model or `task` subagents) therefore yields `cross-provider`, while a diff written by a GPT model yields `same-model` or `same-provider`; a member who pins `auditor` to Claude gets the reverse. | The label follows from that pin and from the models that wrote the diff: a GPT pin on a diff written by Claude models (main model or `task` subagents) yields `cross-provider`, a GPT pin on a diff a GPT model wrote yields `same-model` or `same-provider`, and a member who pins `auditor` to Claude gets the reverse. |
| D-14 | `team-config/agent/skills/review-work/references/phase-5-record.md` | an omitted brief section used to leave no trace at all, and now producing a passing record | producing a passing record |
| M-20 | `team-config/agent/skills/review-work/openspec/config.yaml` | whose outcome MUST fail. | whose outcome MUST fail, so the spec proves the requirement rejects bad input and not only that the happy path works. |
| M-21 | `team-config/agent/skills/review-work/openspec/schemas/omp-gated/templates/spec.md` | (none) | <!-- A restatement of the happy path is invalid: the outcome above is one the requirement must reject. --> |
| M-22 | `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Deprecated features - MUST include **Reason** and **Migration** | Deprecated features - MUST include **Reason** and **Migration**, so its users learn why it goes away and where to go instead |
| M-23 | `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Use SHALL/MUST for normative requirements (avoid should/may) | Write normative requirements with SHALL or MUST and avoid should/may: `openspec validate` rejects a requirement that has neither |
| M-24 | `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | - Every requirement MUST have at least one scenario. | - Every requirement MUST have at least one scenario (`openspec validate` rejects one without) |
| E-01 | `team-config/agent/skills/programming/SKILL.md` | the file needs splitting. Load `/refactor` and split by responsibility. | the file needs splitting: split by responsibility, with tests green after each step. |
| E-01 | `team-config/agent/skills/programming/SKILL.md` | ### Step 4 — if you need to refactor right now, invoke the right skill | ### Step 4 — if you need to refactor right now |
| E-01 | `team-config/agent/skills/programming/SKILL.md` | : **load the `refactor` skill** and execute its safe-refactor protocol (codemap, plan, LSP-driven edits, test after each step). Do not improvise a refactor under time pressure — the refactor skill exists precisely so you do not corrupt behavior while reshaping structure. | : refactor in small steps, run the tests after each step, and use LSP rename and reference tools for edits that touch more than one file. A `refactor` skill, if installed, carries a fuller protocol. |
| E-01 | `team-config/agent/skills/programming/SKILL.md` | : **load the `remove-ai-slops` skill** to do a categorized branch-scope cleanup with regression tests pinned first. | : pin the current behavior with tests first, then clean up one category at a time. |
| E-01 | `team-config/agent/skills/programming/SKILL.md` | These two skills are not optional cosmetics. They are the recovery path for the smells this loop is designed to catch. | (none) |
| E-01 | `team-config/agent/skills/programming/SKILL.md` | \| Any [code smell](#code-smells--automatic-review-triggers) fires (250+ LOC, >3 params, redundant verification), OR the post-write loop surfaces 2+ issues, OR the user says "reshape this", "extract this", "clean this up" \| `refactor` \| Safe codemap-driven multi-step refactor with LSP + tests after each step. Never improvise a structural change. \| \| Recent branch contains AI-authored patterns (broad except, dead helpers, vague comments, oversized files, redundant post-action verification), OR the user says "remove slop", "clean AI code", "deslop" \| `remove-ai-slops` \| Tests pinned FIRST, then categorized parallel cleanup, then quality gates. Behavior-preserving. \| | (none) |
| E-01 | `team-config/agent/skills/programming/references/code-smells.md` | assess whether `/refactor` is warranted, fix the smell, | fix the smell, |
| E-01 | `team-config/agent/skills/programming/references/go/README.md` | Use the `remove-ai-slops` skill for branch-scope cleanup. | Clean up existing code in a separate change. |
| E-02 | `team-config/agent/skills/programming/references/go/README.md` | `new-project.go` invocation | `scripts/go/new-project.py` invocation |
| E-02 | `team-config/agent/skills/programming/references/go/bootstrap.md` | Drop the script in `scripts/go/new-project.go` does all of this | The script `scripts/go/new-project.py` does all of this |
| E-02 | `team-config/agent/skills/programming/references/go/bootstrap.md` | The skill's `cmd/new-project.go` writes this file with project-specific values filled in. | `scripts/go/new-project.py` writes this file (from `scripts/go/templates/`) with project-specific values filled in. |
| E-03 | `team-config/agent/skills/programming/references/python/one-liners.md` | Use `scripts/new-script.py` to scaffold | Use `scripts/python/new-script.py` (in this skill's directory) to scaffold |
| E-03 | `team-config/agent/skills/programming/references/python/one-liners.md` | uv run scripts/new-script.py my_tool  # Generate to specific path | uv run scripts/python/new-script.py my_tool  # Generate to specific path |
| E-03 | `team-config/agent/skills/programming/references/python/one-liners.md` | uv run scripts/new-script.py my_tool --output | uv run scripts/python/new-script.py my_tool --output |
| E-03 | `team-config/agent/skills/programming/references/python/one-liners.md` | uv run scripts/new-script.py my_tool --deps | uv run scripts/python/new-script.py my_tool --deps |
| E-03 | `team-config/agent/skills/programming/references/python/pyproject-strict.md` | combined with `scripts/check-no-excuse-rules.py` | combined with `scripts/python/check-no-excuse-rules.py` |
| E-04 | `team-config/agent/skills/programming/SKILL.md` | \| File / Language \| MANDATORY reading (load `Read` tool on every file below) \| | \| File / Language \| Read first (with the `read` tool) \| |
| E-04 | `team-config/agent/skills/programming/SKILL.md` | `references/python/README.md` + every file under `references/python/` that the README tells you to load on demand | `references/python/README.md`, then the files its "Reference loading" table names for this task |
| E-04 | `team-config/agent/skills/programming/SKILL.md` | `references/rust/README.md` + every file under `references/rust/` that the README tells you to load on demand. | `references/rust/README.md`, then the files its "Reference Index" names for this task. |
| E-04 | `team-config/agent/skills/programming/SKILL.md` | `references/typescript/README.md` + every file under `references/typescript/` that the README tells you to load on demand | `references/typescript/README.md`, then the files its "Reference loading" table names for this task |
| E-04 | `team-config/agent/skills/programming/SKILL.md` | `references/go/README.md` + every file under `references/go/` that the README tells you to load on demand | `references/go/README.md`, then the files it names for this task |
| E-04 | `team-config/agent/skills/programming/SKILL.md` | 3. Only after the references are loaded, apply | 3. Once the README is read, apply |
| E-04 | `team-config/agent/skills/programming/SKILL.md` | **Stop. Read the matching reference fully before writing code.** | **Read the README for your language fully before writing code; load the other files the table names when the task needs them.** |
| E-05 | `team-config/agent/skills/programming/SKILL.md` | **DO NOT WRITE OR EDIT A SINGLE LINE OF CODE BEFORE COMPLETING THIS GATE.** | Read the matching reference before writing or editing code in these languages: it holds this project's choices that you cannot infer from the language. |
| E-05 | `team-config/agent/skills/programming/SKILL.md` | **No exceptions for "small" or "one-off" code.** The whole point of the modern toolchain (uv + PEP 723, `rust-script`, Bun) is that disposable scripts cost nothing to write with full discipline. | Small and one-off code gets the same discipline: the modern toolchain (uv + PEP 723, `rust-script`, Bun) makes disposable scripts cost nothing to write properly. |
| E-05 | `team-config/agent/skills/programming/SKILL.md` | ## TDD DISCIPLINE — NON-NEGOTIABLE | ## TDD discipline |
| E-05 | `team-config/agent/skills/programming/SKILL.md` | **FORBIDDEN — NO EXCEPTIONS: a test MUST NOT assert natural-language prompt text.** | A test must not assert natural-language prompt text. |
| E-05 | `team-config/agent/skills/programming/SKILL.md` | ## MANDATORY POST-WRITE REVIEW LOOP | ## Post-write review loop |
| E-05 | `team-config/agent/skills/programming/SKILL.md` | **This runs EVERY time you finish writing or substantively editing code, before you claim the task is done.** No exceptions. | **Run this each time you finish writing or substantively editing code, before you say the task is done.** |
| E-05 | `team-config/agent/skills/programming/SKILL.md` | **Read them before writing code. Re-read them when the model drifts.** The post-write review loop is non-negotiable. | Read them before writing code. The post-write review loop applies to every change. |
| E-05 | `team-config/agent/skills/programming/references/python/README.md` | When writing or reviewing ANY network code, **ALWAYS load `httpx2-optimization.md`** and use the factory pattern verbatim. No exceptions. | When writing or reviewing network code, load `httpx2-optimization.md` and use the factory pattern from it. |
| E-06 | `team-config/agent/skills/programming/SKILL.md` | answer these out loud (in your reply) before declaring done: | check your diff against these before declaring done. In the reply, name only the checks that failed and what you changed: |
| E-09 | `team-config/agent/skills/programming/references/python/pydantic-ai.md` | `'openai:gpt-5.5'`, `'openai:gpt-4o'` | `'openai:<model-id>'` |
| E-09 | `team-config/agent/skills/programming/references/python/pydantic-ai.md` | `'anthropic:claude-sonnet-4-6'`, `'anthropic:claude-opus-4-1'` | `'anthropic:<model-id>'` |
| E-09 | `team-config/agent/skills/programming/references/python/pydantic-ai.md` | `'google-gla:gemini-3-flash-preview'` | `'google-gla:<model-id>'` |
| E-09 | `team-config/agent/skills/programming/references/python/pydantic-ai.md` | `'google-vertex:gemini-3-pro-preview'` | `'google-vertex:<model-id>'` |
| E-09 | `team-config/agent/skills/programming/references/python/pydantic-ai.md` | `'bedrock:anthropic.claude-sonnet-4-6'` | `'bedrock:<bedrock-model-id>'` |
| E-09 | `team-config/agent/skills/programming/references/python/pydantic-ai.md` | `'xai:grok-3'`, `'grok:grok-3-fast'` | `'xai:<model-id>'` |
| E-09 | `team-config/agent/skills/programming/references/python/pydantic-ai.md` | `'deepseek:deepseek-chat'` | `'deepseek:<model-id>'` |
| E-09 | `team-config/agent/skills/programming/references/python/pydantic-ai.md` | `'cohere:command-r-08-2024'` | `'cohere:<model-id>'` |
| E-09 | `team-config/agent/skills/programming/references/python/pydantic-ai.md` | `'gateway/openai:gpt-5.5'` | `'gateway/openai:<model-id>'` |
| E-09 | `team-config/agent/skills/programming/references/python/pydantic-ai.md` | The framework infers the provider from the prefix. | The framework infers the provider from the prefix; use the model id the project already configures and do not invent one. |
| E-09 | `team-config/agent/skills/programming/references/python/pydantic-ai.md` | 'openai:gpt-5.5',               # model (str \| Model \| None) | 'openai:<model-id>',               # model (str \| Model \| None) |
| E-09 | `team-config/agent/skills/programming/references/python/pydantic-ai.md` | model='openai:gpt-5.5') | model='openai:<model-id>') |
| E-09 | `team-config/agent/skills/programming/references/python/pydantic-ai.md` | Agent('openai:gpt-5.5', deps_type=str) | Agent('openai:<model-id>', deps_type=str) |
| E-09 | `team-config/agent/skills/programming/references/python/pydantic-ai.md` | Agent('openai:gpt-5.5', output_type=City) result = agent.run_sync('Tell me about Tokyo') | Agent('openai:<model-id>', output_type=City) result = agent.run_sync('Tell me about Tokyo') |
| E-10 | `team-config/agent/skills/programming/SKILL.md` | ## Shared philosophy (all three languages) | ## Shared philosophy (all four languages) |
| M-40 | `team-config/agent/skills/programming/SKILL.md` | NEVER a unit test pretending to be integration. | NEVER a unit test pretending to be integration: a fake downstream cannot show the failures only the real adapter and downstream produce. |
| M-41 | `team-config/agent/skills/programming/SKILL.md` | Apply unless the per-language reference overrides with something stricter. | Apply unless the per-language reference overrides a row with something stricter. The bans in this table each prevent a documented failure: AnyIO task groups guarantee all child tasks finish before the block exits, which fire-and-forget `asyncio.create_task` does not (`references/python/async-anyio.md`); bare `fetch` has no retry, timeout or error-handling policy and causes silent failures during incidents (`references/typescript/README.md`). |
| M-42 | `team-config/agent/skills/programming/SKILL.md` | Use these unless the project's manifest explicitly picks something else. | Use these unless the project's manifest explicitly picks something else; the libraries banned in this table are banned for these reasons: logrus, zap and zerolog are superseded by stdlib `log/slog` (`references/go/libraries.md`), and pandas is slower and has weaker types than polars (`references/python/data-processing.md`). |
| M-43 | `team-config/agent/skills/programming/SKILL.md` | **uv** (NEVER pip/poetry/conda) | **uv** (NEVER pip/poetry/conda: `uv run` reads the PEP 723 inline metadata every script carries, so one tool covers projects and scripts) |
| M-44 | `team-config/agent/skills/programming/SKILL.md` | Data processing with polars + duckdb (NEVER pandas) | Data processing with polars + duckdb (not pandas) |
| M-45 | `team-config/agent/skills/programming/references/go/bootstrap.md` | # NEVER importable from outside this module | # not importable from outside this module |
| M-46 | `team-config/agent/skills/programming/references/go/concurrency.md` | NEVER for application-scoped dependencies. | NEVER for application-scoped dependencies, because `context.Value` returns `any` and a missing or mistyped value shows up only at runtime. |
| M-47 | `team-config/agent/skills/programming/references/logging.md` | Irrelevant. NEVER introduce a second logging framework into a project that already has one. | Irrelevant. NEVER introduce a second logging framework into a project that already has one: its output skips the project's stage routing, formatting, redaction and shipping. |
| M-48 | `team-config/agent/skills/programming/references/python/README.md` | (MUST load for any network code) | (MUST load for any network code: a bare `httpx2.AsyncClient()` is a bug) |
| M-49 | `team-config/agent/skills/programming/references/python/one-liners.md` | Every PEP 723 script MUST include these, in order: | Every PEP 723 script MUST include these, in order (the script is its own environment spec, with no venv or requirements.txt beside it): |
| M-50 | `team-config/agent/skills/programming/references/python/textual-tui.md` | NEVER block the event loop. | NEVER block the event loop: while it is blocked the app cannot handle input or redraw. |
| F-01 | `team-config/agent/skills/debugging/references/tools/dap.md` | Translated from oh-my-pi's `builtin_adapters()` (omp2 `crates/docserver/src/dap_adapter.rs`). | Adapter defaults match oh-my-pi's `packages/coding-agent/src/dap/defaults.json`. |
| F-02 | `team-config/agent/skills/integration-review/SKILL.md` | No, use the `security-research` skill, or `review-work`, which includes a security lane | No, use `review-work`, whose reviewers include a security lane |
| F-03 | `team-config/agent/skills/integration-review/SKILL.md` | Not a security review (use the `security-research` skill, or `review-work`, whose security lane covers it). | Not a security review (use `review-work`, whose security lane covers it). |
| F-04 | `team-config/agent/skills/integration-review/SKILL.md` | Per the writing-plans skill's "trust but verify" principle: verify, don't defer. | Verify, don't defer. |
| F-05 | `team-config/agent/skills/integration-review/SKILL.md` | the repository's integration branch (`dev` here; `main` in many repos) | the repository's integration branch (`main` here) |
| F-06 | `team-config/agent/skills/debugging/SKILL.md` | The references are self-contained and short. | Each reference is self-contained. |
| F-06 | `team-config/agent/skills/debugging/SKILL.md` | **Phase references are short by design.** Reading one takes a minute. Skipping one costs an hour. | Read the phase reference as you enter the phase; skipping one costs more than reading it. |
| F-07 | `team-config/agent/skills/coding-agent-sessions/AGENTS.md` | # the package (12 modules) | # the package (one module per platform scanner plus shared helpers) |
| F-08 | `team-config/agent/skills/debugging/SKILL.md` | # 🚨 READ THE REFERENCES. THIS IS NOT OPTIONAL. | # Read the references |
| F-08 | `team-config/agent/skills/debugging/SKILL.md` | **If you cannot honestly say you just opened the reference for your runtime, open it now.** | Read the runtime reference before attaching to anything. |
| F-09 | `team-config/agent/skills/debugging/SKILL.md` | ## Runtime Setup — MANDATORY READING BEFORE ATTACHING | ## Runtime setup: read before attaching |
| F-09 | `team-config/agent/skills/debugging/SKILL.md` | Non-negotiable because… | Why |
| F-11 | `team-config/agent/skills/debugging/SKILL.md` | These are not "optional extras". They are the correct tool in their domain, and anything else is slower and less reliable. **If the bug fits the domain, you MUST use the tool. Read the reference first to know how.** | They are the correct tool in their domain. If the bug fits the domain, use the tool; read its reference first. |
| F-11 | `team-config/agent/skills/debugging/SKILL.md` | **For Phase 8 QA of any browser product, you MUST drive a real browser — not curl, not imagination.** | For Phase 8 QA of a browser product, drive a real browser (omp `browser`, or the Playwright CLI reference), not curl. |
| F-11 | `team-config/agent/skills/debugging/SKILL.md` | **Failing to use these tools in their domain is a process failure, not a stylistic choice.** If the bug is in a browser and you did Phase 8 without a real browser, you are doing it wrong. If the bug is in a stripped binary and you read hex with `xxd`, you are doing it wrong. The references tell you how. Read them. | For a browser bug, do Phase 8 in a real browser; for a stripped binary, use Ghidra or a debugger rather than reading hex with `xxd`. The references tell you how. |
| F-12 | `team-config/agent/skills/debugging/references/methodology/02-investigate.md` | If the bug is browser-based you MUST drive a real browser — do not simulate with curl. | (none) |
| F-13 | `team-config/agent/skills/debugging/references/methodology/02-investigate.md` | Fan out one `task` batch: one item per hypothesis / evidence source. This is the right default whenever you have ≥3 hypotheses and any of them would take >10 minutes to investigate single-threaded. Items in one `tasks[]` run in parallel; results auto-deliver, so end your turn after dispatch instead of polling. | Spawn a `task` batch only when the hypotheses are independent and each needs real investigation (many files, long traces). Investigate one or two hypotheses yourself in your own loop. Brief each agent once, send the batch in one call, and do not redo its work. Items in one `tasks[]` run in parallel; results auto-deliver, so end your turn after dispatch instead of polling. |
| F-19 | `team-config/agent/skills/debugging/references/tools/playwright-cli.md` | For any browser-served web UI bug, this is the correct tool. Not curl. | For a browser-served web UI bug, use a real browser, not curl. Use this reference when you need Playwright traces, codegen, or a test runner; for ordinary browser QA prefer omp's `browser`. |
| F-19 | `team-config/agent/skills/debugging/references/tools/playwright-cli.md` | **In Phase 8 Manual QA for browser products, using Playwright is not optional.** | In Phase 8 Manual QA for browser products, drive a real browser. |
| F-19 | `team-config/agent/skills/debugging/references/tools/playwright-cli.md` | Always add `--headed` when debugging. Headless browsers sometimes behave subtly differently (font rendering, viewport, media permissions). | Prefer `--headed` when debugging: headless browsers sometimes behave subtly differently (font rendering, viewport, media permissions). |
| M-60 | `team-config/agent/skills/visual-qa/AGENTS.md` | NEVER hand-edit `visual-qa.mjs`; regenerate from source. | NEVER hand-edit `visual-qa.mjs`: it is the bun-build bundle of `cli.ts`, and editing it without the source makes tests and runtime disagree; regenerate from source. |

## Kept MUST and NEVER

| File | Clause | When | Why | Owner |
|---|---|---|---|---|
| `team-config/agent/rules/merge-gate-proof.md` | `reviewed_sha` MUST be the record's full literal 40-hex value | - | - | boundary |
| `team-config/agent/rules/plan-merge-gate.md` | Negative control: <plausible broken outcome that MUST fail> | Every behavioural criterion needs all five fields | the one that makes the criterion discriminate | fork |
| `team-config/agent/rules/plan-merge-gate.md` | MUST NOT block a gate wave | The feature-specific criteria are the F2 blocking invariants | because the plan already accepted that risk or put that area out of scope | fork |
| `team-config/agent/rules/plan-merge-gate.md` | Both abort-rule fields MUST be top-level bullets | top-level bullets in `## Merge gate` | The validator refuses a missing or duplicate field, an empty value, template text | fork |
| `team-config/agent/rules/plan-merge-gate.md` | An assumption of the form "if this is not acceptable, then X" MUST be decided | An assumption of the form "if this is not acceptable, then X" | because an open assumption only defers the decision into execution | fork |
| `team-config/agent/rules/plan-merge-gate.md` | An X that adds a subsystem (proxy, staging tree, daemon, store, endpoint) MUST be designed | An X that adds a subsystem (proxy, staging tree, daemon, store, endpoint) | because plan review rejects a fallback subsystem that no plan designs | fork |
| `team-config/agent/rules/plan-merge-gate.md` | MUST be cut into plans with their own gates | A plan that changes more than two subsystems (packages, services, independently testable mechanisms) | because plan review rejects such a plan without the cut or that reason | fork |
| `team-config/agent/rules/plan-merge-gate.md` | A plan MUST NOT carry both the opt-out and feature-specific criteria | A plan MUST NOT carry both the opt-out and feature-specific criteria | because the validator rejects the combination | fork |
| `team-config/agent/rules/plan-review-process.md` | you MUST NOT report PROCESS 1, 2, 3 or 5 for it | If the plan has one | an undecided contingency in such a plan is out of PROCESS scope | fork |
| `team-config/agent/rules/tool-scope-hygiene.md` | A `tsconfig.json` that only aggregates `references` MUST set `"files": []`. | that only aggregates `references` | Without `files` or `include`, TypeScript includes every `.ts` below the config's directory, gitignored or not. | fork |
| `team-config/agent/rules/tool-scope-hygiene.md` | MUST name its sources with `include` | A `tsconfig.json` without `files`/`include` at a directory that also holds data, fixtures or run output | Without `files` or `include`, TypeScript includes every `.ts` below the config's directory, gitignored or not. | fork |
| `team-config/agent/rules/tool-scope-hygiene.md` | MUST write outside the repo | A script or tool you add that writes bulk output (eval runs, clones, benchmarks, caches, fixtures) | because every tool that walks the tree loads it, gitignored or not | fork |
| `AGENTS.md` | g an issue, MUST show the target and pro | - | - | upstream |
| `AGENTS.md` | w feedback, MUST verify the fix, obtain | - | - | upstream |
| `AGENTS.md` | - MUST read `CONTRIBUTING.md` | - | - | upstream |
| `AGENTS.md` | - MUST obtain at least one sen | - | - | upstream |
| `AGENTS.md` | ng changes, MUST follow the [Changelog]( | - | - | upstream |
| `AGENTS.md` | - MUST read back the published | - | - | upstream |
| `AGENTS.md` | - **NEVER use `ReturnType<>`** — | - | - | upstream |
| `AGENTS.md` | - **NEVER use inline imports** — | - | - | upstream |
| `AGENTS.md` | orker kinds MUST add their selector to t | - | - | upstream |
| `AGENTS.md` | **NEVER hard-code model- or pro | - | - | upstream |
| `AGENTS.md` | **NEVER pattern-match bash comm | - | - | upstream |
| `AGENTS.md` | **NEVER edit `packages/catalog/ | - | - | upstream |
| `AGENTS.md` | are active MUST NOT use `console.log`/` | - | - | upstream |
| `AGENTS.md` | - NEVER symlink another checkou | - | - | upstream |
| `AGENTS.md` | Every test MUST state what a consumer o | - | - | upstream |
| `AGENTS.md` | transitions MUST prove distinct outcomes | - | - | upstream |
| `AGENTS.md` | .** A repro MUST trigger the prior real | - | - | upstream |
| `AGENTS.md` | tic echo.** NEVER test a constructor/buil | - | - | upstream |
| `AGENTS.md` | sthrough.** NEVER assert `fn(x) === x` wh | - | - | upstream |
| `AGENTS.md` | defaults.** NEVER assert prompt/UI boiler | - | - | upstream |
| `AGENTS.md` | d/loop rows MUST each cover a distinct b | - | - | upstream |
| `team-config/agent/commands/opsx-apply.md` | biguous you MUST prompt for available ch | - | - | upstream |
| `team-config/agent/commands/opsx-archive.md` | biguous you MUST prompt for available ch | - | - | upstream |
| `team-config/agent/commands/opsx-explore.md` | ut you must NEVER write code or implement | - | - | upstream |
| `team-config/agent/commands/opsx-sync.md` | biguous you MUST prompt for available ch | - | - | upstream |
| `team-config/agent/commands/opsx-update.md` | biguous you MUST prompt for available ch | - | - | upstream |
| `team-config/agent/commands/opsx-update.md` | ance only - NEVER act on it)** | - | - | upstream |
| `team-config/agent/commands/opsx-update.md` | acts only - NEVER edit implementation cod | - | - | upstream |
| `team-config/agent/agents/architecture-oracle.md` | NEVER and AVOID mean MUST NOT | RFC 2119 applies to MUST, REQUIRED, SHOULD | NEVER and AVOID mean MUST NOT and SHOULD NOT respectively | fork |
| `team-config/agent/agents/architecture-oracle.md` | You MUST read the supplied plan | You are read-only (your tools are read, grep and glob) | so a reader can verify it without a follow-up conversation | fork |
| `team-config/agent/agents/architecture-oracle.md` | so you NEVER invent a finding | There is no finding quota | a plan with no substantiated defect gets zero findings | fork |
| `team-config/agent/agents/architecture-oracle.md` | NEVER submit it as incremental sections | Submit the whole report as one terminal `yield` | `yield` is terminal, so a section sent alone would end the run without the rest | fork |
| `team-config/agent/agents/architecture-oracle.md` | An INCONCLUSIVE report MUST name the missing prerequisite | An INCONCLUSIVE report | that is what the reader needs to unblock the consultation | fork |
| `team-config/agent/skills/goal-roadmap/SKILL.md` | an input or state that MUST fail | Each slice names: | so a check that passes everything is caught | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/templates/gate.md` | Negative control: <plausible broken outcome that MUST fail> | Only when the change has no requirements (skip_specs true or rename-only deltas) | Requirements in specs/ are the review criteria otherwise. | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/templates/spec.md` | outcome that MUST fail | #### Scenario: Negative control | A restatement of the happy path is invalid | fork |
| `team-config/agent/skills/review-work/references/phase-2-briefs.md` | negative_control: <plausible broken outcome that MUST fail> | End your reply with this block verbatim, filled in. | It is the only record of what you were actually asked | fork |
| `team-config/agent/skills/review-work/references/phase-2-briefs.md` | Negative control: a plausible broken outcome that MUST fail the criterion | Five fields are mandatory for semantic, policy, authorization, transformation, fallback, and boundary criteria. | a verification built by the same person, in the same sitting, from the same mental model as the fix tests that belief | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Changed behavior - MUST include full updated content | MODIFIED requirements workflow: | Using MODIFIED with partial content loses detail at archive time. | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Deprecated features - MUST include **Reason** | **REMOVED Requirements**: Deprecated features | so its users learn why it goes away and where to go instead | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | with SHALL or MUST and avoid | Write normative requirements | `openspec validate` rejects a requirement that has neither | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Every requirement MUST have at least one scenario | Every requirement | `openspec validate` rejects one without | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Every requirement MUST include exactly one | Every requirement | a restatement of a happy path is invalid | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | the request MUST fail | #### Scenario: Negative control | a restatement of a happy path is invalid | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Every tracked checkbox, regardless of marker, MUST have a numbered description | Every tracked checkbox | the apply phase parses the checkbox format to track progress | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Each tracked task MUST end with exactly one | Each tracked task | Prose, bare not-throw checks and later catch-all verification are invalid | fork |
| `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` | Each task group MUST land the tests and documentation | Each task group | when a late group first exercises work from an early one, the failures cascade back through every group in between and force rework | fork |
| `team-config/agent/skills/review-work/openspec/config.yaml` | whose outcome MUST fail | Every requirement has exactly one Scenario named "Negative control" | so the spec proves the requirement rejects bad input and not only that the happy path works | fork |
| `team-config/agent/skills/programming/SKILL.md` | NEVER a unit test pretending to be integration | The real adapter against the real downstream (DB, queue, HTTP) | a fake downstream cannot show the failures only the real adapter and downstream produce | fork |
| `team-config/agent/skills/programming/SKILL.md` | ### Prompt tests: NEVER assert prose | Prompt tests | It stays green while the behavior it claims to guard breaks | fork |
| `team-config/agent/skills/programming/SKILL.md` | A reviewer MUST block it as HIGH | A test must not assert natural-language prompt text. | It stays green while the behavior it claims to guard breaks | fork |
| `team-config/agent/skills/programming/SKILL.md` | `anyio` (NEVER bare `asyncio`) | Apply unless the per-language reference overrides a row with something stricter | AnyIO task groups guarantee all child tasks finish before the block exits | fork |
| `team-config/agent/skills/programming/SKILL.md` | NEVER bare `fetch` in prod | Apply unless the per-language reference overrides a row with something stricter | bare `fetch` has no retry, timeout or error-handling policy and causes silent failures during incidents | fork |
| `team-config/agent/skills/programming/SKILL.md` | (NEVER logrus/zap/zerolog for new code) | for new code | logrus, zap and zerolog are superseded by stdlib `log/slog` | fork |
| `team-config/agent/skills/programming/SKILL.md` | (NEVER pandas) | Use these unless the project's manifest explicitly picks something else | pandas is slower and has weaker types than polars | fork |
| `team-config/agent/skills/programming/SKILL.md` | **uv** (NEVER pip/poetry/conda: | Package / project manager | `uv run` reads the PEP 723 inline metadata every script carries | fork |
| `team-config/agent/skills/programming/references/go/backend-stack.md` | Headers MUST be set before the first | before the first `Write` | Otherwise gin auto-sets | fork |
| `team-config/agent/skills/programming/references/go/concurrency.md` | NEVER for application-scoped dependencies | request-scoped metadata | `context.Value` returns `any` and a missing or mistyped value shows up only at runtime | fork |
| `team-config/agent/skills/programming/references/go/concurrency.md` | MUST be deferred | `WithTimeout` / `WithCancel` | leaks a context goroutine until the parent expires | fork |
| `team-config/agent/skills/programming/references/go/concurrency.md` | // NEVER — the old function-style | Go 1.19+ | the old function-style is type-unsafe | fork |
| `team-config/agent/skills/programming/references/go/type-patterns.md` | The method MUST be unexported | Sealed interface gotchas | Otherwise other packages can implement it | fork |
| `team-config/agent/skills/programming/references/logging.md` | NEVER introduce a second logging framework | A logging lib you like better | its output skips the project's stage routing, formatting, redaction and shipping | fork |
| `team-config/agent/skills/programming/references/python/README.md` | **NEVER** use | to discriminate on type | they silently swallow new variants | fork |
| `team-config/agent/skills/programming/references/python/README.md` | MUST use PEP 723 inline metadata | Every `.py` script — even throwaway | The script IS the environment spec. | fork |
| `team-config/agent/skills/programming/references/python/README.md` | (MUST load for any network code | for any network code | a bare `httpx2.AsyncClient()` is a bug | fork |
| `team-config/agent/skills/programming/references/python/README.md` | Every outgoing HTTP call MUST use | Every outgoing HTTP call | HTTP/2 enabled, tuned connection pool | fork |
| `team-config/agent/skills/programming/references/python/async-anyio.md` | When you MUST use asyncio APIs | Some APIs have no AnyIO equivalent | require direct event loop access | fork |
| `team-config/agent/skills/programming/references/python/data-processing.md` | NEVER pandas. | Polars (with numpy) plus DuckDB | Pandas is 10-50x slower, has weaker types | fork |
| `team-config/agent/skills/programming/references/python/error-handling.md` | MUST handle it | caller is 1-2 levels away | Caller is right there, must handle both | fork |
| `team-config/agent/skills/programming/references/python/httpx2-optimization.md` | Every network request MUST use | Every network request | HTTP/2, brotli+zstd, tuned connection pool, fine-grained timeouts, transport retries, TCP_NODELAY | fork |
| `team-config/agent/skills/programming/references/python/one-liners.md` | MUST use PEP 723 inline metadata | EVERY `.py` script — even throwaway | The script IS the environment spec. | fork |
| `team-config/agent/skills/programming/references/python/one-liners.md` | Every PEP 723 script MUST include these | Every PEP 723 script | the script is its own environment spec | fork |
| `team-config/agent/skills/programming/references/python/textual-tui.md` | NEVER block the event loop | ## Async work | while it is blocked the app cannot handle input or redraw | fork |
| `team-config/agent/skills/programming/references/rust/README.md` | it MUST be `const fn` | If a function CAN be `const fn` | zero runtime cost | fork |
| `team-config/agent/skills/programming/references/rust/async-tokio.md` | NEVER block inside an async task | inside an async task | Symptoms: deadlock, every future stalled, latency cliffs. | fork |
| `team-config/agent/skills/programming/references/typescript/bootstrap.md` | NEVER npm except in legacy projects | If you must use Node | Slowest of the three | fork |
| `team-config/agent/skills/programming/references/typescript/bootstrap.md` | NEVER: | for new services | Express is the COBOL of Node | fork |
| `team-config/agent/skills/programming/references/typescript/bootstrap.md` | NEVER Jest for a new project | NEVER Jest for a new project | Jest's CommonJS-first design fights every modern Node/TS project. | fork |
| `team-config/agent/skills/programming/references/typescript/error-handling.md` | MUST handle it | caller is 1-2 levels away | Caller is right there, must handle both | fork |
| `team-config/agent/skills/coding-agent-sessions/AGENTS.md` | NEVER answer from normalized previews alone | answer from normalized previews alone | for exact evidence | fork |
| `team-config/agent/skills/visual-qa/AGENTS.md` | NEVER hand-edit `visual-qa.mjs` | hand-edit `visual-qa.mjs` | editing it without the source makes tests and runtime disagree | fork |
| `team-config/agent/skills/visual-qa/SKILL.md` | NEVER `tmux capture-pane` | Render the TUI through a real xterm.js terminal in a browser and screenshot it | which degrades truecolor and misaligns wide (CJK) glyphs | fork |

Decision: adopt (66 edits applied: 45 audit findings and 21 M rewrites; every kept fork-owned MUST/NEVER line now states when and why in its section, boundary rules unchanged, checker passes all five checks)
