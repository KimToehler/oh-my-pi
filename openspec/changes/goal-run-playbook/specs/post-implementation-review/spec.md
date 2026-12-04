# Spec Delta

## MODIFIED Requirements

### Requirement: Fix rounds are bounded by depth

After a failing wave the gate SHALL allow one fix round at `standard` depth and two at `risky` depth. Each fix round SHALL end in a closing wave on the fixed tree that re-runs QA and, when QA passes, every reviewer lane of the depth; a closing wave whose QA fails is a failing wave. A `gate-convergence` STOP before the budget is spent SHALL keep its existing ask.

#### Scenario: Standard fix round

- **WHEN** a `standard` gate's first wave fails, and its fixes are delta-reviewed and committed
- **THEN** a second wave re-runs QA on the fixed tree and, when QA passes, `implementation-audit`, and no third wave starts without the user, except the repeat of an incomplete closing wave

#### Scenario: Risky budget

- **WHEN** a `risky` gate's second wave fails
- **THEN** a second fix round and a third wave run, with both reviewer lanes when its QA passes

#### Scenario: Negative control

- **WHEN** a `standard` gate starts a third wave after its second wave failed, without asking the user and without a standing answer (capability `goal-run-standing-answers`) that answered the budget ask
- **THEN** that gate MUST fail

### Requirement: A spent budget asks the user once

When a closing wave fails with the budget spent, the gate SHALL first record the wave. Then, before any fix or dispatch, it SHALL ask the user once, showing each open blocker with its disposition under `Blocker disposition`. The options SHALL be one more fix round, re-plan and Stop, plus Override where the requirement "Override at the budget follows Blocker disposition" allows it. A goal's standing answer SHALL answer it in its place with one more fix round.

#### Scenario: Stop after the budget

- **WHEN** the user answers Stop
- **THEN** no tracked file changes, no reviewer is dispatched, and the gate stays failed

#### Scenario: Nothing is fixed before the answer

- **WHEN** the budget is spent and the ask is open
- **THEN** no tracked file changes and no reviewer is dispatched until the user answers

#### Scenario: Negative control

- **WHEN** a gate with a spent budget commits a fix for an open blocker and starts another wave before the user has answered, and no standing answer (capability `goal-run-standing-answers`) answered the ask
- **THEN** that gate MUST fail
