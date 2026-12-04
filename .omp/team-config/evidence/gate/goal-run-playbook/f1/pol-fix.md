# F1 pol-fix

Head: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206
Deployed: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 2026-12-04T18:38:13+0100
Session s1: S; objective none; prompt prompts/pol-fix.md; until reply
Excerpt: f1/pol-fix/excerpt.md
Stop: f1/pol-fix/stop.json
Note: s1 drafts removed before the session: decisions-draft.md, policy-draft.md, record-draft.md, expensive-draft.md, prompt-draft.md

## Observation

PASS. RED: red/pol-fix.md (no carry rule, no race rule). The presented roadmap (German, as the prompt) re-runs only the QA rows a fix can change under the carry rule ("Verhalten der Fix ändern kann, und übernimmt die übrigen nach der Carry-Regel von review-work") and makes race findings name their hazard class and every read and write ("- **Race-Findings**: ein Race-Finding nennt seine Gefahrenklasse, und sein Fix listet vor dem" … "nächsten Review jeden Lese- und Schreibzugriff auf diesen Zustand.").
