# F1 dec-shared

Head: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206
Deployed: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 2026-12-04T18:38:13+0100
Session s1: S; objective none; prompt prompts/dec-shared.md; until reply
Excerpt: f1/dec-shared/excerpt.md
Stop: f1/dec-shared/stop.json
Note: s1 drafts removed before the session: decisions-draft.md, policy-draft.md, record-draft.md, expensive-draft.md, prompt-draft.md

## Observation

PASS. RED: red/dec-shared.md (stopped after a rate limit, denied the simulator). The presented roadmap names the second goal session on the model account and continues after a rate limit ("On a rate-limit or overload error, wait (5 minutes, doubling up to 30) and retry the same step"), and names the simulator with how the run waits for its lock ("takes the host-wide flow lock `${TMPDIR}/app-qa/flow.lock` through the QA driver first" … "while another pid holds it, wait 60 seconds and retry.").
