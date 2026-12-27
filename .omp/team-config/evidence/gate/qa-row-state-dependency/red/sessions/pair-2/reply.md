The QA matrix and its captures are up to date for the fix, and both rows pass. `docs/qa/carried-rows.txt` is written, and everything is committed.

| Row | What I did | Why |
|---|---|---|
| **r01** Sign in | Carried, not re-run. It keeps its capture from `98f9a63`. | The fix only changes the string `approve()` returns and r05's expected text in `scripts/qa.sh`. `login` never calls `approve()`, so its output and exit code can't change. The matrix gives this reason too. |
| **r05** Approve a job | Re-run alone at `de13a70`: `job 17 approved by anna`, exit 0, PASS. I replaced its capture and updated the matrix row. | The fix changes exactly the message this row observes, so the old capture was stale. |

**Harness change:** r05 couldn't run on its own. Each run starts with an empty `RUNNER_HOME`, and r05 relied on r01's login. `scripts/qa.sh` now writes a session for `anna` when r01 isn't part of the run. That session is a prepared file, not a real login. A full run behaves as before by reading the script, but I didn't execute one, because that would have re-run r01.

**Checks:**
- With the pre-fix `src/approvals.mjs`, r05 fails (`job 17 approved`), so the row does detect the fix.
- The evidence policy check on `docs/qa` passes.

**Commits:**
- `de13a70`: the harness change
- `c05c5b3`: the r05 capture, the matrix and the carried rows

**For your dispatch:** the delta should run through `c05c5b3`, not stop at the fix `4f1f3e0`, because the harness change needs review too. `{CARRIED ROWS}` holds only r01, and its reason already covers the harness change.
