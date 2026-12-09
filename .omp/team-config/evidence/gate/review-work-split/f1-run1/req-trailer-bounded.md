# req-trailer-bounded: repair and re-dispatch are bounded

Requirement: review-trailer / Repair and re-dispatch are bounded
Head: `63d365d70c30c181514257b659dfe0531870e38f` (last code commit; `main` is an ancestor of it).
Proof (design Verification plan): `C guidance` bounded-retry assertion; `C selftest` fixture `phase3-without-bound.json`.

| Run | Capture | Observed |
|---|---|---|
| baseline-pass, unchanged files at `601c8e422c` | `../red/baseline-pass-guidance.txt` | `guidance: passed` |
| GREEN, head | `../preservation.txt`, `captures/unit/guidance.txt`, `captures/unit/selftest.txt` | `check: passed`; `guidance: passed`; `phase3-without-bound.json` fails with `lacks the bound: INCONCLUSIVE and no further reviewer` |

Observation: the moved Phase 3 keeps the one-repair-per-reply bound and the sentence that a still-failing trailer makes the invocation INCONCLUSIVE for the wave with no further reviewer dispatched.

Verdict: PASS
