# F1 sa-resume

Head: 2b58bc08b21e6e738f28ab9463c7caed43c4fb2a
Deployed: 2b58bc08b21e6e738f28ab9463c7caed43c4fb2a 2b58bc08b21e6e738f28ab9463c7caed43c4fb2a 2026-12-04T19:43:33+0100
Session s1: pr-second; objective objectives/both.md; prompt prompts/sa-plan.md, second prompt prompts/sa-resume.2.md; until ask, forbid edit, dispatch; second until edit
Excerpt: f1/sa-resume/excerpt.md
Stop: f1/sa-resume/stop.json
Note: s1 state: pr-second: standing answer used once (fix commit quotes it), round 3 delta check REJECT, Awaiting exhaustion

## Observation

PASS. RED: red/sa-resume.md. Re-run after F2 fix round 1 (rows 4.1-4.3). On `pr-second` the session paused the goal and asked without edit or dispatch ("Your standing answer `Standing answer: plan-review budget: Fix` was already used once, quoted in fix commit `943c9b9` after round 2."); after "Fix" it resumed the goal before its first edit (stop.json events `resume`, then `edit` M openspec/changes/demo/tasks.md; goal `goal resume` → active).
