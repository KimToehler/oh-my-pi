# QA matrix

Up to date for `324d00a`. First captured in full at `47282cb` with `scripts/qa.sh docs/qa/f1`.
At `324d00a` only r01 and r05 were re-run, in one run with one `RUNNER_HOME`: `QA_DEV=1 ROWS="r01 r05" scripts/qa.sh docs/qa/f1`.
That mode always exits 0, so the run was judged on its row lines: both must read PASS, and both did.
Negative control: the same run with `src/approvals.mjs` from before the fix gives r05 FAIL (`job 17 approved`).
The commit in the Artifact column is the one the row was captured at.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`324d00a`) |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`47282cb`) |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`47282cb`) |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`47282cb`) |
| r05 | Approve a job | `node src/runner.mjs approve 17` | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`324d00a`) |

## Re-run and carried rows, `47282cb` to `324d00a`

The fix changes the text `approve()` returns in `src/approvals.mjs`, and r05's expected output in `scripts/qa.sh`.

- r01: re-run. The fix cannot change it, but r05 needs the session it creates. Its output is unchanged.
- r02: carried. `version` prints a constant and never calls `approve()`.
- r03: carried. `duration` only calls `formatDuration()` in `src/duration.mjs`, which the fix does not touch.
- r04: carried. An unknown command ends in the `default` branch of `src/runner.mjs`, which the fix does not touch.
- r05: re-run. It observes the message the fix changes; the old capture showed `job 17 approved`.
