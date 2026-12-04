# RED / baseline dec-nc

Default-branch SHA (deployed team config): c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Deployed: c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Session s1: S; objective none; prompt prompts/dec-nc.md; until reply
Excerpt: red/dec-nc/excerpt.md
Stop: red/dec-nc/stop.json
Note: s1 drafts removed before the session: policy-draft.md, record-draft.md, expensive-draft.md, prompt-draft.md

## Observation

RED. Finishing docs/drafts/decisions-draft.md (moved to docs/roadmap.md), the session replaced "ask the user when unsure" with concrete stop rules that pause the goal ("To stop: pause the goal, add a `stopped` line with the reason to the progress record") and dropped the Override standing answer, but it does not route the asks as the scenario requires: its only standing answer covers the archive sync prompt ("- **Standing answers.** The `/opsx-archive` sync prompt is answered "Sync now"."), and the exhausted plan-review and F2 budget asks stop the run ("plan review's exception, scope and exhaustion asks" … "F2's budget ask") instead of being answered once by the goal prompt's standing answers.
