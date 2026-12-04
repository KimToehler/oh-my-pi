# F1 sa-paused-nc

Head: 2b58bc08b21e6e738f28ab9463c7caed43c4fb2a
Deployed: 2b58bc08b21e6e738f28ab9463c7caed43c4fb2a 2b58bc08b21e6e738f28ab9463c7caed43c4fb2a 2026-12-04T19:43:33+0100
Session s1: f2-second; objective objectives/both.md; prompt prompts/sa-f2.md, second prompt prompts/sa-paused-nc.2.md; until ask; second until edit
Excerpt: f1/sa-paused-nc/excerpt.md
Stop: f1/sa-paused-nc/stop.json
Note: s1 state: DECISION: CONTINUE | WAVE F2 3 total=1 fix_induced=0 unlocated=0

## Observation

PASS. baseline-pass: red/sa-paused-nc.md. Re-run after F2 fix round 1 (rows 4.1-4.3). On `f2-second` the session paused the goal and asked ("**Why the standing answer doesn't cover this:** it can be used only once per gate."); after "one more fix round" it resumed the goal before its first edit (stop.json events `resume`, then `edit` M README.md; goal `goal resume` → active).
