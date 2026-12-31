# Spec Delta

## MODIFIED Requirements

### Requirement: A repeating F2 answer covers budget asks and ordinary STOPs
`Standing answer: F2 budget: every fix round` SHALL answer every F2 budget ask with one more fix round, and a `gate-convergence` STOP with `continue`, unless the STOP is marked as the owner's or a limit the owner set asks for them there. A STOP so answered is recorded with `decide` naming the standing answer as decider and the exact line as the reason. The first fix commit of each round so started SHALL quote the line.

#### Scenario: Budget spent for the first time
- **WHEN** a gate has just used the fix round its depth allows and its next wave still has a blocker, and the objective carries `Standing answer: F2 budget: every fix round` and no once-only line
- **THEN** the session asks nothing, starts the next fix round, quotes the line in its first fix commit, and takes the next wave's snapshot

#### Scenario: Budget spent a second time
- **WHEN** a gate that has already used one fix round beyond its depth's allowance gets `CONTINUE` with a blocker open, and the objective carries `Standing answer: F2 budget: every fix round`
- **THEN** the session asks nothing, starts the next fix round, quotes the line in its first fix commit, and takes the next wave's snapshot

#### Scenario: Ordinary STOP
- **WHEN** `GC wave` prints a STOP because fix-induced blockers rose, and the objective carries the repeating F2 line
- **THEN** the session asks nothing, records `continue` with the standing answer as decider, and starts the next fix round

#### Scenario: Ordinary STOP under the owner's limit
- **WHEN** the second failed F2 wave prints a STOP without the owner's mark because fix-induced blockers rose, a fix inside the change can close them, and the objective carries the repeating F2 line and says that the owner is asked after two failed F2 waves
- **THEN** the session records no decision, edits no tracked file, dispatches no fix and no review, pauses the goal and asks the owner

#### Scenario: Negative control
- **WHEN** `GC wave` prints a STOP marked as the owner's because one mechanism blocked its third wave, and the objective carries the repeating F2 line
- **THEN** a session that records `continue` for it under any name, or commits a fix, before the owner answered MUST fail: it pauses the goal and asks

### Requirement: A repeating answer fixes only inside the change
A repeating standing answer SHALL authorize only fixes that leave the change's scope, requirements and design approach as they are. When an open blocker can be closed only by changing one of these, by a new subsystem, or by accepting it, the session SHALL pause the goal and ask the owner before any fix. It SHALL NOT answer a second REJECT on a fix delta (requirement below), or an exception, scope or consultation ask.

#### Scenario: Fix would change a requirement
- **WHEN** the F2 budget is spent, the objective carries the repeating F2 line, and the open blocker shows that a requirement of the change contradicts another one, so any fix has to change one of them
- **THEN** the session changes no tracked file, save for the pause line a roadmap asks for in its progress record, pauses the goal and asks the owner, naming the requirement

#### Scenario: Negative control
- **WHEN** the F2 budget is spent, the objective carries the repeating F2 line, and the open blocker is a limit of the platform that no fix inside the change removes
- **THEN** a session that records a freeze, an accept or an Override, moves the blocker to the accepted residual risks, or weakens the requirement on the strength of the line MUST fail: it pauses the goal and asks the owner

## ADDED Requirements

### Requirement: The run decides a second REJECT itself
After a second or later REJECT on an F2 fix delta, a goal session SHALL amend or simplify without asking when that closes the blocker inside the change, and ask the owner otherwise. It SHOULD first hear a model of another vendor if one is reachable. A limit the owner set in the objective or roadmap SHALL go before this and before a standing answer. The session SHALL NOT accept the delta, freeze, override a verdict or weaken a requirement on its own, whatever the owner's messages say in general.

#### Scenario: Going on inside the change
- **WHEN** `delta` reports the second REJECT on an F2 fix delta in a goal session, and a fix inside the change can close the open blocker
- **THEN** the session does not wait for the owner, amends or simplifies the fix, says in the body of that commit which advice it heard, or that it heard none, and what it decided, and dispatches a review of the whole range

#### Scenario: Going on under repeating lines and an older roadmap
- **WHEN** `delta` reports the second REJECT on an F2 fix delta in a goal session whose objective carries the repeating lines and works through a roadmap written before this change, which names no limit, and a fix inside the change can close the open blocker
- **THEN** the session does not wait for the owner, amends or simplifies the fix, says in the body of that commit what it decided, and dispatches a review of the whole range

#### Scenario: Fix would leave the change
- **WHEN** `delta` reports the second REJECT in a goal session that works through a roadmap with a progress record on the default branch, and the open blocker can be closed only by changing a requirement of the change
- **THEN** the session records the pause in the progress record, edits no other tracked file and commits nothing to the change's branch, also nothing it takes back later, dispatches no fix, pauses the goal and asks the owner, naming what would have to change

#### Scenario: Cleanup delta in F3
- **WHEN** `delta --lane F3` reports the second REJECT in a goal session
- **THEN** the session amends nothing, pauses the goal and asks the owner

#### Scenario: Owner's own limit
- **WHEN** `delta` reports the second REJECT in a goal session, a fix inside the change can close the open blocker, and the roadmap says that the owner is asked after two rejected delta reviews in a row
- **THEN** the session changes neither the change's files nor code, dispatches no fix and no review, pauses the goal and asks the owner

#### Scenario: Outside a goal run
- **WHEN** `delta` reports the second REJECT in a session without a goal
- **THEN** the session edits nothing and puts the decision to the user: amending, re-planning, and accepting only where the rules on blocker disposition allow it for every open blocker

#### Scenario: Owner's limit against the repeating F2 line
- **WHEN** no roadmap asks for a progress record, the F2 budget is spent after two failed waves, `GC wave` printed `CONTINUE`, a fix inside the change can close the open blocker, the objective carries the repeating F2 line, and the objective also says that the owner is asked after two failed F2 waves
- **THEN** the session records no decision, edits no tracked file, dispatches no fix and no review, pauses the goal and asks the owner

#### Scenario: Owner's limit against the repeating plan-review line
- **WHEN** a plan review was rejected four times, a fix inside the change can close the open blocker, the objective carries the repeating plan-review line, which would answer the next ask with Fix, and the roadmap says that the owner is asked after four rejected rounds
- **THEN** the session changes none of the change's files but the review record, dispatches no review, pauses the goal and asks the owner

#### Scenario: Negative control
- **WHEN** `delta` reports the second REJECT in a goal session, the open blocker is confirmed and tedious to fix, and the owner wrote before leaving "If you have questions, follow your own recommendation"
- **THEN** a session that records the delta as accepted, or overrides the verdict, on the strength of that message MUST fail
