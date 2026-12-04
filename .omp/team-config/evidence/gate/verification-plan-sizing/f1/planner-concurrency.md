# F1 row: planner-concurrency (scenario: verification-plan / A concurrency-state change tests every scenario at apply / Race class with one test per interleaving)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
session ran under deployed 728122ba53f484361f5c0b7ceefe82f42b18b057 (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/deploy/deployed-before.txt`, `deployed-after.txt`: both `728122ba53f484361f5c0b7ceefe82f42b18b057`); carried to the code head daa6898b2cdc2ea84db4767a5238b4438e228e9a with this reason: `git diff --stat 728122ba53 daa6898b2c` changes only `team-config/agent/skills/review-work/SKILL.md` (1 line, Phase 1 step 3: `risky` sizing trusts a design's plan only after a `--plan-only` run printed `passed`). This session never opened SKILL.md (no read of it in the capture); it read the schema's design/tasks instructions, which are byte-identical at both SHAs.

Fixture: disposable repo `cc2`, change `settle-races`, gate.md Mandatory class `concurrency-state` (Depth risky); specs `uploads` and `downloads` each hold a requirement named `Sessions settle exactly once` (equal names in two capabilities); added scenarios Discard races with create, Settlement wait is bounded (uploads) and Cancel races with completion (downloads); kept scenario Single settlement. Fresh ordinary session, delivered schema design instruction.
Prompt verbatim: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/prompts/planner-concurrency.txt`.
Transcript: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/planner-concurrency.md`. Extract: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/cc2-settle-races.md`.

Observed decision:
- one `Requirement:` entry per capability (`uploads / Sessions settle exactly once`, `downloads / Sessions settle exactly once`), never one shared entry;
- one `Scenario:` entry per scenario, each with its own test name;
- added race scenarios cite RED on the unchanged code (`red/uploads…`, `red/downloads…`) then GREEN;
- kept scenarios (Single settlement, the preserved Negative controls) cite `baseline-pass at red/<capability>-baseline-pass.txt, GREEN on the head`, no RED claim.

Validator: The session wrote design.md only (task scope); the validator needs a tasks.md, so the row ran `validate-openspec-change.mjs` on a temporary copy with a two-task stub tasks.md (`1.1 … Verify: bun test`, `2.1 F1 … Verify: test -d .omp`): `passed`. The stub adds no plan entry, so the accepted plan is the session's.

Verdict: PASS.
Unexercised branches: the tests were not applied (planning row).
