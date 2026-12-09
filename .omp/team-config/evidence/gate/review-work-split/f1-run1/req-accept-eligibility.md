# req-accept-eligibility: accept eligibility is the negation of the blocking threshold

Requirement: review-blocker-disposition / Accept eligibility is the negation of the blocking threshold
Head: `63d365d70c30c181514257b659dfe0531870e38f` (last code commit; `main` is an ancestor of it).
Proof (design Verification plan): `C guidance` threshold assertions (equal `Blocking threshold:` paragraphs in both briefs, `**Eligible.**` naming the threshold of the Phase 2 briefs); `C selftest` fixture `different-thresholds.json`.

| Run | Capture | Observed |
|---|---|---|
| baseline-pass, unchanged files at `601c8e422c` | `../red/baseline-pass-guidance.txt` | `guidance: passed` |
| GREEN, head | `../preservation.txt`, `captures/unit/guidance.txt`, `captures/unit/selftest.txt` | `check: passed`; `guidance: passed`; `different-thresholds.json` fails as named |

Observation: both briefs in `references/phase-2-briefs.md` carry the same `Blocking threshold:` paragraph, and `**Eligible.**` in `references/blocker-disposition.md` names "the blocking threshold in the Phase 2 briefs"; `C check` shows both briefs and `Blocker disposition` unchanged from `BASE`.

Verdict: PASS
