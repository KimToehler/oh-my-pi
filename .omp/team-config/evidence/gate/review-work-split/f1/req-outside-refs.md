# req-outside-refs: outside references name a file and resolve

Requirement: review-work-skill-layout / Outside references name a file and resolve
Head: `dd5429ca46d0308cecf31a020873a64e7fa951ec` (last code commit `4598be3635`, then only the 4.1 tick; `main` is an ancestor of it). Second F1 run; the first run's row is `../f1-run1/` under the same name.
Proof (design Verification plan): `T` "outside references are canonical and resolve"; negative control `T` "checker refuses broken references" (renamed `Phase 3`, missing step, bare "review-work Phase 3").

| Run | Capture | Observed |
|---|---|---|
| RED, unchanged files at `601c8e422c` | `../red/references.txt` | `(fail) outside references are canonical and resolve`: 27 bare references (the design D4 sites plus the lesson rule) |
| GREEN, head | `captures/unit/references.txt` | `(pass) outside references are canonical and resolve`; `(pass) checker refuses broken references` |

Observation: every D4 site now reads `` `skill://review-work/references/<file>.md`, section `<name>` `` (with ` step <label>` where it named a step), the gate-convergence retier hint included, and each resolves to its file, heading and step.

Verdict: PASS
