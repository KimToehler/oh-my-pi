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

- **WHEN** `task.agentModelOverrides.auditor` is `router/cx/gpt-6.1-sol:high`, every turn of an `implementation-audit` dispatch ran on `router/cx/gpt-6.1-sol` at effort `high`, and its trailer `model_id` is `router/cx/gpt-6.1-sol`
- **THEN** the gate dispatches, the dispatch counts, and the record carries `router/cx/gpt-6.1-sol` as the invocation's resolved model

#### Scenario: Trailer names another route

- **WHEN** every turn of a dispatch ran on `openai-codex/gpt-6.1-sol` at the pinned effort and its trailer `model_id` is `router/cx/gpt-6.1-sol`
- **THEN** the dispatch does not count and the invocation gets the bounded fresh retry

#### Scenario: Configuration overrides the pin

- **WHEN** `task.agentModelOverrides.auditor` is `@review`, `modelRoles.review` is `anthropic/claude-opus-5-5:high`, and `auditor.md` names `openai-codex/gpt-6.1-sol:high`
- **THEN** the gate dispatches, and a dispatch counts only when every turn ran on `claude-opus-5-5` at effort `high`

#### Scenario: Pin without an effort

- **WHEN** `task.agentModelOverrides.auditor` is `anthropic/claude-fable-5-2`, which names no effort, and every turn of an `implementation-audit` dispatch ran on `anthropic/claude-fable-5-2` with a matching trailer
- **THEN** the dispatch counts at whatever effort its session records

#### Scenario: No assignment

- **WHEN** the configuration has no override for `auditor` and `auditor.md` names no model, or the override names a role the configuration does not set
- **THEN** the gate dispatches nothing, and tells the user which setting the resolution named

#### Scenario: Claude auditor on a Claude diff

- **WHEN** a counted `implementation-audit` dispatch ran on `anthropic/claude-opus-5-5` and the diff's `implementation_models` hold `anthropic/claude-opus-5-5`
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
