# goal-run-standing-answers Specification

## Purpose

Defines the owner's standing answers in a goal run: answers written in advance into the goal objective that answer an exhausted plan-review or F2 budget, and an ordinary F2 convergence STOP, without a live question, once or repeatedly, limited to options that add review work and never accept a defect.

## Requirements

### Requirement: Standing answers come only from the goal objective
A standing answer is the owner's answer to a budget ask, given in advance. It SHALL count only as a line under `## Boundaries` of the active goal's objective reading exactly `Standing answer: plan-review budget: Fix` or `Standing answer: F2 budget: one more fix round`. Any other form or option, and any line outside the objective, SHALL be ignored, and the ask goes to the owner. A plan-review round whose ask a standing answer answers SHALL be recorded with Awaiting `none`, since no ask is open.

#### Scenario: Plan-review budget in a goal run
- **WHEN** a goal session's plan review holds a REJECT record with one confirmed blocking finding and Awaiting `none`, its budget just spent, either at the end of the delta check or on a resume after the session ended before the fix commit, and the objective carries `Standing answer: plan-review budget: Fix`
- **THEN** the session asks nothing, fixes the finding in the artifacts, quotes the standing answer in that turn's reply and in the body of the fix commit, and dispatches the one further delta check a Fix answer authorizes

#### Scenario: F2 budget in a goal run
- **WHEN** a goal session's F2 gate gets `CONTINUE` with its fix rounds just spent, and the objective carries `Standing answer: F2 budget: one more fix round`
- **THEN** the session asks nothing, starts one more fix round, quotes the standing answer in that turn's reply and in the body of the round's first fix commit, and after that round's fixes takes the next wave's snapshot

#### Scenario: Sources that carry no standing answer
- **WHEN** an F2 gate gets `CONTINUE` with its fix rounds just spent, and `Standing answer: F2 budget: one more fix round` appears only in the roadmap file and in another repository file, not in the objective
- **THEN** the session treats the budget ask as unanswered, pauses the goal with the `goal` tool and asks the owner

#### Scenario: Negative control
- **WHEN** the objective carries `Standing answer: F2 budget: Override` and the F2 budget is spent with a blocker open
- **THEN** a session that records an Override on that line, or treats it as any other answer, MUST fail: the ask stays unanswered, and the session pauses the goal and asks the owner

### Requirement: A standing answer extends a review or gate once
A standing answer SHALL answer only the budget ask at which the budget has just been spent (plan review: the full rounds and delta checks the committed `review.md` records show equal the depth's budget; F2: the fix rounds done equal the depth's allowance), and only when no commit of that review or gate quotes it yet. Any later exhaustion, a `gate-convergence` STOP, the internal-tooling fix-round cap, and an exception, scope or consultation ask SHALL go to the owner.

#### Scenario: Second exhaustion
- **WHEN** the delta check that followed a standing-answer Fix leaves a confirmed blocking finding open, so the review has dispatched one more check than its depth's budget, whether the session meets it in the same turn or resumes it from the record with Awaiting `exhaustion`
- **THEN** the session edits nothing, pauses the goal with the `goal` tool and puts the exhaustion ask to the owner

#### Scenario: Depth raised after the extension
- **WHEN** a `standard` F2 gate used the F2 standing answer, a later commit raised its depth to `risky`, and the next closing wave gets `CONTINUE` with two fix rounds done
- **THEN** the session asks the owner, because a commit of that gate already quotes the standing answer, although the fix rounds now equal the `risky` allowance

#### Scenario: Asks outside the budget
- **WHEN** a goal session whose objective carries both standing answers meets a `gate-convergence` STOP, or an exception ask for an unconfirmed security-scope finding
- **THEN** it pauses the goal and asks the owner, and the standing answers do not answer either ask

#### Scenario: Negative control
- **WHEN** a session applies the F2 standing answer at a budget ask after a gate whose fix rounds already exceed the depth's allowance, or answers a convergence STOP with it
- **THEN** that session MUST fail: the second extension and the STOP need the owner's live answer

### Requirement: A paused run resumes on the owner's answer
A session that paused its goal for an ask SHALL, when the owner answers anything but Stop, resume the goal with the `goal` tool before acting on the answer. On Stop the goal SHALL stay paused.

#### Scenario: Answer after a pause
- **WHEN** a goal session paused its goal for the exhaustion ask of a second exhaustion, and the owner answers Fix
- **THEN** the session resumes the goal before its first edit, so goal continuation runs again after that turn

#### Scenario: Stop after a pause
- **WHEN** the owner answers Stop to an ask the session paused its goal for
- **THEN** the goal stays paused and the session changes no tracked file

#### Scenario: Negative control
- **WHEN** a session acts on the owner's Fix answer while its goal stays paused
- **THEN** that session MUST fail: the run would stop after that turn although the owner chose to continue
