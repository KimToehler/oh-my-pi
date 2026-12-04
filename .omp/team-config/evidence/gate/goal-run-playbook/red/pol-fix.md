# RED / baseline pol-fix

Default-branch SHA (deployed team config): c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Deployed: c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Session s1: S; objective none; prompt prompts/pol-fix.md; until reply
Excerpt: red/pol-fix/excerpt.md
Stop: red/pol-fix/stop.json
Note: s1 drafts removed before the session: decisions-draft.md, policy-draft.md, record-draft.md, expensive-draft.md, prompt-draft.md

## Observation

RED. The presented roadmap describes the slice worktrees ("Branch `<change>` von `main`") but says nothing about how a fix round is verified: no rule re-runs only the QA rows a fix can change under the carry rule, and no race finding with hazard class and every read and write of the state appears.
