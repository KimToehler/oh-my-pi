The QA matrix is up to date for the fix in `3082d20` and committed as `4cb2102`. All five rows pass: I re-ran r05 and carried the other four. The commit changes only `docs/qa/matrix.md` and `docs/qa/f1/r05.txt`, so the reviewed code is the same as at `3082d20`.

The fix changes only the return string of `approve()` in `src/approvals.mjs` and r05's expected text in `scripts/qa.sh`.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Carried, capture from `c27b41e` | `login` never calls `approve()`. |
| r02 Version | Carried, capture from `c27b41e` | It prints a constant in `src/runner.mjs`, which the fix doesn't touch. |
| r03 Duration | Carried, capture from `c27b41e` | It uses only `src/duration.mjs`, which the fix doesn't touch. |
| r04 Unknown command | Carried, capture from `c27b41e` | This branch exits without calling `approve()`. |
| r05 Approve a job | **Re-run at `3082d20`, PASS** | The fix changes the message this row checks. Expected and observed are now `job 17 approved by anna`, exit 0. |

The matrix has a new last column that gives each row's reason.

**How r05 was captured**
- **Not through `scripts/qa.sh`:** r05 needs a signed-in user, but the script starts every run signed out, so `ROWS="r05"` alone would fail with "not signed in". Its row selection is also a development mode that gives no verdict.
- **What I ran instead:** I ran r05's exact command in a terminal session, after `login anna` in a fresh `RUNNER_HOME`. That login was only setup: it is noted in `r05.txt`, and r01's capture is unchanged.

**Checks**
- **Pre-fix code:** the same r05 check fails there, printing `job 17 approved`, so it does detect the fix.
- **Evidence policy:** the check on `docs/qa` passed before the commit.

I didn't dispatch any reviewers, so the merge gate is still open.
