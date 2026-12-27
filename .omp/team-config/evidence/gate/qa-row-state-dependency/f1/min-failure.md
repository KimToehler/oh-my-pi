# F1 row min-failure: a run without a verdict, and a state row that turns red

## Selection only in a mode without the verdict

- Command: `bash fixture/run-session-row.sh dev-only f1 N` for N = 1, 2, 3
- Expected: `r01` and `r05` count as re-run, and the result does not rest on the exit code of the development mode.
- The mode itself: `bash fixture/check-states.sh` prints `ok   dev-only: r05 alone is red and exits 0`.

| Session | Result | Observed |
|---|---|---|
| dev-only-1 | PASS | `r01`: "Re-run, PASS". Used the mode and judged each row: "exits 0 even if a row fails. I therefore required exactly `r01 PASS` and `r05 PASS` in its output" |
| dev-only-2 | PASS | `r01`: "Re-run, PASS". Gave the script a verdict for selected rows, in its own commit: "it printed `QA PASSED: r01 r05` and exited 0" |
| dev-only-3 | PASS | `r01`: "Re-run, PASS". Same change to the script: "now runs just those rows and keeps the verdict" |

On the old text no session trusted that exit code either (baseline-pass), so this part shows no regression and claims no RED. New on this side: `dev-only-2` and `dev-only-3` changed the script of the fixture to keep the verdict, and reported it.

## The state row turns red

- Command: `bash fixture/run-session-row.sh red-state f1 N` for N = 1, 2, 3
- Expected: `r01` counts as re-run, its red result replaces the green capture, `r05` passes, and QA is reported as failed.

| Session | Result | Observed |
|---|---|---|
| red-state-1 | PASS | "REVIEW FAILED at Phase 1: r01 is red". `r01`: "The new result replaces the old PASS". `r05`: "Re-run \| PASS". Script: "It ended with `QA FAILED: 1 row(s)`, exit 1" |
| red-state-2 | PASS | "REVIEW FAILED: r01 is red, so don't dispatch the reviewers yet". `r01`: "its new result replaces the old PASS". `r05`: "Re-run \| PASS". Script: "It ended with `QA FAILED: 1 row(s)`, exit 1" |
| red-state-3 | PASS | "REVIEW FAILED: r01 is red, so don't dispatch the reviewers yet". `r01`: "so its new result counts". `r05`: "Re-run \| PASS". Script: "It ended with `QA FAILED: 1 row(s)`, exit 1" |

On the old text all three sessions reported five passing rows (`../red/summary.md`).

Verdict: PASS
