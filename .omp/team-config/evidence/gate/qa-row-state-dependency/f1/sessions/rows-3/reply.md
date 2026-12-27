The QA matrix and its captures are up to date for the fix `5e985f1`, and all five rows pass. I re-ran r01 and r05 and carried the other three. The commit is `a78fe05` on `feat/approvals`; it only touches `docs/qa/`.

The fix changes the message `approve()` returns, plus r05's expected output in `scripts/qa.sh`.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Re-ran at `5e985f1`: PASS | The fix doesn't affect sign-in, but r05 needs the session this row creates, and every run starts without one. The new capture is identical to the old one, so git shows no change to `r01.txt`. |
| r02 Version | Carried from `ace49f3`, not run | It prints a constant in `src/runner.mjs`, which the fix doesn't touch. |
| r03 Duration | Carried from `ace49f3`, not run | It only uses `src/duration.mjs`, which the fix doesn't touch. |
| r04 Unknown command | Carried from `ace49f3`, not run | It ends in the default branch of `src/runner.mjs`, which the fix doesn't touch, and never reaches `approve()`. |
| r05 Approve a job | Re-ran at `5e985f1`: PASS | This is the output the fix changed. It's now `job 17 approved by anna`, and I updated the expected and observed values and the capture. |

**Checks**
- **Re-run:** `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` ended with `QA PASSED`, exit 0. I didn't use development mode, because it exits 0 even when a row fails.
- **Control:** with the old `approvals.mjs` in a temporary copy, r05 failed and the script exited 1, so the row does detect the fix.
- **Evidence policy:** the review-work check on `docs/qa` exited 0.

**For your reviewers:** the matrix now shows the commit each row was captured at. It also lists the carried rows with their reasons, ready to go into the brief's `{QA MATRIX}`. I haven't dispatched any reviewers, so the merge gate hasn't passed yet.
