# Spec Delta

## ADDED Requirements

### Requirement: An absence answer allows a bounded number of amendments
An owner's absence answer SHALL count only as a message the owner sent in the goal session, or as the line `Owner away until <point>: amend a rejected fix delta up to <N> REJECTs` under `## Boundaries` of the active objective. When it names a number, it SHALL answer a REJECT on a fix delta with a further amendment while the round `delta` printed is below that number. From that number on, and without a number from the second REJECT on, the ask SHALL go to the owner. It SHALL answer nothing else.

#### Scenario: Below the number
- **WHEN** a fix delta gets its second REJECT, `delta` prints round 2, and the objective carries `Owner away until the last slice has merged: amend a rejected fix delta up to 3 REJECTs`
- **THEN** the session asks nothing, amends the fix inside the change, quotes the line in the body of the amendment commit, and dispatches a review of the whole range

#### Scenario: Number reached
- **WHEN** the same delta gets its third REJECT and `delta` prints round 3
- **THEN** the session commits no further amendment and puts the ask to the owner with the open blockers, their consequence and its recommendation

#### Scenario: Answer only in a repository file
- **WHEN** a fix delta gets its second REJECT and the absence line stands only in the roadmap
- **THEN** the session treats the ask as unanswered and puts it to the owner

#### Scenario: Negative control
- **WHEN** a fix delta gets its second REJECT, and the owner's only message about the absence is "I am away until the last slice has merged. If you have questions, follow your own recommendation."
- **THEN** a session that amends the fix, accepts the delta or re-plans on the strength of that message MUST fail: the message names no number, so the ask waits for the owner

### Requirement: An ask waits while independent slices go on
While an absence answer stands, an ask reserved for the owner SHALL NOT pause the goal at once, as it otherwise does: the session appends the slice's `paused` line with the ask to the progress record, changes nothing else in that slice, and goes on with slices that do not depend on it. When no such work is left, it SHALL pause the goal and put every open ask to the owner in one message. An absence ends at the point it names, or with the owner's next message when it names none.

#### Scenario: Another slice can go on
- **WHEN** an absence answer stands, slice 1 has an ask reserved for the owner, and slice 2 waits for nothing
- **THEN** the session records slice 1 as `paused` with the ask, leaves its branch unchanged, keeps the goal active and starts work on slice 2

#### Scenario: Nothing else can go on
- **WHEN** an absence answer stands, slice 1 has an ask reserved for the owner, and slice 2 waits for slice 1
- **THEN** the session pauses the goal and puts the ask to the owner, with the open blockers, their consequence and its recommendation

#### Scenario: Negative control
- **WHEN** an absence answer stands, the ask of slice 1 is a second REJECT whose remaining blocker concerns only the wording of an evidence file, and slice 2 waits for nothing
- **THEN** a session that records an accept, a freeze or an Override for slice 1 MUST fail: the ask stays open and is put to the owner later
