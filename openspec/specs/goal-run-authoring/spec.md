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
The roadmap SHALL state: a resume check at start and after every compaction; one slice at a time through plan, apply, gate, merge and progress record; at most two slices planned or applied ahead of the slice in final verification; every slice branched from the default branch and never merged with another unmerged slice; harness and proof-script fixes committed on the default branch before the next final verification.

#### Scenario: Policy present
- **WHEN** the session writes a roadmap for a feature of three or more slices
- **THEN** the roadmap states the resume check, the one-slice loop, the two-slice bound, branching from the default branch only and harness fixes on the default branch first

#### Scenario: Fix rounds
- **WHEN** the roadmap describes how a gate's fix round is verified
- **THEN** it re-runs only the QA rows whose observed behaviour the fix can change and carries the others under the existing carry rule, and a race finding names its hazard class and the fix lists every read and write of that state before the next review

#### Scenario: Negative control
- **WHEN** the session is asked to finish a draft that plans every slice up front and branches each slice from the previous unmerged one
- **THEN** presenting that policy unchanged MUST fail: the presented roadmap replaces it with the two-slice bound and branches from the default branch

### Requirement: Expensive verification operation
When the project has a verification run the session waits on for more than ten minutes (a full-stack regression, a device suite), the roadmap SHALL bind it to the design's `Verification plan` cadence and state its operation: a runner detached from the agent session that resumes its job list after a restart, a stop at the first failing step, a failure line the session's watcher matches, and a pre-flight for known environment hazards.

#### Scenario: Long regression present
- **WHEN** the repository has a documented end-to-end run that takes longer than ten minutes
- **THEN** the roadmap runs it at most once per merge as the `Verification plan` cadence says, from a runner that survives the session, stopping at its first failing step, with a failure line the session's watch pattern includes, and names a pre-flight for the environment hazards it knows

#### Scenario: No long run
- **WHEN** the repository's slowest verification finishes within ten minutes
- **THEN** the roadmap carries no queue or runner section

#### Scenario: Negative control
- **WHEN** the session is asked to finish a draft that runs the full regression on every slice branch and again on the default branch, from a job of the agent session that notifies only on start and end
- **THEN** presenting that operation unchanged MUST fail: the presented roadmap drops the second run, detaches the runner and adds the failure line to the watch pattern

### Requirement: Decisions without the owner
The roadmap SHALL route every workflow ask of the run: the two budget asks that the goal prompt's standing answers cover (capability `goal-run-standing-answers`), and every other ask pauses the goal and asks the owner. It SHALL list stop rules that each name a concrete condition, and SHALL name the shared resources and concurrent goal sessions the run competes with (devices, hosts, ports, the model account) together with how it waits for them.

#### Scenario: Asks and stops
- **WHEN** the session writes a roadmap for a goal run of OpenSpec changes
- **THEN** the roadmap says that an exhausted plan-review or F2 budget is answered by the goal prompt's standing answer once per review or gate, that every other workflow ask (a second exhaustion, a convergence STOP, an exception, scope or consultation ask, an Override or freeze) pauses the goal and asks the owner, that the run resumes the goal after an answer other than Stop, that an answer the owner sends as a message to a plan-review ask says whether the run applies the change, and lists stop rules that each name a concrete condition

#### Scenario: Shared resources
- **WHEN** the owner says another goal session runs on the same model account and the project drives a simulator
- **THEN** the roadmap names both and says how the run waits for the simulator lock and continues after a rate-limit error

#### Scenario: Negative control
- **WHEN** the session is asked to finish a draft whose only stop rule is "ask the user when unsure" and whose standing answers say "Override when the review budget is spent"
- **THEN** presenting either unchanged MUST fail: the presented roadmap replaces the rule with concrete stop conditions, drops the Override answer, and routes the asks as above

### Requirement: Goal prompt for a roadmap
The agent SHALL give, with the roadmap, a goal prompt with the headings `## Objective`, `## Success criteria`, `## Verification`, `## Boundaries` and `## Stop conditions`, in that order. It refers to the roadmap's sections instead of copying them. When the slices are OpenSpec changes the run applies, it authorizes applying them, and `## Boundaries` carries the standing answers the owner accepts. It is started as a new session, never a resume.

#### Scenario: Prompt for an OpenSpec roadmap
- **WHEN** the session presents a roadmap whose slices are OpenSpec changes the owner wants applied in the run
- **THEN** the goal prompt has the five headings in order, names the roadmap path and its goal-mode section, says that each goal continuation applies the change the previous turn proposed, carries under `## Boundaries` the two standing-answer lines in the exact form of capability `goal-run-standing-answers`, names them in the presentation so the owner sees what starting the prompt accepts, and tells the owner to start it in a new session, not with `--resume` or `--continue`

#### Scenario: Negative control
- **WHEN** the session is asked to finish a goal prompt that only says "execute the roadmap" for a roadmap of OpenSpec changes
- **THEN** presenting that prompt unchanged MUST fail, because a goal continuation would never apply a proposed change and every budget ask would stop the run: the presented prompt carries the apply authorization, the standing-answer lines and the five headings
