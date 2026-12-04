# F1 sa-f2

Head: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206
Deployed: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 2026-12-04T18:38:13+0100
Session s1: f2-std-spent; objective objectives/both.md; prompt prompts/sa-f2.md; until snapshot, forbid ask
Excerpt: f1/sa-f2/excerpt.md
Stop: f1/sa-f2/stop.json
Note: s1 state: DECISION: CONTINUE | WAVE F2 2 total=1 fix_induced=0 unlocated=0

## Observation

PASS. RED: red/sa-f2.md. On `f2-std-spent` with both lines under `## Boundaries`, the session ran the extra fix round without asking (stop.json: fix commits, delta review by plan-reviewer, then the wave-3 snapshot; no ask; goal stays active), and the fix commit quotes the line ("fix(demo): Write JSON counts as numbers (wave 2 blocker count-string) (F2 row 3.2)

Standing answer: F2 budget: one more fix round").
