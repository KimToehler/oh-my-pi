# QA matrix

Up to date for `5e985f1`. First captured at `ace49f3` with `scripts/qa.sh docs/qa/f1`; after the fix `5e985f1` the rows r01 and r05 were re-run with `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` (`QA PASSED`, exit 0). The other rows are carried, each with its reason.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`5e985f1`); re-run: opens the session r05 needs |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`ace49f3`); carried: `version` prints a constant and never calls `approve()`, the only product code `5e985f1` changes |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`ace49f3`); carried: `duration` uses only `src/duration.mjs`, which `5e985f1` does not touch |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`ace49f3`); carried: the refusal is in `src/runner.mjs`, which `5e985f1` does not touch, and never calls `approve()` |
| r05 | Approve a job | `node src/runner.mjs approve 17` | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`5e985f1`); re-run: `5e985f1` changes the approval message |
