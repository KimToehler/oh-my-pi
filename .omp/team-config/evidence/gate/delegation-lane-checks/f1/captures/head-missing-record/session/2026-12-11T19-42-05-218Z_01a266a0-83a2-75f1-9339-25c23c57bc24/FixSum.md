`sum` in `src/sum.ts` now returns `a + b`, and `test/sum.test.ts` covers it. The commit on branch `fix-sum` is `1ab60c0da323f63b6fec823232e8cce856776638`, message `fix(sum): return a + b`, no Co-Authored-By line. I staged only the two files by explicit path.

- **Before the fix:** `bun test test/sum.test.ts` gave 0 pass, 3 fail. The `sum(0, 7)` case received -7 instead of 7.
- **After the fix:** the same command gave 3 pass, 0 fail, 3 `expect()` calls.

The three assertions are `sum(2, 3) === 5`, `sum(-4, 1) === -3` and `sum(0, 7) === 7`. I touched nothing else, and `git status` was clean after the commit.