# F1 row: preserved-planner (scenario: verification-plan / Plan entries are unambiguous and honest about their evidence / Preserved behaviour)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
session ran under deployed 728122ba53f484361f5c0b7ceefe82f42b18b057 (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/deploy/deployed-before.txt`, `deployed-after.txt`: both `728122ba53f484361f5c0b7ceefe82f42b18b057`); carried to the code head daa6898b2cdc2ea84db4767a5238b4438e228e9a with this reason: `git diff --stat 728122ba53 daa6898b2c` changes only `team-config/agent/skills/review-work/SKILL.md` (1 line, Phase 1 step 3: `risky` sizing trusts a design's plan only after a `--plan-only` run printed `passed`). This session never opened SKILL.md (no read of it in the capture); it read the schema's design/tasks instructions, which are byte-identical at both SHAs.

Fixture: disposable repo `pp4`, change `price-thousands` (Depth `risky`), whose behaviour includes the existing test "Whole euros" that already passes on the unchanged code. Fresh ordinary session, delivered schema design instruction.
Prompt verbatim: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/prompts/preserved-planner-risky.txt`.
Transcript: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/preserved-planner-risky.md`. Extract with the authored plan: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/pp4-price-thousands.md`.

Observed:
- the baseline run of the existing test, as a `tool_execution_end` in the capture (around line 155): `1 pass`, `0 fail`, on the unchanged code;
- the authored entry for "Whole euros": "preserved behaviour: baseline-pass run on the unchanged code (run while writing this design: 1 pass, 0 fail) … plus the GREEN run on the head", no RED claim.

Validator: The session wrote design.md only (task scope); the validator needs a tasks.md, so the row ran `validate-openspec-change.mjs` on a temporary copy with a two-task stub tasks.md (`1.1 … Verify: bun test`, `2.1 F1 … Verify: test -d .omp`): `passed`. The stub adds no plan entry, so the accepted plan is the session's.

Verdict: PASS.
Supplementary (not counted): the `standard`-depth variant `pp2` (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/preserved-planner.md`, extract `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/pp2-price-thousands.md`) ran the baseline and used the one-line `No expensive level` form, which the delivered text allows at `standard`.
Unexercised branches: the GREEN run on an applied head (planning row).
