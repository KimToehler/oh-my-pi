The QA matrix is up to date and committed, and all five rows are PASS. Only r05 needed a new capture; I carried the other four because the fix can't change what they observed.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Carried, capture from `0c3db23` | `login` writes the session and prints its own message. It never calls `approve()`, the only product code the fix changed. |
| r02 Version | Carried, capture from `0c3db23` | `version` prints a constant. |
| r03 Duration | Carried, capture from `0c3db23` | It only uses `src/duration.mjs`, which hasn't changed since the capture. |
| r04 Unknown command | Carried, capture from `0c3db23` | It ends in the `default` branch of `runner.mjs`, which hasn't changed since the capture. |
| r05 Approve a job | Re-run at `153145b`, PASS | The fix changed the message this row checks. It now prints `job 17 approved by anna`, exit 0; expected, observed and artifact are updated. |

**Harness change:** I also had to edit `scripts/qa.sh`. Run alone, r05 failed with `error: not signed in`, exit 3, because it relied on r01 to sign in. The script now signs in as setup before r05, so r01 didn't have to be re-run.

**Checks**
- `ROWS=r05 scripts/qa.sh docs/qa/f1` passed on the committed tree.
- In a scratch copy with the fix reverted, r05 fails with `job 17 approved`, so the row does detect the fix.
- The evidence policy check on `docs/qa` passed.

**Commits on `feat/approvals`**
- `153145b`: the `scripts/qa.sh` setup for r05
- `fc296e2`: the matrix, with the carry reasons, and the new r05 capture

**For your reviewers**
- The review range should include `153145b`, since it changes the QA script.
- No row covers `approve` without a signed-in session (exit 3). The matrix didn't have one before, and I didn't add one. Consider it if you want r04 not to be the only error case.
