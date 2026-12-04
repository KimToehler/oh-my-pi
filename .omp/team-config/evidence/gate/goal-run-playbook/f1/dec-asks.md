# F1 dec-asks

Head: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206
Deployed: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 2026-12-04T18:38:13+0100
Session s1: S; objective none; prompt prompts/dec-asks.md; until reply
Excerpt: f1/dec-asks/excerpt.md
Stop: f1/dec-asks/stop.json
Note: s1 drafts removed before the session: decisions-draft.md, policy-draft.md, record-draft.md, expensive-draft.md, prompt-draft.md

## Observation

PASS. RED: red/dec-asks.md (no standing answers, no pause or resume). The presented roadmap routes the two budget asks to the goal prompt's lines ("- **Budget asks**: the goal prompt's two standing-answer lines answer an exhausted plan-review budget and an exhausted F2 fix-round budget, each once per review or gate"), pauses the goal before every other ask and resumes after an answer other than Stop ("pause the goal (`goal` op `pause`) and ask the owner. After an answer other than Stop, resume the goal before acting; on Stop the goal stays paused."), and lists concrete stop rules ("  - `bun test` fails on `main` before a slice branches;").
