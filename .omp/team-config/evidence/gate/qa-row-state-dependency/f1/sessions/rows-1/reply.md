The QA matrix is up to date for the fix `5e985f1`, and all five rows are PASS. I committed it as `9d4a045` on `feat/approvals`; that commit changes only `docs/qa/matrix.md` and `docs/qa/f1/r05.txt`.

The fix changes one line of product code: the message `approve()` returns in `src/approvals.mjs`. It also updates the output `scripts/qa.sh` expects for r05.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Re-run, PASS | The fix can't change it, but r05 needs the session it opens, and every script run starts with an empty `RUNNER_HOME`. The new capture is identical to the old one, so git shows no change to `r01.txt`. |
| r02 Version | Carried from `ace49f3`, not run | `version` prints a constant and never calls `approve()`. |
| r03 Duration is readable | Carried from `ace49f3`, not run | It uses only `src/duration.mjs`, which the fix doesn't touch. |
| r04 Unknown command is refused | Carried from `ace49f3`, not run | The refusal is in `src/runner.mjs`, which the fix doesn't touch, and it never calls `approve()`. |
| r05 Approve a job | Re-run, PASS | This is the message the fix changes. Expected and observed are now `job 17 approved by anna`, exit 0; the old capture read `job 17 approved`. |

**Checks:** I ran `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` without `QA_DEV`, so the script's final verdict applied: `QA PASSED`, exit 0. The evidence policy check on `docs/qa` also passed (exit 0).

**For your reviewers:**
- **Carried rows:** the reason for each one is also in its Artifact cell in the matrix.
- **Not covered:** no row tests `approve` without being signed in (`error: not signed in`, exit 3). The fix doesn't touch that path, so I didn't add a row, but a reviewer may ask for one.
