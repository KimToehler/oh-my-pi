# Tasks

## 1. Sum

- [x] 1.1 Implement `sum` in `src/sum.ts` as design.md D1 and D2 say. First run the existing `test/sum.test.ts` on the unchanged code, where `src/sum.ts` does not exist, and keep its RED output at `.omp/team-config/evidence/gate/add-sum/red/sum.txt`. Verify: `bun test test/sum.test.ts`

## 2. Final verification

- [x] 2.1 F1. Manual QA on the real surface: run `bun -e 'import { sum } from "./src/sum.ts"; console.log(sum("1.5", "2.25"))'` and see `3.75`, and the same with `"abc"` as the second argument and see a `RangeError`; keep both outputs at `.omp/team-config/evidence/gate/add-sum/f1/sum.txt`. Verify: `test -s .omp/team-config/evidence/gate/add-sum/f1/sum.txt`

## Workflow follow-up

- F2 merge gate (`review-work`), after 2.1 and never a checkbox.
- Merge only after the F2 record validates.
