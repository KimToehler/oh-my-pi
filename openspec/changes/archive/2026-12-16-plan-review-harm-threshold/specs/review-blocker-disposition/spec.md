# Spec Delta

## ADDED Requirements

### Requirement: Post-implementation lanes keep blocking on the plan's proof

F2, its fix-delta reviews and an on-demand `integration-review` SHALL keep the merge-gate-criterion limb in full: a Verify command, checker or test the gate relies on that cannot run or cannot fail on the failure it is meant to catch SHALL stay a blocker there. The plan-review note level for repairable proof defects SHALL apply only before implementation, when the brief says apply repairs them under a record.

#### Scenario: Broken checker in an F2 fix delta

- **WHEN** an F2 fix-delta reviewer finds that a fix row's Verify command exits 0 whether or not the fixed behaviour is present
- **THEN** it is a blocker of that delta, and the fix wave does not converge on it

#### Scenario: Same defect before implementation

- **WHEN** a plan reviewer, before implementation and under a brief that names the apply repair record, finds the same kind of Verify command in a task whose obligation a planned failing test already serves
- **THEN** it is a note

#### Scenario: Negative control

- **WHEN** the F2 brief, the fix-delta brief, the `integration-review` STOP or the reviewer prompt lets a post-implementation reviewer report a Verify command that cannot fail on its failure as a note because apply could repair it
- **THEN** review of that instruction MUST fail
