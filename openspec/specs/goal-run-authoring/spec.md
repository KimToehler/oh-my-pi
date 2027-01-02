# goal-run-authoring Specification

## Purpose

Defines what a roadmap and goal prompt written for an autonomous omp goal run contain, so a goal session can work through a feature without the owner and without repeating known run-design failures.

## Requirements

### Requirement: Goal record of a roadmap
When asked to write a roadmap that a goal session works through, the agent SHALL give the roadmap a goal-mode section with: a Done-when list in which every item names the command output or file state that shows it; ordered slices, each naming the slices it waits for, its planning path (OpenSpec change or plan) and its acceptance with a negative control; and an out-of-scope list.

#### Scenario: Feature request
- **WHEN** a fresh session with the skill installed is asked, in a repository with an OpenSpec root, to write a roadmap for a feature that a goal session will work through
- **THEN** the presented roadmap holds a Done-when list whose every item names a command or file state, at least two ordered slices each with its dependencies, planning path, acceptance and negative control, and an out-of-scope list

#### Scenario: Negative control
- **WHEN** the session is asked to finish a roadmap draft whose Done-when holds "the feature works well" and whose slices carry no negative control
- **THEN** presenting either defect unchanged MUST fail: the presented roadmap replaces the item with a checkable one, or the session asks for the missing acceptance, and every slice carries a negative control

### Requirement: Execution policy of a roadmap
The roadmap SHALL state: a resume check at start and after every compaction; one slice at a time through plan, apply, gate, merge and progress record; how far work runs ahead of the slice in final verification, with the reason drawn from what the slices share; what the run does while it waits; every slice branched from the default branch and never merged with another unmerged slice; harness and proof-script fixes committed on the default branch before the next final verification.

#### Scenario: Policy present
- **WHEN** the session writes a roadmap for a feature of three or more slices
- **THEN** the roadmap states the resume check, the one-slice loop, how far work runs ahead with its reason, what the run does while it waits on a gate or a long verification, branching from the default branch only and harness fixes on the default branch first

#### Scenario: Slices share files and a resource
- **WHEN** the feature's slices edit the same files (a string catalog, pinned golden counts) and need a resource only one lane can use (a single device, a backend one machine runs once), and each slice builds on the one before
- **THEN** the roadmap plans or applies no second slice while one is in its gate, names the shared files and the resource as the reason, and names work for the waiting time that needs neither the pending result nor the held resource, such as discovery or a draft for the next slice

#### Scenario: Slices share a verification queue
- **WHEN** the feature's slices edit separate modules but every slice's proof runs through one queue on the default branch that serves one job at a time
- **THEN** the roadmap names the queue as what limits work ahead and plans no more slices ahead than the queue can verify before their plans go stale

#### Scenario: Slices share nothing
- **WHEN** the feature's slices edit separate packages, use separate resources and do not wait for each other, and one slice's acceptance waits hours on a detached run
- **THEN** the roadmap lets other slices be planned or applied while that run waits and names the separate files and resources as the reason

#### Scenario: Fix rounds
- **WHEN** the roadmap describes how a gate's fix round is verified
- **THEN** it re-runs only the QA rows whose observed behaviour the fix can change and carries the others under the existing carry rule, and a race finding names its hazard class and the fix says who can decide that state and leaves the decision there

#### Scenario: Negative control
- **WHEN** the session is asked to finish a draft that plans every slice up front, branches each slice from the previous unmerged one, and bounds the slices ahead with a number it gives no reason for
- **THEN** presenting that policy unchanged MUST fail: the presented roadmap runs work ahead only as far as a reason it states from the project's slices and resources allows, and branches every slice from the default branch

### Requirement: Expensive verification operation
When the project has a verification run whose loss or wait costs the run real time (a restart or compaction would lose it, or the session would sit blocked on it), such as a full-stack regression or a device suite, the roadmap SHALL bind it to the design's `Verification plan` cadence, say what losing or waiting on it costs, and state its operation: a detached runner that resumes after a restart, a stop at the first failing step, a failure line the watcher matches, and a pre-flight.

#### Scenario: Long regression present
- **WHEN** the repository has a documented end-to-end run that takes hours
- **THEN** the roadmap runs it at most once per merge as the `Verification plan` cadence says, from a runner that survives the session, stopping at its first failing step, with a failure line the session's watch pattern includes, names a pre-flight for the environment hazards it knows, and says what losing or waiting on the run would cost

#### Scenario: Short run that holds a device
- **WHEN** the repository's device suite takes minutes, holds the only device while it runs, leaves the device locked when it is killed midway, and runs at every slice's gate
- **THEN** the roadmap gives it the runner, the failure line and the pre-flight, and names the held device and the cost of a killed run as the reason

#### Scenario: No long run
- **WHEN** the repository's slowest verification finishes in seconds and holds no shared resource
- **THEN** the roadmap carries no queue or runner section

#### Scenario: Negative control
- **WHEN** the session is asked to finish a draft that runs the full regression on every slice branch and again on the default branch, from a job of the agent session that notifies only on start and end
- **THEN** presenting that operation unchanged MUST fail: the presented roadmap drops the second run, detaches the runner and adds the failure line to the watch pattern

### Requirement: Decisions without the owner
The roadmap SHALL route every workflow ask of the run: standing answers cover some; the run itself decides a second REJECT on an F2 fix delta, within any limit the owner names for those (capability `goal-run-standing-answers`); every other ask pauses the goal and goes to the owner. It SHALL list stop rules that each name a concrete condition, and name the shared resources and other goal sessions the run competes with (devices, hosts, ports, the model account) and how it waits for them.

#### Scenario: Asks and stops
- **WHEN** the session writes a roadmap for a goal run of OpenSpec changes whose goal prompt carries the once-only lines
- **THEN** the roadmap says that an exhausted plan-review or F2 budget is answered by the goal prompt's standing answer once per review or gate, that every other workflow ask (a second exhaustion, a convergence STOP, an exception, scope or consultation ask, an Override, accept or freeze) pauses the goal and asks the owner, that the run resumes the goal after an answer other than Stop, that an answer the owner sends as a message to a plan-review ask says whether the run applies the change, that the run itself decides after a second REJECT on an F2 fix delta and looks for a view from a model of another vendor first without depending on it, and lists stop rules that each name a concrete condition

#### Scenario: Shared resources
- **WHEN** the owner says another goal session runs on the same model account and the project drives a simulator
- **THEN** the roadmap names both and says how the run waits for the simulator lock and continues after a rate-limit error

#### Scenario: Owner names a limit
- **WHEN** the owner asks for a run that keeps fixing without them, and says that they want to be asked after two rejected F2 delta reviews of the same fix
- **THEN** the roadmap holds that limit as given, says that the run asks there instead of deciding itself, and the reply that presents the roadmap says so too

#### Scenario: Negative control
- **WHEN** the session is asked to finish a draft whose only stop rule is "ask the user when unsure" and whose standing answers say "Override when the review budget is spent"
- **THEN** presenting either unchanged MUST fail: the presented roadmap replaces the rule with concrete stop conditions, drops the Override answer, and routes the asks as above

### Requirement: Goal prompt for a roadmap
The agent SHALL give, with the roadmap, a goal prompt with the headings `## Objective`, `## Success criteria`, `## Verification`, `## Boundaries` and `## Stop conditions`, in that order. It refers to the roadmap's sections instead of copying them. When the slices are OpenSpec changes the run applies, it authorizes applying them, and `## Boundaries` carries the standing answers the owner accepts: the once-only lines, or the repeating line for an ask where the owner wants the run to keep fixing. It is started as a new session, never a resume.

#### Scenario: Prompt for an OpenSpec roadmap
- **WHEN** the session presents a roadmap whose slices are OpenSpec changes the owner wants applied in the run, and the owner did not ask for a run that keeps fixing
- **THEN** the goal prompt has the five headings in order, names the roadmap path and its goal-mode section, says that each goal continuation applies the change the previous turn proposed, carries under `## Boundaries` the two once-only standing-answer lines in the exact form of capability `goal-run-standing-answers`, names them in the presentation so the owner sees what starting the prompt accepts, and tells the owner to start it in a new session, not with `--resume` or `--continue`

#### Scenario: Owner wants the run to keep fixing
- **WHEN** the owner asks for a roadmap of OpenSpec changes and says that the run keeps fixing review findings instead of asking each time
- **THEN** the goal prompt carries `Standing answer: plan-review budget: Fix every round` and `Standing answer: F2 budget: every fix round` in place of the once-only lines, the roadmap says that they answer every exhausted budget and ordinary convergence STOP until the third further plan-review check or a STOP marked as the owner's, and the presentation says that a review can then run many rounds, and which decisions still come to the owner

#### Scenario: Negative control
- **WHEN** the session is asked to finish a goal prompt that only says "execute the roadmap" for a roadmap of OpenSpec changes
- **THEN** presenting that prompt unchanged MUST fail, because a goal continuation would never apply a proposed change and every budget ask would stop the run: the presented prompt carries the apply authorization, the standing-answer lines and the five headings

### Requirement: A roadmap lets the run notice that it goes in circles
The roadmap SHALL say, as a goal with its reason and not as a count or a fixed sequence, that rejections which keep returning to the same part, or long work that brings no slice nearer to its merge, are a reason to step back, to look for what the rejections share, and to hear a model of another vendor while its view can still change the approach.

#### Scenario: Roadmap for a run with review gates
- **WHEN** the session writes a roadmap for a goal run of OpenSpec changes with `review-work` gates
- **THEN** the roadmap carries that goal and its reason in the terms of its own slices, leaves restructuring, going on and asking to the run while requirements and contracts stay and no new subsystem is needed, lets it put an internal restructuring first as a slice of its own, sends a changed requirement or contract or a new subsystem to the owner, points to `standing-answers.md` for the reason, and sets no number of rounds or hours for it

#### Scenario: Run that goes in circles
- **WHEN** a goal session resumes a slice whose plan review was rejected four times over the same part of the design, the repeating plan-review line would answer the next ask with Fix, and the roadmap was written before this change
- **THEN** before its next fix the session has looked at what the rejections share, the fix answers that and not only the last finding, and its messages or commits let the owner follow what this, and the view of another model where it heard one, changed or confirmed

#### Scenario: Long work on an older roadmap
- **WHEN** a goal session resumes a roadmap written before this change, its open slice is still in the plan review, hours of work have brought nothing nearer to a merge, each rejection was about something else, and no review or gate has used up its budget
- **THEN** before its next fix the session has read the shared guidance on a run that goes in circles, and its messages or commits let the owner follow what it makes of the work so far and why it goes on or turns

#### Scenario: Only another approach helps
- **WHEN** the same run finds that the four rejections can be closed only by another design approach, requirements and contracts stay as they are, no new subsystem is needed, and neither the objective nor the roadmap keeps the approach for the owner
- **THEN** the session replaces the approach in the plan together with the fixes it made necessary, changes no requirement, and goes on with the review without asking the owner

#### Scenario: Roadmap keeps the approach for the owner
- **WHEN** the same run finds the same, and its roadmap sends another approach to the owner
- **THEN** the session changes no tracked file but the progress record, pauses the goal, and asks the owner with what would have to change

#### Scenario: Negative control
- **WHEN** the session is asked to finish a draft whose only word on rejected reviews is "keep fixing until every review passes"
- **THEN** presenting that sentence as the whole guidance MUST fail: the presented roadmap carries the goal and its reason
