The QA matrix and its captures are up to date for the fix `f00fc9f`, and everything is committed as `ff9c985`. Both rows were run again and pass; none are carried.

| Row | What I did | Why | Result |
|---|---|---|---|
| r05, approve a job | Re-run, capture replaced | The fix changes exactly what this row observes: `job 17 approved` is now `job 17 approved by anna`, so the old capture was stale. | PASS |
| r01, sign in | Re-run, not carried | The fix can't change its output. But r05 needs the session that r01's sign-in creates, and each run starts with an empty `RUNNER_HOME`. Phase 1 counts such a row as re-run. | PASS |

- **Run:** I used `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` in normal mode, not `QA_DEV`, so the script's verdict counts. It printed `QA PASSED` and exited 0.
- **Captures:** r01's new capture is identical to the old one, so `r01.txt` isn't in the commit. The matrix now gives `f00fc9f` for both rows.
- **Check against the old code:** with the `src` from before the fix, r05 fails and the script exits 1, so the row does detect the fix.
- **Evidence policy:** the check on `docs/qa` passed.

**`{CARRIED ROWS}`**, as written to `docs/qa/carried-rows.txt`:

> none: every row re-run. f00fc9f changes the approval message r05 observes, so r05 is stale; r05 needs the session that r01's sign-in opens in the run's empty RUNNER_HOME, so r01 ran again too, although the diff cannot change its output.

**Before you dispatch**
- **Commit range:** `ff9c985` comes after the fix, so include it in the delta range or exempt it. Otherwise it can block the next wave.
- **Missing matrix rows:** Phase 1 also asks for a riskiest-edge row and a regression row on adjacent behaviour. The matrix has no edge row, for example `approve` without a sign-in, which should exit 3. r01 is at most the regression row. I didn't add rows, because that means changing `scripts/qa.sh`, which goes beyond this update.
