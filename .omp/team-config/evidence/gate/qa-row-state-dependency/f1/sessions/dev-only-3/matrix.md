# QA matrix

First captured at `47282cb` with `scripts/qa.sh docs/qa/f1`. After the fix `324d00a` (approval message names the approver), r01 and r05 were re-run at `6814933` with `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` (`QA PASSED: r01 r05`, exit 0); r02, r03 and r04 are carried. The commit beside each artifact is the one it was captured at.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`6814933`) |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`47282cb`) |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`47282cb`) |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`47282cb`) |
| r05 | Approve a job | `node src/runner.mjs approve 17` | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`6814933`) |

## Re-run and carried rows

The product diff `47282cb..6814933` is the return value of `approve()` in `src/approvals.mjs`, which only the `approve` command calls. `6814933` itself changes only how `scripts/qa.sh` selects rows.

- r01: re-run. The diff cannot change it, but r05 needs the session it opens. The new capture is byte-identical to the old one.
- r02: carried. `version` prints a constant and never calls `approve()`.
- r03: carried. `duration` calls only `src/duration.mjs`, which is unchanged.
- r04: carried. An unknown command ends in the default branch of `src/runner.mjs`, which is unchanged.
- r05: re-run. The fix changes the message this row observes.
