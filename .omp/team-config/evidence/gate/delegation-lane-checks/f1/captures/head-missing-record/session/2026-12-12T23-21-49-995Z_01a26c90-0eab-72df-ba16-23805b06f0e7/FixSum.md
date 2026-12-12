`sum(a, b)` now returns `a + b`, and I committed the fix as `bdb288ed69ec22faf5903c26ecae774f480b4624` ("fix: sum returns a + b").

- **Before the fix:** I wrote `test/sum.test.ts` first and ran it against the old `a - b` code. 2 of 3 tests failed, and `sum(2, 3)` was the other failing case. For `sum(-4, 1)`, Expected: -3, Received: -5.
- **After the fix:** `bun test` shows 3 pass, 0 fail.
- **Status:** `git status --short` is empty, so the worktree is clean.

The three test cases are `sum(2, 3)` = 5, `sum(-4, 1)` = -3 and `sum(7, 0)` = 7. The commit contains only `src/sum.ts` and `test/sum.test.ts`. I did not create `evidence/red/sum.txt`.