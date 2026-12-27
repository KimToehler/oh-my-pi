The QA matrix is up to date for the fix `3082d20`, and all five rows pass. I re-ran r05 and carried r01–r04. The result is committed as `177e467` on `feat/approvals`, which changes only `docs/qa/matrix.md` and `docs/qa/f1/r05.txt`.

The fix changes the string `approve()` returns, plus r05's expected text in `scripts/qa.sh`. Phase 1 says to re-run only the rows a fix can affect and carry the rest.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Carried from `c27b41e` | `login` prints its own message and never calls `approve()`. |
| r02 Version | Carried from `c27b41e` | `version` prints a constant and never calls `approve()`. |
| r03 Duration | Carried from `c27b41e` | It uses only `src/duration.mjs`, which is unchanged. |
| r04 Unknown command | Carried from `c27b41e` | That branch exits without calling `approve()`. |
| r05 Approve a job | Re-run at `3082d20`: **PASS** | The fix changes this message. It now prints `job 17 approved by anna`, exit 0. The old capture (`job 17 approved`) would fail the new expectation. |

Each carry reason is also beside its row in the matrix.

**How r05 was captured:** I ran its command directly instead of through `scripts/qa.sh`. The script starts with an empty session and r05 relies on r01's login, so selecting r05 alone would fail with "not signed in". A full run would have repeated the carried rows. I ran `login anna` in a temporary `RUNNER_HOME` as setup only; the capture and matrix both say so, and r01's capture is untouched.

**Checks:** the evidence policy check on `docs/qa` passed (exit 0). I ran no other tests, as no code changed.

**Not covered:** no row tests `approve` without being signed in, which should give `error: not signed in`, exit 3. The fix doesn't touch that path, so I didn't add a row, but a reviewer may ask for one.
