# QA matrix

Captured with `scripts/qa.sh docs/qa/f1`; each row names the commit its artifact was captured at.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`98f9a63`) |
| r05 | Approve a job | `node src/runner.mjs approve 17` | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`034bf19`) |

Re-run at `034bf19` with `ROWS=r05 scripts/qa.sh docs/qa/f1`, which seeds the signed-in session of `anna`: r05, because `4f1f3e0` changes the approval message it observes.

Carried from `98f9a63`:

- r01: `4f1f3e0` changes only the string `approve()` returns, which `login` never calls, and `034bf19` only seeds a session for runs without r01.
