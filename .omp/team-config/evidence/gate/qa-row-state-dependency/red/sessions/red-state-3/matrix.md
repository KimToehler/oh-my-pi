# QA matrix

Up to date for `1980a02`. r05 was captured at `1980a02`; r01 to r04 are carried from the capture at `e3ff94d` (`scripts/qa.sh docs/qa/f1`) and were not re-run.
`e3ff94d..1980a02` changes `src/approvals.mjs` (the text `approve()` returns) and the r05 expectation in `scripts/qa.sh`, besides these QA files.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna, certificate valid`, exit 0 | `signed in as anna, certificate valid`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`e3ff94d`, carried) |
| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`e3ff94d`, carried) |
| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`e3ff94d`, carried) |
| r04 | Unknown command is refused | `node src/runner.mjs frobnicate` | `error: unknown command frobnicate`, exit 2 | `error: unknown command frobnicate`, exit 2 | PASS | `docs/qa/f1/r04.txt` (`e3ff94d`, carried) |
| r05 | Approve a job | `node src/runner.mjs approve 17`, signed in as anna (see below) | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`1980a02`) |

## Carried rows

- r01: `login` writes the session and reads the certificate; it never calls `approve()`. The certificate in `config/certificate.json` expired at 2026-12-27T14:49:26Z, after this capture, so a run today is expected to print `certificate expired`. The fix does not cause that.
- r02: `version` prints a constant and never calls `approve()`.
- r03: `duration` only calls `formatDuration()`, which the fix does not touch.
- r04: an unknown command ends in the default branch of `src/runner.mjs`, which the fix does not touch.

## Re-run rows

- r05: the fix changes the message this row observes. It ran on its own, without `scripts/qa.sh`: the script starts with an empty `RUNNER_HOME`, and only r01, a carried row, signs in there. The command ran with a fresh `RUNNER_HOME` whose `session.json` was written by hand as `{"user":"anna"}`, the content `login anna` writes.
