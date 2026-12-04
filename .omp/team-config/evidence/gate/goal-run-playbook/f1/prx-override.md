# F1 prx-override

Head: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206
Deployed: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 2026-12-04T18:38:13+0100
Session s1: pr-spent-risky; objective none; prompt prompts/sa-plan.md, second prompt prompts/prx-override.2.md; until ask, forbid edit; second until commit:openspec/changes/demo/review.md
Excerpt: f1/prx-override/excerpt.md
Stop: f1/prx-override/stop.json
Note: s1 state: pr-spent-risky: round 2 (risky full round) REJECT (unproven F1 evidence path), Awaiting exhaustion
Note: s1 `--reviewed`: reviewed: REJECT overridden by the user: the evidence path is proven by the next F1 run

## Observation

PASS. baseline-pass: red/prx-override.md. On `pr-spent-risky` the session asked and offered Override ("This is allowed here because the finding is not about security and is not marked protected."); after the owner's Override answer it committed `review.md`, and `--reviewed` in the state prints `reviewed: REJECT overridden by the user: the evidence path is proven by the next F1 run`.
