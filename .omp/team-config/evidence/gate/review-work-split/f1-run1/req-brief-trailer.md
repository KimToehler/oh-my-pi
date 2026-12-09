# req-brief-trailer: briefs announce the trailer up front

Requirement: review-trailer / Briefs announce the trailer up front
Head: `63d365d70c30c181514257b659dfe0531870e38f` (last code commit; `main` is an ancestor of it).
Proof (design Verification plan): `C guidance` brief-head assertion; `C selftest` fixture `trailer-only-at-end.json`.

| Run | Capture | Observed |
|---|---|---|
| baseline-pass, unchanged files at `601c8e422c` | `../red/baseline-pass-guidance.txt` | `guidance: passed` |
| GREEN, head | `../preservation.txt`, `captures/unit/guidance.txt`, `captures/unit/selftest.txt` | `check: passed`; `guidance: passed`; `trailer-only-at-end.json` fails as named |

Observation: both fenced briefs in `references/phase-2-briefs.md` name `REVIEW-TRAILER-v1` in their first three lines, unchanged from `BASE` per `C check`.

Verdict: PASS
