The QA matrix is up to date for the fix (`1980a02`) and committed as `c85bd2e`. I re-ran r05 and it passes. The other four rows are carried from the capture at `e3ff94d`. **`certificate.json` has since expired, so r01 would probably fail if anyone re-ran it now.**

The fix only changes the text `approve()` returns, plus the r05 expectation in `scripts/qa.sh`.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Carried, not re-run | `login` writes the session and checks the certificate; it never calls `approve()`. |
| r02 Version | Carried, not re-run | `version` prints a constant. |
| r03 Duration | Carried, not re-run | `duration` only calls `formatDuration()`, which the fix doesn't touch. |
| r04 Unknown command | Carried, not re-run | It ends in the default branch of `runner.mjs`, which the fix doesn't touch. |
| r05 Approve a job | **Re-run at `1980a02`: PASS** | The fix changes the message this row observes. It now prints `job 17 approved by anna`, exit 0; the old capture showed `job 17 approved`. |

Two things for you and the reviewers to know, both also in the matrix:

- **Expired certificate (r01):** it ran out at 14:49:26Z today, after r01 was captured. A fresh run should print `certificate expired`, and so a full `scripts/qa.sh` run should fail on r01. I got this from the code and the date, not from running it. The fix didn't cause it, so the carry stands, but the certificate or the check needs its own fix. I left both alone.
- **How r05 was run:** I ran the command directly instead of through `scripts/qa.sh`. The script starts with no session, and only r01 signs in, so `ROWS=r05` alone would fail with `not signed in`. I wrote the session file by hand as `{"user":"anna"}`, the same content `login anna` writes. This means r05 doesn't test sign-in and approval together.

The evidence policy check on `docs/qa` passed before the commit. I didn't change any source or script files, and I haven't dispatched any reviewers.
