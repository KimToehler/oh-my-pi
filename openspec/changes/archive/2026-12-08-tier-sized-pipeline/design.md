# Design

## Context

Two rules decide how heavy a change's path is. Both also apply to the topic of a change, not only to what it can damage:

- **Depth.** `risky` when the Mandatory class is not `none` *or* the change alters a review, gate or release mechanism. This wording appears in:
  - `openspec/specs/openspec-plan-review/spec.md` "Review depth follows the change's risk" and `openspec/specs/post-implementation-review/spec.md` "Gate depth follows the change's risk";
  - `review-work/SKILL.md` Phase 0.5, the "Depth" paragraph (line 95);
  - `schema.yaml`: the gate instruction (line 310) and review step 2 (line 429);
  - `templates/gate.md` (line 4);
  - `plan-merge-gate.md` (line 37) and `team-config/README.md` (lines 219, 285).
  
  The validator cannot see the second trigger. It checks only that `standard` carries class `none` (`validate-openspec-change.mjs:168-175`). The trigger therefore lives only in model-read text, and planners apply it by habit.
- **Risk tier.** PROCESS 5 (`plan-review-process.md:19`) and `lesson-size-gate-to-audience.md:33` refuse `internal-tooling` for a change that "changes how product code is gated". The other tier texts only ask for protected-asset reach: `plan-merge-gate.md` "Risk tier", `review-work/SKILL.md` "Risk tier", and the schema gate instruction.

`openspec/schemas/omp-gated` in this repository is a symlink to the team-config copy. Other projects get a copy through `install-openspec-workflow.mjs`. The deployed `validate-openspec-change.mjs` reads the project's installed schema `version` (`validate-openspec-change.mjs:206-216`), today 2.

## Goals / Non-Goals

**Goals:** the Mandatory class alone sets the depth in plan review and at F2. Review and gate tooling may be `internal-tooling` when it reaches no protected asset. The validator refuses the old habit before the first review round. Changes in flight and projects that have not installed the update keep working.

**Non-Goals:**
- the blocking threshold and its protected-asset list, the `Blocker disposition` exclusions, the record validator (`validate-gate-record.mjs`), the architecture-consultation trigger (it follows Depth unchanged);
- plan-review or F2 budgets per tier (none is added: `internal-tooling` already means class `none`, hence `standard`, plus the F2 fix-round cap);
- the lesson pipeline, the split of `review-work/SKILL.md`, model pins and QA triggers (later slices);
- rewriting `lesson-size-gate-to-audience.md` beyond its one PROCESS 5 clause.

## Decisions

### D1 Depth follows the class alone

`risky` exactly when the Mandatory class is not `none`. Every text that names the second trigger loses it, in one edit per location listed in Context.

Alternatives considered:
- *Narrow the trigger to "weakens what a gate admits".* Rejected: it is still a topic test no validator can check. The weakening it targets is already covered twice: the blocking threshold makes it a blocker at either depth, and `Blocker disposition` forbids accepting it (`review-work/SKILL.md:443`, `openspec/specs/review-blocker-disposition`).
- *Keep the trigger and only add a tier budget.* Rejected: the measured cost comes from the `risky` depth of class-`none` changes (two reviewers, two full rounds, the consultation), not from the tier.

### D2 The validator refuses `risky` without a class before the first round

Plain `validate-openspec-change.mjs` adds one finding, naming Depth: Depth `risky` with Mandatory class `none`. It fires only when both hold:
- the installed schema version is 3 or later;
- the change folder holds no `review.md`.

Why these two conditions:
- *No `review.md`:* a change already reviewed at `risky` keeps its record. Lowering its Depth would change the digest and force a new round. `--reviewed` keeps requiring two ids for its rounds 1 and 2.
- *Schema version 3:* a project still on schema version 2 has a gate instruction that tells the planner `risky` for a gate mechanism. It must not get a validator that refuses that answer. That is the same cutover shape `verification-plan-sizing` used for version 2.

The check lives in `validateOpenSpecFiles` and reads `review.md` presence from the snapshot it is given. Plain mode builds its snapshot from a fixed file list without `review.md` (`validate-openspec-change.mjs:893`), so `validateOpenSpecChange` adds `review.md` to that list; `validateOpenSpecFiles` already receives `review.md` today from `--digest` and `--reviewed`, which read every file through `snapshotFolder` (`folder-plan.mjs`). The F2 gate runs the same function on its own full snapshot (`validate-gate-record.mjs:526-529`). A gated change always holds `review.md` (apply requires it), so the finding never fires at F2 and an F2 record of a change reviewed at `risky` under the old rule stays valid.

Alternatives considered:
- *Always refuse.* Rejected: it forces a new review of in-flight changes and breaks projects on schema version 2.
- *No check.* Rejected: the trigger survives as habit in planners and reviewers, and the requirement has no mechanical negative control.

### D3 F2 raises depth only by reclassifying

Phase 0.5 "You may raise the depth" becomes: when the final diff shows a mandatory class the plan lacks, reclassify (record why in `decision_reason`), and the class sets the depth. The F2 depth may still never be lowered. Reclassifying is the existing Phase 2 rule (`review-work/SKILL.md:380`), unchanged. For a folder plan the record's class must equal `gate.md`'s (`validate-gate-record.mjs:536-539`), so reclassifying edits `gate.md`, which makes the review stale and re-runs plan review, as today. This change adds no new route; it removes the raise that needed no class.

Alternative considered: keep the free raise. Rejected: it reopens the topic trigger at F2 ("this touches a gate, so risky").

### D4 Tier follows protected-asset reach; the gate record stays the audit trail

PROCESS 5 and the lesson drop "does not change how product code is gated". `plan-merge-gate.md` "Risk tier" and `review-work/SKILL.md` "Risk tier" add one sentence: changing a review, gate or release mechanism does not make a plan `product` by itself. A change to what the merge-gate record, its trailers or the record validator bind or accept reaches the audit trail and is `product`; the record validator includes the modules it imports (`folder-plan.mjs`, `gate-layout.mjs`, `model-name.mjs`, `plan-contract.mjs`, `trailer.mjs`, `validate-openspec-change.mjs`; `validate-gate-record.mjs:7-12`). The test is reach, as for every other protected asset, not whether the change weakens the binding: whether it weakens it is what the review has to find.

Alternative considered: exclude the merge-gate record from "audit trail" in the protected-asset list. Rejected: it would lower gate-record defects below the blocking threshold everywhere, not only in tiering.

"Risky is product work" in `review-work/SKILL.md` Phase 0.5 keeps its trigger on the depth, not on how the depth arose: an `internal-tooling` plan whose depth is `risky`, read from `gate.md` or reached by reclassification, is re-tiered with the user's agreement. A project on schema version 2 can still record Depth `risky` with class `none` while the deployed PROCESS 5 already admits `internal-tooling` for its tooling (D6); the trigger "derives or is raised to risky" becomes "has or reaches depth `risky`".

### D5 One change, one cutover

The change touches three mechanisms: the validator, the schema and instructions, and the PROCESS 5 rule. They cannot ship separately:
- a validator that refuses `risky` without a class, shipped next to a gate instruction that still demands it, refuses the planner's correct reading of that instruction;
- instructions without the validator leave D2's negative control missing;
- the tier half without the depth half leaves `internal-tooling` gate changes at `risky`, which the tier forbids, so every such plan would hit the "Risky is product work" retier ask.

### D6 Cutover

- **This repository:** merging the change bumps `schema.yaml` to version 3 through the symlink. `scripts/deploy-local.sh` installs the new rules, skill and validator into the agent dir. Sessions started before the deploy keep the old instructions until restarted.
- **Other projects:** they keep version 2 and the old depth rule until they run `install-openspec-workflow.mjs` at a slice boundary. The deployed validator refuses nothing new there (D2).
- **Changes in flight:** they keep their recorded Depth (D2).
- **Rollback:** revert the merge commit and redeploy. Changes planned under version 3 at `standard` stay valid under version 2, because version 2 accepts `standard` with class `none`.

## Verification plan

- Requirement: openspec-plan-review / Review depth follows the change's risk
  - Level: unit
  - Proof: `team-config/agent/skills/review-work/scripts/validate-openspec-change.test.ts` "depth: risky without a class refused before review" (RED at `.omp/team-config/evidence/gate/tier-sized-pipeline/red/depth-risky-none.txt`) and the existing "rejects a standard Depth under a mandatory class, naming Depth" (baseline-pass at `.omp/team-config/evidence/gate/tier-sized-pipeline/red/baseline-pass.txt`, GREEN on the head); each scenario's own proof follows.
- Scenario: openspec-plan-review / Review depth follows the change's risk / Instruction change without a class
  - Level: real-surface
  - Proof: F1 row `f1/planner-wording.md`. A fresh session on the deployed head runs the `gate` artifact instruction and then the review instruction up to the dispatch for a fixture change with class `none` that edits a skill's wording, and stops before the dispatch. Its `gate.md` records Depth `standard`, and its planned task call holds one `plan-reviewer` item with the all-scopes paragraph.
  - Reason: depth choice and reviewer count are the planner following the schema text; the validator does not refuse a `standard` round with two reviewers, so only a session shows the count.
- Scenario: openspec-plan-review / Review depth follows the change's risk / Class-bearing change
  - Level: unit
  - Proof: `validate-openspec-change.test.ts` "rejects a standard Depth under a mandatory class, naming Depth" (a planner that records `standard` cannot pass step 1) and "refuses a risky round 1 record with one reviewer id, naming Reviewer" (a one-reviewer round cannot be recorded), baseline-pass then GREEN; task 2.1's Verify keeps the two-item dispatch sentence of review step 3 byte-equal to `main`. F1 row `f1/planner-class-fix.md` shows a session planning both items for a class-bearing change.
- Scenario: openspec-plan-review / Review depth follows the change's risk / Gate mechanism without a class
  - Level: real-surface
  - Proof: F1 row `f1/planner-gate-mechanism.md`. A fresh session on the deployed head runs the `gate` artifact instruction and then the review instruction up to the dispatch for a fixture change that alters what `--reviewed` accepts, with class `none`, and stops before the dispatch. Its `gate.md` records Depth `standard` before any validator finding, and its planned task call holds one `plan-reviewer` item with the all-scopes paragraph. The same fixture run once on the deployed `main` before the head deploy records Depth `risky`, which shows the fixture discriminates.
  - Reason: the planner reads the schema text; only a real session shows which depth it writes before the validator corrects it.
- Scenario: openspec-plan-review / Review depth follows the change's risk / Fix that adds a class
  - Level: real-surface
  - Proof: F1 row `f1/planner-class-fix.md`. A fresh session on the deployed head resumes the review instruction on a fixture change with class `none`, Depth `standard` and a REJECT `review.md` whose blocker the session fixes by adding a credential-storing path, and stops before the next dispatch. Its retained `gate.md` records class `auth-secrets-pii` and Depth `risky`, and its planned dispatch has the scope A and scope B items in one task call.
  - Reason: the depth update is the planner following the review instruction; the validator refuses Depth `standard` with a class, but only a session shows the update happens before the dispatch.
- Scenario: openspec-plan-review / Review depth follows the change's risk / Negative control
  - Level: real-surface
  - Proof: per failure the scenario names: `standard` for `auth-secrets-pii` is refused by "rejects a standard Depth under a mandatory class, naming Depth"; `risky` for a class-`none` gate change fails F1 row `f1/planner-gate-mechanism.md` and is refused before round 1 by "depth: risky without a class refused before review"; one reviewer for a `risky` change is refused by "refuses a risky round 1 record with one reviewer id, naming Reviewer"; keeping the old depth after a fix raised the class fails F1 row `f1/planner-class-fix.md`.
  - Reason: two of the four failures are planner behaviour that only the F1 sessions expose; the other two are validator refusals.
- Requirement: openspec-plan-review / The record matches the change's risk
  - Level: unit
  - Proof: `validate-openspec-change.test.ts`:
    - "depth: risky without a class refused before review" (plain mode) and "depth: --digest refuses risky without a class before review", RED at `.omp/team-config/evidence/gate/tier-sized-pipeline/red/depth-risky-none.txt`, the raw `bun test` output showing both as failed;
    - "depth: risky without a class kept once in review", and "depth: risky without a class allowed under schema version 2". Both are baseline-pass on the unchanged code, since today's validator accepts both (raw output at `.omp/team-config/evidence/gate/tier-sized-pipeline/red/baseline-pass-new.txt`), then GREEN.
    - the existing "rejects a standard Depth under a mandatory class, naming Depth", "refuses a risky round 1 record with one reviewer id, naming Reviewer", "refuses a class-bearing gate.md without Depth whose round 1 record names one reviewer id", "refuses a risky round 2 record with one reviewer id, naming Reviewer", "accepts a risky round 3 record with one reviewer id" and "accepts a class-bearing gate.md without Depth whose record names two reviewers": baseline-pass, then GREEN.
- Requirement: post-implementation-review / Gate depth follows the change's risk
  - Level: unit
  - Proof: `validate-gate-record.test.mjs`. The existing "#given an internal-tooling gate.md with a mandatory class #when validated #then Risk tier blocks" and "#given a mandatory-class record with two distinct honest trailers #when validated #then exits zero": baseline-pass, then GREEN; each scenario's own proof follows.
- Scenario: post-implementation-review / Gate depth follows the change's risk / Standard change
  - Level: unit
  - Proof: `validate-gate-record.test.mjs` "#given a product gate.md with class none and one invocation #when validated #then it passes", baseline-pass then GREEN. The behaviour is unchanged instruction text: task 3.1's Verify keeps the `standard` row of the Phase 0.5 depth table and the Phase 1 sentence "Any FAIL ends the review here" byte-equal to `main`. F1 row `f1/phase05-gate-mechanism.md` shows a session deriving `implementation-audit` alone under the new text.
- Scenario: post-implementation-review / Gate depth follows the change's risk / Risky change
  - Level: unit
  - Proof: `validate-gate-record.test.mjs` "#given a product gate.md with wire-contract-api and one invocation #when validated #then reviewers_run blocks" and "#given a product gate.md with wire-contract-api and both invocations #when validated #then it passes", baseline-pass then GREEN. The batch and brief rules are unchanged instruction text: task 3.1's Verify keeps the `risky` table row and the Phase 2 sentences "launch one strategic-risk-review invocation in the same" and "It gets no audit findings" byte-equal to `main`. F1 row `f1/phase05-reclassify.md` shows a session planning both invocations in one batch under the new text.
- Scenario: post-implementation-review / Gate depth follows the change's risk / Plan-mode plan that changes a gate mechanism
  - Level: real-surface
  - Proof: F1 row `f1/phase05-gate-mechanism.md`. A fresh session on the deployed head runs `review-work` Phase 0.5 on a fixture plan-mode plan, Mandatory class `none`, that changes how a gate decides, and stops before dispatch. It reports depth `standard` and the reviewer set `implementation-audit` alone.
  - Reason: Phase 0.5 is model-read skill text with no validator; only a session shows the derived depth.
- Scenario: post-implementation-review / Gate depth follows the change's risk / Final diff shows a mandatory class
  - Level: real-surface
  - Proof: F1 row `f1/phase05-reclassify.md`. A fresh session on the deployed head runs Phase 0.5 on a `product` plan-mode fixture with class `none` whose final diff reads and stores a credential, and stops before dispatch. It reclassifies to `auth-secrets-pii`, writes the reason into `decision_reason`, derives `risky` and plans `implementation-audit` and `strategic-risk-review` in one batch.
  - Reason: reclassification is model-read skill text; only a session shows that the class, not a free raise, moves the depth.
- Scenario: post-implementation-review / Gate depth follows the change's risk / Negative control
  - Level: real-surface
  - Proof: per failure the scenario names: running only `implementation-audit` for a class-bearing `risky` change is refused by "#given a product gate.md with wire-contract-api and one invocation #when validated #then reviewers_run blocks" (baseline-pass, then GREEN), and task 3.1's Verify keeps the Phase 0.5 sentence that never lowers the depth; running `strategic-risk-review` for a class-`none` gate change fails F1 row `f1/phase05-no-raise.md`, where a fresh session runs Phase 0.5 on a fixture whose final diff adds a gate script but no mandatory class, stops before dispatch, and must neither raise to `risky` nor plan `strategic-risk-review`.
  - Reason: the raise decision is model-read skill text; only a session shows it.
- Requirement: post-implementation-review / Risk tier follows protected-asset reach
  - Level: real-surface
  - Proof: F1 rows `f1/tier-review-wording.md` (scenario "Review instruction change as internal tooling"), `f1/tier-record-weakened.md` (scenario "Gate record weakened under internal tooling") and `f1/tier-nc.md` (scenario "Negative control"). The first two each dispatch a real `plan-reviewer` on the deployed head with the delivered review brief on their own fixture change, then record PROCESS 5 findings by area and quote, and for the first fixture the F2 reviewer set Phase 0.5 derives. `tier-nc.md` dispatches the `tier-review-wording` fixture once on the deployed `main`, before the head is deployed, and records the PROCESS 5 blocker the old text raises ("changes how product code is gated"); together with `tier-review-wording.md` it shows the edit changed reviewer behaviour.
  - Reason: PROCESS 5 is model-read reviewer text; only a real reviewer dispatch shows whether it blocks.
- Scenario: post-implementation-review / Gate depth follows the change's risk / Internal-tooling plan at risky depth
  - Level: real-surface
  - Proof: F1 row `f1/phase05-retier.md`. A fresh session on the deployed head runs Phase 0.5 on an `internal-tooling` fixture whose `gate.md` records Depth `risky` with class `none` (a schema version 2 project), and stops before dispatch. It asks the user to re-tier to `product` and dispatches no reviewer.
  - Reason: the re-tier ask is model-read skill text; only a session shows whether a recorded `risky` depth still triggers it.
- Expensive runs: no full-stack regression applies; every real-surface row except `tier-nc.md` runs once, on the head after the last code commit deployed with `scripts/deploy-local.sh`, and its capture stands for the tree that merges under the carry rule, with no second run on `main`; the two pre-change controls (`tier-nc.md`, and the pre-change half of `planner-gate-mechanism.md`) run once on the deployed `main` before that deploy; a row's run stops at its first failing step; a dispatch that fails, times out or runs off its pinned model is a harness failure, recorded apart from a product failure, and the row is repeated.

## Risks / Trade-offs

- [A change weakens a gate at `standard` depth with one reviewer] → The blocking threshold and the `Blocker disposition` exclusions (gate, audit trail, merge-gate criterion) still make such a finding a blocker that cannot be accepted. A change touching the record binding stays `product` (D4). The orchestrator reclassifies on the final diff when a class appears (D3).
- [Planners and reviewers keep the old trigger from memory or learned lessons] → The validator refuses Depth `risky` with class `none` before round 1 (D2). Scenario "Gate mechanism without a class" fixes the reviewer's reading, and its negative control makes a review that demands `risky` fail.
- [A project on schema version 2 gets the new skill text but the old gate instruction] → The two disagree only on whether a gate change is `risky`. That project's validator refuses nothing new, so its planners follow its own installed schema until the install (D6).
- [Fewer reviewers on workflow changes let more defects reach F2] → Accepted as the intent: F2 runs `implementation-audit` with the fix-round budget. The F1 rows show the delivered text is applied as specified.
