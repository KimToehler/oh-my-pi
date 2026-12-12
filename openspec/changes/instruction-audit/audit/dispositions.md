# Dispositions

One row per finding of the seven area reports in this folder. `applied` findings are applied by tasks.md group 2 with the report's Replacement text, or, where that cell describes the edit instead of giving the text, with the exact text the apply task records in `docs/roadmap-unhobbling/s6-audit.md`, Applied texts. `rejected` findings are reported in `s6-audit.md` with the reason below.

| ID | Report | Confidence | Action | Owner | Disposition | Reason |
|---|---|---|---|---|---|---|
| A-01 | `audit/A-rules.md` | Medium | rewrite | fork | applied | conflict with root `AGENTS.md` "Never use tsc": `--showConfig` prints the file list and does not type-check, so the rewrite says so and both stay true |
| A-02 | `audit/A-rules.md` | Medium | rewrite | fork | applied | numeric output ceiling on reviewer notes (Group 1f); Opus 5.5 follows caps literally and drops notes past them |
| A-03 | `audit/A-rules.md` | Medium | rewrite | boundary | rejected | rejected: boundary rule, kept byte-identical by the roadmap (S6 negative control) |
| A-04 | `audit/A-rules.md` | Low | rewrite | fork | applied | supplies the missing why for three fork-owned MUST lines (S6 requirement: each kept MUST/NEVER says when and why) |
| A-05 | `audit/A-rules.md` | Low | remove | boundary | rejected | rejected: boundary rule, kept byte-identical by the roadmap (S6 negative control) |
| A-06 | `audit/A-rules.md` | Low | rewrite | boundary | rejected | rejected: boundary rule, kept byte-identical by the roadmap (S6 negative control) |
| A-07 | `audit/A-rules.md` | Low | rewrite | fork | rejected | rejected: low confidence and no missing when/why to supply; the text works as is; the incident paragraph is the rule's only concrete reason for `"files": []` |
| A-08 | `audit/A-rules.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: the upstream-PR route conflicts only with a personal memory note, not with repository text |
| A-09 | `audit/A-rules.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: owner-set review gate (independent cold readers); prompt-audit flags review gates a person set up |
| A-10 | `audit/A-rules.md` | Low | rewrite | upstream | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| B-01 | `audit/B-agents-extensions.md` | Medium | rewrite | fork | rejected | rejected for this change: fail-open handling in `merge-gate.ts` is a code behaviour change of the stop gate, not dated instruction text; it needs its own change with tests (reported to the owner as a follow-up) |
| B-02 | `audit/B-agents-extensions.md` | Medium | measure | fork | rejected | rejected: `measure` finding (timeouts are class 3 values); an audit never sets a new value without a measurement |
| B-03 | `audit/B-agents-extensions.md` | Medium | rewrite | fork | rejected | rejected for this change: code behaviour change of the stop gate (killed `git rev-parse`), same follow-up as B-01 |
| B-04 | `audit/B-agents-extensions.md` | Medium | rewrite | fork | rejected | rejected for this change: the denial message lives in extension code next to B-01/B-03; it goes into the same follow-up so `merge-gate.test.ts` covers it |
| B-05 | `audit/B-agents-extensions.md` | Medium | rewrite | fork | rejected | rejected for this change: code change to validator output handling, same follow-up as B-01 |
| B-06 | `audit/B-agents-extensions.md` | Medium | measure | fork | rejected | rejected: `measure` finding (effort pins are class 3 values set per reviewer; no sweep exists to justify a new value) |
| B-07 | `audit/B-agents-extensions.md` | Medium | rewrite | fork | applied | supplies the missing why for the all-caps obligations of `architecture-oracle.md` (Fable 5.2 pin: absolute rules without a reason pile up caution) |
| B-08 | `audit/B-agents-extensions.md` | Medium | rewrite | fork | applied | `review_scope item 4` and `CHECK 1` are undefined for the verifier; the rewrite names what they are |
| B-09 | `audit/B-agents-extensions.md` | Medium | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: the blocking-threshold copies are review-gate criteria; aligning them changes what blocks a gate |
| B-10 | `audit/B-agents-extensions.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: review-gate condition built from past waves; consolidating it needs a measured triage run |
| B-11 | `audit/B-agents-extensions.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: error mapping in extension code; part of the B-01 follow-up |
| B-12 | `audit/B-agents-extensions.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: the narrow phrase list is deliberate (status updates must not trigger the gate) |
| B-13 | `audit/B-agents-extensions.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: whether the reviewer fallback `anthropic/claude-opus-5` is meant or stale is a seed decision outside the instruction text |
| C-01 | `audit/C-commands.md` | Medium | remove | upstream | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| C-02 | `audit/C-commands.md` | Medium | rewrite | upstream | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| C-03 | `audit/C-commands.md` | Medium | rewrite | upstream | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| C-04 | `audit/C-commands.md` | Medium | rewrite | upstream | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| C-05 | `audit/C-commands.md` | Medium | rewrite | upstream | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| C-06 | `audit/C-commands.md` | Medium | rewrite | upstream | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| C-07 | `audit/C-commands.md` | Medium | rewrite | upstream | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| C-08 | `audit/C-commands.md` | Low | flag | upstream | rejected | rejected: upstream-owned text (root `AGENTS.md` from upstream, or OpenSpec 1.15.0 generated command text); an edit here conflicts at the next sync, so it goes upstream instead |
| D-01 | `audit/D-review-work.md` | High | rewrite | fork | applied | the named spec exists only in this repository (`openspec/specs/openspec-plan-review/spec.md:120`) while the skill is installed into every repository; the sentence states the rule itself, so the rewrite points at the schema's gate instruction |
| D-02 | `audit/D-review-work.md` | Medium | rewrite | fork | applied | Phase 5 "write no human-readable summary" conflicts with Phase 4's report template; the rewrite says Phase 5 means no summary file |
| D-03 | `audit/D-review-work.md` | Medium | rewrite | fork | applied | conflicts with the same instruction's deterministic `Verify:` rule (validator-enforced) |
| D-04 | `audit/D-review-work.md` | Medium | rewrite | fork | applied | the `HEAD~1` default disagrees with the record's merge-base `diff_base` |
| D-05 | `audit/D-review-work.md` | Medium | rewrite | fork | applied | the verbatim brief names "Phase 2.5", which the auditor cannot read; the rewrite names the five fields |
| D-06 | `audit/D-review-work.md` | Medium | rewrite | fork | applied | boosters (`IMPORTANT`, `CRITICAL`) next to their own reasons (Group 1a) |
| D-07 | `audit/D-review-work.md` | Medium | rewrite | fork | rejected | rejected: the per-file progress line has an owner-stated reason (the user sees progress, an interrupted run keeps its files); not a dated workaround |
| D-08 | `audit/D-review-work.md` | Medium | remove | fork | applied | padding sentences that restate each artifact's first line (Group 1c) |
| D-09 | `audit/D-review-work.md` | Medium | rewrite | fork | applied | history narrative (a diff against a past brief design) in place of the rule's reason |
| D-10 | `audit/D-review-work.md` | Medium | rewrite | fork | applied | incident numbers (15,715 green tests) as the rule's reason; the reason stays without them |
| D-11 | `audit/D-review-work.md` | Medium | rewrite | fork | applied | history narrative; the invariant stays |
| D-12 | `audit/D-review-work.md` | Medium | rewrite | fork | applied | all-caps NEVER on a statement of fact about extension code, not an obligation |
| D-13 | `audit/D-review-work.md` | Medium | rewrite | fork | applied | pinned model value that rots when `auditor.md` changes; `reviewer-pin.mjs` resolves the real pin |
| D-14 | `audit/D-review-work.md` | Medium | rewrite | fork | applied | migration-relative phrasing ("used to", "now"); the boundary statement stays |
| D-15 | `audit/D-review-work.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: the 450K brief limit carries its verified reason |
| D-16 | `audit/D-review-work.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: research citations behind the depth classes; removing them changes the review policy's stated basis |
| D-17 | `audit/D-review-work.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: legacy-plan instruction pinned by `validate-gate-record.test.mjs` |
| D-18 | `audit/D-review-work.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: accreted conditionals each enforced by a script; no rewrite is shown safe without a measured gate run |
| D-19 | `audit/D-review-work.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: illustrative model id also used as test data by two scripts |
| E-01 | `audit/E-programming.md` | High | rewrite | fork | applied | the `refactor` and `remove-ai-slops` skills do not exist in the repository or the installed agent dirs |
| E-02 | `audit/E-programming.md` | High | rewrite | fork | applied | named script `new-project.go` does not exist; the script is `scripts/go/new-project.py` |
| E-03 | `audit/E-programming.md` | High | rewrite | fork | applied | named scripts live under `scripts/python/` |
| E-04 | `audit/E-programming.md` | High | rewrite | fork | applied | Phase 0 makes every on-demand reference mandatory reading, while the language READMEs say load on demand; the rewrite keeps the README rule |
| E-05 | `audit/E-programming.md` | Medium | rewrite | fork | applied | all-caps boosters and "no exceptions" pressure (Group 1a); the obligations stay in plain words |
| E-06 | `audit/E-programming.md` | Medium | rewrite | fork | applied | mandatory 11-item recital in every reply (Group 1f output choreography); the checks stay |
| E-07 | `audit/E-programming.md` | Medium | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: manifest-wins versus "only acceptable setup": which one governs is the owner's toolchain policy |
| E-08 | `audit/E-programming.md` | Medium | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: Go "don't refactor" versus the 250-line split rule: the owner decides which wins |
| E-09 | `audit/E-programming.md` | Medium | rewrite | fork | applied | pinned, partly retired model ids in an example table (Group 2 volatile specifics) |
| E-10 | `audit/E-programming.md` | High | rewrite | fork | applied | the skill covers four languages, the heading says three |
| E-11 | `audit/E-programming.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: example model names in a test illustration; harmless |
| E-12 | `audit/E-programming.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: year in a heading; harmless |
| F-01 | `audit/F-debugging-and-review-skills.md` | high | rewrite | fork | applied | the cited path does not exist; the adapter defaults are in `packages/coding-agent/src/dap/defaults.json` |
| F-02 | `audit/F-debugging-and-review-skills.md` | high | rewrite | fork | applied | no `security-research` skill exists |
| F-03 | `audit/F-debugging-and-review-skills.md` | high | rewrite | fork | applied | no `security-research` skill exists |
| F-04 | `audit/F-debugging-and-review-skills.md` | high | rewrite | fork | applied | no `writing-plans` skill exists |
| F-05 | `audit/F-debugging-and-review-skills.md` | high | rewrite | fork | applied | the fork's integration branch is `main`; there is no `dev` |
| F-06 | `audit/F-debugging-and-review-skills.md` | high | rewrite | fork | applied | "short"/"a minute" is false for 533-3,238-word references |
| F-07 | `audit/F-debugging-and-review-skills.md` | medium | rewrite | fork | applied | the module count is stale (15 modules, not 12) |
| F-08 | `audit/F-debugging-and-review-skills.md` | medium | rewrite | fork | applied | shouted pressure heading (Group 1a) |
| F-09 | `audit/F-debugging-and-review-skills.md` | medium | rewrite | fork | applied | "MANDATORY"/"Non-negotiable" boosters next to per-row reasons (Group 1a) |
| F-10 | `audit/F-debugging-and-review-skills.md` | low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: safety invariant list; kept |
| F-11 | `audit/F-debugging-and-review-skills.md` | medium | rewrite | fork | applied | pressure language around the tool rule (Group 1a); the rule stays in plain words |
| F-12 | `audit/F-debugging-and-review-skills.md` | medium | remove | fork | applied | duplicate MUST of `debugging/SKILL.md` (Group 1c) |
| F-13 | `audit/F-debugging-and-review-skills.md` | medium | rewrite | fork | applied | standing fan-out mandate (Group 1d); the rewrite delegates only independent, sizeable hypotheses |
| F-14 | `audit/F-debugging-and-review-skills.md` | medium | rewrite | fork | rejected | rejected: the three orthogonal oracles are the skill's documented method, named in its description; changing their number is a method change that needs a measurement, not a wording fix |
| F-15 | `audit/F-debugging-and-review-skills.md` | medium | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: independent visual review is a real check (keep-list 12); needs an eval before any cut |
| F-16 | `audit/F-debugging-and-review-skills.md` | medium | rewrite | fork | rejected | rejected: the text is read by the `oracle` agent, whose seed pin is a non-Claude model; Claude thinking-depth guidance does not apply |
| F-17 | `audit/F-debugging-and-review-skills.md` | low | rewrite | fork | rejected | rejected: low confidence and no missing when/why to supply; the text works as is |
| F-18 | `audit/F-debugging-and-review-skills.md` | low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: reviewer skepticism; keep unless an eval shows false positives |
| F-19 | `audit/F-debugging-and-review-skills.md` | medium | rewrite | fork | applied | conflicts with `debugging/SKILL.md` and `08-qa.md`, which prefer omp's `browser`; booster removed |
| F-20 | `audit/F-debugging-and-review-skills.md` | low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: platform scope of pwndbg; harmless |
| F-22 | `audit/F-debugging-and-review-skills.md` | low | rewrite | fork | rejected | rejected: low confidence and no missing when/why to supply; the text works as is |
| F-23 | `audit/F-debugging-and-review-skills.md` | low | rewrite | fork | rejected | rejected: low confidence and no missing when/why to supply; the text works as is |
| F-24 | `audit/F-debugging-and-review-skills.md` | low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: diff-size heuristic; no over-scoping observed |
| F-25 | `audit/F-debugging-and-review-skills.md` | low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: test scope in the fix phase; the owner decides |
| F-26 | `audit/F-debugging-and-review-skills.md` | medium | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: commit mechanism depends on the harness |
| F-27 | `audit/F-debugging-and-review-skills.md` | low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: cleanup example; low risk |
| F-28 | `audit/F-debugging-and-review-skills.md` | low | rewrite | fork | rejected | rejected: low confidence and no missing when/why to supply; the text works as is |
| F-29 | `audit/F-debugging-and-review-skills.md` | low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: needs a routing eval |
| F-30 | `audit/F-debugging-and-review-skills.md` | low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: examples inside a verbatim brief |
| G-01 | `audit/G-small-skills.md` | High | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: credential-safety prohibition in `app-qa-drivers/SKILL.md`, a file the open `credentials-rule-scope` change edits |
| G-02 | `audit/G-small-skills.md` | High | rewrite | fork | applied | the CLI finds `data/` itself (`core.py:14`) |
| G-03 | `audit/G-small-skills.md` | High | rewrite | fork | applied | hardcoded counts (70, 83) contradicted by the directory |
| G-04 | `audit/G-small-skills.md` | Medium | add | fork | applied | `$SKILL_DIR` is used and never defined, so the commands resolve to `/scripts/...`; applied with `SKILL_DIR=$(realpath skill://frontend)` instead of the report's fixed `~/.omp/agent/skills/frontend`, which points at the wrong copy under a profile, a `PI_CODING_AGENT_DIR` root or a project skill (design.md, Decision 5) |
| G-05 | `audit/G-small-skills.md` | Medium | rewrite | fork | applied | the axiom contradicts the file's own branch 4 |
| G-06 | `audit/G-small-skills.md` | Medium | move | fork | rejected | rejected for this change: `app-qa-drivers/SKILL.md` is edited by the open `credentials-rule-scope` change; the move waits for that merge |
| G-07 | `audit/G-small-skills.md` | Medium | remove | fork | applied | trigger restatement in the body, duplicate of the description (Group 3 split) |
| G-08 | `audit/G-small-skills.md` | Medium | rewrite | fork | applied | argues against a phantom "two-wave cap" (Group 1c anchoring) |
| G-09 | `audit/G-small-skills.md` | Medium | add | fork | rejected | rejected: adds new design guidance; this change applies removals and rewrites only (candidate for a frontend follow-up) |
| G-10 | `audit/G-small-skills.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: quality-bar register; never measured |
| G-11 | `audit/G-small-skills.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: roadmap execution-policy lines; recurrence unknown |
| G-12 | `audit/G-small-skills.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: external counts; harmless |
| G-13 | `audit/G-small-skills.md` | Low | flag | fork | rejected | rejected: `flag` finding, no edit proposed; it needs an owner decision: approval gate whose setter is unrecorded |
