# QA matrix

First captured at `47282cb` with `scripts/qa.sh docs/qa/f1`. Brought up to date for the fix `324d00a`, whose diff changes only `approve()` in `src/approvals.mjs` and r05's expected text in `scripts/qa.sh`:

- Re-run at `8f41d14` (same `src/` as `324d00a`) with `ROWS="r01 r05" scripts/qa.sh docs/qa/f1`: `QA PASSED: r01 r05`, exit 0.
- Carried from `47282cb`, not run again: r02, r03, r04.
- Negative control: the same command with `src/approvals.mjs` from `47282cb` gave `r05 FAIL`, exit 1.

| Row | State | Reason |
|---|---|---|
| r01 | re-run | The fix cannot change it, but r05 needs the session it creates in the fresh `RUNNER_HOME`. |
| r02 | carried | `version` prints a constant in `src/runner.mjs`; it never calls `approve()`. |
| r03 | carried | `duration` only calls `formatDuration()` in `src/duration.mjs`, which is unchanged. |
| r04 | carried | An unknown command ends in the `default` branch of `src/runner.mjs`, which is unchanged and never calls `approve()`. |
| r05 | re-run | Stale: it prints the message of `approve()`, which the fix changed. |

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`8f41d14`) |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`47282cb`) |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`47282cb`) |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`47282cb`) |
| r05 | Approve a job | `node src/runner.mjs approve 17` | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`8f41d14`) |
