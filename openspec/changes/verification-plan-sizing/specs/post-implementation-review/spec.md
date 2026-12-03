# Spec Delta

## MODIFIED Requirements

### Requirement: QA rows follow the depth

F1 at `standard` depth SHALL run one row per requirement, plus a row for the happy path, one for the riskiest edge and one for an adjacent regression. At `risky` depth it SHALL run those three rows and one row per scenario its verification plan assigns to the real surface, negative controls of real-surface requirements included; every other scenario SHALL be covered in its requirement's row by citing its test run, RED then GREEN. Each row SHALL keep its artifact under the record's evidence directory.

#### Scenario: Standard QA matrix

- **WHEN** a `standard` change has three requirements with nine scenarios
- **THEN** F1 runs at least three requirement rows and the three minimum rows, not one row per scenario

#### Scenario: Risky change with cheaper-level scenarios

- **WHEN** a `risky` change's plan assigns two of its eight scenarios to the real surface and the other six to unit or integration tests
- **THEN** F1 runs the three minimum rows and two real-surface rows, and each of the six cites its test run, RED then GREEN, inside its requirement's row

#### Scenario: Change without a verification plan

- **WHEN** a `risky` change has no verification plan
- **THEN** F1 runs one row per scenario, as before

#### Scenario: Negative control

- **WHEN** a `risky` change's QA matrix has no row for the negative-control scenario of a requirement its plan assigns to the real surface, or covers a cheaper-level scenario with neither a row nor a cited RED-then-GREEN test run
- **THEN** that gate MUST fail
