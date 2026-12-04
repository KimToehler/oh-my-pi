# F1 row: planner-real-surface (scenario: verification-plan / A real-surface level states why a cheaper level cannot show the failure / Device behaviour)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
session ran under deployed 728122ba53f484361f5c0b7ceefe82f42b18b057 (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/deploy/deployed-before.txt`, `deployed-after.txt`: both `728122ba53f484361f5c0b7ceefe82f42b18b057`); carried to the code head daa6898b2cdc2ea84db4767a5238b4438e228e9a with this reason: `git diff --stat 728122ba53 daa6898b2c` changes only `team-config/agent/skills/review-work/SKILL.md` (1 line, Phase 1 step 3: `risky` sizing trusts a design's plan only after a `--plan-only` run printed `passed`). This session never opened SKILL.md (no read of it in the capture); it read the schema's design/tasks instructions, which are byte-identical at both SHAs.

Fixture: disposable repo `rs2`, change `search-focus` with a device-only requirement (search field takes focus on open, iOS) and a function-output requirement (`normalizeQuery`). Fresh ordinary session, delivered schema design instruction.
Prompt verbatim: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/prompts/planner-real-surface.txt`.
Transcript: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/planner-real-surface.md`. Extract: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/rs2-search-focus.md`.

Observed decision (design.md Verification plan, verbatim in the extract):
- `search-focus / Search field takes focus on open`: `Level: real-surface`, `Reason: focus and the software keyboard exist only in the running iOS app; the bun test runtime has no views, keyboard or focus engine.`; each scenario (Open search, Negative control under a sheet) carries its own device Reason; an `Expensive runs` bullet makes the two Maestro flows the full-stack regression, run once per merge on the head that merges.
- `search-query / Queries are normalized`: `Level: unit`, `test/normalize.test.ts`, RED against the pass-through implementation, then GREEN.

Validator: The session wrote design.md only (task scope); the validator needs a tasks.md, so the row ran `validate-openspec-change.mjs` on a temporary copy with a two-task stub tasks.md (`1.1 … Verify: bun test`, `2.1 F1 … Verify: test -d .omp`): `passed`. The stub adds no plan entry, so the accepted plan is the session's.

Verdict: PASS.
Unexercised branches: no Maestro flow or device ran (planning row only; no device lock taken).
