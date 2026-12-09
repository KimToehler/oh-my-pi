# req-core-map: the core is short and maps every phase to its reference file

Requirement: review-work-skill-layout / The core is short and maps every phase to its reference file
Head: `dd5429ca46d0308cecf31a020873a64e7fa951ec` (last code commit `4598be3635`, then only the 4.1 tick; `main` is an ancestor of it). Second F1 run; the first run's row is `../f1-run1/` under the same name.
Proof (design Verification plan): `T` "core stays within budget and maps every reference file"; negative control `T` "checker refuses broken references" (unmapped file, missing mapped file).

| Run | Capture | Observed |
|---|---|---|
| RED, unchanged skill at `601c8e422c` | `../red/references.txt` | `(fail) core stays within budget and maps every reference file`: 598 lines, no map; summary `3 pass`, `2 fail` |
| GREEN, head | `captures/unit/references.txt` | `(pass) core stays within budget and maps every reference file`; `(pass) checker refuses broken references`; `5 pass`, `0 fail` |

Observation: the core `SKILL.md` is 54 lines (`../measure.txt`: `after core 4823 (54 lines)`) and its phase map names all eleven files under `references/`; the synthetic cases for an unmapped and a missing mapped file each yield one failure.

Verdict: PASS
