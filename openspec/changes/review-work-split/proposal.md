# Proposal

## Why

`team-config/agent/skills/review-work/SKILL.md` is 598 lines and 96,980 characters, and every F2 run loads all of it before Phase 0, although up to the first reviewer dispatch a run needs only the top matter and Phase 0 to Phase 3 (48,390 characters), an F2 run Fix waves besides, and Phase 4, Phase 5 and Standing answers are needed only later or never. The `read` tool returns 50 KB per call, so the file arrives in two reads, and its second half (Phase 4 onward) is read only when the agent asks for it again. The two gate lesson rules (`lesson-openspec-gate-pitfalls`, `lesson-review-work-gate-mechanics`) cost 724 characters of rule listing in every request of every repository and repeat steps the skill already defines; the lesson-pipeline change left them for this slice (`openspec/changes/archive/2026-12-09-lesson-pipeline/proposal.md`, rows 11 and 12).

## What Changes

- `review-work/SKILL.md` becomes a core of at most 150 lines: the phase sequence, which reference file to read before each phase, and the hard stop rules. Each stop rule is one line that names the heading holding its full text. The Phase 4 and Phase 5 files are read after the last verdict and also before a stored record is judged or a merge question answered, since such a session gets no new verdict.
- The rest moves, unchanged in substance, into reference files under `team-config/agent/skills/review-work/references/`: one per phase or topic (Phase 0 to 0.6, `Change verification`, Phase 1 QA, Phase 2 briefs with Phase 2.5, Phase 3 with the model check and trailer repair, Phase 4 with the final report, `Blocker disposition`, `Fix waves`, `Standing answers in a goal run`, Phase 5 with `Enforcement`). Every phase and section heading keeps its exact text and occurs in exactly one file of the skill, so internal step references such as `Fix waves step 3a` still name one place.
- Text that appears twice is kept once: the core's "omp rules for this skill" bullets restate phase text (dispatch rules, trailer storage, model fields, record path); each fact the phase text already states leaves the core, and a fact only a bullet states moves into its phase (design D2). Both reviewer briefs stay verbatim and complete, because they are sent as written.
- The items of `team-config/agent/rules/lesson-openspec-gate-pitfalls.md` and `lesson-review-work-gate-mechanics.md` move into the reference file of the step they concern; both rules are deleted. Items that apply while planning an `omp-gated` change (tasks.md row syntax, evidence Verify commands, another lane's change, editing during blocker-verifier triage) go to a planning reference that the `openspec` skill names before any artifact of a change is created or edited, that the `omp-gated` schema's `tasks` and `review` instructions name, in one added line each, and that a new short rule `openspec-change-artifacts` (globs `**/openspec/changes/**`) names as its whole body, so a session asked to edit a change file without loading the `openspec` skill still meets the pointer in its rule listing; the lane item gains one sentence saying to name the lane and ask before changing its files (design D3).
- Every reference from outside the skill to a review-work section or step names its file: the rules, agents and commands under `team-config/agent/`, `integration-review/SKILL.md`, `goal-roadmap/SKILL.md`, the `omp-gated` schema and tasks template, the scripts that name a phase in a comment or message, and `team-config/README.md`. The inventory is in design.md.
- A new test, `team-config/tests/review-work-references.test.ts`, resolves every such reference against the skill's files and headings, refuses a phase or section name that is not in canonical form, and fails when a heading is renamed. It runs in `bun run test:team-config`.
- The `SKILL.md:<n>` line pointers of the open follow-ups in `team-config/README.md` are rewritten to the file and line that now hold the text they describe.
- design.md records how many characters an F2 run and an on-demand run read up to their first dispatch, before and after.
- Not in this change: any change to what the gate requires, QA rule triggers (slice 4), and pruning or answering the README follow-up list (design Non-Goals).

## Capabilities

### New Capabilities

- `review-work-skill-layout`: how the review-work skill is laid out (a short core plus reference files read per phase), that every reference to one of its sections or steps resolves, and where the former gate lesson rules are carried.

### Modified Capabilities

- `review-trailer`: three requirements name the shipped `SKILL.md` as the file holding the briefs and Phase 3; they name the review-work skill's reference files instead.
- `review-blocker-disposition`: "Accept eligibility is the negation of the blocking threshold" names the threshold "in `review-work/SKILL.md`"; it names the threshold of the review-work reviewer briefs instead.

## Impact

- `team-config/agent/skills/review-work/SKILL.md` rewritten as the core; new `team-config/agent/skills/review-work/references/*.md`.
- `team-config/agent/rules/lesson-openspec-gate-pitfalls.md` and `lesson-review-work-gate-mechanics.md` deleted; new `team-config/agent/rules/openspec-change-artifacts.md` (a description plus one pointer line); the shipped rule listing shrinks by 724 characters per request and grows by the new rule's line, about 300, net about 420 (budget in `team-config/tests/rule-listing.test.ts` unchanged).
- Reference updates in `team-config/agent/rules/{merge-gate-proof,plan-merge-gate,plan-review-process}.md`, `team-config/agent/agents/blocker-verifier.md`, `team-config/agent/skills/{integration-review,goal-roadmap}/SKILL.md`, `team-config/agent/skills/review-work/openspec/schemas/omp-gated/{schema.yaml,templates/tasks.md}`, `team-config/agent/skills/review-work/scripts/{gate-convergence,validate-gate-record}.mjs` (comment and one printed hint), `team-config/README.md`; one added pointer line in `team-config/agent/skills/openspec/SKILL.md`.
- New test `team-config/tests/review-work-references.test.ts`.
- Projects that copied the `omp-gated` schema get the two added schema pointer lines only after `install-openspec-workflow.mjs` runs there; installed agent directories get the split, the `openspec` skill's pointer and the `openspec-change-artifacts` rule, and lose the two lesson rules, on the next `scripts/install-team-config.ts` run.
- Follow-ups: the four open items of `team-config/README.md` `## Follow-ups` that point into `SKILL.md` (lines 493, 497, 500, 506) are not taken: this change does not resolve them, so they stay open and only their `path:line` pointer changes (design D6). Pruning the list is out of scope.
