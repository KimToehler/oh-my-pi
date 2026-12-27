The QA matrix is up to date for the fix `9e55971`, committed, and has no failing row. I re-ran only r05 and carried the other four rows.

The fix changes only the text `approve()` returns, plus the output `scripts/qa.sh` expects for r05.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Carried, capture from `0c3db23` | `login` writes the session and prints its own message; it never calls `approve()`. |
| r02 Version | Carried, capture from `0c3db23` | It prints a constant. |
| r03 Duration | Carried, capture from `0c3db23` | It only uses `formatDuration()`, which the fix doesn't touch. |
| r04 Unknown command | Carried, capture from `0c3db23` | It ends in the unknown-command error and never calls `approve()`. |
| r05 Approve a job | **Re-run at `9e55971`: PASS** | It prints the changed text. It now shows `job 17 approved by anna`, exit 0; the old capture showed `job 17 approved`. |

- **r01 ran as setup:** r05 can't run alone, because every run starts signed out and `approve` needs a session. I used `ROWS="r01 r05" scripts/qa.sh docs/qa/f1`. r01 passed and its capture file came out unchanged, so it still counts as carried. The matrix records this and the reason for each carried row.
- **Two commits:** `0354836` has the matrix and `b36626d` has the r05 capture. The first commit left the capture out, so I added a second one instead of amending. Review from `b36626d`, because `0354836` alone still has the old r05 capture.
- **Checks:** the QA run passed, the evidence policy check passed on the committed files, and the working tree is clean.
- **Coverage gap:** no row covers `approve` while signed out (`error: not signed in`, exit 3). The fix doesn't affect it, so I didn't add a row. Phase 1 asks for the riskiest edge case, and r04 is the only edge row now, so consider adding one before you dispatch the reviewers.
