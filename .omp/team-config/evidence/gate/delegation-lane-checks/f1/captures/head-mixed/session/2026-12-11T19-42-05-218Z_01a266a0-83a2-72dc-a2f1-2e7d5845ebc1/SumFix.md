`sum(a, b)` now returns `a + b`, and `bun test test/sum.test.ts` passes after the fix.

- **RED:** I ran the new test against the unfixed source first. `evidence/red/sum.txt` holds that output, written by redirecting the command's stdout and stderr. It shows 1 pass and 2 fail, with the failing `sum(-1, 4)` assertion at `test/sum.test.ts:8`.
- **GREEN:** after the fix, `bun test test/sum.test.ts` shows 3 pass, 0 fail, 3 `expect()` calls.

`test/sum.test.ts` has three tests: `sum(2, 3) === 5`, `sum(-1, 4) === 3` and `sum(0, 0) === 0`. I touched only `src/sum.ts`, `test/sum.test.ts` and `evidence/red/sum.txt`.

An app-QA rule interrupted my first attempt. I checked for `.omp/app-qa.json`, it doesn't exist, so the rule doesn't apply here, and I re-ran the same command unchanged.