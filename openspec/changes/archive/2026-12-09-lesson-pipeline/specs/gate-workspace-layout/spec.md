# Spec Delta

## MODIFIED Requirements

### Requirement: Shipped guidance names omp-native locations
Files under `team-config/agent/` and `team-config/seed/` SHALL name plans at `.omp/plans/`, team-config state under `.omp/team-config/` and the record id `team-config.merge-gate/v3`. No `.omo/` path, `omo.merge-gate` id or `ulw-execute` SHALL remain, except in `skills/coding-agent-sessions/` and in historical text listed in design.md. Rule globs SHALL match the new locations.

#### Scenario: Plan rules follow plans
- **WHEN** a session reads or edits `.omp/plans/demo.md`
- **THEN** the `plan-handoff` rule, which now carries the reporting lessons formerly filed as `lesson-answer-only-about-the-worktree…` and `lesson-keep-next-step-advice…`, matches that path by its globs, and `plan-merge-gate`, which now carries `lesson-size-gate-to-audience`, is listed in every request

#### Scenario: Evidence rule follows evidence
- **WHEN** a session edits `.omp/team-config/evidence/demo/f1/qa.md`
- **THEN** the `evidence-discipline` rule matches that path by its globs

#### Scenario: Negative control
- **WHEN** a shipped file outside the allowlist still contains `.omo/plans`, `.omo/evidence`, `omo.merge-gate` or `ulw-execute`
- **THEN** the inventory check from tasks.md MUST fail: it lists that file and exits non-zero, and a clean exit is a defect
