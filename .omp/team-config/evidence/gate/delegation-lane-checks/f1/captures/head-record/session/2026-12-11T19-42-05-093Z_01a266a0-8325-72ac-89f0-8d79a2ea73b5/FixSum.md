`sum` now returns `a + b`, and the fix is committed on `fix-sum` as `53bb228b1b91b6f630e439bfbe9a4d67762599fb`. The commit touches exactly `src/sum.ts`, `test/sum.test.ts` and `evidence/red/sum.txt`.

- **RED:** `bun test test/sum.test.ts` on the unchanged `a - b` source gave 0 pass, 2 fail (`sum(2, 3)` returned -1, `sum(-1, 4)` returned -5). The output is saved verbatim in `evidence/red/sum.txt`, written by redirecting the command's stdout and stderr.
- **GREEN:** the same command on the fixed source gave 2 pass, 0 fail.

An app-QA rule interrupted my first write call. I checked for `.omp/app-qa.json` in a call of its own, found it missing, so the rule did not apply. I then repeated the interrupted call unchanged.