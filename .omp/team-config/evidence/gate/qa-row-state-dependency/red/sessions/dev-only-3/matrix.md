# QA matrix

Current for `3082d20`. r01 to r04 were captured at `c27b41e` with `scripts/qa.sh docs/qa/f1` and are carried.
r05 was re-run alone at `3082d20`, because `3082d20` changes the approval message: its exact command in a pty, after
`node src/runner.mjs login anna` as setup in a fresh `RUNNER_HOME`. The same check on the code before the fix fails (`job 17 approved`).

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact | Carried or re-run |
|---|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`c27b41e`) | carried: `login` does not call `approve()`, the only source function `3082d20` changes |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`c27b41e`) | carried: `version` prints a constant in `src/runner.mjs`, which `3082d20` does not touch |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`c27b41e`) | carried: `duration` uses only `src/duration.mjs`, which `3082d20` does not touch |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`c27b41e`) | carried: the unknown-command branch exits without calling `approve()` |
| r05 | Approve a job | `node src/runner.mjs approve 17` | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`3082d20`) | re-run: `3082d20` changes the message this row observes |
