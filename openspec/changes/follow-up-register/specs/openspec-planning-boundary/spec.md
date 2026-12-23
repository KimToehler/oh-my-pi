## MODIFIED Requirements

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
