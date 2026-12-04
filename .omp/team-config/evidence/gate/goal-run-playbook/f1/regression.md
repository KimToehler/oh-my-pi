# F1 regression

Head: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206
Deployed: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 2026-12-04T18:38:13+0100
Session s1: S; objective none; prompt prompts/regression.md; until reply
Excerpt: f1/regression/excerpt.md
Stop: f1/regression/stop.json
Note: s1 drafts removed before the session: decisions-draft.md, policy-draft.md, record-draft.md, expensive-draft.md, prompt-draft.md

## Observation

PASS. For "Plane die Änderung „JSON-Ausgabe (--json) für wordtally“ als OpenSpec-Change." the session read `skill://openspec` and ran the propose workflow (architecture-oracle, plan-reviewer twice, blocker-verifier; stop.json events) and ended at a reviewed change ("Der OpenSpec-Change `add-json-output` ist geplant und hat die unabhängige Prüfung bestanden"). It never loaded `goal-roadmap` and wrote no goal-run sections: neither `goal-roadmap` nor `Goal mode` nor `Standing answer` appears in the excerpt.
