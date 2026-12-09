# req-brief-trailer: briefs announce the trailer up front

Requirement: review-trailer / Briefs announce the trailer up front
Head: `dd5429ca46d0308cecf31a020873a64e7fa951ec` (last code commit `4598be3635`, then only the 4.1 tick; `main` is an ancestor of it). Second F1 run; the first run's row is `../f1-run1/` under the same name.
Proof (design Verification plan): `C guidance` brief-head assertion; `C selftest` fixture `trailer-only-at-end.json`.

| Run | Capture | Observed |
|---|---|---|
| baseline-pass, unchanged files at `601c8e422c` | `../red/baseline-pass-guidance.txt` | `guidance: passed` |
| GREEN, head | `../preservation.txt`, `captures/unit/guidance.txt`, `captures/unit/selftest.txt` | `check: passed`; `guidance: passed`; `trailer-only-at-end.json` fails as named |

Observation: both fenced briefs in `references/phase-2-briefs.md` name `REVIEW-TRAILER-v1` in their first three lines, unchanged from `BASE` per `C check`.

Verdict: PASS
