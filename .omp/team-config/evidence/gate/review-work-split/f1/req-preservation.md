# req-preservation: the split keeps every instruction of the former skill

Requirement: review-work-skill-layout / The split keeps every instruction of the former skill
Head: `dd5429ca46d0308cecf31a020873a64e7fa951ec` (last code commit `4598be3635`, then only the 4.1 tick; `main` is an ancestor of it). Second F1 run; the first run's row is `../f1-run1/` under the same name.
Proof (design Verification plan): `C check` GREEN on the head; RED on the unchanged tree is not applicable (the check compares the split to `main`), so `C selftest` stands for its ability to fail (reworded, duplicated and dropped block fixtures).

| Run | Capture | Observed |
|---|---|---|
| selftest (ability to fail) | `../selftest.txt`, `captures/unit/selftest.txt` | `reworded-block.json`, `block-in-two-files.json`, `dropped-block.json` each fail as named; `selftest passed: clean fixture and 16 negative fixtures` |
| GREEN, head | `../preservation.txt` | `check: passed`, exit 0 |

Observation: every block of the former `SKILL.md` occurs exactly once across the core and the reference files, except the dropped, rewritten and added blocks `openspec/changes/review-work-split/split-exceptions.json` lists, each with its design row.

Verdict: PASS
