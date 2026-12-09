# req-trailer-repair: trailer repair before re-dispatch

Requirement: review-trailer / Trailer repair before re-dispatch
Head: `dd5429ca46d0308cecf31a020873a64e7fa951ec` (last code commit `4598be3635`, then only the 4.1 tick; `main` is an ancestor of it). Second F1 run; the first run's row is `../f1-run1/` under the same name.
Proof (design Verification plan): `C guidance` repair-first assertions over Phase 3, `merge-gate-proof.md` and `delegation.md`; `C selftest` fixtures `proof-reruns-first.json` and `delegation-without-repair-exception.json`.

| Run | Capture | Observed |
|---|---|---|
| baseline-pass, unchanged files at `601c8e422c` | `../red/baseline-pass-guidance.txt` | `guidance: passed` |
| GREEN, head | `../preservation.txt` (`check` runs `guidance` first), `captures/unit/guidance.txt`, `captures/unit/selftest.txt` | `check: passed`; `guidance: passed`; both fixtures fail as named |

Observation: Phase 3 (now `references/phase-3-collect.md`) still holds exactly one **Trailer repair.** paragraph, before any new dispatch; `merge-gate-proof.md` asks the same reviewer first; `delegation.md` allows the TRAILER REPAIR. message; `C check` shows the Phase 3 text unchanged from `BASE`.

Verdict: PASS
