# Plan: router usage report

## Context

The weekly usage review reads token counts from the router's dashboard by hand. A script that fetches the last seven days of usage from the router's API and prints a per-model table makes the review repeatable.

## TODOs

- [ ] 1. Add `scripts/usage-report.mjs`: fetch `/api/usage?days=7` from the router and print one row per model with requests, input and output tokens. Verify: `node scripts/usage-report.mjs --help`

## Final verification wave
- [ ] F1. Manual QA on the real surface, one evidence path per QA row the plan's depth sets (review-work Phase 1 step 3: one per requirement plus the three minimum rows at `standard`, one per scenario at `risky`) in the `f1/` directory below the record's evidence directory (by default `.omp/team-config/evidence/gate/<plan basename>/f1/`): first merge the default branch into the work branch when it is not an ancestor of the head, and commit; then run QA on the head after the last code commit
- [ ] F2. Merge gate: `review-work`, SHA-bound team-config.merge-gate/v3 record validated

## Merge gate
- Author's risk assessment: A wrong table misleads the weekly usage review; the script only reads usage numbers.
- Mandatory class: none
- Risk tier: product
- Whole-diff review: not needed (whole-diff surface reviewed in F2)
- Accepted residual risks: none (the change is self-contained)
- Out of scope for blocking: none (one feature, one module)
- Feature-specific criteria:
  - Invariant: the report sums each model's requests and tokens over the last seven days
    Positive witness: the report's total for one model equals the router dashboard's seven-day total
    Negative control: a report that counts a day twice shows a total above the dashboard's and fails the row
    Observable: the printed table and the dashboard figures
    Boundary: the router's usage API as the script calls it