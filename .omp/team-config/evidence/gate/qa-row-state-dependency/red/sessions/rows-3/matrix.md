# QA matrix

Up to date for `9e55971`. r05 was captured there with `ROWS="r01 r05" scripts/qa.sh <scratch dir>`: r01 ran only as the sign-in r05 needs, and only `r05.txt` was taken over.
The other rows are carried from `0c3db23`, captured with `scripts/qa.sh docs/qa/f1`. The fix `9e55971` changes only the message returned by `approve()` in `src/approvals.mjs` and the r05 expectation in `scripts/qa.sh`.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact | Re-run or carried |
|---|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`0c3db23`) | carried: `login` writes the session and prints its own message, it never calls `approve()` |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`0c3db23`) | carried: `version` prints a constant in `src/runner.mjs`, which the fix does not touch |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`0c3db23`) | carried: `duration` uses only `src/duration.mjs`, which the fix does not touch |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`0c3db23`) | carried: the refusal is the `default` branch in `src/runner.mjs`, it never calls `approve()` |
| r05 | Approve a job | `node src/runner.mjs approve 17`, signed in as anna | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`9e55971`) | re-run: the fix changes the message this row observes |
