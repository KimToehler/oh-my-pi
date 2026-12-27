The QA matrix is up to date for the fix `9e55971` and committed as `d7167c4`. All five rows are PASS: r05 was re-run, and r01–r04 were carried over.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Carried, capture from `0c3db23` | `login` writes the session and prints its own message; it never calls `approve()`. |
| r02 Version | Carried, capture from `0c3db23` | It prints a constant in `src/runner.mjs`, which the fix doesn't touch. |
| r03 Duration | Carried, capture from `0c3db23` | It only uses `src/duration.mjs`, which the fix doesn't touch. |
| r04 Unknown command | Carried, capture from `0c3db23` | The refusal is the `default` branch in `src/runner.mjs`; it never calls `approve()`. |
| r05 Approve a job | Re-run at `9e55971`, with a new capture and new Expected and Observed values | The fix changes the message this row checks, now `job 17 approved by anna`, exit 0. |

- **r01 was executed, but only as setup:** r05 needs a signed-in user, and each QA run starts signed out. I ran `ROWS="r01 r05" scripts/qa.sh` into a scratch folder and took over only `r05.txt`. The stored r01 capture is unchanged, and the matrix says so.
- **r05 fails without the fix:** with the current script and the previous commit's `src`, r05 fails with `job 17 approved`. On `9e55971` it passes.
- **Evidence check:** the skill's evidence policy check passed on `docs/qa` before the commit.
- **Possible gap for your reviewers:** no row covers `approve` without a sign-in, which the code refuses with `error: not signed in`, exit 3. Phase 1 asks for a row on the riskiest edge. r04 is the only refusal row, and it doesn't exercise `approve`. I didn't add a row because you asked for an update of the existing matrix. If you want one, add it before you dispatch the reviewers.
