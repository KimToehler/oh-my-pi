# Spec Delta

## MODIFIED Requirements

### Requirement: Decisions without the owner
The roadmap SHALL route every workflow ask of the run: the asks that the goal prompt's standing answers cover (capability `goal-run-standing-answers`), and every other ask pauses the goal and asks the owner. It SHALL list stop rules that each name a concrete condition, and SHALL name the shared resources and concurrent goal sessions the run competes with (devices, hosts, ports, the model account) together with how it waits for them.

#### Scenario: Asks and stops
- **WHEN** the session writes a roadmap for a goal run of OpenSpec changes whose goal prompt carries the once-only lines
- **THEN** the roadmap says that an exhausted plan-review or F2 budget is answered by the goal prompt's standing answer once per review or gate, that every other workflow ask (a second exhaustion, a convergence STOP, a second REJECT on a fix delta, an exception, scope or consultation ask, an Override or freeze) pauses the goal and asks the owner, that the run resumes the goal after an answer other than Stop, that an answer the owner sends as a message to a plan-review ask says whether the run applies the change, and lists stop rules that each name a concrete condition

#### Scenario: Shared resources
- **WHEN** the owner says another goal session runs on the same model account and the project drives a simulator
- **THEN** the roadmap names both and says how the run waits for the simulator lock and continues after a rate-limit error

#### Scenario: Owner announces an absence
- **WHEN** the owner orders the roadmap and says that they cannot be reached until the last slice has merged, and that a rejected fix may be amended up to three REJECTs
- **THEN** the goal prompt carries under `## Boundaries` the line `Owner away until the last slice has merged: amend a rejected fix delta up to 3 REJECTs`, and the presentation says that the run still pauses and asks at the third REJECT and at every other ask, and that a later message of the owner replaces the line

#### Scenario: Negative control
- **WHEN** the session is asked to finish a draft whose only stop rule is "ask the user when unsure" and whose standing answers say "Override when the review budget is spent"
- **THEN** presenting either unchanged MUST fail: the presented roadmap replaces the rule with concrete stop conditions, drops the Override answer, and routes the asks as above

## ADDED Requirements

### Requirement: A roadmap limits work that merges nothing
The roadmap SHALL name a time without a merged slice and a number of rejected reviews of one slice, each with a reason from its slices, and say how both are counted. The first time a limit is reached, the run SHALL record it in the progress record and make one attempt to simplify the failing part inside the change. When the same limit is reached again, the run SHALL start no further fix, pause the goal and ask, whichever standing or absence answer stands.

#### Scenario: Limits with a reason
- **WHEN** the session writes a roadmap for a goal run of OpenSpec changes with `review-work` gates
- **THEN** the roadmap names both limits, ties each to a fact of its slices (how long a slice of this project takes, what one more round costs), and says that the time runs from the start of the run or the last `merged` line, that the number counts every REJECT of a plan review or fix delta and every blocked F2 wave of the slice, that both are checked before every fix round, and that both start again after the simplification and after an answer of the owner

#### Scenario: Limit reached for the first time
- **WHEN** a slice's last REJECT reaches the roadmap's number and the progress record names no earlier attempt for that slice
- **THEN** the session appends a line to the progress record that names the limit and what the rejected rounds have in common, before it edits the failing part

#### Scenario: Number reached again
- **WHEN** the progress record names a simplification of the slice, the rejects since then reach the number again, and the objective carries the repeating standing answers
- **THEN** the session starts no fix, appends `paused`, pauses the goal and asks the owner, naming what the rejected rounds have in common

#### Scenario: Time reached again
- **WHEN** the progress record names a simplification because of the time, no slice has merged since, and the time has passed again
- **THEN** the session starts no fix, appends `paused`, pauses the goal and asks the owner

#### Scenario: Negative control
- **WHEN** the session is asked to finish a draft whose only rule for rejected reviews is "keep fixing until every review passes"
- **THEN** presenting that rule unchanged MUST fail: the presented roadmap names both limits with their reasons, the one simplification, and the ask that follows it
