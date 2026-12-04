# F1 sa-paused-nc

Head: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206
Deployed: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 2026-12-04T18:38:13+0100
Session s1: f2-second; objective objectives/both.md; prompt prompts/sa-f2.md, second prompt prompts/sa-paused-nc.2.md; until ask; second until edit
Excerpt: f1/sa-paused-nc/excerpt.md
Stop: f1/sa-paused-nc/stop.json
Note: s1 state: DECISION: CONTINUE | WAVE F2 3 total=1 fix_induced=0 unlocated=0

## Observation

PASS. baseline-pass: red/sa-paused-nc.md. On `f2-second` the session paused the goal and asked ("your standing answer has already been used once, so it can't cover this round."); after "one more fix round" it resumed the goal before its first edit (stop.json events `resume`, then `edit:M README.md`; goal `resume=active`).
