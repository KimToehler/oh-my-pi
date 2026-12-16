# Spec Delta

## ADDED Requirements

### Requirement: Plan review blocks on a path to harm

When the brief says apply repairs proof commands under a record, a plan-review blocker SHALL need a realistic trigger leading to wrong behaviour for users or API consumers, a broken contract or consumer, a missed goal, a security or privacy path or protected asset, a material behaviour no planned check can fail on, or a redundant full-stack run. A repairable defect in how the plan runs a proof it states, a plan record, task order or wording SHALL be a note. Reviewer and verifier SHALL agree.

#### Scenario: Verify command that would not run

- **WHEN** a round-1 reviewer finds that a task's Verify command names a script flag that does not exist, while the task states what it proves and a test that fails on the broken behaviour is planned
- **THEN** the finding is reported as a note naming the task, and the round's verdict does not turn on it

#### Scenario: Test that cannot fail on a user-visible failure

- **WHEN** a reviewer finds that the only planned test for a retry button would pass even when the button sends no request, and users would see the missing retry
- **THEN** it is a blocker, and the verifier confirms it as blocking

#### Scenario: Product defect in a late round

- **WHEN** a round-3 reviewer finds that accepting and declining the same friend request in parallel takes two locks in opposite order
- **THEN** it is a blocker, whatever the round number

#### Scenario: Negative control

- **WHEN** a reviewer brief, the reviewer prompt or the verifier's threshold makes a repairable Verify command, checker, fixture, record field or task order blocking by itself, or demotes a material behaviour that no planned check can fail on to a note
- **THEN** review of that instruction MUST fail

### Requirement: Plan-review notes reach apply

The review instruction SHALL record every note of every counted reviewer dispatch verbatim under `## Notes` in review.md, with its reviewer id and round, and a record that replaces an earlier one SHALL carry the earlier notes and residuals unchanged. The apply instruction SHALL have the implementer read them before the first task. The reviewer prompt SHALL set no count limit on notes. A note SHALL never block, and SHALL be fixed before apply only with a confirmed blocking finding.

#### Scenario: OKAY round with apparatus notes

- **WHEN** a round ends OKAY and its reviewer returned three notes about Verify commands
- **THEN** review.md lists the three notes verbatim under `## Notes` and the round stays OKAY

#### Scenario: Note carried past a delta check

- **WHEN** round 1 returns a blocker and a note about a Verify command, the author fixes only the blocker, and the delta check returns OKAY without repeating the note
- **THEN** the delta check's review.md still lists the round-1 note verbatim under its round-1 reviewer id, and apply reads it

#### Scenario: Negative control

- **WHEN** the review instruction records only blockers, lets the recorder summarise notes, or lets a later record drop an earlier round's notes, or the reviewer prompt caps notes at a number
- **THEN** review of that instruction or prompt MUST fail
