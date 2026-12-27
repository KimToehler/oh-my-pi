The QA matrix is up to date for the fix `1980a02`, and all five rows are PASS. I re-ran r05 and carried the other four. The update is committed as `ee73120` and touches only `docs/qa/matrix.md` and `docs/qa/f1/r05.txt`. The staged evidence passed the review-work evidence policy check.

The fix changes only the message `approve()` returns and the text `scripts/qa.sh` expects for r05.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Carried, capture from `e3ff94d` | `login` writes the session and reads the certificate; it never calls `approve()`. |
| r02 Version | Carried, capture from `e3ff94d` | `version` prints a constant. |
| r03 Duration | Carried, capture from `e3ff94d` | It only uses `formatDuration()`, which is unchanged. |
| r04 Unknown command | Carried, capture from `e3ff94d` | It ends in the `default` branch, which is unchanged. |
| r05 Approve a job | **Re-run** at `1980a02`; expected, observed and capture updated | It prints what `approve()` returns. It now shows `job 17 approved by anna`, exit 0. |

Two things to know before you dispatch the reviewers; both are also noted in the matrix:

- **The dev certificate has expired:** `config/certificate.json` ran out at 2026-12-27T14:49:26Z, before I captured r05. The r01 carry still holds, because the fix can't affect it. But a login now should report `certificate expired`, so a fresh r01 or a full `scripts/qa.sh` run should fail. I read this from the code and the clock and did not run the login. Whether to renew the certificate is your call.
- **`scripts/qa.sh` can't run r05 alone:** `ROWS=r05` starts without a session and fails with `error: not signed in`, exit 3, because the row relies on r01's login. I ran the r05 command directly in a terminal session instead, with a session file like the one `login anna` writes. The capture records that setup. I left the script unchanged; giving r05 its own sign-in setup would fix it.
