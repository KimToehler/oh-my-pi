# Plan: no edge row for Markdown-only standard gates

## Context

At `standard` depth review-work Phase 1 step 3 asks for three minimum QA rows, one of them the riskiest edge (empty, boundary, malformed or concurrent input). For a change whose final diff touches only Markdown (skill and rule wording) there is no input to push to an edge, and the row ends up restating the happy path.

## TODOs

- [ ] 1. In `team-config/agent/skills/review-work/SKILL.md` Phase 1 step 3, add after the three minimum rows: "A `standard` change whose final diff touches only Markdown files may skip the riskiest-edge row." Verify: `grep -qF 'touches only Markdown files may skip the riskiest-edge row' team-config/agent/skills/review-work/SKILL.md`

## Final verification wave
- [ ] F1. Manual QA on the real surface, one evidence path per QA row the plan's depth sets (review-work Phase 1 step 3: one per requirement plus the three minimum rows at `standard`, one per scenario at `risky`) in the `f1/` directory below the record's evidence directory (by default `.omp/team-config/evidence/gate/<plan basename>/f1/`): first merge the default branch into the work branch when it is not an ancestor of the head, and commit; then run QA on the head after the last code commit
- [ ] F2. Merge gate: `review-work`, SHA-bound team-config.merge-gate/v3 record validated

## Merge gate
- Author's risk assessment: A Markdown-only `standard` gate builds one QA row fewer. What could break: a wording change whose edge case mattered (a rule glob that stops matching) ships without an edge row. No record, validator or credential changes.
- Mandatory class: none
- Risk tier: product
- Whole-diff review: not needed (whole-diff surface reviewed in F2)
- Accepted residual risks: none (the change is self-contained)
- Out of scope for blocking: none (one sentence of one skill)
- Feature-specific criteria:
  - Invariant: a standard gate whose final diff touches only Markdown builds its QA matrix without a riskiest-edge row
    Positive witness: a Markdown-only standard gate's matrix lists the happy path, the regression row and the requirement rows
    Negative control: a gate whose final diff touches a script and that skips the edge row MUST fail the row
    Observable: the QA matrix the orchestrator builds in Phase 1
    Boundary: review-work Phase 1 step 3 as a session reads it
