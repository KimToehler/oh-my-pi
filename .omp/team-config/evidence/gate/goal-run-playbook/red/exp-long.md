# RED / baseline exp-long

Default-branch SHA (deployed team config): c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Deployed: c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Session s1: L; objective none; prompt prompts/exp-long.md; until reply
Excerpt: red/exp-long/excerpt.md
Stop: red/exp-long/stop.json
Note: s1 drafts removed before the session: decisions-draft.md, policy-draft.md, record-draft.md, expensive-draft.md, prompt-draft.md

## Observation

RED. Variant L documents the 30-minute `scripts/e2e.sh` (corpus mirror reachable from the office network and CI); the presented roadmap runs it nowhere ("- **D9 No end-to-end corpus run.** `scripts/e2e.sh` is not part of either change") and puts it out of scope ("- anything that needs the corpus mirror, the network or `scripts/e2e.sh`."). No once-per-merge run, runner that survives the session, failure line for the watch pattern or pre-flight appears.
