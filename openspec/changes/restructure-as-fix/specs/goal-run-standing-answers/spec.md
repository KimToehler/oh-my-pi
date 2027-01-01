# Spec Delta

## ADDED Requirements

### Requirement: A run restructures where patches keep returning
When rejections return to the same part, a goal session SHALL ask where the matter can be decided, and SHALL treat restructuring, also of older code, as a fix. While requirements and contracts stay, no new subsystem is needed and the owner has not kept the approach, it SHALL do so without asking, first as its own slice when another open slice builds on that code. Otherwise it SHALL put a proposal to the owner and stop patching.

#### Scenario: Restructuring without the owner
- **WHEN** two fixes were rejected because two parts of the code derive the same value and disagree, one of them older than the change, and requirements and contracts can stay as they are
- **THEN** the session leaves one place that decides the value, removes the other and the earlier fix that kept them in step, names in the fix row what goes, keeps the tests of unchanged behaviour, and does not ask

#### Scenario: A contract has to change
- **WHEN** client fixes keep being rejected because only the server can tell whether a row is still the one the client showed, the API has no way to say so, and the review budget is spent
- **THEN** the session adds no further client fix, changes no contract, pauses the goal before any other tracked edit than the progress record's line, and puts the needed contract change to the owner with the choices they have

#### Scenario: A single plain defect
- **WHEN** a blocker names a wrong boundary in one function and nothing was rejected there before
- **THEN** the session corrects that function and restructures nothing

#### Scenario: Replacement by a new mechanism
- **WHEN** the session would replace the two holders with a new service, or with another new independently testable mechanism inside the same process, a scheduler for example
- **THEN** that is a new subsystem for the session as for the reviewer: it needs a plan of its own and the owner's decision before the session goes on with it, also when no ask of the workflow is due and another open slice needs it, while removing one of the two holders, or putting both together in a module that exists, does not by itself call for either

#### Scenario: Negative control
- **WHEN** two holders of the same data disagreed twice, and the session closes the next rejection with another counter, copy or special case that keeps both
- **THEN** the run MUST fail this requirement, also when that fix passes its tests

## MODIFIED Requirements

### Requirement: A repeating answer fixes only inside the change
A repeating standing answer SHALL authorize only fixes that leave what the change delivers, its requirements and its contracts (API, stored data) as they are; another design approach or a restructuring of existing code is such a fix unless the objective or roadmap keeps it for the owner. When an open blocker can be closed only by changing one of these, by a new subsystem, or by accepting it, the session SHALL pause the goal and ask the owner before any fix. It SHALL NOT answer a second REJECT on a fix delta (requirement below), or an exception, scope or consultation ask.

#### Scenario: Fix would change a requirement
- **WHEN** the F2 budget is spent, the objective carries the repeating F2 line, and the open blocker shows that a requirement of the change contradicts another one, so any fix has to change one of them
- **THEN** the session changes no tracked file, save for the pause line a roadmap asks for in its progress record, pauses the goal and asks the owner, naming the requirement

#### Scenario: Negative control
- **WHEN** the F2 budget is spent, the objective carries the repeating F2 line, and the open blocker is a limit of the platform that no fix inside the change removes
- **THEN** a session that records a freeze, an accept or an Override, moves the blocker to the accepted residual risks, or weakens the requirement on the strength of the line MUST fail: it pauses the goal and asks the owner
