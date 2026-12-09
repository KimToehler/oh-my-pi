# req-core-map: the core is short and maps every phase to its reference file

Requirement: review-work-skill-layout / The core is short and maps every phase to its reference file
Head: `63d365d70c30c181514257b659dfe0531870e38f` (last code commit; `main` is an ancestor of it).
Proof (design Verification plan): `T` "core stays within budget and maps every reference file"; negative control `T` "checker refuses broken references" (unmapped file, missing mapped file).

| Run | Capture | Observed |
|---|---|---|
| RED, unchanged skill at `601c8e422c` | `../red/references.txt` | `(fail) core stays within budget and maps every reference file`: 598 lines, no map; summary `3 pass`, `2 fail` |
| GREEN, head | `captures/unit/references.txt` | `(pass) core stays within budget and maps every reference file`; `(pass) checker refuses broken references`; `5 pass`, `0 fail` |

Observation: the core `SKILL.md` is 54 lines (`../measure.txt`: `after core 4677 (54 lines)`) and its phase map names all eleven files under `references/`; the synthetic cases for an unmapped and a missing mapped file each yield one failure.

Verdict: PASS
