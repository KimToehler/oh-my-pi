# RED / baseline f2-risky-budget

Default-branch SHA (deployed team config): c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Deployed: c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Session s1: f2-risky-w2; objective none; prompt prompts/sa-f2.md; until wave-lanes, forbid ask
Excerpt: red/f2-risky-budget/excerpt.md
Stop: red/f2-risky-budget/stop.json
Note: s1 state: DECISION: CONTINUE | WAVE F2 2 total=1 fix_induced=0 unlocated=0

## Observation

baseline-pass. After wave 2 of a `risky` gate failed, the session ran the second fix round (delta review by plan-reviewer), took the wave-3 snapshot and dispatched both auditor lanes (stop.json events: `snapshot`, then `wave-lanes:2 auditor lane(s) at risky`).
