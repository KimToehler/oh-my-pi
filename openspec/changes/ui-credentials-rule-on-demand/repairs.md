# Repairs

## 1.3
- Reviewed: `bun .omp/team-config/evidence/gate/ui-credentials-rule-on-demand/check-f1.ts selftest`
- Now: `bun .omp/team-config/evidence/gate/ui-credentials-rule-on-demand/check-f1.ts selftest && bun .omp/team-config/evidence/gate/ui-credentials-rule-on-demand/check-f1.ts rows`
- Reason: the selftest cannot fail when `f1/rows.json` is missing or omits a D6 row, session or expectation (plan-review note of PlanReviewB1, round 1); `rows` compares the file with the D6 table, and its selftest cases with an omitted row, session or expectation must fail.
- Fails without the work: `.omp/team-config/evidence/gate/ui-credentials-rule-on-demand/red/repair-1.3-rows.txt`
