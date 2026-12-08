# Spec Delta

## ADDED Requirements

### Requirement: A fix-delta verdict counts only on its pinned model

Before each F2 fix-delta dispatch the gate SHALL resolve the `plan-reviewer` pin as "A gate agent's pin comes from the member's configuration" defines, and dispatch nothing when it fails. A verdict SHALL count only when the session's turns ran on one `provider/model`, with the pin's model name through any provider, at the pin's effort when the pin names one. Otherwise the dispatch SHALL count as one without a structured verdict. An independence label SHALL be a warning only.

#### Scenario: Dispatch on the pin

- **WHEN** the `plan-reviewer` pin is `openai-codex/gpt-6.1-sol:high` and every turn of a fix-delta dispatch ran on `openai-codex/gpt-6.1-sol` at effort `high`
- **THEN** its result is written to `verdict.json` and `GC delta` records it

#### Scenario: Pinned model through another provider

- **WHEN** the pin is `router/cx/gpt-6.1-sol:high` and every turn of the dispatch ran on `openai-codex/gpt-6.1-sol` at effort `high`
- **THEN** the verdict counts

#### Scenario: Credential fallback to the parent model

- **WHEN** the pinned model has no working credentials, so a fix-delta dispatch runs on the parent session's `anthropic/claude-opus-5-5` and returns OKAY
- **THEN** no `verdict.json` is written, the reply is kept as evidence in the delta directory, and one fresh retry is dispatched after the pin is resolved again

#### Scenario: Retry also substituted

- **WHEN** the fresh retry also runs on a model other than the pin
- **THEN** `GC delta` is not run, nothing is recorded, the gate stays `NOT READY`, and the user is told which model and effort each attempt ran on

#### Scenario: Model switched mid-run

- **WHEN** a dispatch's session records turns on `openai-codex/gpt-6.1-sol` and later turns on `anthropic/claude-opus-5` after the retry chain switched it
- **THEN** the verdict does not count, as for a dispatch on another model

#### Scenario: Same model, lower effort

- **WHEN** every turn ran on the pinned model at effort `medium` while the pin says `high`
- **THEN** the verdict does not count, whatever it returned

#### Scenario: No assignment

- **WHEN** `task.agentModelOverrides.plan-reviewer` is `@review` and the configuration sets no `modelRoles.review`
- **THEN** no fix-delta reviewer is dispatched, and the user is told to set `modelRoles.review`

#### Scenario: Reviewer on the implementer's model

- **WHEN** a counted fix-delta dispatch ran on its pin `anthropic/claude-opus-5-5` and the gate's implementation models hold `anthropic/claude-opus-5-5`
- **THEN** its verdict is recorded as usual, and the final report's `## Warnings` names that delta dispatch with `same-model`

#### Scenario: Negative control

- **WHEN** a gate writes `verdict.json` from a dispatch whose session holds a model name other than the pin's, holds two `provider/model` values, or ran at an effort other than the one the pin names, dispatches a fix-delta reviewer while the pin does not resolve, or refuses a delta verdict because its label is `same-model` or `same-provider`
- **THEN** that gate MUST fail
