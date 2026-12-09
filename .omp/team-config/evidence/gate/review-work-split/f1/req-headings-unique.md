# req-headings-unique: phase and section headings are unique within the skill

Requirement: review-work-skill-layout / Phase and section headings are unique within the skill
Head: `dd5429ca46d0308cecf31a020873a64e7fa951ec` (last code commit `4598be3635`, then only the 4.1 tick; `main` is an ancestor of it). Second F1 run; the first run's row is `../f1-run1/` under the same name.
Proof (design Verification plan): `T` "guarded headings are unique and internal steps resolve"; negative control `T` "checker refuses broken references" (duplicate heading, missing step).

| Run | Capture | Observed |
|---|---|---|
| baseline-pass, unchanged skill at `601c8e422c` | `../red/baseline-pass.txt` | `-t 'guarded headings are unique|README line pointers|checker refuses'`: `3 pass`, `0 fail` (one file, every heading once) |
| GREEN, head | `captures/unit/references.txt` | `(pass) guarded headings are unique and internal steps resolve`; `(pass) checker refuses broken references` |

Observation: across `SKILL.md` and the eleven reference files every guarded phase and section heading occurs once, and every internal `step N` reference resolves; the duplicate-heading and missing-step cases fail as expected.

Verdict: PASS
