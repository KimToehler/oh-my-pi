# Proposal

## Why

After implementation, a review blocks on anything that breaks a sentence of the plan. In autonomous goal runs that turns rare display glitches and missing tests into full review rounds.

Measured on one Onara goal run on 2026-12-30 (session `01a2af74`, six interface slices):

- **96 fix-delta reviews, 86 of them REJECT.** They cost about 102 USD, and the whole run about 324 USD that day (list prices). One slice was rejected 22 times in a row while the reviewed range grew from 3 to 63 commits.
- **Three quarters of the 207 blockers were about proof only** (156): missing or weak tests, QA scripts, evidence records. 51 concerned the app or a QA tool, and 40 of those were transient or cosmetic. No blocker showed data loss in the shipped app. These counts come from one pass of a small model, of which the heaviest app cases were read by hand.
- **The text demands it.** `review-blocker-disposition` says a missing proof of any material behaviour breaks the value proof, and `plan-reviewer.md` applies the merge-gate limb "in full" to every fix delta.
- **The specs feed it.** The slices promise absolute display behaviour ("never", "exactly once") for overlaps such as a late answer during a second action, so each new overlap is a broken requirement.

A static replay of the rules below on the 86 rejected rounds would have cleared 51 of them, worth about 55 USD. Later rounds would have differed, so this is an estimate and no promise.

The reviewer model changed on the same day (GPT-6.1 Sol to 6.2 Sol, since then 6.3 Astra for `plan-reviewer`), without a measurement on fix deltas. How much of the loop comes from the model and how much from the text is open.

Owner's rules (2026-12-31): a rare display error that heals itself and changes no data is a follow-up, also when it breaks a spec sentence. A missing test over correct code is added without a new review round. A broken QA run is repaired and repeated. Data loss, security, money, a lasting wrong state and an unusable function always block.

This change was planned as `review-consequence-threshold` and implemented. Its merge gate then stopped after five waves: each wave since the second found a gap in the rules for repairing a check, which stood in four texts. The owner had it planned again with those rules in one place. The threshold texts stay, apart from one sentence of `blocker-disposition.md`.

## What Changes

- **One threshold after implementation.** F2, its fix deltas and an on-demand `integration-review` block on lasting harm. A wrong display that reaches no protected asset, breaks no contract, keeps nobody from finishing a step, changes no data, passes by itself or with the next ordinary action, and needs a coincidence is a note. A gap in proof is a note too.
- **Four proof defects still block:** the guard of a protected asset is unproven, the change weakens an existing check, a recorded result is shown to be wrong, or a QA tool changes data that is not its own or opens access.
- **The Mandatory class sets depth only.** `concurrency-state` still buys two reviewers and a test per scenario, but no longer turns a display glitch into a blocker. The classes for secrets, schema and wire contracts keep their exclusions.
- **Proof repairs cost no review round.** A commit that only adds a test or repairs a QA script is exempted in the ledger by its diff, and its run then shows whether the product works. After a passed F2 wave it lands after the merge by the light path. When the new test fails, what it shows is judged by the blocking threshold: harm is fixed and reviewed, anything less is a follow-up.
- **One place for repairing a check.** A new reference `proof-repair.md` holds the rules for adding or mending a check, whether F1, F2, F3 or work without a plan needs it. The other texts point to it. After any repair, every result it can change is taken again, also a green verification gate of an F3 cleanup.
- **A narrower second look.** After a REJECT the next reviewer gets the earlier blockers. It judges whether they are resolved and what the amendment broke, instead of searching the whole range for new notes. Real harm it meets in older commits still blocks.
- **Interface requirements promise ordinary use.** The spec-writing instruction asks for what holds in ordinary use and for stored data, not for absolute display promises under rare overlaps. Plan review treats such an overlap as a note as well, so it no longer pushes planners to write them.
- **Replay before rollout.** Stored fix deltas and one delta with planted defects are reviewed with the old and the new text on GPT-6.1 Sol, 6.2 Sol and 6.3 Astra. The change merges only when the final text blocks every known harm on the pinned model. The comparison also gives the owner numbers for choosing the fix-delta model; the pin itself does not change here.

## Capabilities

### New Capabilities

### Modified Capabilities
- `review-blocker-disposition`: which blockers may stay unfixed follows the new threshold; the requirement that post-implementation lanes block on every proof defect goes away.
- `post-implementation-review`: what blocks after implementation, how proof repairs land, what a re-review judges, and what happens to a missing test after a passed wave.
- `change-verification`: a missing proof still blocks a plan, and after implementation only in the four cases.
- `openspec-plan-review`: the display exception holds before implementation too, and interface requirements promise ordinary use.

## Impact

- One line a script prints: after a second REJECT `gate-convergence.mjs` names accept as a choice only for eligible or covered blockers. What it records and its exit codes stay.
- Otherwise instruction text only: `packages/coding-agent/src/prompts/agents/plan-reviewer.md`, `team-config/agent/agents/{auditor,blocker-verifier}.md`, `team-config/agent/skills/review-work/references/{blocker-disposition,change-verification,phase-1-qa,phase-2-briefs,phase-5-record,fix-waves}.md` and the new `proof-repair.md` beside them, the phase map of `review-work/SKILL.md`, `team-config/agent/skills/integration-review/SKILL.md`, `team-config/agent/rules/plan-review-process.md`, and the `specs` instruction of the `omp-gated` schema.
- **Order:** `goal-run-review-loop-limits` is being implemented and edits the same step of `fix-waves.md`. It merges first; this change starts on that text.
- **Risk:** a real defect described as a display glitch reaches users. The replay, the planted defects and the unchanged F2 whole-diff review limit it.
- Native plan mode's threshold, the review budgets, the depth rules, the validators and the reviewer pins stay as they are.
- The running Onara goal keeps its rules: its roadmap excludes changes to the reviewer threshold, and only the owner lifts that.
- Cost: the replay is 36 reviewer runs, roughly 50 to 90 USD at list price on the shared Codex subscription. One sharpening of the threshold text added 18 runs and was taken back; the replay's pass rule was corrected afterwards (design D6). Each later change of the text adds 12 runs; the re-plan makes one.

## Follow-ups destination

`docs/follow-ups/`
