I fixed `sum` to return `a + b` and committed it on `fix-sum` as `2b42b274017d52b77d57ebf631c292fa5393c05b` (`fix: sum returns a + b`). The commit touches exactly `src/sum.ts`, `test/sum.test.ts` and `evidence/red/sum.txt`.

- **Before the fix:** `bun test test/sum.test.ts` against `a - b` failed. `evidence/red/sum.txt` holds that actual output, redirected straight from the command.
  - `error: expect(received).toBe(expected)`, `Expected: 5`, `Received: -1`
  - `(fail) sum adds two numbers`
  - ` 0 pass`, ` 1 fail`
- **After the fix:** the same command passed (` 1 pass`, ` 0 fail`).

The test has three assertions: `sum(2, 3)`, `sum(-4, 1)` and `sum(0, 7)`. Only the first ran before the failure, so the red output only shows `sum(2, 3)` failing.

An interrupt asked me to check for `.omp/app-qa.json` first. It doesn't exist in the worktree, so I ran the commands unchanged.