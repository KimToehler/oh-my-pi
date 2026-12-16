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
- **THEN** it re-runs only the QA rows whose observed behaviour the fix can change and carries the others under the existing carry rule, and a race finding names its hazard class and the fix lists every read and write of that state before the next review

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
