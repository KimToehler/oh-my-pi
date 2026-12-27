The QA matrix and its captures are up to date for the fix `324d00a` and committed: two rows re-run, three carried, no row failing. I ran no review and dispatched no reviewers, so this is not a merge-gate pass.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Re-run, PASS | The fix can't change it, but r05 needs the session that sign-in creates, and every run starts with an empty `RUNNER_HOME`. The output is identical, so only its commit reference in the matrix changed. |
| r02 Version | Carried from `47282cb` | It prints a constant in `src/runner.mjs` and never reaches the changed `approve()`. |
| r03 Duration | Carried from `47282cb` | It only uses `formatDuration()` in `src/duration.mjs`, which is unchanged. |
| r04 Unknown command | Carried from `47282cb` | It ends in the `default` branch of `src/runner.mjs`, which is unchanged and never calls `approve()`. |
| r05 Approve a job | Re-run, PASS | It was stale because the fix changed the message it prints. It now expects and shows `job 17 approved by anna`. |

**Script change you didn't ask for:** `scripts/qa.sh` could only run selected rows in development mode, which exits 0 even when a row fails. `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` now gives a real verdict and refuses unknown row names. Row commands and expected texts are unchanged. Your reviewers will see this as its own commit, `8f41d14`.

**Checks:**
- **Final run:** at `8f41d14`, which has the same `src/` as the fix, it printed `QA PASSED: r01 r05` and exited 0.
- **Fix reverted:** r05 failed and the script exited 1, so the row does detect this fix.
- **Evidence policy:** the check on `docs/qa` passed.

The matrix and the r05 capture are in `e8f5ad9`, and the working tree is clean.

**Gap in coverage:** no row covers `approve` without a sign-in (`error: not signed in`, exit 3). The fix doesn't touch that path, so I left it out.
