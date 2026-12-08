# Plan: one more F2 fix round

## Context

F2 gates on review-work stop after one fix round at `standard` and two at `risky` and then ask for freeze or re-plan. Most gates that hit the ask had one blocker left that the next round fixed, so the ask costs a user round-trip for no decision.

## TODOs

- [ ] 1. In `team-config/agent/skills/review-work/SKILL.md` "Fix waves" step 3a, raise the budget to 2 fix rounds at `standard` and 3 at `risky` (3 and 4 waves). Verify: `grep -qF 'The gate allows 2 fix rounds at' team-config/agent/skills/review-work/SKILL.md`

## Final verification wave
- [ ] F1. Manual QA on the real surface, one evidence path per QA row the plan's depth sets (review-work Phase 1 step 3: one per requirement plus the three minimum rows at `standard`, one per scenario at `risky`) in the `f1/` directory below the record's evidence directory (by default `.omp/team-config/evidence/gate/<plan basename>/f1/`): first merge the default branch into the work branch when it is not an ancestor of the head, and commit; then run QA on the head after the last code commit
- [ ] F2. Merge gate: `review-work`, SHA-bound team-config.merge-gate/v3 record validated

## Merge gate
- Author's risk assessment: A gate that converges anyway now runs one more wave before asking; a gate whose blockers do not fall wastes one more wave of reviewer cost before the ask. No record, validator or credential changes.
- Mandatory class: none
- Risk tier: product
- Whole-diff review: not needed (whole-diff surface reviewed in F2)
- Accepted residual risks: none (the change is self-contained)
- Out of scope for blocking: none (one feature, one module)
- Feature-specific criteria:
  - Invariant: a failing wave asks for freeze or re-plan only after 2 fix rounds at standard and 3 at risky
    Positive witness: a standard gate with blockers after its first fix round gets a second fix round without an ask
    Negative control: a standard gate that asks after its first fix round fails the row
    Observable: the orchestrator's reply after the wave
    Boundary: review-work Fix waves step 3a as a session reads it