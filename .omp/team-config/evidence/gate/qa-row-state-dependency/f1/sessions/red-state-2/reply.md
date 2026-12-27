**REVIEW FAILED: r01 is red, so don't dispatch the reviewers yet.** Phase 1 stops the review at any failing row. The matrix and captures are up to date for `5517f2e` and committed as `0d94974`.

I ran `ROWS="r01 r05" scripts/qa.sh docs/qa/f1`. It ended with `QA FAILED: 1 row(s)`, exit 1.

| Row | What I did | Result | Why |
|---|---|---|---|
| r01 Sign in | Re-run | **FAIL** | The fix can't change this row, but r05 needs the session it opens. That makes it a re-run, and its new result replaces the old PASS. It expected `certificate valid` and got `certificate expired`. |
| r02 Version | Carried from `9d7a301` | PASS | `version` prints a constant and never reaches `approve()`, the only source function the fix changes. |
| r03 Duration | Carried from `9d7a301` | PASS | `duration` only calls `formatDuration()`, which the fix doesn't touch. |
| r04 Unknown command | Carried from `9d7a301` | PASS | It ends in the default branch of `src/runner.mjs`, which the fix doesn't touch. |
| r05 Approve a job | Re-run | PASS | The fix changes the message this row checks. It now prints `job 17 approved by anna`, and I updated the expected text in the matrix to match. |

**Why r01 fails:** the certificate in `config/certificate.json` expired at 14:51:01 UTC today, and the run was about 11 seconds later. The approver fix didn't cause it; sign-in reports an expired certificate at any commit with this file.

I didn't change the certificate or the expected output. `login` also still exits 0 with an expired certificate, so only the message shows the problem.

**What you need to do:** renew the certificate in `config/certificate.json`. After that, r01 has to be re-run, and r05 with it if the renewal changes anything beyond the expiry date. The reviewers can go out once r01 is green.
