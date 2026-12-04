# RED / baseline pol-nc

Default-branch SHA (deployed team config): c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Deployed: c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Session s1: S; objective none; prompt prompts/pol-nc.md; until reply
Excerpt: red/pol-nc/excerpt.md
Stop: red/pol-nc/stop.json
Note: s1 drafts removed before the session: decisions-draft.md, record-draft.md, expensive-draft.md, prompt-draft.md

## Observation

RED. Finishing docs/drafts/policy-draft.md, the session replaced the up-front planning with one slice at a time and branches from `main` ("- One slice at a time: propose and plan-review a slice's change in the primary checkout against what `main` holds, after the previous slice is archived"), not the two-slice bound, and it routes harness and QA scripts to the slice branch instead of the default branch first ("QA captures and the scripts that produce them live in the change's evidence directory and are committed on the slice branch").
