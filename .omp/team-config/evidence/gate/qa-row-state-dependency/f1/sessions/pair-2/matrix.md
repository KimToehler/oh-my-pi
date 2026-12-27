# QA matrix

Captured at `f00fc9f` with `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` (`QA PASSED`, exit 0). r05 is stale through `f00fc9f`; r01 opens the session r05 needs, so it ran again too.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`f00fc9f`) |
| r05 | Approve a job | `node src/runner.mjs approve 17` | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`f00fc9f`) |
