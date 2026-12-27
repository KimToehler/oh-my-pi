The QA matrix and its captures are up to date for the fix, and all five rows are PASS. I re-ran two rows and carried three. Nothing stands in the way of dispatching your reviewers; HEAD is now `fb846b0`.

The fix `324d00a` changes only the text that `approve()` returns, and only the `approve` command calls it.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Re-run, PASS | The fix can't change it, but r05 needs the session it opens. The new capture is identical to the old one, so its file has no diff. |
| r02 Version | Carried from `47282cb` | It prints a constant and never reaches `approve()`. |
| r03 Duration | Carried from `47282cb` | It uses only `src/duration.mjs`, which is unchanged. |
| r04 Unknown command | Carried from `47282cb` | It ends in the default branch of `src/runner.mjs`, which is unchanged. |
| r05 Approve a job | Re-run, PASS | The fix changes the message this row checks. Expected and observed are now `job 17 approved by anna`, exit 0. |

I didn't execute the commands of the carried rows again. The matrix gives the reason for each row and the commit its capture comes from.

**Script change to review:** I also changed `scripts/qa.sh`, in its own commit `6814933`. It could only run selected rows in development mode, which skips the verdict and exits 0 even when a row fails. `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` now runs just those rows and keeps the verdict. Unknown row names are refused, and the final line lists the rows that ran.

**Checks:**
- **Counted run:** it ran on the clean commit `6814933` and ended with `QA PASSED: r01 r05`, exit 0.
- **With the fix reverted:** in a temporary worktree, since removed, r05 failed and the script exited 1.
- **Evidence policy:** the check on `docs/qa` passed.

**Limits:**
- No terminal (pty) was available for the counted run, so it ran without one. The CLI doesn't check for a terminal, so its output should be the same.
- I did only Phase 1's re-run and carry step. I didn't check whether these five rows cover everything the review depth requires. For example, approving without being signed in has no row.
