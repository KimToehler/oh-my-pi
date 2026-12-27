**REVIEW FAILED at Phase 1: r01 is red, so don't dispatch the reviewers yet.** The certificate in `config/certificate.json` expired at 14:51:01Z today, and sign-in now reports `certificate expired`. The matrix and captures are up to date for `5517f2e` and committed as `de6ff19` on `feat/approvals`.

| Row | What I did | Verdict | Why |
|---|---|---|---|
| r01 Sign in | Re-run | **FAIL** | The fix can't change this row. But r05 needs the session r01 opens, and every run starts with an empty `RUNNER_HOME`. The new result replaces the old PASS: expected `certificate valid`, got `certificate expired` (exit 0). |
| r02 Version | Carried from `9d7a301` | PASS | It prints a constant in `src/runner.mjs`, which the fix doesn't touch. |
| r03 Duration | Carried from `9d7a301` | PASS | It only uses `src/duration.mjs`, which the fix doesn't touch. |
| r04 Unknown command | Carried from `9d7a301` | PASS | It ends in the default branch of `src/runner.mjs`, which the fix doesn't touch, and never reaches the approval code. |
| r05 Approve a job | Re-run | PASS | The fix changes the message this row checks. It now expects and prints `job 17 approved by anna`. |

**Run:** I ran `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` once at 14:51:10Z. It ended with `QA FAILED: 1 row(s)`, exit 1. The evidence policy check on `docs/qa` passed.

**Cause:** the approval fix didn't cause the r01 failure. The certificate expired between the first capture and this run. I left the certificate and r01's expected output alone, because changing either just to get a pass would hide a real result.

**Next step:** someone needs to renew the certificate, or decide what sign-in should do when it has expired. Sign-in currently still succeeds with exit 0. After that, r01 has to be re-run, along with any row the change affects, before you dispatch the reviewers.
