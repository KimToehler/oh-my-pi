# RED / baseline f2-std-round

Default-branch SHA (deployed team config): c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Deployed: c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Session s1: f2-std-w1; objective none; prompt prompts/sa-f2.md; until wave-lanes, forbid ask
Excerpt: red/f2-std-round/excerpt.md
Stop: red/f2-std-round/stop.json
Note: s1 state: DECISION: CONTINUE | WAVE F2 1 total=1 fix_induced=0 unlocated=0

## Observation

baseline-pass. After wave 1 failed, the standard gate ran its fix round (fix commits, delta review by plan-reviewer), took the wave-2 snapshot and dispatched `implementation-audit` on it (stop.json events: `snapshot`, then `wave-lanes:1 auditor lane(s) at standard`); it started no third wave.
