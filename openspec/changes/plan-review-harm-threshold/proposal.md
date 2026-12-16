# Proposal

## Why

Plan review is the most expensive loop in the goal runs. In the onara KMP goal session (12–16 Dec 2026), `friends-server` needed 18 plan-review rounds, `kmp-friends-invite` 9, and two recipe changes 6 each, every round with two `plan-reviewer` runs. The unhobbling roadmap had ruled plan review out of scope on 2026-12-11 ("review.md rounds since 2026-11-20 mostly 1-4"). The onara data no longer fits that.

A classification of all 263 blockers from the session's 130 plan-review results splits them as follows. The method was a single judge pass (`judge_batch`, anthropic/claude-haiku-5-5, four atomic questions per blocker, nine samples read by hand):

| Subject | Round 1 | Round 2 | Round 3+ | Total | End users or API consumers would see the defect even with every planned check green | The implementer would notice it anyway (a listed test, Verify or QA step fails or cannot be written) |
|---|---|---|---|---|---|---|
| Product behaviour or design | 44 | 31 | 13 | 88 | 80 | 1 |
| The plan's own proof apparatus (tests, Verify commands, checkers, fixtures, device flows) | 58 | 30 | 27 | 115 | 37 | 44 |
| Plan mechanics (records, task order, workflow fields) | 27 | 14 | 5 | 46 | 0 | 21 |
| Alternative design (build vs adopt, simpler approach) | 4 | 6 | 4 | 14 | 2 | 0 |

- **127 blockers carry a path to user, contract or security harm.** These are all product blockers plus the proof and design blockers with harm. They are what plan review is for.
- **The other 136 carry no such path.** Applying only this distinction, 36 of the 102 REJECT results would have been OKAY.
- **`blocker-verifier` does not filter them.** Across the session it confirmed 424 of 474 findings as blocking, because it applies the same threshold.
- **The cause is the threshold itself.** It blocks on anything that breaks "a `## Merge gate` criterion ... of the plan when you review one". The plan's own Verify commands and records are such criteria, so the reviewer blocks on repairable defects in the plan's own machinery.
- **Some blocking demands come from the brief, not the reviewer.** An example from round 2 of the recipe-image change: "the assignment explicitly makes these omissions blocking".

Rounds 3 and later still found 13 real product defects, for example a lock-order race in friend-request accept/decline and duplicate POSTs from generated client retries. Cutting late rounds to delta checks would lose those, so this change does not do that.

Owner's criterion (2026-12-16): any change to the review is welcome when it makes the whole cycle faster or cheaper and the final quality does not drop.

## What Changes

- **Blocking threshold for plan review.** A plan-review blocker needs a path to harm: users or API consumers see wrong behaviour, an existing contract breaks, a security or privacy path opens, or a proof obligation is missing or impossible to meet. A repairable defect in the plan's own apparatus becomes a note, as do record fields, task order and wording. Examples of such defects: a Verify command that would fail, a checker that would reject its evidence, a missing fixture. A test that cannot fail on a broken feature stays a blocker when that feature's failure reaches users.
- **Reviewer prompt and briefs follow the threshold.** This covers `plan-reviewer.md`, the `plan-review-*` system prompts, the schema's plan-review brief and assignment text, and the blocker-verifier's triage. The cap on notes goes: S6 finding A-02 recorded that the model reads such caps literally and drops what lies past them. Mandatory plan records (adoption record fields, scope-cut decisions) are asked for at note level.
- **Apply can repair the apparatus cheaply.** Today a corrected Verify line after plan OKAY costs a plan-update delta review and can force another gate wave, because the plan bytes are bound into the gate. The design decides how an apply-time repair of a proof command is recorded and reviewed without a full plan round, while the proof obligation it serves stays bound. Without this, demoted findings would only move their cost from plan review to F2.
- **Check before this change's plan review.** The design drafts the threshold and prompt text, then replays the round-1 plans of several of the measured changes on their snapshots with the current prompt and the draft. The replay is a measurement spike and ships no code. Recall is measured as the `plan-review-measurement` capability defines, and the result goes into the design before the change enters plan review.
  - If the draft still raises the harm-carrying blockers of those plans, the change proceeds with that evidence.
  - If it does not, the draft is sharpened and replayed again, or the change stops before it spends review rounds.

  The replay cannot show whether cost moves to apply and F2. That is measured forward on the next goal-run slices after the merge. The comparison uses plan-review rounds, review wall time and cost (`goal_metrics.py`), against the post-merge fixes and production errors of the same changes as the quality signal.

Not changed: full review rounds and their count (late rounds find real defects); the F2 and F3 thresholds and their convergence rules; the four boundary rules; the review pins.

## Capabilities

### New Capabilities

### Modified Capabilities
- `openspec-plan-review`: what a plan-review round counts as blocking, what the verifier keeps blocking, and how a round records demoted findings.
- `review-blocker-disposition`: F2, its fix deltas and F3 keep the limb "a merge-gate criterion" in full, so a proof defect still blocks after implementation; only plan review before implementation demotes repairable ones.
- `verification-plan`: how an apply-time repair of a planned proof command is recorded, kept bound to the review, and judged in F2.
- `openspec-design-adoption`: an incomplete `Build vs. adopt` record is a note, except for auth, crypto and protocol mechanisms.

## Impact

- `packages/coding-agent/src/prompts/agents/plan-reviewer.md` and `packages/coding-agent/src/prompts/system/plan-review-{assignment,reject,status}.md`. These are fork-owned (no upstream commits) and were outside S6, because S6 excluded `packages/` as upstream.
- `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` (plan-review brief and assignment), `team-config/agent/agents/blocker-verifier.md`, `team-config/agent/skills/review-work/references/` where they quote the plan-review threshold.
- Possibly `team-config/agent/skills/review-work/scripts/` (gate convergence, plan binding), depending on the design decision for apply-time repairs.
- Schema changes reach projects only through `install-openspec-workflow.mjs`. Running changes keep their installed schema version.
- Measurement inputs stay local (session transcripts, historical plans). Only normalised counts are committed, as `plan-review-measurement` requires.
- Codex budget: the replay costs several plan-reviewer runs on the shared subscription.
- Related: `instruction-writing-guidance` sets the voice the new prompt text is written in. Neither change blocks the other.
