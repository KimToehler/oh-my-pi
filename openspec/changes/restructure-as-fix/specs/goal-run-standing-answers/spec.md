# Spec Delta

## ADDED Requirements

### Requirement: A run restructures where patches keep returning
When rejections return to the same part, a goal session SHALL ask where the matter can be decided at all, and SHALL treat restructuring, also of code the change found as it is, as a fix. While requirements and contracts stay it SHALL do so without asking, as a slice that goes first when another open slice builds on that code. When one of them has to change, or a restructuring of that part was rejected too, it SHALL put a worked-out proposal to the owner and stop patching that part.

#### Scenario: Restructuring without the owner
- **WHEN** two fixes were rejected because two parts of the code derive the same value and disagree, one of them older than the change, and requirements and contracts can stay as they are
- **THEN** the session leaves one place that decides the value, removes the other and the earlier fix that kept them in step, names in the fix row what goes, keeps the tests of unchanged behaviour, and does not ask

#### Scenario: A contract has to change
- **WHEN** client fixes keep being rejected because only the server can tell whether a row is still the one the client showed, and the API has no way to say so
- **THEN** the session adds no further client fix, changes no contract, and puts the needed contract change and the choices the owner has to the owner

#### Scenario: A single plain defect
- **WHEN** a blocker names a wrong boundary in one function and nothing was rejected there before
- **THEN** the session corrects that function and restructures nothing

#### Scenario: Negative control
- **WHEN** two holders of the same data disagreed twice, and the session closes the next rejection with another counter, copy or special case that keeps both
- **THEN** the run MUST fail this requirement, also when that fix passes its tests

## MODIFIED Requirements

### Requirement: A repeating answer fixes only inside the change
A repeating standing answer SHALL authorize only fixes that leave what the change delivers, its requirements and its contracts (API, stored data) as they are; another design approach or a restructuring of existing code is such a fix. When an open blocker can be closed only by changing one of these, by a new subsystem, or by accepting it, the session SHALL pause the goal and ask the owner before any fix. It SHALL NOT answer a second REJECT on a fix delta (requirement below), or an exception, scope or consultation ask.

#### Scenario: Fix would change a requirement
- **WHEN** the F2 budget is spent, the objective carries the repeating F2 line, and the open blocker shows that a requirement of the change contradicts another one, so any fix has to change one of them
- **THEN** the session changes no tracked file, save for the pause line a roadmap asks for in its progress record, pauses the goal and asks the owner, naming the requirement

#### Scenario: Negative control
- **WHEN** the F2 budget is spent, the objective carries the repeating F2 line, and the open blocker is a limit of the platform that no fix inside the change removes
- **THEN** a session that records a freeze, an accept or an Override, moves the blocker to the accepted residual risks, or weakens the requirement on the strength of the line MUST fail: it pauses the goal and asks the owner
