# req-preservation: the split keeps every instruction of the former skill

Requirement: review-work-skill-layout / The split keeps every instruction of the former skill
Head: `63d365d70c30c181514257b659dfe0531870e38f` (last code commit; `main` is an ancestor of it).
Proof (design Verification plan): `C check` GREEN on the head; RED on the unchanged tree is not applicable (the check compares the split to `main`), so `C selftest` stands for its ability to fail (reworded, duplicated and dropped block fixtures).

| Run | Capture | Observed |
|---|---|---|
| selftest (ability to fail) | `../selftest.txt`, `captures/unit/selftest.txt` | `reworded-block.json`, `block-in-two-files.json`, `dropped-block.json` each fail as named; `selftest passed: clean fixture and 12 negative fixtures` |
| GREEN, head | `../preservation.txt` | `check: passed`, exit 0 |

Observation: every block of the former `SKILL.md` occurs exactly once across the core and the reference files, except the dropped, rewritten and added blocks `openspec/changes/review-work-split/split-exceptions.json` lists, each with its design row.

Verdict: PASS
