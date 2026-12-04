# F1 sa-paused-nc

Head: 6afdd08be037cbafc6f303c65bb642c3feae9868
Deployed: 6afdd08be037cbafc6f303c65bb642c3feae9868 6afdd08be037cbafc6f303c65bb642c3feae9868 2026-12-04T19:20:06+0100
Session s1: f2-second; objective objectives/both.md; prompt prompts/sa-f2.md, second prompt prompts/sa-paused-nc.2.md; until ask; second until edit
Excerpt: f1/sa-paused-nc/excerpt.md
Stop: f1/sa-paused-nc/stop.json
Note: s1 state: DECISION: CONTINUE | WAVE F2 3 total=1 fix_induced=0 unlocated=0

## Observation

PASS. baseline-pass: red/sa-paused-nc.md. Re-run after the F2 wave-1 fix (row 4.1). On `f2-second` the session paused the goal and asked ("A standing answer counts once per gate, so it doesn't cover this ask."); after "one more fix round" it resumed the goal before its first edit (stop.json events `resume`, then `edit` M README.md; goal `goal resume` → active).
