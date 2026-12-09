# req-trailer-bounded: repair and re-dispatch are bounded

Requirement: review-trailer / Repair and re-dispatch are bounded
Head: `dd5429ca46d0308cecf31a020873a64e7fa951ec` (last code commit `4598be3635`, then only the 4.1 tick; `main` is an ancestor of it). Second F1 run; the first run's row is `../f1-run1/` under the same name.
Proof (design Verification plan): `C guidance` bounded-retry assertion; `C selftest` fixture `phase3-without-bound.json`.

| Run | Capture | Observed |
|---|---|---|
| baseline-pass, unchanged files at `601c8e422c` | `../red/baseline-pass-guidance.txt` | `guidance: passed` |
| GREEN, head | `../preservation.txt`, `captures/unit/guidance.txt`, `captures/unit/selftest.txt` | `check: passed`; `guidance: passed`; `phase3-without-bound.json` fails with `lacks the bound: INCONCLUSIVE and no further reviewer` |

Observation: the moved Phase 3 keeps the one-repair-per-reply bound and the sentence that a still-failing trailer makes the invocation INCONCLUSIVE for the wave with no further reviewer dispatched.

Verdict: PASS
