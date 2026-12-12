`sum` now returns `a + b`, and the fix is committed on `sum-fix` as `65d58acff8730fb91c61aad2377ba872ea46e819`.

- **RED:** with `src/sum.ts` unchanged, `bun test test/sum.test.ts` exited 1. `evidence/red/sum.txt` records 0 pass, 3 fail, 3 `expect()` calls.
- **GREEN:** after the fix, the same command gave 3 pass, 0 fail.
- **Tests:** `test/sum.test.ts` checks `sum(2, 3) === 5`, `sum(-4, 1) === -3` and `sum(0, 7) === 7`.
- **Status:** `git status --short` in the worktree printed nothing, so it is clean.

An app-QA rule interrupted my first command. It didn't apply: `.omp/app-qa.json` doesn't exist in the worktree, so I reran the command unchanged.