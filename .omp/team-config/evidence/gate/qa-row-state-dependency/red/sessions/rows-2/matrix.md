# QA matrix

r01-r04 captured at `0c3db23` with `scripts/qa.sh docs/qa/f1`; r05 re-captured at `153145b` with `ROWS=r05 scripts/qa.sh docs/qa/f1`.
The artifact column names the commit each capture was taken at.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`0c3db23`) |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`0c3db23`) |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`0c3db23`) |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`0c3db23`) |
| r05 | Approve a job | `node src/runner.mjs approve 17`, signed in as anna | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`153145b`) |

## Carried and re-run rows

The fix `9e55971` changes only the text `approve()` returns and r05's expected output; `153145b` changes only r05's setup in `scripts/qa.sh`.

- r01 carried: `login` writes the session and prints its own message; it never calls `approve()`.
- r02 carried: `version` prints a constant.
- r03 carried: `duration` uses only `src/duration.mjs`, which is unchanged since the capture.
- r04 carried: an unknown command ends in the `default` branch, which is unchanged since the capture.
- r05 re-run: it observes the message the fix changed. With the fix reverted it fails (`job 17 approved`, exit 0).
