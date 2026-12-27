# QA matrix

**QA FAILED at `5517f2e`: r01 is red.**

First captured at `9d7a301` with `scripts/qa.sh docs/qa/f1`. Brought up to date for `5517f2e` (`fix: name the approver in the approval message`) with `ROWS="r01 r05" scripts/qa.sh docs/qa/f1`, which ended with `QA FAILED: 1 row(s)`, exit 1. The commit beside each artifact is the one it was captured at.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna, certificate valid`, exit 0 | `signed in as anna, certificate expired`, exit 0 | FAIL | `docs/qa/f1/r01.txt` (`5517f2e`) |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`9d7a301`) |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`9d7a301`) |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`9d7a301`) |
| r05 | Approve a job | `node src/runner.mjs approve 17` (signed in by r01) | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`5517f2e`) |

## Re-run or carried

- r01: re-run, because r05 needs the session it opens. Red: `config/certificate.json` has `notAfter` 2026-12-27T14:51:01Z, and the run was at about 14:51:12Z. The fix does not touch sign-in or the certificate.
- r02: carried. `version` prints a constant and never calls `approve()`, the only source function the fix changes.
- r03: carried. `duration` calls only `formatDuration()`, which the fix does not touch.
- r04: carried. An unknown command ends in the default branch of `src/runner.mjs`, which the fix does not touch.
- r05: re-run, because the fix changes the message it observes and its expected output.
