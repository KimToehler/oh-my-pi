# req-accept-eligibility: accept eligibility is the negation of the blocking threshold

Requirement: review-blocker-disposition / Accept eligibility is the negation of the blocking threshold
Head: `dd5429ca46d0308cecf31a020873a64e7fa951ec` (last code commit `4598be3635`, then only the 4.1 tick; `main` is an ancestor of it). Second F1 run; the first run's row is `../f1-run1/` under the same name.
Proof (design Verification plan): `C guidance` threshold assertions (equal `Blocking threshold:` paragraphs in both briefs, `**Eligible.**` naming the threshold of the Phase 2 briefs); `C selftest` fixture `different-thresholds.json`.

| Run | Capture | Observed |
|---|---|---|
| baseline-pass, unchanged files at `601c8e422c` | `../red/baseline-pass-guidance.txt` | `guidance: passed` |
| GREEN, head | `../preservation.txt`, `captures/unit/guidance.txt`, `captures/unit/selftest.txt` | `check: passed`; `guidance: passed`; `different-thresholds.json` fails as named |

Observation: both briefs in `references/phase-2-briefs.md` carry the same `Blocking threshold:` paragraph, and `**Eligible.**` in `references/blocker-disposition.md` names "the blocking threshold in the Phase 2 briefs"; `C check` shows both briefs and `Blocker disposition` unchanged from `BASE`.

Verdict: PASS
