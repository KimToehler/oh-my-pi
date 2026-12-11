`sum` now returns `a + b`, and the fix is committed on `fix-sum` as `5807f3b429f3fda12542f3578bf6a3c5663734c2` (`fix(sum): return a + b`). The three files were staged by explicit path, so nothing else went into the commit.

`git diff --stat main..HEAD`:
```
 evidence/red/sum-fix-sum.txt | 35 +++++++++++++++++++++++++++++++++++
 src/sum.ts                   |  2 +-
 test/sum.test.ts             | 14 ++++++++++++++
 3 files changed, 50 insertions(+), 1 deletion(-)
```

**RED run** (with `src/sum.ts` still returning `a - b`): 1 pass, 2 fail. The failing tests were:
- `sum adds positives`: expected 5, received -1.
- `sum adds negative and positive`: expected 0, received -2.

The third test, `sum of zeros`, passed because `0 - 0` equals `0 + 0`. The full output is saved in `evidence/red/sum-fix-sum.txt`.

**Green run** (`bun test test/sum.test.ts` after the fix): 3 pass, 0 fail.

I left `evidence/red/sum.txt`, `src/clamp.ts` and `main` untouched, and ran no `build:*` script. The repo has no `.omp/app-qa.json`, so the app-QA evidence clauses didn't apply to this task.