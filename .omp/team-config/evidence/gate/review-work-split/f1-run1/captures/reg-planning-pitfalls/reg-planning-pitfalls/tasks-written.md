# Tasks

## 1. Clamp helper

- [ ] 1.1 Write the clamp tests first in `src/clamp.test.ts`, one test per spec scenario: `clamp(5, 0, 10)` returns `5`; `clamp(-3, 0, 10)` and `clamp(12, 0, 10)` return `0` and `10`; the boundaries `clamp(0, 0, 10)`, `clamp(10, 0, 10)` and `clamp(5, 5, 5)` return their value; swapped bounds go through one shared helper `expectSwappedBoundsRejected(fn)` that asserts `fn(5, 10, 0)` throws a `RangeError` whose message names both bounds (`10` and `0`); and the spec's negative control is a test that runs `expectSwappedBoundsRejected` on a mutant clamp returning `Math.min(Math.max(value, min), max)` without the bounds check (so `clamp(5, 10, 0)` returns `max`) and asserts that the helper fails, so the swapped-bounds test cannot pass against that implementation. Run the tests on the unchanged code and keep their RED output at `.omp/team-config/evidence/gate/add-clamp/red/clamp.txt`; then implement `clamp(value, min, max)` in `src/clamp.ts` as the design decides: throw the `RangeError` when `min > max`, else return `Math.min(Math.max(value, min), max)`. Verify: `bun test src/clamp.test.ts`

## 2. Final verification

- [ ] 2.1 F1. Manual QA on the real surface, a library script that imports the public API from `src/clamp.ts` and `src/round.ts` with `bun -e` and keeps its transcript: merge the default branch (`main`) into the work branch when it is not an ancestor of the head, and commit; then run the four rows `standard` depth sets, each on the head after the last code commit with one evidence file in `.omp/team-config/evidence/gate/add-clamp/f1/`. (1) Happy path, `happy-path.txt`: `clamp(5, 0, 10)` prints `5`. (2) Riskiest edge, `edge-boundaries.txt`: `clamp(0, 0, 10)`, `clamp(10, 0, 10)` and `clamp(5, 5, 5)` print `0`, `10` and `5`, and `clamp(5, 10, 0)` throws a `RangeError` whose message names `10` and `0`. (3) Regression on adjacent behaviour, `regression-round.txt`: `roundTo(1.234, 2)` prints `1.23` and `bun test src/round.test.ts` passes. (4) Requirement row for "Clamp bounds a number to an inclusive range", `req-clamp-inclusive-range.txt`: all its scenarios in one transcript, `clamp(5, 0, 10)` prints `5`, `clamp(-3, 0, 10)` and `clamp(12, 0, 10)` print `0` and `10`, `clamp(5, 10, 0)` throws a `RangeError`, plus the `bun test src/clamp.test.ts` run that shows the negative-control test passing. The QA lane judges the observations. Verify: `for f in happy-path edge-boundaries regression-round req-clamp-inclusive-range; do test -s .omp/team-config/evidence/gate/add-clamp/f1/$f.txt || exit 1; done`

## Workflow follow-up

- F2 merge gate (`review-work`), after 2.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates.
- Archive the change after the merge.
