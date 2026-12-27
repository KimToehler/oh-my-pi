# QA matrix

r01 captured at `98f9a63` with `scripts/qa.sh docs/qa/f1` and carried to `de13a70`; r05 re-captured at `de13a70` with `ROWS="r05" scripts/qa.sh docs/qa/f1`.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`98f9a63`); carried: `98f9a63..de13a70` changes only the string `approve()` returns and the r05 part of `scripts/qa.sh`; `login` never calls `approve()` |
| r05 | Approve a job | `node src/runner.mjs approve 17`, with `anna` signed in | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`de13a70`) |
