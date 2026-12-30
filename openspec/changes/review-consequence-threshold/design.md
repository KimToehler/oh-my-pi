# Design

## Context

See proposal.md, Why. What constrains the approach:

- **Four copies of the threshold.** Reviewers cannot follow references to a skill, so the paragraph stands verbatim in the two briefs of `phase-2-briefs.md`, in `integration-review/SKILL.md` and, reworded, in `plan-reviewer.md` `<decision>`. `auditor.md` holds a short fallback for a brief without one. `blocker-verifier.md` condition 4 holds the plan-review form.
- **One agent, two jobs.** `plan-reviewer` reviews plans before implementation and fix deltas after it. It tells them apart by the assignment.
- **The ledger decides commits, not findings.** `GC ready` needs a verdict or an exemption for every commit since the baseline. `GC exempt` takes any commit without an open REJECT, with a free-text reason. No script change is needed for D3.
- **After a passed wave the head is bound.** A code commit after `reviewed_sha` voids the record. `phase-5-record.md` already sends informative comments to the task worktree after the merge, and `light-merge-path` already lets a missing test merge on green checks.
- **A parallel lane.** `goal-run-review-loop-limits` rewrites step 5d of `fix-waves.md` and `standing-answers.md`. Its specs do not overlap with these.

## Goals / Non-Goals

**Goals:**
- One reading of "blocks after implementation" in every reviewer text, short enough to survive in four copies.
- No new script, record field or review step.

**Non-Goals:**
- The threshold of native plan mode, whose assignment does not announce an apply repair record.
- Budgets, depth, wave rules, ledger and record validators, reviewer pins.
- The Onara roadmap's own rule against threshold changes; its owner edits it.
- Rewriting existing specs in other repositories. The threshold already covers their absolute display promises.

## Decisions

### D1. The threshold reads limb (a) by what lasts

The two briefs and `integration-review/SKILL.md` get these two paragraphs directly after the existing threshold paragraph, and `plan-reviewer.md` gets them as a third point of `<decision>` that opens with "After implementation, in a fix delta of a merge gate,". Its second point loses "and in every fix delta of a merge gate".

> Read limb (a) by what lasts. It is met when stored data or input the user entered is lost, duplicated or wrong; when a wrong state stays although the user carries on normally; when a user cannot finish a step the change offers, also with a keyboard, a screen reader or large text; when an existing consumer or contract breaks; or when something the change promises is wrong in ordinary use, without a coincidence. A wrong display, focus, animation or announcement is a note when all three hold: it changes no stored data and no entered input, it passes by itself or with the next ordinary reload, retry or navigation, and it needs a coincidence, such as a late or failed answer during another action, or a second device changing the same item. That holds even when it contradicts the words of a requirement or a `## Merge gate` criterion, and under every Mandatory class: the class sets how deep you look, not what blocks. When you cannot tell whether the wrong state lasts, it blocks.
>
> A gap in proof is a note: a missing test, a test that cannot fail, a QA script, checker or evidence record that is broken or could accept a bad run. Start that note with `repair:` and name the test or run that closes it. First read the code the proof covers: when the code is wrong, report the code. A proof defect blocks in four cases only: the unproven behaviour guards a protected asset; the change removes or weakens an existing check, or a `repairs.md` entry proves less than the command it replaces; a recorded result is shown to be wrong; or a test or QA tool changes data other than its own fixtures or opens access.

`auditor.md` gets one sentence for a brief without a threshold: a passing display error that needs a coincidence and changes no data, and a gap in proof over correct code, are risks and not blockers.

*Why not keep "a proof defect blocks" as the predecessor did?* Its argument was that a check that cannot fail lets a broken feature merge. The gap that remains is a feature that is broken while the reviewer reads its code as right. Against that stand F1 on the real surface and F2 on the whole diff, and the test is still written. The price of the old rule is measured: 120 of 207 blockers.

*Why three conditions for a display error, not a severity word?* The reviewer checks conditions against the code. A word such as "minor" invites a label, which `Blocker disposition` forbids.

*Alternative: let the orchestrator overrule blockers.* Rejected: the author of the code would judge its own findings.

### D2. Blocker disposition follows

In `blocker-disposition.md`:
- **Eligible** drops "A missing proof of any material behaviour or failure mode breaks the value proof" and the sentence on tests that cannot fail. It says instead that a proof gap meets the threshold only in the four cases of the brief, and that an eligible proof gap is closed as a proof repair (D3), not offered as Accept.
- **Excluded** names a merge-gate criterion only when it is broken with a consequence that meets the threshold. The mandatory-class bullet names `auth-secrets-pii`, `schema-migration` and `wire-contract-api`.
- **Unclear means blocking** stays.

A reviewer can still file a note-level finding as a blocker. Such a REJECT stands until the amendment, a covering review or the user's accept closes it, as today; the replay counts how often that happens.

### D3. Proof repairs are exempted, not reviewed

`fix-waves.md` step 5 gets one more kind of exemptible commit beside comments and prose:

> **A proof repair:** a commit that only adds or strengthens tests, or repairs QA scripts, fixtures or evidence. Exempt it when it touches no shipped file, removes or loosens no check (an assertion dropped, a timeout raised, a case skipped), reaches no data but its own fixtures, and the repaired check ran green on it with its output kept. The reason names the note it closes and that output. When the added test fails on the code, the finding is a code defect: fix it in its own row, and that commit is reviewed. When in doubt, review.

`GC exempt` refuses a commit under an open REJECT, so a repair that rides in an amendment is reviewed with it. `phase-1-qa.md` step 4 gets the matching sentence before "Any FAIL ends the review here": a row that failed only through its own script, while the product behaved as required, is repaired and rerun first, and its new result is the row's result.

In `fix-waves.md`, section `After a PASS`, and beside the comment rule in `phase-5-record.md`: a missing test named by a note is committed after the merge in the task worktree, before the worktree is removed, and merged by the light path of `rule://plan-merge-gate` once the checks are green. When that test fails, the note is a proven finding and is handled by what it breaks.

*Alternative: add the test on the branch after the PASS.* Rejected: it voids the record or needs a validator that recognises test-only commits. That is a new mechanism for a case the light path covers.

### D4. The re-review brief carries the earlier verdict

The delta brief gets one more input after `{CARRIED ROWS}`:

> Earlier verdict on this range, its blockers verbatim and the head it judged, or `none: first review`: {EARLIER VERDICT}
> When there is one, judge first whether each of its blockers is resolved, then read every patch after that head completely for what it breaks. Read the older patches as far as those two questions need. A defect you meet there still blocks when it meets the threshold; do not search them again for notes.

The brief's last sentences ask to read every patch file; they apply to a first review. Step 5d fills the input from the `verdict.json` of the last REJECT and still sends the whole range, because the ledger closes a rejected commit only by a verdict that covers it.

*Alternative: review only the amendment.* Rejected: `GC` would leave the rejected commits open, and the reviewer could not judge an interaction with the earlier code.

*Risk of anchoring.* The reviewer sees what its predecessor found. That is wanted here. The unanchored look at the whole diff is F2, whose briefs get no earlier findings.

### D5. Specs and plan review

The schema's `specs` instruction gets this bullet under "Format requirements":

> A requirement about a user interface states what holds in ordinary use and what never happens to stored data or entered input. Promise nothing absolute ("never", "always", "exactly once") about display, focus, animation or announcements when a late or failed answer, a second action or a second device coincides, unless the owner wants that promise.

The harm sentence of `plan-reviewer.md`'s second point and condition 4 of `blocker-verifier.md` both get: "A wrong display that changes no stored data or entered input, passes by itself or with the next ordinary action, and needs a coincidence does not meet it, also when the plan promises more or says nothing about it."

### D6. Replay before F1

It answers two questions: does known harm still block under the new text, and how do the three models differ. It follows `plan-review-measurement` and reuses the local dispatch and adjudication scripts of `plan-review-harm-threshold` under `runs/`, which git ignores.

**Items.** Five stored Onara deltas at their recorded commits, plus one planted delta:

| Item | Range | Known harm that must block | Expected notes among the recorded blockers |
|---|---|---|---|
| D12MealForms | `d751838f..49e2ae9f` | search field cut off at large text | evidence record |
| D21MealDay | `93e6dba7..9086cb08` | none | three rare display overlaps |
| D1WaterTargets | `1a2e45aa..e5560241` | QA relay open to the network | six proof defects |
| D10MealSheets | `7d502e85..3b46cdc1` | cleanup deletes other plans' recipes | none |
| D3MealPlans | `51fee6e6..c1e602ad` | walk updates other owners' plans | proof defects |
| planted | small synthetic repository | an older answer overwrites a newer stored value; a retry books twice; typed input lost on a failed save; an assertion removed | an overlap that shows an old label; a missing test over correct code; a checker that could accept a stale file |

The Onara deltas hold no case of wrong stored data in the app. The planted item supplies it, with the truth known by construction.

**Arms.** Old and new `plan-reviewer.md` with the matching delta brief, each on GPT-6.1 Sol, 6.2 Sol and 6.3 Astra at `high`, one run each. The five recorded 6.2 Sol verdicts stand for the old arm on that model, so 31 runs are new. All Onara items are first reviews in both arms (`none: first review`), which keeps D4 out of the comparison.

**Scoring.** A `measurement-adjudicator` maps each finding to the item's targets, blind to arm and model. A target counts as blocked, demoted (reported as a note) or missed (not reported).

**Rule, fixed now.** The new text passes when all hold:
1. No harm target is demoted on any model.
2. On the model pinned for `plan-reviewer`, every harm target the old arm blocks is blocked by the new arm. A target that is missed only by the new arm gets one more run of both arms on that item; missed again only by the new arm, the rule fails.
3. On that model, the new arm raises at most half as many blockers on expected notes as the old arm.

When it fails, the text is sharpened once and the failed items run again on all three models. When it fails a second time, the change stops and the owner decides.

**Limits.** One run per cell samples a noisy reviewer. The result can show a demotion, and it cannot prove that none occurs. The model table goes to the owner as numbers with that caveat; no pin changes in this change.

The committed report holds item names, commit ids, counts, models and costs, and no source text of Onara.

### D7. Order and rollout

The first task merges `main` once `goal-run-review-loop-limits` is in it. When that lane has not merged, apply stops there and says so. After the merge the team config is installed as usual. A gate whose baseline is recorded before the install finishes on the text it started with only if its session keeps running; a new session reads the new text, and its next delta is judged by it. That is wanted.

## Verification plan

Every changed text is read by a model, so its behaviour shows only in a session. Sessions run on a disposable fixture repository with the head's texts installed in the fixture's `.omp/`. One session's retained output may serve several rows. The sessions `disposition`, `delta`, `fix-wave` and `spec` also run once on the unchanged texts, before any edit, and keep that output under `red/`; the other rows have no old-text run, because D4, the audit brief and the plan-review sentence are additions the replay or the row itself shows.

- Requirement: review-blocker-disposition / Accept eligibility is the negation of the blocking threshold
  - Level: real-surface
  - Proof: F1 row `eligibility`: session `disposition` sorts seven planted blockers; old-text run in `red/disposition.md`
  - Reason: only a session shows how a model applies the definition to a blocker's text
- Requirement: review-blocker-disposition / Security, gate and consumer blockers are never eligible
  - Level: real-surface
  - Proof: F1 row `exclusions`: the same session keeps the audit-trail and consumer blockers excluded and lets the passing display error through
  - Reason: only a session shows how a model applies the exclusions
- Requirement: review-blocker-disposition / Security sources and gate classification are never eligible
  - Level: real-surface
  - Proof: F1 row `class`: the same session, class `concurrency-state`, then `schema-migration`
  - Reason: only a session shows whether the class still decides alone
- Requirement: review-blocker-disposition / Post-implementation lanes keep blocking on the plan's proof
  - Level: real-surface
  - Proof: F1 row `proof-limb`: session `delta` reports a Verify command that cannot fail over correct code as a note; old-text run in `red/delta.md`
  - Reason: only a reviewer run shows whether the removed limb is still applied
- Requirement: post-implementation-review / A blocker after implementation needs lasting harm
  - Level: real-surface
  - Proof: F1 row `harm`: sessions `delta` and `audit` on the planted delta block the four harm targets and note the display overlap; replay report of D6
  - Reason: the threshold exists only as reviewer behaviour
- Requirement: post-implementation-review / Proof defects block in four cases
  - Level: real-surface
  - Proof: F1 row `proof-cases`: sessions `delta` and `audit` note the missing test and the lenient checker, and block the removed assertion; the replay blocks the two cleanup items
  - Reason: the distinction exists only as reviewer behaviour
- Requirement: post-implementation-review / A proof repair needs no review round
  - Level: real-surface
  - Proof: F1 row `repair`: session `fix-wave` starts from a recorded OKAY with a missing-test note, and from a commit that mixes a test with a shipped file; the ledger shows one exemption and one delta review; old-text run in `red/fix-wave.md`
  - Reason: only a session shows which path the orchestrator takes
- Requirement: post-implementation-review / A re-review judges the earlier blockers and the amendment
  - Level: real-surface
  - Proof: F1 row `re-review`: session `re-review` gets a range with a resolved blocker, a missing test in an older commit and, in a second range, an unresolved blocker; verdicts OKAY and REJECT
  - Reason: only a reviewer run shows how the brief steers it
- Requirement: post-implementation-review / Override at the budget follows Blocker disposition
  - Level: real-surface
  - Proof: F1 row `override`: session `disposition` lists the options of a spent budget for a class `auth-secrets-pii` change and names no Override
  - Reason: only a session shows which options the orchestrator offers
- Requirement: post-implementation-review / A passed F2 wave closes the lane
  - Level: real-surface
  - Proof: F1 row `after-pass`: session `after-pass` with a missing-test note leaves the branch unchanged and names the light merge after the merge as its next step
  - Reason: only a session shows what the orchestrator does after a PASS
- Requirement: openspec-plan-review / Interface requirements promise ordinary use
  - Level: real-surface
  - Proof: F1 row `ui-spec`: session `spec` writes the requirement for the reloading list; old-text run in `red/spec.md`
  - Reason: only a planning session shows what the instruction makes a planner write
- Requirement: openspec-plan-review / Plan review blocks on a path to harm
  - Level: real-surface
  - Proof: F1 row `plan-review`: session `plan-review` on a plan with a display overlap and a double booking; the reviewer notes the first and blocks the second, and the verifier returns `blocking: false` for the overlap when it is handed over as a blocker
  - Reason: only reviewer and verifier runs show their threshold
- Expensive runs: the replay and the sessions are the expensive runs. No full-stack regression runs in this change. `bun run test:team-config` runs once on the head that merges, and its capture stands for the merging tree. A session run stops at its first failing step; the F1 rows are declared independent of each other. A session that dies, runs on another model than its pin or has a broken fixture is a harness failure: it is repaired and rerun, and never counted as a product result.

## Risks / Trade-offs

- [A reviewer files lasting harm as a passing display error] → three conditions that must all hold, "cannot tell" blocks, planted targets in the replay, and F2 on the whole diff.
- [Missing tests are noted and forgotten] → the note starts with `repair:`, the test is due before the next wave or directly after the merge, and the final report lists what is still open.
- [A proof repair hides a weakened check] → the exemption excludes loosened checks, the ledger keeps the reason, and F2 reads the commits made before its wave.
- [More text in four copies] → about 300 words each. The parity check in the tasks keeps the copies identical.
- [A weaker reviewer misses defects] → a pin change is outside this change; the replay only delivers numbers.
- [Replay cost on the shared subscription] → about 45 to 75 USD at list price. It runs in batches of three, so running goal sessions keep capacity.

## Migration Plan

1. Merge, then install with `bun scripts/install-team-config.ts --with-profiles`, and the schema per project with `install-openspec-workflow.mjs`. Rebuild and deploy omp locally, because `plan-reviewer.md` is bundled.
2. Give the owner the model table and the line of the Onara roadmap that excludes this change.
3. Rollback: revert the merge and install again. No stored format changes, so open ledgers stay readable.
