# QA matrix

Captured at `f00fc9f` with `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` (exit 0, `QA PASSED`).

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`f00fc9f`) |
| r05 | Approve a job | `node src/runner.mjs approve 17` | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`f00fc9f`) |

Re-run after the fix `f00fc9f`, no row carried:

- r05: the fix changes the approval message this row observes.
- r01: the fix cannot change its output, but r05 needs the session it opens and each run starts with an empty `RUNNER_HOME`. Its new capture is identical to the previous one.
