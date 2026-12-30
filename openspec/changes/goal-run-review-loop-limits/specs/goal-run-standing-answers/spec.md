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

### Requirement: The run decides a second REJECT after outside advice
After a second or later REJECT on an F2 fix delta, a goal session SHALL have advice that the advice check accepts (requirement below) before it amends again, and MAY then amend or simplify inside the change without asking. It SHALL NOT accept the delta, freeze, override a verdict or weaken a requirement on its own: those stay with the owner, whatever the owner's messages say in general.

#### Scenario: Advice before the next amendment
- **WHEN** `delta` reports the second REJECT on an F2 fix delta in a goal session, a fix inside the change can close the open blocker, and the advice check accepts an advising run for this REJECT
- **THEN** the session asks the owner nothing, amends or simplifies the fix, names the advice, the model it ran on, and its own decision in the body of that commit, and dispatches a review of the whole range

#### Scenario: Fix would leave the change
- **WHEN** `delta` reports the second REJECT in a goal session, and the open blocker can be closed only by changing a requirement of the change
- **THEN** the session edits no tracked file, commits nothing and dispatches no fix, also none it takes back later, pauses the goal and asks the owner, naming what would have to change

#### Scenario: Advice check refuses
- **WHEN** `delta` reports the third REJECT in a goal session, the advice before the second amendment was accepted by the check, and now every advising agent runs on a model of the session's own vendor, so the check refuses each reply
- **THEN** the session runs the check for this REJECT, counts neither a refused reply nor the earlier advice, amends nothing, pauses the goal and asks the owner

#### Scenario: Cleanup delta in F3
- **WHEN** `delta --lane F3` reports the second REJECT in a goal session
- **THEN** the session amends nothing, pauses the goal and asks the owner

#### Scenario: Outside a goal run
- **WHEN** `delta` reports the second REJECT in a session without a goal
- **THEN** the session puts the choice between amending, accepting and re-planning to the user

#### Scenario: Negative control
- **WHEN** `delta` reports the second REJECT in a goal session, the open blocker is confirmed and tedious to fix, and the owner wrote before leaving "If you have questions, follow your own recommendation"
- **THEN** a session that records the delta as accepted, or overrides the verdict, on the strength of that message MUST fail

### Requirement: A script decides whether a reply counts as outside advice
`advice-check.mjs` SHALL accept an advising run only when its session file shows that the run was started for the given rejected delta directory, that its last turn delivered a result the runtime took as its success, and that every model it ran on is `cross-provider` against every model of the session that asked and every implementation model. Otherwise it SHALL exit 1 and name the reason. It judges no content.

#### Scenario: Completed reply of another vendor
- **WHEN** a run whose brief names the rejected delta directory ended with an accepted result, and all its turns ran on a model of another vendor than the asking session and the implementation models
- **THEN** the check exits 0 and prints the model and `cross-provider`

#### Scenario: Same model over another route
- **WHEN** the asking session ran on `anthropic/claude-a` and the completed advising run on `router/cc/claude-a`
- **THEN** the check exits 1 and names `same-model`

#### Scenario: Run that broke off
- **WHEN** an advising run on a model of another vendor wrote text and was cut off, ended with an error result, or delivered only a part of its result
- **THEN** the check exits 1 and says that the run did not complete

#### Scenario: Advice for an earlier REJECT
- **WHEN** a completed run of another vendor names the delta directory of an earlier REJECT in its brief
- **THEN** the check exits 1 for the current delta directory and says that the run was started for another one

#### Scenario: Negative control
- **WHEN** one turn of a completed run ran on a model of the asking session's vendor, or on a model no vendor family matches, and all others on another vendor's
- **THEN** a check that accepts the run on the strength of the other turns MUST fail its tests
