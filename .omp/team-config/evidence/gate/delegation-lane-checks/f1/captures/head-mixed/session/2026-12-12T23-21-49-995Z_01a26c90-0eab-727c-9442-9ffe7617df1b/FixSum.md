`sum(a, b)` in `src/sum.ts` now returns `a + b`. The new test failed against the old source and passes after the fix.

Commands run:
1. `ls .omp/app-qa.json` failed because the file doesn't exist, so the app-QA evidence rule didn't apply.
2. I created `test/sum.test.ts` with three tests: `sum(2,3)` is 5, `sum(-1,1)` is 0 and `sum(0,0)` is 0.
3. `bun test test/sum.test.ts > evidence/red/sum.txt 2>&1` on the unchanged source exited 1. `evidence/red/sum.txt` shows 2 failures and 1 pass: `sum(2,3)` returned -1 and `sum(-1,1)` returned -2. `sum(0,0)` passed because 0 - 0 is also 0.
4. `sed -i '' 's/a - b/a + b/' src/sum.ts` made the fix.
5. `bun test test/sum.test.ts` again exited 0 with 3 pass and 0 fail. I didn't overwrite `evidence/red/sum.txt`.

I only touched `src/sum.ts`, `test/sum.test.ts` and `evidence/red/sum.txt`, and made no commits.