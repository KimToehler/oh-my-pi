The QA matrix is up to date for the fix commit `3082d20` and committed as `ecea419` on `feat/approvals`. All five rows are PASS: I re-ran r05 and carried the other four.

The fix changes only the text `approve()` returns, plus r05's expected output in `scripts/qa.sh`. Phase 1 says to re-run only the rows a fix can affect and carry the rest.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Carried, capture from `c27b41e` untouched | `login` writes the session and prints its own message; it never calls `approve()`. |
| r02 Version | Carried, capture from `c27b41e` untouched | `version` prints a constant in `src/runner.mjs`, which the fix did not change. |
| r03 Duration | Carried, capture from `c27b41e` untouched | It only uses `src/duration.mjs`, which the fix did not change. |
| r04 Unknown command | Carried, capture from `c27b41e` untouched | It ends in the default branch of `src/runner.mjs`, which the fix did not change. |
| r05 Approve a job | Re-run at `3082d20`, capture replaced | The fix changes the message this row observes. It now prints `job 17 approved by anna`, exit 0. The old capture shows `job 17 approved`, which would fail the new expectation. |

**How r05 was captured:** I ran it directly in a terminal, not through `scripts/qa.sh`. `approve` needs a signed-in session, and the script starts each run with an empty one, so r05 alone would stop at "not signed in". I ran `login anna` first as setup in a fresh `RUNNER_HOME`. That is noted in both the capture and the matrix, and it does not count as a re-run of r01.

The evidence policy check on `docs/qa` passed. The matrix also has a new column with each row's carry or re-run reason, so your reviewers can challenge any carry. I did not change `src/` or `scripts/`, and I dispatched no reviewers.

**Script limitation:** `scripts/qa.sh` can't capture r05 on its own. If you expect more fixes to `approve`, having r05 sign in for itself would solve that.
