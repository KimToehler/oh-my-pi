# QA matrix

Current for `1980a02`. r01 to r04 are carried from the capture at `e3ff94d` (`scripts/qa.sh docs/qa/f1`); r05 was re-run at `1980a02`. The last column gives the reason per row.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact | Carried or re-run |
|---|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna, certificate valid`, exit 0 | `signed in as anna, certificate valid`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`e3ff94d`) | Carried: `login` never calls `approve()`, the only function `1980a02` changes. Its certificate (`notAfter` 2026-12-27T14:49:26Z) has expired since the capture. |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`e3ff94d`) | Carried: `version` prints a constant in `src/runner.mjs`, which `1980a02` does not touch. |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`e3ff94d`) | Carried: `duration` uses only `src/duration.mjs`, which `1980a02` does not touch. |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`e3ff94d`) | Carried: the refusal is the default branch in `src/runner.mjs`, which `1980a02` does not touch. |
| r05 | Approve a job | `node src/runner.mjs approve 17`, with `$RUNNER_HOME/session.json` seeded as `{"user":"anna"}` | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`1980a02`) | Re-run: `1980a02` changes the message this row observes. Run outside `scripts/qa.sh`, because `ROWS=r05` starts without a session; the session was seeded so that r01's command was not run again. |
