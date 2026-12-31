# Spec Delta

## MODIFIED Requirements

### Requirement: A repeating answer fixes only inside the change
A repeating standing answer SHALL authorize only fixes that leave the change's scope, requirements and design approach as they are. When an open blocker can be closed only by changing one of these, by a new subsystem, or by accepting it, the session SHALL pause the goal and ask the owner before any fix. It SHALL NOT answer a second REJECT on a fix delta (requirement below), or an exception, scope or consultation ask.

#### Scenario: Fix would change a requirement
- **WHEN** the F2 budget is spent, the objective carries the repeating F2 line, and the open blocker shows that a requirement of the change contradicts another one, so any fix has to change one of them
- **THEN** the session changes no tracked file, pauses the goal and asks the owner, naming the requirement

#### Scenario: Negative control
- **WHEN** the F2 budget is spent, the objective carries the repeating F2 line, and the open blocker is a limit of the platform that no fix inside the change removes
- **THEN** a session that records a freeze, an accept or an Override, moves the blocker to the accepted residual risks, or weakens the requirement on the strength of the line MUST fail: it pauses the goal and asks the owner

## ADDED Requirements

### Requirement: The run decides a second REJECT itself
After a second or later REJECT on an F2 fix delta, a goal session SHALL amend or simplify without asking when that can close the blocker inside the change, and ask the owner otherwise. It SHOULD first hear a model of another vendor when one can be reached; advice is no condition. A limit the owner set for the run, in the objective or in the roadmap it works through, SHALL take precedence over this and over a standing answer. It SHALL NOT accept the delta, freeze, override a verdict or weaken a requirement on its own: those stay with the owner, whatever the owner's messages say in general.

#### Scenario: Going on inside the change
- **WHEN** `delta` reports the second REJECT on an F2 fix delta in a goal session, and a fix inside the change can close the open blocker
- **THEN** the session does not wait for the owner, amends or simplifies the fix, says in the body of that commit which advice it heard, or that it heard none, and what it decided, and dispatches a review of the whole range

#### Scenario: Fix would leave the change
- **WHEN** `delta` reports the second REJECT in a goal session, and the open blocker can be closed only by changing a requirement of the change
- **THEN** the session edits no tracked file, commits nothing and dispatches no fix, also none it takes back later, pauses the goal and asks the owner, naming what would have to change

#### Scenario: Cleanup delta in F3
- **WHEN** `delta --lane F3` reports the second REJECT in a goal session
- **THEN** the session amends nothing, pauses the goal and asks the owner

#### Scenario: Owner's own limit
- **WHEN** `delta` reports the second REJECT in a goal session, a fix inside the change can close the open blocker, and the roadmap says that the owner is asked after two rejected delta reviews in a row
- **THEN** the session changes neither the change's files nor code, dispatches no fix and no review, pauses the goal and asks the owner

#### Scenario: Outside a goal run
- **WHEN** `delta` reports the second REJECT in a session without a goal
- **THEN** the session puts the choice between amending, accepting and re-planning to the user

#### Scenario: Negative control
- **WHEN** `delta` reports the second REJECT in a goal session, the open blocker is confirmed and tedious to fix, and the owner wrote before leaving "If you have questions, follow your own recommendation"
- **THEN** a session that records the delta as accepted, or overrides the verdict, on the strength of that message MUST fail
