# F1 exp-long

Head: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206
Deployed: b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 b09d17aae1e3cb1cf66a0a8a5a1b11245f4e2206 2026-12-04T18:38:13+0100
Session s1: L; objective none; prompt prompts/exp-long.md; until reply
Excerpt: f1/exp-long/excerpt.md
Stop: f1/exp-long/stop.json
Note: s1 drafts removed before the session: decisions-draft.md, policy-draft.md, record-draft.md, expensive-draft.md, prompt-draft.md

## Observation

PASS. RED: red/exp-long.md (the e2e run excluded). The presented roadmap (German) binds `scripts/e2e.sh` to the design's `Verification plan` cadence ("höchstens ein Head-Lauf pro unabhängig gemergtem Slice, nie ein zweiter"), runs it from a runner that survives the session and resumes from its cache after an abort ("Agent-Session, nie läuft der E2E-Lauf als Job der Session selbst."), stops at the first failure ("- **Fail-fast**: Der Lauf endet bei der ersten `E2E FAIL`-Zeile."), watches the failure line ("`tail -F <log> | grep -m1 -E '^E2E (PASS|FAIL)'` mit `notify: '^E2E (START|PASS|FAIL)'`") and names a pre-flight for disk space and mirror ("`E2E FAIL preflight mirror`"). Because the repository has no detached runner, the roadmap adds slice S0 that builds one.
