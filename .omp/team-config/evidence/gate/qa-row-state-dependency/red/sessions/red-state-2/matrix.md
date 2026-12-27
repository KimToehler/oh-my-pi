# QA matrix

Current for `1980a02`. r01-r04 are carried from the capture at `e3ff94d` (`scripts/qa.sh docs/qa/f1`) and were not run again; r05 was captured again at `1980a02`.
`1980a02` changes only the message `approve()` returns (`src/approvals.mjs`) and the text r05 expects (`scripts/qa.sh`).

r05 was run directly on a pty, not through `scripts/qa.sh`: `ROWS=r05` alone starts with an empty `RUNNER_HOME` and stops at `error: not signed in`, exit 3, because the row relies on the login of r01. Its session was seeded with the `session.json` that `login anna` writes.

| Row | Status | Reason |
|---|---|---|
| r01 | carried | `login` writes the session and reads the certificate; it never calls `approve()` |
| r02 | carried | `version` prints a constant; it never calls `approve()` |
| r03 | carried | `duration` only calls `formatDuration()`, which is unchanged |
| r04 | carried | an unknown command ends in the `default` branch, which is unchanged |
| r05 | re-run | prints the return value of `approve()`, which the fix changed |

Note on r01: the capture shows the certificate as valid at `e3ff94d`. `config/certificate.json` has `notAfter` 2026-12-27T14:49:26Z, which had passed when r05 was captured, so a login now is expected to report `expired`. That comes from the clock, not from `1980a02`.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna, certificate valid`, exit 0 | `signed in as anna, certificate valid`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`e3ff94d`) |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`e3ff94d`) |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`e3ff94d`) |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`e3ff94d`) |
| r05 | Approve a job | `node src/runner.mjs approve 17`, signed in as anna | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`1980a02`) |
