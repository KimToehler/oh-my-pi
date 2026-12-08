# Proposal

## Why

Every lesson so far became a rule. The team rule set ships 28 listed rules, 22 of them `lesson-*` files, and their one-line listing (name, globs, description) is part of every request in every repository: 6,347 characters, about 2.4k tokens (baseline in design.md). Several lessons repeat a tool doc, another rule or a repo AGENTS.md; three match every file (`**/*`). A lesson that a test or a comment could carry costs nothing per request, so the filing order has to change before the rule set grows further.

## What Changes

- Replace `team-config/agent/rules/lesson-scope.md` with a filing-order rule `lesson-filing`: a lesson becomes, in this order, (1) a test when it can be checked, (2) a comment at the code it concerns, (3) a paragraph in the `AGENTS.md` of the affected folder, (4) only when none fits, a rule with the narrowest glob. The directory-and-globs check of `lesson-scope` survives inside tier 4.
- `team-config/agent/AGENTS.md` "Lessons and team rules" routes corrections through that order; `learn` holds only what none of the four can carry (design D2). `context-review/SKILL.md` points at the new rule.
- Apply the disposition table below to the 22 `lesson-*` rules: delete, merge into an existing rule or agent prompt, or keep shortened under a name without the hash suffix.
- Shorten or narrow the three `**/*` rules: `lesson-hashline-ranges-from-displayed-lines-only` and `lesson-verify-merged-carrier-before-blocking-5bd74f54244ccd4f` are deleted (their content is carried elsewhere), `worktrees` keeps `**/*` with a shorter description and body.
- Add `team-config/tests/rule-listing.test.ts`: a budget guard for the listed rule set, loaded through omp's own rule parser and bucketing, and a length limit for `**/*` rules.
- Unchanged: `destructive-git-consent`, `app-qa-evidence`, `ui-automation-credentials` (trigger tests `team-config/tests/destructive-git-consent.test.ts`, `qa-rule-triggers.test.ts`), `evidence-discipline`, `team-config/agent/agents/blocker-verifier.md`.
- Not in this change: the `review-work` split (slice 3), QA triggers (slice 4), the Follow-ups list in `team-config/README.md`, and the learned-memory file outside the repository (design Non-Goals).

### Disposition of the 22 lesson rules

**Status: proposal. Tim sets the final column before apply; the budget in the spec follows the confirmed table (design D5).** Chars = listing characters per request today.

| # | Lesson rule | Chars | Proposed | Target | Reason |
|---|---|---|---|---|---|
| 1 | `lesson-a-regression-test-for-mock-pollution-…` | 177 | delete (superseded) | none | The root `AGENTS.md` already bans `mock.module()`; no other team repository uses Bun's `mock.module` (onara, weaver, slai, yorizon, harness2 checked: 0 files). Its origin repository is not on this machine. |
| 2 | `lesson-answer-model-effort-config-questions-…` | 179 | delete (superseded) | none | Describes one user's router and model config; the team seed now uses the built-in providers. Personal remainder belongs in the user's `AGENTS.local.md`, not the team set. |
| 3 | `lesson-answer-only-about-the-worktree-…` | 150 | keep as rule, merged | `plan-handoff` "While reporting" | Reporting discipline; one bullet together with #8. |
| 4 | `lesson-avoid-early-exit-pipelines-…` | 159 | keep as rule | `lesson-bash32-strict-mode` | Not checkable without a shell linter the repos lack; `**/*.sh` is already narrow. Body shortened. |
| 5 | `lesson-bun-test-load-order-…` | 189 | keep as rule | `lesson-bun-test-load-order` | General Bun knowledge; the only Bun-test repo's root `AGENTS.md` is upstream-owned and always loaded. |
| 6 | `lesson-check-additions-with-diff-markers-…` | 182 | comment (agent prompt) | `agents/auditor.md`, one sentence | Concerns the diff reviewer only; its glob lists it to every coding session. |
| 7 | `lesson-hashline-ranges-from-displayed-lines-only` (`**/*`) | 214 | delete (superseded) | none | Repeats the edit tool's own doc, which is in every request, and the tool's boundary warnings. |
| 8 | `lesson-keep-next-step-advice-…` | 170 | keep as rule, merged | `plan-handoff` "While reporting" | Near-duplicate of #3. |
| 9 | `lesson-migrating-an-adapter-…` | 169 | keep as rule | `lesson-migrating-onto-shared-engine` | General migration risk; body shortened. |
| 10 | `lesson-never-end-a-turn-waiting-…` | 166 | delete (superseded) | none | `plan-handoff` "Check timestamps…" and the system prompt's `proc://`/`agent://` guidance carry it; the `wait` tool replaced ending a turn to wait. |
| 11 | `lesson-openspec-gate-pitfalls` | 330 | keep unchanged | — | Gate mechanics; moving them is slice 3. |
| 12 | `lesson-review-work-gate-mechanics` | 394 | keep unchanged | — | Same as #11. |
| 13 | `lesson-scope` | 238 | replaced | `lesson-filing` | This change. |
| 14 | `lesson-separate-mutation-liveness-…` | 195 | test (onara) | none here | onara's `ExerciseProcessingFenceIT` "user cancellation still permits narrow non-cancellable marker cleanup" carries the case (matched by test name; check before apply). |
| 15 | `lesson-size-gate-to-audience` | 264 | keep as rule, merged | `plan-merge-gate` "Risk tier" | Overlaps the Risk tier section and contradicts it ("two fix rounds per lane" against "budget ask after one fix round"); the value-proof and decision-correctness points move over. |
| 16 | `lesson-sweep-and-startup-callers-…` | 153 | test (onara) | none here | onara's `DisciplineGenerationReconcilerTest` "reconcile continues after a bad row" pins the loop. |
| 17 | `lesson-terminal-artifact-discovery-…` | 164 | keep as rule | `lesson-terminal-artifact-discovery` | onara pattern without a test found there; stays until one exists (design D4). |
| 18 | `lesson-test-migrations-with-prior-bytes-…` | 201 | keep as rule, merged | `lesson-persistence-compat` | One rule with #20: both guard a change to a persisted shape. |
| 19 | `lesson-verify-merged-carrier-…` (`**/*`) | 226 | delete (superseded) | none | `plan-handoff` "Verify before reporting a blocker" states it nearly verbatim. |
| 20 | `lesson-verify-persistence-api-callers-…` | 223 | keep as rule, merged | `lesson-persistence-compat` | See #18. |
| 21 | `lesson-verify-subagent-tests-discriminate-…` | 207 | keep as rule, merged | `delegation` (TTSR on the task tool, not listed) | The RED half repeats `evidence-discipline`; the lane checks belong where subagents are dispatched. |
| 22 | `lesson-verify-the-constraint-…` | 186 | keep as rule | `lesson-verify-the-constraint` | General; body shortened from 2.9 KB. |

No lesson lands in a folder `AGENTS.md`: none is a convention of one directory that sessions start in (design D3).

## Capabilities

### New Capabilities

- `lesson-filing`: where a learned lesson is filed and what the shipped rule set costs per request.

### Modified Capabilities

- `gate-workspace-layout`: the scenario "Plan rules follow plans" names the two lesson rules merged away (#3, #15); it names their carriers instead.

## Impact

- `team-config/agent/rules/`: one rule replaced, 22 lesson files deleted, merged or renamed; `plan-handoff.md`, `plan-merge-gate.md`, `delegation.md`, `worktrees.md` edited.
- `team-config/agent/AGENTS.md`, `team-config/agent/agents/auditor.md`, `team-config/agent/skills/context-review/SKILL.md`.
- New test `team-config/tests/rule-listing.test.ts` (runs in `bun run test:team-config`).
- Installed agent directories pick the change up on the next `scripts/install-team-config.ts` run, which removes files no longer shipped.
- `rule://` names of renamed lessons change; nothing in the repository links them (checked with `git grep`).
