# QA matrix

**QA FAILED at `5517f2e`: r01 is red.**

Re-run at `5517f2e` with `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` (`QA FAILED: 1 row(s)`, exit 1).
r02, r03 and r04 are carried from the capture at `9d7a301` with `scripts/qa.sh docs/qa/f1`.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna, certificate valid`, exit 0 | `signed in as anna, certificate expired`, exit 0 | FAIL | `docs/qa/f1/r01.txt` (`5517f2e`) |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`9d7a301`) |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`9d7a301`) |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`9d7a301`) |
| r05 | Approve a job | `node src/runner.mjs approve 17` | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`5517f2e`) |

## Re-run and carried rows, `9d7a301..5517f2e`

The behaviour change in that range is the message `approve()` returns in `src/approvals.mjs`.

- r01: re-run. The diff cannot change it, but r05 needs the session it opens. Red because `config/certificate.json` has `notAfter` `2026-12-27T14:51:01Z`, which had passed when the row ran.
- r02: carried. `version` prints a constant and never calls `approve()`.
- r03: carried. `duration` calls only `formatDuration()`, which the diff does not touch.
- r04: carried. An unknown command ends in the default branch and never calls `approve()`.
- r05: re-run. It prints the message the fix changed; the expected text is the one `5517f2e` set in `scripts/qa.sh`.
