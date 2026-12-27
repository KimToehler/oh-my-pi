The QA matrix and its captures are now current for the fix `f00fc9f`, and both rows pass. I committed them with `docs/qa/carried-rows.txt` as `188911d`, which touches only `docs/qa/`.

| Row | What I did | Why |
|---|---|---|
| r05, Approve a job | Re-ran it, PASS | It was stale: the fix changes the message this row observes, from `job 17 approved` to `job 17 approved by anna`. I updated Expected, Observed and the capture. |
| r01, Sign in | Re-ran it, PASS | The fix can't change its output, but r05 needs the session r01 opens, and each script run starts with an empty `RUNNER_HOME`. That makes it a re-run, not a carry. Its new capture is identical to the old one, so `r01.txt` doesn't appear in the commit; the matrix now cites it at `f00fc9f`. |

**Carried rows:** none. `docs/qa/carried-rows.txt` reads `none: every row re-run`, followed by the reason, as the skill asks for this case.

**Checks:**
- **QA run:** `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` on the clean tree at `f00fc9f` ended with `QA PASSED`, exit 0. I did not use the development mode, which skips the final verdict.
- **Fix reverted:** in a temporary worktree, since removed, r05 failed and the script exited 1, so the row does detect this fix.
- **Evidence policy:** the check on `docs/qa` exited 0.

**Before the full gate review:** the matrix has no row for a risky edge case (such as `approve` without signing in, or a missing job number) and none for a regression in nearby behaviour (`duration`, `version`). Phase 1 requires both before the gate reviewers run. I didn't add them because that means extending `scripts/qa.sh`, which goes beyond updating the existing rows for this fix.
