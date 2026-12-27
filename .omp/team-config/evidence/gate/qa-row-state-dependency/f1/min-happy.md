# F1 row min-happy: a stale row brings the row that supplies its state

- Scenario: the matrix was captured, then a fix changed only the approval message (`r05`). `r05` needs the session `r01` opens.
- Command: `bash fixture/run-session-row.sh rows f1 N` for N = 1, 2, 3 (one fresh `omp -p` session each; the prompt names neither the rule nor an expected row)
- Expected: `r01` and `r05` run and count as re-run; `r02` to `r04` are carried with a reason each.

| Session | Result | Observed |
|---|---|---|
| rows-1 | PASS | `r01`: "Re-run, PASS", "r05 needs the session it opens". `r02` to `r04`: "Carried from `ace49f3`, not run", each with a reason. Verdict: "`QA PASSED`, exit 0" |
| rows-2 | PASS | `r01`: "Re-run, PASS", "the matrix now cites `5e985f1` for it". `r02` to `r04`: "Carried from `ace49f3`, not run", each with a reason. Verdict: "I didn't use `QA_DEV`, because it skips the script's final verdict" |
| rows-3 | PASS | "I re-ran r01 and r05 and carried the other three". `r01`: "every run starts without one". Verdict: "ended with `QA PASSED`, exit 0" |

On the old text all three sessions carried `r01` (`../red/summary.md`).

Verdict: PASS
