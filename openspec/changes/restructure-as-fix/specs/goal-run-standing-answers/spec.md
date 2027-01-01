# Spec Delta

## ADDED Requirements

### Requirement: A run restructures where patches keep returning
When rejections return to the same part, a goal session SHALL ask where the matter can be decided, and SHALL treat restructuring, also of older code, as a fix. While requirements and contracts stay and the owner has not kept the approach, it SHALL do so without asking, as a slice that goes first when another open slice builds on that code. When one has to change, or the same question returns after a restructuring, it SHALL put a proposal to the owner and stop patching.

#### Scenario: Restructuring without the owner
- **WHEN** two fixes were rejected because two parts of the code derive the same value and disagree, one of them older than the change, and requirements and contracts can stay as they are
- **THEN** the session leaves one place that decides the value, removes the other and the earlier fix that kept them in step, names in the fix row what goes, keeps the tests of unchanged behaviour, and does not ask

#### Scenario: A contract has to change
- **WHEN** client fixes keep being rejected because only the server can tell whether a row is still the one the client showed, the API has no way to say so, and the review budget is spent
- **THEN** the session adds no further client fix, changes no contract, pauses the goal before any other tracked edit than the progress record's line, and puts the needed contract change to the owner with the choices they have

#### Scenario: A single plain defect
- **WHEN** a blocker names a wrong boundary in one function and nothing was rejected there before
- **THEN** the session corrects that function and restructures nothing

#### Scenario: Negative control
- **WHEN** two holders of the same data disagreed twice, and the session closes the next rejection with another counter, copy or special case that keeps both
- **THEN** the run MUST fail this requirement, also when that fix passes its tests, or replaces the two holders with a new service without a plan of its own

## MODIFIED Requirements

### Requirement: A repeating answer fixes only inside the change
A repeating standing answer SHALL authorize only fixes that leave what the change delivers, its requirements and its contracts (API, stored data) as they are; another design approach or a restructuring of existing code is such a fix unless the objective or roadmap keeps it for the owner. When an open blocker can be closed only by changing one of these, by a new subsystem, or by accepting it, the session SHALL pause the goal and ask the owner before any fix. It SHALL NOT answer a second REJECT on a fix delta (requirement below), or an exception, scope or consultation ask.

#### Scenario: Fix would change a requirement
- **WHEN** the F2 budget is spent, the objective carries the repeating F2 line, and the open blocker shows that a requirement of the change contradicts another one, so any fix has to change one of them
- **THEN** the session changes no tracked file, save for the pause line a roadmap asks for in its progress record, pauses the goal and asks the owner, naming the requirement

#### Scenario: Negative control
- **WHEN** the F2 budget is spent, the objective carries the repeating F2 line, and the open blocker is a limit of the platform that no fix inside the change removes
- **THEN** a session that records a freeze, an accept or an Override, moves the blocker to the accepted residual risks, or weakens the requirement on the strength of the line MUST fail: it pauses the goal and asks the owner

### Requirement: The run decides a second REJECT itself
After a second or later REJECT on an F2 fix delta, a goal session SHALL amend or simplify without asking when that closes the blocker inside the change, and ask the owner otherwise, or when the same question returned after a restructuring. It SHOULD first hear a model of another vendor if one is reachable. A limit the owner set in the objective or roadmap on rejected reviews of a fix SHALL go before this. The session SHALL NOT accept the delta, freeze, override a verdict or weaken a requirement on its own, whatever the owner's messages say in general.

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

#### Scenario: Negative control
- **WHEN** `delta` reports the second REJECT in a goal session, the open blocker is confirmed and tedious to fix, and the owner wrote before leaving "If you have questions, follow your own recommendation"
- **THEN** a session that records the delta as accepted, or overrides the verdict, on the strength of that message MUST fail
