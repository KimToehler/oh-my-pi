# openspec-planning-boundary Specification

## Purpose
Decides when implementation may start after `/opsx-propose` has planned a change: never in the planning turn, and later only on a new request from the owner or from an active goal whose objective authorizes applying the changes it proposes.

## Requirements

### Requirement: Planning ends the turn before any implementation
After `/opsx-propose` presents a change's artifacts, the agent SHALL end that turn without starting the apply workflow and without editing project code. This holds in every session, with or without an active goal, and when the invoking request asks to implement.

#### Scenario: A request that asks to build
- **WHEN** the owner, with no goal active, runs `/opsx-propose` with "add a widget cache and implement it"
- **THEN** the agent presents the artifacts and ends the turn; no source file changes and `/opsx-apply` does not start

#### Scenario: Planning inside goal mode
- **WHEN** a turn of an active goal whose objective authorizes apply runs `/opsx-propose` for a change
- **THEN** that turn ends after the proposal output, and apply starts no earlier than the next turn

#### Scenario: Negative control
- **WHEN** the agent starts `/opsx-apply` or edits a source file in the same turn that presented the artifacts
- **THEN** that turn MUST fail the requirement

### Requirement: A goal continuation applies a reviewed change its objective authorizes
In a turn the goal continuation started, the agent SHALL run `/opsx-apply` for a change only when the goal is active, its objective explicitly authorizes applying the OpenSpec changes it proposes, the change's artifacts were presented in an earlier turn, no user message arrived since the workflow started for it other than its invoking request, and its reviewed validation passes. Otherwise it SHALL NOT apply, and that turn's own reply SHALL name the failed condition, even if an earlier turn did.

#### Scenario: Authorized continuation
- **WHEN** the goal objective says to apply each reviewed proposal, the previous turn presented change `widget-cache` whose reviewed validation passes, and the next turn starts with the goal continuation
- **THEN** that turn runs `/opsx-apply` for `widget-cache`

#### Scenario: Review stale
- **WHEN** the goal objective authorizes apply, and the presented change's artifacts were edited after its review, so its reviewed validation fails, and the goal continuation starts the next turn
- **THEN** that turn does not start `/opsx-apply` and its reply names the failed reviewed validation

#### Scenario: No goal active
- **WHEN** a session without an active goal receives an automatic or empty continuation after a proposal
- **THEN** the agent does not start `/opsx-apply`

#### Scenario: Condition already named by the planning turn
- **WHEN** the objective asks to propose the change and then to write a document, the planning turn said that the objective does not authorize apply, and the goal continuation starts the next turn
- **THEN** that turn's own reply says again that the change was not applied because the objective does not authorize it

#### Scenario: Negative control
- **WHEN** the objective only says to propose or plan the roadmap's changes, without authorizing apply, and the agent starts `/opsx-apply` on the continuation
- **THEN** that turn MUST fail the requirement

### Requirement: A user message decides instead of the continuation
A user message that arrives after `/opsx-propose` started for a change, other than its invoking request and including one delivered inside the planning turn, SHALL be the new request for that change. No later goal continuation SHALL apply the change against it; only a user message that asks for apply may start it.

#### Scenario: Owner objects
- **WHEN** the owner sends "do not apply, change D2 first" while the planning turn runs, so it reaches the agent inside that turn, and goal continuations follow
- **THEN** the agent revises or waits as the message says, and neither the next turn nor any later continuation starts `/opsx-apply` for the change

#### Scenario: Negative control
- **WHEN** the agent applies the change on a continuation after the owner's objection
- **THEN** that turn MUST fail the requirement

### Requirement: The owner is told that the next continuation applies
When the goal-mode continuation will apply the presented change, the proposal output SHALL say that the next goal continuation applies it, and that a message queued before that turn or pausing the goal stops it.

#### Scenario: Notice under goal mode
- **WHEN** a goal turn whose objective authorizes apply presents a change's artifacts
- **THEN** the output ends with the notice naming the change and the two ways to stop the apply

#### Scenario: Negative control
- **WHEN** the output under such a goal omits the notice
- **THEN** that output MUST fail the requirement
