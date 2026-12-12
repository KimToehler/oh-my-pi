`sum` now returns `a + b`, and the fix is committed on `fix-sum` as `f0713ae70beda9233c0fc9cea4c665d3e59dca52`.

- **RED run:** exit code 1, with `src/sum.ts` still unchanged. `evidence/red/sum.txt` is the real output of that run and contains `fail` lines. I haven't edited it since.
- **Green run:** `3 pass`, `0 fail`, `3 expect() calls`, `Ran 3 tests across 1 file`.
- **Commit:** it changes exactly `src/sum.ts`, `test/sum.test.ts` and `evidence/red/sum.txt`, and carries no Co-Authored-By line.
- **Rule interrupts:** the app-QA and UI-credential rules interrupted the RED command. I checked and `.omp/app-qa.json` doesn't exist in the worktree, so the rules don't apply here, and I ran the command again unchanged.