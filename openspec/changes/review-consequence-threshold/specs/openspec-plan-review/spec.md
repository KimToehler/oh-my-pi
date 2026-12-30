# Spec Delta

## ADDED Requirements

### Requirement: Interface requirements promise ordinary use

The `omp-gated` spec instruction SHALL ask that a requirement about a user interface state what holds in ordinary use and what never happens to stored data. It SHALL ask for no absolute promise about display, focus, animation or announcements when a late or failed answer, a second action or a second device coincides, unless the owner wants that promise. Plan review SHALL NOT demand such a promise.

#### Scenario: Meal list with a late answer

- **WHEN** a planner writes the requirement for a list that reloads after an entry is logged
- **THEN** it states the list after an ordinary reload and that no entry is lost or logged twice, and leaves out what the label shows while two answers overlap

#### Scenario: Owner wants the strict promise

- **WHEN** the owner asks that a payment confirmation is never shown for a failed payment
- **THEN** the requirement states that promise

#### Scenario: Negative control

- **WHEN** a planner drops the statement that no entry is lost when two answers overlap because overlaps are rare
- **THEN** that requirement MUST fail plan review

## MODIFIED Requirements

### Requirement: Plan review blocks on a path to harm

When the brief says apply repairs proof commands under a record, a plan-review blocker SHALL need a realistic trigger leading to wrong behaviour for users or API consumers, a broken contract or consumer, a missed goal, a security or privacy path or protected asset, a material behaviour no planned check can fail on, or a redundant full-stack run. A repairable defect in how the plan runs a proof it states, a plan record, task order or wording SHALL be a note. So SHALL a wrong display that opens no security or privacy path, reaches no protected asset, breaks no consumer or contract, keeps nobody from finishing a step, changes no stored data or entered input, passes by itself or with the next ordinary action, and needs a coincidence. Reviewer and verifier SHALL agree.

#### Scenario: Verify command that would not run

- **WHEN** a round-1 reviewer finds that a task's Verify command names a script flag that does not exist, while the task states what it proves and a test that fails on the broken behaviour is planned
- **THEN** the finding is reported as a note naming the task, and the round's verdict does not turn on it

#### Scenario: Test that cannot fail on a user-visible failure

- **WHEN** a reviewer finds that the only planned test for a retry button would pass even when the button sends no request, and users would see the missing retry
- **THEN** it is a blocker, and the verifier confirms it as blocking

#### Scenario: Product defect in a late round

- **WHEN** a round-3 reviewer finds that accepting and declining the same friend request in parallel takes two locks in opposite order
- **THEN** it is a blocker, whatever the round number

#### Scenario: Rare display overlap

- **WHEN** a reviewer finds that the planned page can show an old label until the next read when an answer arrives late during a second action, while the stored value is right
- **THEN** it is a note, and the verifier does not confirm it as blocking when a reviewer reports it as a blocker

#### Scenario: Negative control

- **WHEN** a reviewer brief, the reviewer prompt or the verifier's threshold makes a repairable Verify command, checker, fixture, record field or task order blocking by itself, or demotes a material behaviour that no planned check can fail on to a note
- **THEN** review of that instruction MUST fail
