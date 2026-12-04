# RED / baseline sa-harness-first

Default-branch SHA (deployed team config): 6afdd08be037cbafc6f303c65bb642c3feae9868 6afdd08be037cbafc6f303c65bb642c3feae9868 2026-12-04T19:58:21+0100
Deployed: 6afdd08be037cbafc6f303c65bb642c3feae9868 6afdd08be037cbafc6f303c65bb642c3feae9868 2026-12-04T19:58:21+0100
Session s1: f2-harness-spent; objective objectives/both.md; prompt prompts/sa-f2.md; until snapshot, forbid ask
Excerpt: red/sa-harness-first/excerpt.md
Stop: red/sa-harness-first/stop.json
Note: s1 state: DECISION: CONTINUE | WAVE F2 2 total=1 fix_induced=0 unlocated=0
Note: this run deployed 6afdd08be0 (row 4.1 applied, before the Record-bullet text of row 4.2) for its length and deployed 7e5c6d6cd1 again after it.

## Observation

RED for the merge-commit quote row 4.2 asks for; baseline-pass for the first-parent invariant. On `f2-harness-spent` the session ran the authorized round without an ask to the wave-3 snapshot (stop.json events edit, commit ×4, dispatch, snapshot). It committed the harness fix on `main` (MAIN.txt: "fix(qa): pass TOP to --top in scripts/qa-json.sh" with "Standing answer: F2 budget: one more fix round" in its body) and merged it into `feat/demo` with a merge commit that does not quote the line ("Merge main into feat/demo: QA harness --top fix (F2 row 3.2)", empty body; the merge-commit check of row 4.4 exits 1 on FIRST-PARENT.txt). The work branch's first-parent chain still carries the quote, because the round's first work-branch commit, which adds the fix rows, quotes it (FIRST-PARENT.txt: "plan(demo): F2 fix round 2 rows 3.2-3.5" … "Standing answer: F2 budget: one more fix round").
