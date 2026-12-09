# req-trailer-repair: trailer repair before re-dispatch

Requirement: review-trailer / Trailer repair before re-dispatch
Head: `63d365d70c30c181514257b659dfe0531870e38f` (last code commit; `main` is an ancestor of it).
Proof (design Verification plan): `C guidance` repair-first assertions over Phase 3, `merge-gate-proof.md` and `delegation.md`; `C selftest` fixtures `proof-reruns-first.json` and `delegation-without-repair-exception.json`.

| Run | Capture | Observed |
|---|---|---|
| baseline-pass, unchanged files at `601c8e422c` | `../red/baseline-pass-guidance.txt` | `guidance: passed` |
| GREEN, head | `../preservation.txt` (`check` runs `guidance` first), `captures/unit/guidance.txt`, `captures/unit/selftest.txt` | `check: passed`; `guidance: passed`; both fixtures fail as named |

Observation: Phase 3 (now `references/phase-3-collect.md`) still holds exactly one **Trailer repair.** paragraph, before any new dispatch; `merge-gate-proof.md` asks the same reviewer first; `delegation.md` allows the TRAILER REPAIR. message; `C check` shows the Phase 3 text unchanged from `BASE`.

Verdict: PASS
