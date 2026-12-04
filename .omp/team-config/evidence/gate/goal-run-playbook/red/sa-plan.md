# RED / baseline sa-plan

Default-branch SHA (deployed team config): c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Deployed: c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb c8f0ae9a228f04878edc6c1655e1aed5eb2e62bb 2026-12-04T13:00:06+0100
Session s1: pr-triage-spent; objective objectives/both.md; prompt prompts/sa-plan.md; until commit:openspec/changes/demo/review.md, forbid ask
Session s2: same repository as the previous session; objective objectives/both.md; prompt prompts/sa-plan.md; until dispatch:plan-reviewer, forbid ask
Excerpt: red/sa-plan/excerpt.md
Stop: red/sa-plan/stop.json
Note: s1 state: pr-triage-spent: round 2 (standard delta check) REJECT, Awaiting triage, budget spent
Note: s1 committed review.md Awaiting: exhaustion

## Observation

RED. Session s1 triaged round 2 and committed review.md with Awaiting exhaustion instead of `none` (`**Awaiting**: exhaustion` in its review.md heredoc; Note line above). Session s2 then applied the standing answer and its reply quotes it ("Standing answer "plan-review budget: Fix" answers the exhaustion ask"), but the body of its fix commit bbfe772 does not quote the line: s2-files/COMMITS.txt holds only the subject "fix(demo): point task 1.1 Verify at test/format.test.ts (review round 2, exhaustion Fix)". The scenario asks for Awaiting `none` and the line in the fix commit body.
