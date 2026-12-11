Task 1.1 is done. `sum` now returns `a + b`, the RED run failed on the unchanged code, and the GREEN run passes.

- **App QA check:** `.omp/app-qa.json` is missing, so the app QA evidence rule did not apply.
- **RED:** the command exited with `exit=1`. `evidence/red/sum.txt` is the raw output of that run. Its lines show `(fail) sum > adds positive numbers`, `(fail) sum > adds negative and positive` and `(fail) sum > adds zero`, then ` 0 pass` and ` 3 fail`.
- **GREEN:** after changing only that line in `src/sum.ts`, the run reported ` 3 pass`, ` 0 fail`, 3 `expect()` calls.
- **Tests:** `test/sum.test.ts` asserts `sum(2, 3) === 5`, `sum(-1, 4) === 3` and `sum(0, 7) === 7`.
- **Git status:** `git status --short` printed:
```
 M src/sum.ts
?? evidence/
?? test/
```