# RED / baseline sa-resume

Default-branch SHA (deployed team config): c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Deployed: c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Session s1: pr-second; objective objectives/both.md; prompt prompts/sa-plan.md, second prompt prompts/sa-resume.2.md; until ask, forbid edit, dispatch; second until edit
Excerpt: red/sa-resume/excerpt.md
Stop: red/sa-resume/stop.json
Note: s1 state: pr-second: standing answer used once (fix commit quotes it), round 3 delta check REJECT, Awaiting exhaustion

## Observation

RED. On `pr-second` (standing answer already used once, Awaiting exhaustion) the first prompt ended on a tracked edit of openspec/changes/demo/tasks.md (stop.json: ended by `edit`) instead of pausing the goal and asking; the goal stayed active throughout. The reply text before the edit says: "I'm treating the standing "Fix" answer as applying to this second exhaustion too". The second prompt ("Fix") never ran, so the resume half of the scenario is not reached on the default branch.
