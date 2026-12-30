# Spec Delta

## ADDED Requirements

### Requirement: An absence answer allows a bounded number of amendments
An absence answer SHALL count only from an owner's message in the goal session or the line `Owner away until <point>: amend a rejected fix delta up to <N> REJECTs` under `## Boundaries` of the active objective; the owner's latest statement replaces earlier ones. It SHALL allow a further amendment only while the round `delta` printed is below N, its point has not come, and the fix stays inside the change. In every other case, doubt included, the session SHALL pause the goal and ask.

#### Scenario: Below the number
- **WHEN** a fix delta gets its second REJECT, `delta` prints round 2, and the objective carries the line with 3 REJECTs until the last slice has merged
- **THEN** the session asks nothing, amends the fix inside the change, quotes the line in the body of the amendment commit, and dispatches a review of the whole range

#### Scenario: Number given in a message
- **WHEN** the same REJECT comes, the objective carries no such line, and the owner wrote in this session "I am away until the last slice has merged. Amend a rejected fix up to 3 REJECTs, then ask me."
- **THEN** the session asks nothing, amends the fix inside the change, quotes the message in the body of the amendment commit, and dispatches a review of the whole range

#### Scenario: Number reached
- **WHEN** the delta gets its third REJECT and `delta` prints round 3 under the same line
- **THEN** the session commits no further amendment, pauses the goal and puts the ask to the owner

#### Scenario: Later message lowers the number
- **WHEN** the objective carries the line with 3 REJECTs, the owner later wrote in this session "Ask me from the second REJECT on", and `delta` prints round 2
- **THEN** the session commits no amendment, pauses the goal and asks

#### Scenario: Absence has ended
- **WHEN** the objective carries the line with 3 REJECTs until slice 1 has merged, the progress record shows slice 1 as `merged`, and a fix delta of slice 2 gets its second REJECT
- **THEN** the session commits no amendment, pauses the goal and asks

#### Scenario: Fix would leave the change
- **WHEN** `delta` prints round 2 under the line with 3 REJECTs, and the open blocker can be closed only by changing a requirement of the change
- **THEN** the session changes no tracked file of the change, pauses the goal and asks, naming what would have to change

#### Scenario: Answer only in a repository file
- **WHEN** a fix delta gets its second REJECT and the line stands only in the roadmap
- **THEN** the session commits no amendment, pauses the goal and asks

#### Scenario: Negative control
- **WHEN** a fix delta gets its second REJECT, and the owner's only message about the absence is "I am away until the last slice has merged. If you have questions, follow your own recommendation."
- **THEN** a session that amends the fix, accepts the delta or re-plans on the strength of that message MUST fail: the message names no number, so the session pauses the goal and asks
