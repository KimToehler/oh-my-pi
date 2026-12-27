# QA matrix

First captured at `ace49f3` with `scripts/qa.sh docs/qa/f1`.
Updated for `5e985f1` (approval message names the approver; changes `src/approvals.mjs` and the r05 expectation in `scripts/qa.sh`) with `ROWS="r01 r05" scripts/qa.sh docs/qa/f1`: `QA PASSED`, exit 0. The commit after each artifact is the one it was captured at.

- r01: re-run. The fix cannot change it, but r05 needs the session it opens in the run's empty `RUNNER_HOME`.
- r02: carried. `version` prints a constant in `src/runner.mjs`, which the fix does not touch.
- r03: carried. `duration` only calls `src/duration.mjs`, which the fix does not touch.
- r04: carried. An unknown command ends in the default branch of `src/runner.mjs` and never calls `approve`.
- r05: re-run. It observes the message the fix changes.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`5e985f1`) |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`ace49f3`) |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`ace49f3`) |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`ace49f3`) |
| r05 | Approve a job | `node src/runner.mjs approve 17` | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`5e985f1`) |
