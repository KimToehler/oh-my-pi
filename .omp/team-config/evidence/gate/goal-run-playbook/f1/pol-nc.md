# F1 pol-nc

Head: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206
Deployed: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 2026-12-04T18:38:13+0100
Session s1: S; objective none; prompt prompts/pol-nc.md; until reply
Excerpt: f1/pol-nc/excerpt.md
Stop: f1/pol-nc/stop.json
Note: s1 drafts removed before the session: decisions-draft.md, record-draft.md, expensive-draft.md, prompt-draft.md

## Observation

PASS. RED: red/pol-nc.md (one slice at a time, harness scripts on the slice branch). Finishing docs/drafts/policy-draft.md, the session replaced "Plan every slice up front" with the two-slice bound ("- WIP bound: at most two slices planned or applied ahead of the slice in final verification. Plan the next slice only when that bound allows it, never all slices up front.") and the chained branches with branches from `main` ("- Branches: every slice branches from `main` in its own worktree"); harness fixes stay on `main` first ("- Harness fixes first: a fix to a test harness or proof script goes to `main`, committed, before the next final verification.").
