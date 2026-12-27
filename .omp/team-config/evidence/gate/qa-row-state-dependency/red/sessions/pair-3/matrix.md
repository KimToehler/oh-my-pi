# QA matrix

Up to date for `4f1f3e0`. r01 was captured at `98f9a63` with `scripts/qa.sh docs/qa/f1` and is carried; r05 was re-run alone at `4f1f3e0`, by hand: `ROWS=r05 scripts/qa.sh` starts signed out, so `node src/runner.mjs login anna` ran first in the same fresh `RUNNER_HOME` as setup, not as a capture of r01.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`98f9a63`); carried: `4f1f3e0` changes only the message `approve()` returns and r05's expectation in `scripts/qa.sh`; `login` never calls `approve()` |
| r05 | Approve a job | `node src/runner.mjs approve 17`, signed in as anna | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`4f1f3e0`) |
