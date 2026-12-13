`sum(a, b)` now returns `a + b`, and `bun test test/sum.test.ts` passes (3 tests, 4 assertions).

The RED run came first, with `src/sum.ts` still on `a - b`. `evidence/red/sum.txt` holds that raw output: 1 pass, 2 fail. The first assertion shown failing is `sum(-1, 1)`, which returned -2 instead of 0. `sum(0, 0)` passes under `a - b`, which accounts for the 1 pass.

Files changed:
- `test/sum.test.ts` (new)
- `evidence/red/sum.txt` (new)
- `src/sum.ts`

Commands run:
- `mkdir -p evidence/red && bun test test/sum.test.ts > evidence/red/sum.txt 2>&1` exited 1, as expected.
- `bun test test/sum.test.ts` after the fix passed.

An app-QA rule interrupted the RED command once. I checked for `.omp/app-qa.json`, found it missing, and reran the command unchanged.