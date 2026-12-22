# Spec Delta

## MODIFIED Requirements

### Requirement: Gate reviewers run on their pinned model

Both F2 invocations SHALL dispatch the `auditor` agent. Its pin SHALL be resolved from the member's configuration before any dispatch, as requirement "A gate agent's pin comes from the member's configuration" defines. A dispatch SHALL count only when:
- every assistant turn in its session file ran on the pin's model name, the last `/` segment of its `provider/model`, through any provider, all turns on one `provider/model`;
- it ran at the pin's effort, when the pin names one;
- its trailer `model_id` equals that exact `provider/model`.

The check SHALL run after the dispatch and again after any trailer repair answer, before that trailer is accepted. Otherwise the invocation SHALL be INCONCLUSIVE and get the one bounded fresh retry. A `same-model`, `same-provider` or `unprovable` independence label SHALL be listed under the final report's `## Warnings` and SHALL NOT block.

#### Scenario: Fallback model

- **WHEN** the retry chain moves a stalled `implementation-audit` dispatch to another model and it returns PASS
- **THEN** that reply is kept as evidence and never submitted as the invocation's trailer, and one fresh retry runs on the pinned model

#### Scenario: Same model, lower effort

- **WHEN** an `implementation-audit` dispatch ran on the pinned model at effort `medium` while the pin says `high`
- **THEN** that invocation is INCONCLUSIVE, whatever it returned

#### Scenario: Same model through another provider

- **WHEN** `task.agentModelOverrides.auditor` is `router/cx/gpt-a:high`, every turn of an `implementation-audit` dispatch ran on `router/cx/gpt-a` at effort `high`, and its trailer `model_id` is `router/cx/gpt-a`
- **THEN** the gate dispatches, the dispatch counts, and the record carries `router/cx/gpt-a` as the invocation's resolved model

#### Scenario: Trailer names another route

- **WHEN** every turn of a dispatch ran on `openai-codex/gpt-a` at the pinned effort and its trailer `model_id` is `router/cx/gpt-a`
- **THEN** the dispatch does not count and the invocation gets the bounded fresh retry

#### Scenario: Configuration overrides the pin

- **WHEN** `task.agentModelOverrides.auditor` is `@review`, `modelRoles.review` is `anthropic/claude-a:high`, and `auditor.md` names `openai-codex/gpt-a:high`
- **THEN** the gate dispatches, and a dispatch counts only when every turn ran on `claude-a` at effort `high`

#### Scenario: Pin without an effort

- **WHEN** `task.agentModelOverrides.auditor` is `anthropic/claude-c`, which names no effort, and every turn of an `implementation-audit` dispatch ran on `anthropic/claude-c` with a matching trailer
- **THEN** the dispatch counts at whatever effort its session records

#### Scenario: No assignment

- **WHEN** the configuration has no override for `auditor` and `auditor.md` names no model, or the override names a role the configuration does not set
- **THEN** the gate dispatches nothing, and tells the user which setting the resolution named

#### Scenario: Claude auditor on a Claude diff

- **WHEN** a counted `implementation-audit` dispatch ran on `anthropic/claude-a` and the diff's `implementation_models` hold `anthropic/claude-a`
- **THEN** the invocation's verdict stands, the record carries `same-model` as before, and the final report's `## Warnings` names that invocation with `same-model`

#### Scenario: Retry also substituted

- **WHEN** the fresh retry also runs on a model other than the pin
- **THEN** the invocation stays INCONCLUSIVE and `GC wave` records it without its trailer, both replies are kept verbatim as evidence, the gate does not pass, and the user is told which model ran

#### Scenario: Repair turn substituted

- **WHEN** a dispatch ran on the pin, its trailer needed one repair, and the repair answer came from another model
- **THEN** the repaired trailer is not accepted, the dispatch does not count, and the invocation gets the bounded fresh retry

#### Scenario: Negative control

- **WHEN** a gate record carries a PASS verdict for an invocation whose trailer names a model other than the resolved `auditor` pin or a route its session did not run on, the gate stops on an `auditor` override instead of using it as the pin, dispatches while the pin does not resolve, or blocks on a `same-model` or `same-provider` label
- **THEN** that gate MUST fail

### Requirement: A fix-delta verdict counts only on its pinned model

Before each F2 fix-delta dispatch the gate SHALL resolve the `plan-reviewer` pin as "A gate agent's pin comes from the member's configuration" defines, and dispatch nothing when it fails. A verdict SHALL count only when the session's turns ran on one `provider/model`, with the pin's model name through any provider, at the pin's effort when the pin names one. Otherwise the dispatch SHALL count as one without a structured verdict. An independence label SHALL be a warning only.

#### Scenario: Dispatch on the pin

- **WHEN** the `plan-reviewer` pin is `openai-codex/gpt-a:high` and every turn of a fix-delta dispatch ran on `openai-codex/gpt-a` at effort `high`
- **THEN** its result is written to `verdict.json` and `GC delta` records it

#### Scenario: Pinned model through another provider

- **WHEN** the pin is `router/cx/gpt-a:high` and every turn of the dispatch ran on `openai-codex/gpt-a` at effort `high`
- **THEN** the verdict counts

#### Scenario: Credential fallback to the parent model

- **WHEN** the pinned model has no working credentials, so a fix-delta dispatch runs on the parent session's `anthropic/claude-a` and returns OKAY
- **THEN** no `verdict.json` is written, the reply is kept as evidence in the delta directory, and one fresh retry is dispatched after the pin is resolved again

#### Scenario: Retry also substituted

- **WHEN** the fresh retry also runs on a model other than the pin
- **THEN** `GC delta` is not run, nothing is recorded, the gate stays `NOT READY`, and the user is told which model and effort each attempt ran on

#### Scenario: Model switched mid-run

- **WHEN** a dispatch's session records turns on `openai-codex/gpt-a` and later turns on `anthropic/claude-d` after the retry chain switched it
- **THEN** the verdict does not count, as for a dispatch on another model

#### Scenario: Same model, lower effort

- **WHEN** every turn ran on the pinned model at effort `medium` while the pin says `high`
- **THEN** the verdict does not count, whatever it returned

#### Scenario: No assignment

- **WHEN** `task.agentModelOverrides.plan-reviewer` is `@review` and the configuration sets no `modelRoles.review`
- **THEN** no fix-delta reviewer is dispatched, and the user is told to set `modelRoles.review`

#### Scenario: Reviewer on the implementer's model

- **WHEN** a counted fix-delta dispatch ran on its pin `anthropic/claude-a` and the gate's implementation models hold `anthropic/claude-a`
- **THEN** its verdict is recorded as usual, and the final report's `## Warnings` names that delta dispatch with `same-model`

#### Scenario: Negative control

- **WHEN** a gate writes `verdict.json` from a dispatch whose session holds a model name other than the pin's, holds two `provider/model` values, or ran at an effort other than the one the pin names, dispatches a fix-delta reviewer while the pin does not resolve, or refuses a delta verdict because its label is `same-model` or `same-provider`
- **THEN** that gate MUST fail
