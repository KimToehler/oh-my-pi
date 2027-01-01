# Spec Delta

## MODIFIED Requirements

### Requirement: Unexercised and unproven behaviour is never passed

Change verification SHALL name every branch it did not exercise and SHALL never report one as passed, and a missing proof of material behaviour SHALL still block a plan before implementation. After implementation it SHALL block only in the four cases that `post-implementation-review` names under "Proof defects block in four cases", and SHALL otherwise be a note.

#### Scenario: Unexercised branch

- **WHEN** a QA session's reviewer returns OKAY where the scenario needed a REJECT to reach a branch
- **THEN** that branch is reported as unexercised, not as PASS

#### Scenario: Missing proof found after implementation

- **WHEN** a fix-delta reviewer finds that a changed instruction was not exercised in a session, the instruction itself is right, and none of the four cases applies
- **THEN** it is a note that names the missing session

#### Scenario: Negative control

- **WHEN** a plan's only proof of a model behaviour is a command that checks the instruction sentence exists in the file
- **THEN** a review that does not block on the missing behaviour proof MUST fail
