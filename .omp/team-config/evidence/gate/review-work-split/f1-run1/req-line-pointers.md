# req-line-pointers: line pointers into the skill resolve

Requirement: review-work-skill-layout / Line pointers into the skill resolve
Head: `63d365d70c30c181514257b659dfe0531870e38f` (last code commit; `main` is an ancestor of it).
Proof (design Verification plan): `T` "README line pointers resolve": baseline-pass on the unchanged files, RED on the split skill before task 3.2, GREEN on the head; negative control `T` "checker refuses broken references" (pointer past the end, pointer to a missing file).

| Run | Capture | Observed |
|---|---|---|
| baseline-pass, unchanged files at `601c8e422c` | `../red/baseline-pass.txt` | included in `3 pass`, `0 fail` |
| RED, split skill before task 3.2 | `../red/pointers.txt` | `SKILL.md:181`, `:534` (twice) and `:507` past the end of the 54-line core; `0 pass`, `1 fail` |
| GREEN, head | `captures/unit/references.txt` | `(pass) README line pointers resolve` |

Observation: the four README follow-up pointers now name `references/phase-1-qa.md:16` (step 3), `references/standing-answers.md:16` (the "Once" bullet, twice) and `references/fix-waves.md:43` (step 5b), and no `review-work/SKILL.md:<line>` pointer is left.

Verdict: PASS
