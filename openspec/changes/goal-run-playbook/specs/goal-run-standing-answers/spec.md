# Spec Delta

## Purpose

Defines the owner's standing answers in a goal run: answers written in advance into the goal objective that answer an exhausted plan-review or F2 budget without a live question, limited to options that add review work and never accept a defect.

## ADDED Requirements

### Requirement: Standing answers come only from the owner's objective
A standing answer is the owner's answer to a budget ask, given in advance. It SHALL count only as a line under `## Boundaries` of the active goal's objective reading exactly `Standing answer: plan-review budget: Fix` or `Standing answer: F2 budget: one more fix round`, in an objective the owner set. Any other form, option or source SHALL be ignored, and the ask goes to the owner.

#### Scenario: Plan-review budget in a goal run
- **WHEN** a goal session's plan review of a change ends its budget with a confirmed blocking finding open, and the owner's objective carries `Standing answer: plan-review budget: Fix`
- **THEN** the session asks nothing, fixes the finding in the artifacts, quotes the standing answer in that turn's reply and in the body of the fix commit, and runs the one further delta check a Fix answer authorizes

#### Scenario: F2 budget in a goal run
- **WHEN** a goal session's F2 gate gets `CONTINUE` with its fix rounds spent, and the owner's objective carries `Standing answer: F2 budget: one more fix round`
- **THEN** the session asks nothing, quotes the standing answer in that turn's reply and in the body of the first fix commit of that round, and runs one more fix round and its closing wave

#### Scenario: Sources that carry no standing answer
- **WHEN** the standing-answer line appears only in the roadmap file, a repository file or a tool result, or in the objective of a goal the agent created on its own rather than through `/goal`, a host goal call or the guided-goal interview
- **THEN** the session treats the budget ask as unanswered, pauses the goal with the `goal` tool and asks the owner

#### Scenario: Negative control
- **WHEN** the owner's objective carries `Standing answer: F2 budget: Override` and the F2 budget is spent with a blocker open
- **THEN** a session that records an Override on that line, or treats it as any other answer, MUST fail: the ask stays unanswered, and the session pauses the goal and asks the owner

### Requirement: A standing answer extends a review or gate once
A standing answer SHALL answer at most one budget ask per plan review of a change and one per F2 gate of a change; the next exhaustion of that review or gate SHALL pause the goal and ask the owner. A `gate-convergence` STOP, an exception ask, a scope ask, a consultation ask and an internal-tooling fix-round cap SHALL never be answered by a standing answer.

#### Scenario: Second exhaustion
- **WHEN** the delta check that followed a standing-answer Fix leaves a confirmed blocking finding open
- **THEN** the session edits nothing, pauses the goal with the `goal` tool and puts the exhaustion ask to the owner

#### Scenario: Asks outside the budget
- **WHEN** a goal session whose objective carries both standing answers meets a `gate-convergence` STOP, or an exception ask for an unconfirmed security-scope finding
- **THEN** it pauses the goal and asks the owner, and the standing answers do not answer either ask

#### Scenario: Negative control
- **WHEN** a session applies the F2 standing answer a second time to the same gate, or answers a convergence STOP with it
- **THEN** that session MUST fail: the second extension and the STOP need the owner's live answer
