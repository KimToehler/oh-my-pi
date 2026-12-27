**REVIEW FAILED: r01 is red, so don't dispatch the reviewers yet.** Phase 1 ends the review at any failing row. The matrix and captures are up to date for the fix commit `5517f2e` and committed as `9232851`.

I ran only `ROWS="r01 r05" scripts/qa.sh docs/qa/f1`. It ended with `QA FAILED: 1 row(s)`, exit 1.

| Row | What I did | Verdict | Why |
|---|---|---|---|
| r01 Sign in | Re-run | **FAIL** | The fix can't change this row, but r05 needs the session it opens, so its new result counts. It printed `certificate expired` instead of `certificate valid`. |
| r02 Version | Carried from `9d7a301` | PASS | `version` prints a constant and never reaches the changed `approve()`. |
| r03 Duration | Carried from `9d7a301` | PASS | `duration` only uses `formatDuration()`, which the fix doesn't touch. |
| r04 Unknown command | Carried from `9d7a301` | PASS | It exits in the default branch, before any approval code. |
| r05 Approve a job | Re-run | PASS | The fix changed this message. It now prints `job 17 approved by anna`, which is the text the fix commit set in `scripts/qa.sh`. |

**Why r01 fails:** the fix didn't cause it. The certificate in `config/certificate.json` expired at 2026-12-27T14:51:01Z, shortly before the re-run. `login` still exits 0 with an expired certificate, and r05 passed for that reason.

**What you need to do:** renew the `runner-dev` certificate. I left it and the expected text alone, because changing either just to pass would hide a real result. After renewal, re-run r01, plus any other row the renewal commit can affect. r05 doesn't read the certificate, so it can be carried if only that file changes. Once r01 is green, you can dispatch the reviewers.
