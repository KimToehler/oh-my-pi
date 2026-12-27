# QA matrix

Up to date for `5e985f1`. First captured at `ace49f3` with `scripts/qa.sh docs/qa/f1`; the rows `5e985f1` stales were re-run there with `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` (`QA PASSED`, exit 0). The commit beside each artifact is the one its row was captured at.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`5e985f1`) |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`ace49f3`) |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`ace49f3`) |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`ace49f3`) |
| r05 | Approve a job | `node src/runner.mjs approve 17` | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`5e985f1`) |

## Rows after `5e985f1`

The fix changes the string `approve()` returns in `src/approvals.mjs` and r05's expectation in `scripts/qa.sh`.

| # | Handling | Reason |
|---|---|---|
| r01 | re-run | The diff does not change sign-in, but r05 needs the session this row creates and every run starts with an empty `RUNNER_HOME`. |
| r02 | carried from `ace49f3` | `version` prints a constant in `src/runner.mjs`, which the diff does not touch; it never calls `approve()`. |
| r03 | carried from `ace49f3` | `duration` only reaches `src/duration.mjs`, which the diff does not touch. |
| r04 | carried from `ace49f3` | An unknown command ends in the default branch of `src/runner.mjs`, which the diff does not touch; it never calls `approve()`. |
| r05 | re-run | Stale: `approve` prints the changed message, now with the approver's name. |
