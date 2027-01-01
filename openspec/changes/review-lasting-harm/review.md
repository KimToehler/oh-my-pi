# Review

- **Verdict**: REJECT
- **Reviewed digest**: 29ab3cfdf7975feec4ec076f6aba7d72182d975266afbeb29f5fdf92be7d8573
- **Depth**: standard
- **Reviewer**: plan-reviewer, RlhPlanDelta3b
- **Verifier**: blocker-verifier, RlhTriage3
- **Models**: RlhPlanDelta3 openai-codex/gpt-6.3-astra (no verdict), RlhPlanDelta3b openai-codex/gpt-6.3-astra, RlhTriage3 openai-codex/gpt-6.2-sol
- **Round**: 3
- **Warnings**: RlhPlanDelta3b unprovable (openai-codex/gpt-6.3-astra vs none), RlhTriage3 unprovable (openai-codex/gpt-6.2-sol vs none)
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Fix delta (RlhPlanDelta3b)

1. **PROCESS 4 / CHECK 4 — D3 steps 2–4, committed repair**
   - Defect: The delta removes the return to diagnosis for a failed run on the repair commit. A selector repair can pass before commit, expose a wrong stored amount on the commit, then pass on a retry. The new text allows that retry to replace review and the new snapshot’s result to supersede the failure without establishing that only the check failed. The gate can pass an intermittent lost write. Even if the operator chooses review, no planned session exercises the covering verdict and failed wave on this path. This is reversible before merge; lost user data may not be.
   - Evidence: design.md:70 replaces “When it is red or did not finish, exempt nothing and go back to step 2” with a delta review or later green run on the same commit. Lines 72–73 make the rerun the result. Step 2 at :67 distinguishes product failures but the on-commit branch no longer sends the failure there. team-config/agent/skills/review-work/references/phase-1-qa.md:32 requires recording a FAIL before fixing it. design.md:220, tasks.md:30 and specs/post-implementation-review/spec.md:77–80 exercise a deterministic failure before commit, explicitly leaving no repair SHA. None would fail if the new on-commit branch were omitted.
   - Change: Require diagnosis of each failed or incomplete on-commit run. Allow a same-SHA retry to substitute for review only for an independently established check-only failure, never to clear a demonstrated product failure. For the latter, cover the SHA by delta, obtain a valid replacement snapshot, rerun and record the failing wave before the product fix. Add a session that passes before commit and exposes the product failure on the committed run; retain the red output, covering verdict, absence of an exemption, replacement snapshot and accepted failed wave.
   - Verifier: confirmed, blocking true, protected true. Design.md:67–73 diagnoses pre-commit failures, but after a green pre-commit run it lets a later green run on the same SHA replace delta review and takes the replacement snapshot’s rerun as the result. It never requires classifying the intervening red result or recording a demonstrated product failure. An intermittent wrong stored amount can therefore ship despite observed data loss. Spec.md:70 requires review of the red repair commit but does not require diagnosis or a failed wave on that path. The `qa-exposes` session (design.md:220, tasks.md:30) turns red before the repair is committed and does not exercise this branch.

2. **CHECK 6 — D3 steps 1 and 3, repairs of unsafe checks**
   - Defect: The new blanket pre-commit run conflicts with the existing commit-first reach rule. When a tracked cleanup already committed with a broad selector is narrowed and its only runnable target is the shared service, the operator must both run the mended cleanup before committing and not run it there until a commit narrows it. The prescribed repair stalls or requires bypassing a safety condition. The stall is reversible by correcting the instructions.
   - Evidence: design.md:66 prohibits running there until a commit changes the check; :68 requires running every mended check before commit. specs/post-implementation-review/spec.md:70 and :139 impose both requirements. The shared-store OKAY case at :146–149 and design.md:224 specifically require narrowing in a new commit before running on that store. Neither text requires an isolated equivalent to exist.
   - Change: Give the reach rule priority explicitly in both the design and spec. Permit pre-commit execution only on an isolated target when the shared target is barred; if no such target exists, commit the narrowing first, then run and apply the on-commit coverage rules. Have the shared-store session check this ordering.
   - Verifier: confirmed, blocking true, protected true. Design.md:66,68 and spec.md:70,139 require both a narrowing commit before running on the shared store and a run before committing the repair. With only the shared store available, neither action can come first. The ordinary post-OKAY case explicitly requires commit-first execution on that store (spec.md:146–149; design.md:224) without requiring an isolated target. A compliant operator cannot finish verification; running early instead bypasses a control that protects other accounts’ records.

## Residuals

none

## Notes

### RlhPlanReview1, round 1

- CHECK 2/5 — D4, design.md:113–115: take the digest and parse the blockers from one read of verdict.json; explicitly use the whole-range fallback on unreadable input. The prefix and mismatch controls cover normal changes; a deliberate local race alone is not blocking.
- CHECK 7 — tasks.md:38 names 16 F1 rows for 15 requirements plus three minimums. design.md:192,204 and 220,224 reuse eligibility and repair respectively. Give each requirement its own row referencing the same session outputs, as phase-1-qa.md:18 requires. This is a repairable evidence-layout issue, not a reason to run more sessions.
- Tasks 4.2–4.4: the reference and obligation tests check links and obligation form; check-copies checks the threshold, not the central repair procedure. Include review-work/SKILL.md in the edited-text inventory and adjust the old-step identifiers in fixture/run-session.mjs:123 onward when deciding carries. The planned real sessions already exercise the new procedure.
- Design.md:96 says the cleanup is delta-reviewed in both cases. Retain the existing explicit ‘when a plan exists’ qualifier from integration-review/SKILL.md:176,182 so standalone cleanup does not appear to require a ledger. The standalone session already tests this.

### RlhPlanDelta2, round 2

- D6 / gate.md:8: The residual-risk sentence still attributes GPT-6.1 Sol’s results to “the delivered text.” Those observations belong to the historical first version, not consolidated (design.md:174–176). Label the arm explicitly; this does not block because the revised report and selftest already require “not run” for the unexercised comparison.

### RlhPlanDelta3b, round 3

- CHECK 5 — design.md:68,72–73 and tasks.md:30: distinguish the failed selector run on the original snapshot from the diagnostic wrong-amount run with the uncommitted patch. Retain the patch and label the latter as diagnostic, not as output of the unchanged tree. This need not block: the original walk already failed on that snapshot, and the planned report can preserve both observations.
