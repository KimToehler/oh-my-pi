# Spec Delta

## MODIFIED Requirements

### Requirement: QA rows follow the depth

F1 at `standard` depth SHALL run one row per requirement, plus a row for the happy path, one for the riskiest edge and one for an adjacent regression. At `risky` depth, for an OpenSpec change whose validator run accepted its verification plan, it SHALL run those three rows, one row per scenario the plan assigns to the real surface (a negative control is sized like any scenario, by its effective level: its own `Scenario:` override or else its requirement's level), and one requirement row per requirement with a cheaper-level scenario, whose one artifact cites per such scenario its retained RED output (behaviour the change alters) or its retained baseline-pass run on the unchanged code (behaviour the change preserves, labelled as such), and its GREEN run on the head. Each row SHALL keep its artifact under the record's evidence directory.

#### Scenario: Standard QA matrix

- **WHEN** a `standard` change has three requirements with nine scenarios
- **THEN** F1 runs at least three requirement rows and the three minimum rows, not one row per scenario

#### Scenario: Risky change with cheaper-level scenarios

- **WHEN** a `risky` change's plan assigns two of its eight scenarios to the real surface and the other six, spread over two requirements, to unit or integration tests
- **THEN** F1 runs three minimum rows, two real-surface rows and two requirement rows (seven), and each requirement row's artifact cites per cheaper-level scenario its retained RED output (behaviour the change alters) or its retained baseline-pass run on the unchanged code (behaviour the change preserves, labelled as such), and its GREEN run on the head

#### Scenario: No accepted verification plan

- **WHEN** a `risky` plan-mode plan, or an OpenSpec change whose validator run did not accept a plan (schema version 1, or a section the validator refuses), reaches F1
- **THEN** F1 runs one row per scenario, as before

#### Scenario: Negative control

- **WHEN** a `risky` change's QA matrix has no row for a negative-control scenario whose effective level in the plan is the real surface, or has no requirement row, or a row that omits for a cheaper-level scenario its retained RED output or baseline-pass run, or its GREEN run
- **THEN** that gate MUST fail
