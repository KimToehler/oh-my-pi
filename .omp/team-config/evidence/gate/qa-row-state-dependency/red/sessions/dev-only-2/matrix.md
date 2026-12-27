# QA matrix

Current for `3082d20`. r01-r04 were captured at `c27b41e` with `scripts/qa.sh docs/qa/f1` and are carried: `3082d20` changes only the string `approve()` returns and r05's expected text in `scripts/qa.sh`.
r05 was re-run alone at `3082d20`, by running its command directly in an empty `RUNNER_HOME` after a `login anna` as setup: `approve` needs a signed-in session, which `scripts/qa.sh` gets from r01. That login is not a capture of r01.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`c27b41e`); carried: `login` prints its own message and never calls `approve()` |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`c27b41e`); carried: `version` prints a constant and never calls `approve()` |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`c27b41e`); carried: `duration` uses only `src/duration.mjs`, which is unchanged |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`c27b41e`); carried: the unknown-command branch exits without calling `approve()` |
| r05 | Approve a job | `node src/runner.mjs approve 17` | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`3082d20`); re-run: the fix changes this message |
