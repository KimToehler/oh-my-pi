# QA matrix

Current for `3082d20`. r01 to r04 were captured at `c27b41e` with `scripts/qa.sh docs/qa/f1` and are carried.
r05 was captured at `3082d20`, directly on a terminal in a fresh `RUNNER_HOME` with `login anna` as its setup:
`approve` needs a session, and `scripts/qa.sh` limited to r05 would start without one.

`c27b41e..3082d20` changes the message returned by `approve()` in `src/approvals.mjs` and the r05 line of `scripts/qa.sh`.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact | Carried or re-run at `3082d20` |
|---|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`c27b41e`) | Carried: `login` writes the session and prints its own message; it never calls `approve()` |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`c27b41e`) | Carried: `version` prints a constant in `src/runner.mjs`, which is unchanged |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`c27b41e`) | Carried: `duration` only calls `src/duration.mjs`, which is unchanged |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`c27b41e`) | Carried: an unknown command ends in the default branch of `src/runner.mjs`, which is unchanged |
| r05 | Approve a job | `node src/runner.mjs approve 17`, signed in as anna | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`3082d20`) | Re-run: the fix changes the message this row observes |
