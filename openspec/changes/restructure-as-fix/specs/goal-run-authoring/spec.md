# Spec Delta

## MODIFIED Requirements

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
