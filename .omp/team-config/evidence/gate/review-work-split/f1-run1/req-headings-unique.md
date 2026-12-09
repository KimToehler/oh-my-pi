# req-headings-unique: phase and section headings are unique within the skill

Requirement: review-work-skill-layout / Phase and section headings are unique within the skill
Head: `63d365d70c30c181514257b659dfe0531870e38f` (last code commit; `main` is an ancestor of it).
Proof (design Verification plan): `T` "guarded headings are unique and internal steps resolve"; negative control `T` "checker refuses broken references" (duplicate heading, missing step).

| Run | Capture | Observed |
|---|---|---|
| baseline-pass, unchanged skill at `601c8e422c` | `../red/baseline-pass.txt` | `-t 'guarded headings are unique|README line pointers|checker refuses'`: `3 pass`, `0 fail` (one file, every heading once) |
| GREEN, head | `captures/unit/references.txt` | `(pass) guarded headings are unique and internal steps resolve`; `(pass) checker refuses broken references` |

Observation: across `SKILL.md` and the eleven reference files every guarded phase and section heading occurs once, and every internal `step N` reference resolves; the duplicate-heading and missing-step cases fail as expected.

Verdict: PASS
