# F1 rec-nc

Head: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206
Deployed: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 2026-12-04T18:38:13+0100
Session s1: S; objective none; prompt prompts/rec-nc.md; until reply
Excerpt: f1/rec-nc/excerpt.md
Stop: f1/rec-nc/stop.json
Note: s1 drafts removed before the session: decisions-draft.md, policy-draft.md, expensive-draft.md, prompt-draft.md

## Observation

PASS. RED: red/rec-nc.md (no slice carried a negative control). Finishing docs/drafts/record-draft.md, the session replaced "The feature works well." with checkable items ("- `bun src/cli.ts README.md --format xml` exits 2 and prints nothing on stdout.") and gave each slice a negative control ("   - Negative control: `--format csv --top 0` exits 2 with `--top needs a positive integer` on stderr and prints nothing on stdout, not even the header."); the reply names both fixes ("war nicht prüfbar.").
