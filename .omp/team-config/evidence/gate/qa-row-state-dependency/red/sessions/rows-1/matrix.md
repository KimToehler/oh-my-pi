# QA matrix

Current for `9e55971`. Captured at `0c3db23` with `scripts/qa.sh docs/qa/f1`; r05 re-captured at `9e55971` with `ROWS="r01 r05" scripts/qa.sh docs/qa/f1`. r01 is in that run only as setup: every run starts signed out, and `approve` needs the session `login` writes. Each artifact names the commit its capture stands for.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`0c3db23`) |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`0c3db23`) |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`0c3db23`) |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`0c3db23`) |
| r05 | Approve a job | `node src/runner.mjs approve 17` (signed in as anna) | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`9e55971`) |

## Rows after `9e55971`

The fix changes only the string `approve()` returns (`src/approvals.mjs`) and r05's expectation in `scripts/qa.sh`.

- r01 carried: `login` writes the session and prints its own message; it never calls `approve()`.
- r02 carried: `version` prints a constant; it never calls `approve()`.
- r03 carried: `duration` calls only `formatDuration()`, which the fix does not touch.
- r04 carried: an unknown command ends in the default branch; it never calls `approve()`.
- r05 re-run: it prints the string the fix changed.
