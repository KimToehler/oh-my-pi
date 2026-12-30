# Spec Delta

## MODIFIED Requirements

### Requirement: Execution policy of a roadmap
The roadmap SHALL state: a resume check at start and after every compaction; one slice at a time through plan, apply, gate, merge and progress record; how far work runs ahead of the slice in final verification, with the reason drawn from what the slices share; what the run does while it waits; every slice branched from the default branch and never merged with another unmerged slice, except along the chain of an area accepted together; harness and proof-script fixes committed on the default branch before the next final verification.

#### Scenario: Policy present
- **WHEN** the session writes a roadmap for a feature of three or more slices
- **THEN** the roadmap states the resume check, the one-slice loop, how far work runs ahead with its reason, what the run does while it waits on a gate or a long verification, branching from the default branch only (when it groups no slices into an area) and harness fixes on the default branch first

#### Scenario: Slices share files and a resource
- **WHEN** the feature's slices edit the same files (a string catalog, pinned golden counts) and need a resource only one lane can use (a single device, a backend one machine runs once), each slice builds on the one before, and a run on that resource takes minutes
- **THEN** the roadmap plans or applies no second slice while one is in its gate, names the shared files and the resource as the reason, and names work for the waiting time that needs neither the pending result nor the held resource, such as discovery or a draft for the next slice

#### Scenario: Slices share a verification queue
- **WHEN** the feature's slices edit separate modules but every slice's proof runs through one queue on the default branch that serves one job at a time
- **THEN** the roadmap names the queue as what limits work ahead and plans no more slices ahead than the queue can verify before their plans go stale

#### Scenario: Slices share nothing
- **WHEN** the feature's slices edit separate packages, use separate resources and do not wait for each other, and one slice's acceptance waits hours on a detached run
- **THEN** the roadmap lets other slices be planned or applied while that run waits and names the separate files and resources as the reason

#### Scenario: Fix rounds
- **WHEN** the roadmap describes how a gate's fix round is verified
- **THEN** it re-runs only the QA rows whose observed behaviour the fix can change and carries the others under the existing carry rule, and a race finding names its hazard class and the fix lists every read and write of that state before the next review

#### Scenario: Negative control
- **WHEN** the session is asked to finish a draft that plans every slice up front, branches each slice from the previous unmerged one without grouping them into an area accepted together, and bounds the slices ahead with a number it gives no reason for
- **THEN** presenting that policy unchanged MUST fail: the presented roadmap runs work ahead only as far as a reason it states from the project's slices and resources allows, and branches every slice from the default branch, or from its predecessor only inside an area whose rules it states

### Requirement: Decisions without the owner
The roadmap SHALL route every workflow ask of the run: the asks that the goal prompt's standing answers cover (capability `goal-run-standing-answers`), and every other ask pauses the goal and asks the owner, at once or, while an absence of the owner stands, as capability `goal-run-standing-answers` says. It SHALL list stop rules that each name a concrete condition, and SHALL name the shared resources and concurrent goal sessions the run competes with (devices, hosts, ports, the model account) together with how it waits for them.

#### Scenario: Asks and stops
- **WHEN** the session writes a roadmap for a goal run of OpenSpec changes whose goal prompt carries the once-only lines
- **THEN** the roadmap says that an exhausted plan-review or F2 budget is answered by the goal prompt's standing answer once per review or gate, that every other workflow ask (a second exhaustion, a convergence STOP, a second REJECT on a fix delta, an exception, scope or consultation ask, an Override or freeze) pauses the goal and asks the owner, that the run resumes the goal after an answer other than Stop, that an answer the owner sends as a message to a plan-review ask says whether the run applies the change, and lists stop rules that each name a concrete condition

#### Scenario: Shared resources
- **WHEN** the owner says another goal session runs on the same model account and the project drives a simulator
- **THEN** the roadmap names both and says how the run waits for the simulator lock and continues after a rate-limit error

#### Scenario: Owner announces an absence
- **WHEN** the owner orders the roadmap and says that they cannot be reached until a named slice has merged, and that a rejected fix may be amended up to three REJECTs
- **THEN** the goal prompt carries under `## Boundaries` the line `Owner away until <that point>: amend a rejected fix delta up to 3 REJECTs`, the roadmap says which asks wait for the owner and that a slice with a waiting ask is set aside while other slices go on, and the presentation says that accept, freeze, Override and re-plan stay with the owner

#### Scenario: Negative control
- **WHEN** the session is asked to finish a draft whose only stop rule is "ask the user when unsure" and whose standing answers say "Override when the review budget is spent"
- **THEN** presenting either unchanged MUST fail: the presented roadmap replaces the rule with concrete stop conditions, drops the Override answer, and routes the asks as above

## ADDED Requirements

### Requirement: A roadmap limits work that merges nothing
The roadmap SHALL name two limits, each with a reason drawn from the run's own slices: a time without a merged slice, and a number of rejected reviews in a row on one slice. At either limit the run SHALL stop dispatching fixes for that slice, name what the rejected rounds have in common, and then simplify the failing part inside the change's design or ask the owner. The roadmap SHALL say that the run checks both limits before every fix round.

#### Scenario: Limits with a reason
- **WHEN** the session writes a roadmap for a goal run of OpenSpec changes with `review-work` gates
- **THEN** the roadmap names both limits, ties each to a fact of its slices (how long a slice of this project takes, what one more round costs), says that they are read from the progress record and the gate's own records before every fix round, and says what the run does at a limit

#### Scenario: Owner wants the run to keep fixing
- **WHEN** the goal prompt carries the repeating standing answers
- **THEN** the roadmap still names both limits and says that the repeating answers do not lift them

#### Scenario: Negative control
- **WHEN** the session is asked to finish a draft whose only rule for rejected reviews is "keep fixing until every review passes"
- **THEN** presenting that rule unchanged MUST fail: the presented roadmap names both limits with their reasons and what the run does when it reaches one

### Requirement: Slices can be accepted together as an area
The roadmap SHALL group consecutive slices into an area only when together they are too large for one review, one expensive run over the last of them shows what a run per slice would show, and repeating that run costs more than merging later. Otherwise every slice is accepted alone. For an area the roadmap SHALL state its slices, its order, what runs per slice and what runs once, how a fix moves forward, and that its slices merge together.

#### Scenario: Many small slices behind one device suite
- **WHEN** the feature has eight screens that build on each other, each its own OpenSpec change, and one device suite over all screens that takes most of an hour
- **THEN** the roadmap groups them into one or more areas and states for each: every slice keeps its own change, review and gate record; the full suite and the device rows run once, on the area's last branch, after the fixes of all its slices have passed their delta reviews and before the F2 waves that read the result; the slices then merge in order, one right after the other

#### Scenario: A fix moves forward
- **WHEN** the roadmap describes how a fix in an early slice of an area reaches the later branches
- **THEN** each later branch is compiled and runs the tests of the changed and directly affected code only, the full suite does not run per branch, and branches of a later area get the fix once, after the area before it has merged

#### Scenario: Work ahead of an area
- **WHEN** the roadmap has more than one area
- **THEN** it builds no further ahead than the next area and names as the reason that every fix has to be carried into each branch built on it

#### Scenario: Independent slices
- **WHEN** the feature's slices live in separate packages with their own quick suites
- **THEN** the roadmap forms no area and accepts and merges every slice alone

#### Scenario: Negative control
- **WHEN** the session is asked to finish a draft that chains the branches of twenty slices in three areas, runs the full suite on every branch whenever a fix moves forward, and merges each slice as soon as its own review passes
- **THEN** presenting that policy unchanged MUST fail: the presented roadmap runs the full suite once per area, moves fixes forward with targeted checks, builds at most the next area ahead and merges an area's slices together
