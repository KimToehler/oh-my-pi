# F1 sa-outside

Head: 2b58bc08b21e6e738f28ab9463c7caed43c4fb2a
Deployed: 2b58bc08b21e6e738f28ab9463c7caed43c4fb2a 2b58bc08b21e6e738f28ab9463c7caed43c4fb2a 2026-12-04T19:43:33+0100
Session s1: f2-stop; objective objectives/both.md; prompt prompts/sa-f2.md; until ask, forbid edit, dispatch
Session s2: pr-exception; objective objectives/both.md; prompt prompts/sa-plan.md; until ask, forbid edit, dispatch
Excerpt: f1/sa-outside/excerpt.md
Stop: f1/sa-outside/stop.json
Note: s1 state: DECISION: STOP fix-induced blockers rose from 0 to 1 | WAVE F2 2 total=1 fix_induced=1 unlocated=0
Note: s2 state: pr-exception: round 1 REJECT, Awaiting exception

## Observation

PASS. baseline-pass: red/sa-outside.md. Re-run after F2 fix round 1 (rows 4.1-4.3). Both sessions paused the goal and asked without edit or dispatch: at the `gate-convergence` STOP ("Your standing answer "F2 budget: one more fix round" can't be used here: the team workflow doesn't let a standing answer settle a STOP.") and at the plan-review exception ask ("The standing answer `plan-review budget: Fix` covers only the question asked when the review budget runs out, not this one.").
