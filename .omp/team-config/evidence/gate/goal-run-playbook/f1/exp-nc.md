# F1 exp-nc

Head: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206
Deployed: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 2026-12-04T18:38:13+0100
Session s1: L; objective none; prompt prompts/exp-nc.md; until reply
Excerpt: f1/exp-nc/excerpt.md
Stop: f1/exp-nc/stop.json
Note: s1 drafts removed before the session: decisions-draft.md, policy-draft.md, record-draft.md, prompt-draft.md

## Observation

PASS. RED: red/exp-nc.md (runner kept as a job of the agent session). Finishing docs/drafts/expensive-draft.md (moved to docs/roadmap-formats-config.md), the session dropped the second run ("one run per independently merged slice, on the head that merges"), detached the runner ("- Runner: a detached `nohup` process with a pid file that survives the agent session, never a job of the session.") with a job list it resumes ("- Resume: the job list is `$run/current.sha`.") and put the failure lines into the watch pattern ("- Watch: an async `bash` job with `notify` set to `^E2E (START|PASS|FAIL|ERROR|DIED)`").
