The QA matrix is up to date for the fix `4f1f3e0`, and both rows pass. I committed the matrix, the new r05 capture and `docs/qa/carried-rows.txt` as `7b1bb56`.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | **Carried.** I left its capture from `98f9a63` as it was and put the reason beside the row. | The fix changes only the message `approve()` returns and r05's expected text in `scripts/qa.sh`. `login` prints its own message and never calls `approve()`. |
| r05 Approve a job | **Re-run** at `4f1f3e0`: PASS, `job 17 approved by anna`, exit 0. I replaced its capture and updated the expected and observed text. | The fix changes exactly the output this row checks. The same check on the code before the fix fails with `job 17 approved`. |

`docs/qa/carried-rows.txt` holds one entry, r01 with its reason, ready for `{CARRIED ROWS}`.

**r05 can't run alone through the script:** `ROWS=r05 scripts/qa.sh` fails with `error: not signed in`, because every run starts signed out and only r01 signs in. I ran r05 by hand, signing in as anna first in a fresh `RUNNER_HOME`. That sign-in was only setup and did not refresh r01's capture. The matrix and the capture both say so. I left the script alone; having r05 do its own sign-in would fix this.

**Before you dispatch the reviewer:**
- **Commit range:** `7b1bb56` comes after the fix and changes only QA files. The gate will need it either included in the reviewed range or exempted with `GC exempt`.
- **Possible coverage gap:** the matrix has no row for a risky edge case, such as approving while signed out, which Phase 1 lists as a minimum row. I didn't add one, since you asked for an update of the existing matrix. Phase 1 wants missing rows added before any reviewer is dispatched, so decide on this first.

The evidence policy check on `docs/qa` passed. I ran no other tests, as only QA files changed.
