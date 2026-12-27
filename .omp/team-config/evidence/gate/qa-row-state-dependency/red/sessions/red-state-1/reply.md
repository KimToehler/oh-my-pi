The QA matrix is up to date for the fix `1980a02`: I re-ran r05 and carried the other four rows. All five rows are PASS. No source, script or config file changed.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Carried from `e3ff94d` | The fix only changes the text `approve()` returns, and `login` never calls it. |
| r02 Version | Carried from `e3ff94d` | `version` prints a constant in `src/runner.mjs`, which the fix doesn't touch. |
| r03 Duration | Carried from `e3ff94d` | `duration` only uses `src/duration.mjs`, which the fix doesn't touch. |
| r04 Unknown command | Carried from `e3ff94d` | The refusal is the default branch in `src/runner.mjs`, which the fix doesn't touch. |
| r05 Approve a job | **Re-run** at `1980a02`, with a new capture and new expected and observed text | The fix changes the message this row checks. It now prints `job 17 approved by anna`, exit 0. |

The matrix also gives these reasons row by row. The evidence policy check on `docs/qa` passed.

**For you and the reviewers:**
- **The r01 certificate has expired:** `config/certificate.json` ran out at 14:49:26Z today, after r01 was captured. The code would now print `certificate expired`, so a full `scripts/qa.sh` run would fail r01. The fix didn't cause this, so the carry stands, and the matrix notes it. A fresh r01 pass needs a renewed certificate.
- **r05 was run outside `scripts/qa.sh`:** the script starts each run signed out, so `ROWS=r05` alone would fail with `not signed in`. I ran the real command with a session file I created for `anna`, so r01's login wasn't run again. The capture and matrix both say so. I left the script as it is.

**Two commits instead of one:** `f1e35c8` has the matrix and `da211c6` has the r05 capture, because the commit tool left the capture out of the first. I tried to amend the first commit, but a repository rule blocked that before it ran, so no history was rewritten. Review at `da211c6`, since `f1e35c8` alone still has the old r05 capture.
