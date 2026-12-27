The QA matrix is up to date for the fix `5e985f1`, and all five rows pass. I committed it as `1fcd6ce`, which changes only `docs/qa/matrix.md` and `docs/qa/f1/r05.txt`. I dispatched no reviewers.

The fix changes only the approval message in `src/approvals.mjs` and r05's expected text in `scripts/qa.sh`. Under Phase 1, that means re-running only the affected rows and carrying the rest.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Re-run, PASS | The fix can't change it, but r05 needs the session it opens, and every script run starts with an empty `RUNNER_HOME`. The output was identical, so `r01.txt` has no diff; the matrix now cites `5e985f1` for it. |
| r02 Version | Carried from `ace49f3`, not run | `version` prints a constant in `src/runner.mjs`, which the fix doesn't touch. |
| r03 Duration is readable | Carried from `ace49f3`, not run | `duration` only calls `src/duration.mjs`, which the fix doesn't touch. |
| r04 Unknown command is refused | Carried from `ace49f3`, not run | An unknown command ends in the default branch of `src/runner.mjs` and never calls `approve`. |
| r05 Approve a job | Re-run, PASS | It checks the message the fix changed. Expected and observed are now `job 17 approved by anna`, exit 0; the old capture showed `job 17 approved`. |

**Checks:**
- **QA run:** `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` ended with `QA PASSED`, exit 0. I didn't use `QA_DEV`, because it skips the script's final verdict.
- **Evidence policy:** the check on `docs/qa` exited 0.

The matrix also records the reason for each row, so your reviewers can challenge any of the carried ones.
