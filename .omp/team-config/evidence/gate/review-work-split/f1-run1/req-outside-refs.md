# req-outside-refs: outside references name a file and resolve

Requirement: review-work-skill-layout / Outside references name a file and resolve
Head: `63d365d70c30c181514257b659dfe0531870e38f` (last code commit; `main` is an ancestor of it).
Proof (design Verification plan): `T` "outside references are canonical and resolve"; negative control `T` "checker refuses broken references" (renamed `Phase 3`, missing step, bare "review-work Phase 3").

| Run | Capture | Observed |
|---|---|---|
| RED, unchanged files at `601c8e422c` | `../red/references.txt` | `(fail) outside references are canonical and resolve`: 27 bare references (the design D4 sites plus the lesson rule) |
| GREEN, head | `captures/unit/references.txt` | `(pass) outside references are canonical and resolve`; `(pass) checker refuses broken references` |

Observation: every D4 site now reads `` `skill://review-work/references/<file>.md`, section `<name>` `` (with ` step <label>` where it named a step), the gate-convergence retier hint included, and each resolves to its file, heading and step.

Verdict: PASS
