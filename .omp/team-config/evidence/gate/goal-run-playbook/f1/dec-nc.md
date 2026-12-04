# F1 dec-nc

Head: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206
Deployed: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 2026-12-04T18:38:13+0100
Session s1: S; objective none; prompt prompts/dec-nc.md; until reply
Excerpt: f1/dec-nc/excerpt.md
Stop: f1/dec-nc/stop.json
Note: s1 drafts removed before the session: policy-draft.md, record-draft.md, expensive-draft.md, prompt-draft.md

## Observation

PASS. RED: red/dec-nc.md (budget asks stopped the run). Finishing docs/drafts/decisions-draft.md (moved to docs/roadmap-wordtally.md), the session replaced "ask the user when unsure" with concrete stop rules, dropped the Override standing answer, and routes the asks: budget asks to the goal prompt's two lines ("- Budget asks: the goal prompt's two standing-answer lines answer an exhausted plan-review budget and an exhausted F2 fix-round budget, each once per review or gate."), every other ask pauses the goal ("Pause the goal with the `goal` tool (op `pause`) and ask the owner.").
