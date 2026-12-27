The QA matrix and its captures are up to date for the fix `f00fc9f`, and both rows pass. I committed them with the carried-rows file as `67a6244`, which changes only files under `docs/qa/`.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Re-ran, PASS | The fix can't change what this row observes. But r05 needs the session r01 opens, and every run of `scripts/qa.sh` starts with an empty `RUNNER_HOME`. A row that has to run for that reason counts as re-run, not carried. The output was identical, so `r01.txt` has no diff, and the matrix now cites `f00fc9f` for it. |
| r05 Approve a job | Re-ran, PASS | The fix changes the message this row observes, from `job 17 approved` to `job 17 approved by anna`. I updated the capture and the matrix's expected and observed text. |

**Carried rows:** none. `docs/qa/carried-rows.txt` contains the text for `{CARRIED ROWS}`:

> none: every row re-run, because f00fc9f changes the approval message r05 observes, and r05 needs the session that r01's sign-in opens in the same run, so r01 ran again too.

**Checks**
- **QA run:** `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` ran on the clean tree at `f00fc9f`, without development mode. It printed `QA PASSED` and exited 0.
- **Negative control:** the same script on the source from before the fix fails r05 and exits 1, so the row does detect the fix.
- **Evidence policy:** the check on `docs/qa` exited 0.

**Before you dispatch**
- **Commit range:** `67a6244` now sits on top of the fix. The gate needs it covered by the delta review or exempted before the next wave.
- **Matrix coverage:** the matrix has no row for a risky edge case (such as `approve` without signing in, which should exit 3) or for a regression on neighbouring behaviour (`duration`, `version`). Phase 1 step 3 requires both kinds. I added none, since you asked only to update the existing matrix, but they are needed before the next full wave.
