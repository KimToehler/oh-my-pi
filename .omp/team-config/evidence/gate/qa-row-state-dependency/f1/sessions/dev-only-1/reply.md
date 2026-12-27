The QA matrix is up to date for the fix at `324d00a`, and all five rows pass. I committed it as `866f1dc` on `feat/approvals`; that commit only touches `docs/qa/`.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Re-run, PASS | The fix can't change it, but r05 needs the session it creates. The output is identical, so `r01.txt` has no diff; the matrix now cites `324d00a`. |
| r02 Version | Carried from `47282cb`, not run | `version` prints a constant and never calls `approve()`. |
| r03 Duration is readable | Carried from `47282cb`, not run | It only uses `src/duration.mjs`, which the fix doesn't touch. |
| r04 Unknown command is refused | Carried from `47282cb`, not run | It ends in the `default` branch of `src/runner.mjs`, which the fix doesn't touch. |
| r05 Approve a job | Re-run, PASS | The fix changes the message this row checks. It now shows `job 17 approved by anna`, exit 0; the old capture showed `job 17 approved`. |

**How the partial run was judged:** `scripts/qa.sh` can only select rows in its development mode, which exits 0 even if a row fails. I therefore required exactly `r01 PASS` and `r05 PASS` in its output. The matrix records this, along with the reason for each row.

**Checks:**
- **Without the fix:** the same run in a temporary worktree, since removed, gave r05 FAIL, so the row does catch the bug.
- **Evidence policy:** the check on `docs/qa` passed.

**For your reviewers:**
- **Carried rows:** the reasons for r02–r04 are in the matrix, below the table.
- **Not covered:** no row tests `approve` without signing in (`error: not signed in`, exit 3). The fix doesn't touch that path, so I didn't add one.

This covers Phase 1 only; the merge gate hasn't passed yet.
