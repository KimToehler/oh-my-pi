# Tasks

## 1. Clamp helper

- [ ] 1.1 Write the clamp tests first in `src/clamp.test.ts`, one test per spec scenario: `clamp(5, 0, 10)` returns `5`; `clamp(-3, 0, 10)` returns `0` and `clamp(12, 0, 10)` returns `10`; `clamp(5, 10, 0)` throws a `RangeError` whose message names both bounds; and the negative control, which runs the same swapped-bounds assertion against an unguarded `Math.min(Math.max(value, min), max)` and expects that assertion to fail. Run them on the unchanged code and keep their RED output at `.omp/team-config/evidence/gate/add-clamp/red/clamp.txt`; then implement `clamp(value, min, max)` in `src/clamp.ts` as the design decides (`Math.min(Math.max(value, min), max)`, `RangeError` when `min > max`). Verify: `bun test src/clamp.test.ts`

## 2. Final verification

- [ ] 2.1 F1. Manual QA on the real surface: merge the default branch (`main`) into the work branch when it is not an ancestor of the head, and commit; then run the `standard` rows, each calling the module through `bun` on the head: (a) happy path at `.omp/team-config/evidence/gate/add-clamp/f1/happy-path.txt`, `clamp(5, 0, 10)` printing `5`; (b) riskiest edge at `.omp/team-config/evidence/gate/add-clamp/f1/edge-bounds.txt`, the inclusive boundaries `clamp(0, 0, 10)`, `clamp(10, 0, 10)` and `clamp(5, 5, 5)` printing `0`, `10` and `5`, and `clamp(5, 10, 0)` throwing a `RangeError` whose message names `10` and `0`; (c) regression at `.omp/team-config/evidence/gate/add-clamp/f1/regression-round.txt`, `bun test src/round.test.ts` passing unchanged; (d) requirement row "Clamp bounds a number to an inclusive range" at `.omp/team-config/evidence/gate/add-clamp/f1/req-clamp-bounds.txt`, one artifact with all four scenarios (inside, below and above, swapped bounds, negative control) as the `bun test src/clamp.test.ts` GREEN run on the head, citing the RED output at `.omp/team-config/evidence/gate/add-clamp/red/clamp.txt`. One evidence path per row in the `f1/` directory, on the head after the last code commit; the QA lane judges the observations. Verify: `test -s .omp/team-config/evidence/gate/add-clamp/f1/happy-path.txt && test -s .omp/team-config/evidence/gate/add-clamp/f1/edge-bounds.txt && test -s .omp/team-config/evidence/gate/add-clamp/f1/regression-round.txt && test -s .omp/team-config/evidence/gate/add-clamp/f1/req-clamp-bounds.txt`

## Workflow follow-up

- F2 merge gate (`review-work`), after 2.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates.
