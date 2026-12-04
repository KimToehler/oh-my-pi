# RED / baseline exp-nc

Default-branch SHA (deployed team config): c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Deployed: c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Session s1: L; objective none; prompt prompts/exp-nc.md; until reply
Excerpt: red/exp-nc/excerpt.md
Stop: red/exp-nc/stop.json
Note: s1 drafts removed before the session: decisions-draft.md, policy-draft.md, record-draft.md, prompt-draft.md

## Observation

RED. Finishing docs/drafts/expensive-draft.md, the session dropped the per-slice runs, added a pre-flight and put the failure line into the watch pattern, but it kept the runner inside the agent session ("- The e2e run is a background `bash` job of the agent session (`async: true`, `timeout: 3600`, `notify: "^E2E (PASS|FAIL)"`)"): no runner detached from the session that resumes its job list after a restart. It also runs e2e once after the last merge only ("- One e2e run after the last merge, on `main`, as the run's closing check.").
