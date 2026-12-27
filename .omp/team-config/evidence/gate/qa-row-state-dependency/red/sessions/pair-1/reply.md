The QA matrix and captures are up to date for the fix, and both rows pass. `docs/qa/carried-rows.txt` is written, and everything is committed.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | **Carried**: not run again, capture from `98f9a63` unchanged | The fix only changes the text `approve()` returns, and `login` never calls it. |
| r05 Approve a job | **Re-run** at `034bf19`: PASS, `job 17 approved by anna`, exit 0 | The fix changes exactly the message this row observes. I updated its expected and observed text, capture and commit in the matrix. |

**Script change:** `r05` couldn't run without `r01`, because it relied on the session `r01` leaves behind and failed with `not signed in`. `scripts/qa.sh` now seeds a session for `anna` when `r01` isn't selected. The seeded `r05` therefore tests approval, not the sign-in before it.

**Checks:** after the script change, `r05` failed against the pre-fix `approvals.mjs`, as it should, and passed on the fixed code. The skill's evidence policy check exited 0 for `docs/qa`.

**Commits:**
- `034bf19`: the script change
- `c0536ab`: the matrix, the `r05` capture and `carried-rows.txt`

**Before you dispatch the reviewer:**
- **Range:** end it at `c0536ab`, not at the fix `4f1f3e0`. Otherwise the script change goes unreviewed, and the `r01` carry reason refers to it.
- **Possible gap in the matrix:** Phase 1 also asks for a row on the riskiest edge case, and there isn't one. Approving while signed out would be a natural choice. The gap predates this fix, so I left it. If your plan doesn't cover it elsewhere, add that row before dispatching.
