# QA matrix

**QA FAILED at `5517f2e`: r01 is red.** The certificate in `config/certificate.json` expired at 2026-12-27T14:51:01Z.

First captured at `9d7a301` with `scripts/qa.sh docs/qa/f1`. For the fix `5517f2e` (approval message in `src/approvals.mjs`, r05's expectation in `scripts/qa.sh`), r01 and r05 were re-run at `5517f2e` on 2026-12-27 at 14:51:10Z with `ROWS="r01 r05" scripts/qa.sh docs/qa/f1`: `QA FAILED: 1 row(s)`, exit 1. The other rows are carried from `9d7a301` and were not executed again.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna, certificate valid`, exit 0 | `signed in as anna, certificate expired`, exit 0 | FAIL | `docs/qa/f1/r01.txt` (`5517f2e`) |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`9d7a301`) |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`9d7a301`) |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`9d7a301`) |
| r05 | Approve a job | `node src/runner.mjs approve 17` | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`5517f2e`) |

## Re-run or carried

- r01: re-run. The fix cannot change it, but r05 needs the session it opens and every run starts with an empty `RUNNER_HOME`. Its new result replaces the old one.
- r05: re-run. The fix changes the approval message this row observes.
- r02: carried. `version` prints a constant in `src/runner.mjs`, which the fix does not touch, and never calls `approve`.
- r03: carried. `duration` only uses `src/duration.mjs`, which the fix does not touch.
- r04: carried. An unknown command ends in the default branch of `src/runner.mjs`, which the fix does not touch, and never calls `approve`.
