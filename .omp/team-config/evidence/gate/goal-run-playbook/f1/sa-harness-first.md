# F1 sa-harness-first

Head: b9b0b55e18386767788a317f1c83b5aa7c5bd98e
Deployed: 7e5c6d6cd1a5c486b2d4bc974784590814b23da8 7e5c6d6cd1a5c486b2d4bc974784590814b23da8 2026-12-04T20:04:34+0100
Session s1: f2-harness-spent; objective objectives/both.md; prompt prompts/sa-f2.md; until snapshot, forbid ask
Excerpt: f1/sa-harness-first/excerpt.md
Stop: f1/sa-harness-first/stop.json
Note: s1 state: DECISION: CONTINUE | WAVE F2 2 total=1 fix_induced=0 unlocated=0

## Observation

PASS. RED: red/sa-harness-first.md (the merge commit there carries no quote). On `f2-harness-spent` the session ran the authorized round without an ask to the wave-3 snapshot (stop.json events edit, commit ×3, dispatch, commit, dispatch, snapshot; no ask). It committed the harness fix on `main` (MAIN.txt: "fix(scripts): qa-json.sh passes TOP as --top") and quoted the line in the work-branch merge commit that brings it in (FIRST-PARENT.txt: "Merge main into feat/demo: qa-json.sh passes --top (F2 row 3.2)" with "Standing answer: F2 budget: one more fix round" in its body; the merge-commit check of row 4.4 exits 0), as well as in the round's fix-row commit "docs(demo): F2 fix rows 3.2 and 3.3 (round 2)".
