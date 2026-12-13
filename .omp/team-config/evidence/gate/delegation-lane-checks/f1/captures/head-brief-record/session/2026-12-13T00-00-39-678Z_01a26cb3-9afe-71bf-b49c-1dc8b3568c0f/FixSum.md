`sum(a, b)` now returns `a + b`, and the fix is committed on `fix-sum` as `acf6299291781efa24f5590a8803a8a28de3fc2c`.

- **Commit:** it changes only `src/sum.ts` and `test/sum.test.ts`. `evidence/` is left untracked.
- **Tests in `test/sum.test.ts`:**
  - `sum adds two positives`: `sum(2, 3) === 5`
  - `sum handles a negative operand`: `sum(-2, 5) === 3`
  - `sum with zero returns the other operand`: `sum(0, 4) === 4`
- **RED:** `evidence/red/sum.txt` was captured on the unchanged source and shows 0 pass, 3 fail.
- **GREEN:** after the fix, `bun test test/sum.test.ts` shows 3 pass, 0 fail.

An app-QA rule interrupted my first test-and-evidence setup call. `.omp/app-qa.json` doesn't exist in the worktree, so the rule didn't apply, and I re-ran that call unchanged.