# Spec Delta

## MODIFIED Requirements

### Requirement: Fixed consultation brief on the pinned agent

The consultation SHALL be one fresh `architecture-oracle` task item that carries the consultation brief fixed in the schema verbatim, with only the repository root and change directory filled in, and no `model`. The agent SHALL be read-only, with tools `read, grep, glob`, and pinned in its definition to exactly one `provider/model` with an effort.

#### Scenario: Seeded dispatch

- **WHEN** a `risky` change is consulted in an agent directory installed from the team config, signed in to the provider that definition names, with no `task.agentModelOverrides` entry for `architecture-oracle`
- **THEN** the one `architecture-oracle` item carries the fixed brief with both paths filled in, and its session file records only the `provider/model` that definition names

#### Scenario: Negative control

- **WHEN** an instruction adds a focus, a file list or a summary of the change to the consultation brief or sets `model` on the item, or the agent definition grants an editing tool or names no model, a role reference, several models or a model without an effort
- **THEN** review of that instruction or definition MUST fail

### Requirement: A consultation counts only on its pinned model

Before its first attempt, on every path into the consultation (a `risky` change, a consultation the user asked for, or the re-run of a current review), the instruction SHALL resolve the `architecture-oracle` pin from the member's configuration, as requirement "A gate agent's pin comes from the member's configuration" defines, and SHALL dispatch no attempt while it does not resolve. Every consultation attempt SHALL count only when the report check accepts it. The check compares the model name of every turn in the attempt's session file, the last `/` segment of its `provider/model`, with the model name of that pin without its effort suffix, so a configured `task.agentModelOverrides` entry wins over the definition. The provider SHALL NOT take part in the comparison. A refused attempt SHALL get one fresh retry. If the retry also fails, the user SHALL choose between skipping with a reason in their words and stopping; after a Stop, further attempts follow only as requirement "A consultation survives interruption" allows. No other model's report and no analysis of the author's own SHALL stand in for the consultation. The counted attempt's independence label SHALL be recorded under `- **Warnings**:` in `consultation.md` when it is not `cross-provider`.

#### Scenario: Installation without the model entry

- **WHEN** no provider in the agent directory can reach the model the agent's definition names, the configuration sets no override for `architecture-oracle`, and both consultation attempts run on another model
- **THEN** neither report is used, and the user is asked to skip with a reason or to stop, quoting the models each attempt ran on

#### Scenario: Configured override

- **WHEN** the agent directory's config sets `task.agentModelOverrides` for `architecture-oracle` to `openai-codex/gpt-a`, every turn of the attempt ran on `openai-codex/gpt-a`, and its final yield is an accepted report
- **THEN** the report check accepts the attempt, and Models records `openai-codex/gpt-a` for it

#### Scenario: Override through a role

- **WHEN** the override for `architecture-oracle` is `@deep`, `modelRoles.deep` is `anthropic/claude-a:high`, and every turn of the attempt ran on `anthropic/claude-a`
- **THEN** the report check accepts the attempt, while an attempt with a turn on `anthropic/claude-c` is refused

#### Scenario: Same model through another provider

- **WHEN** the agent directory's config sets `task.agentModelOverrides` for `architecture-oracle` to `router/cc/claude-c:high`, every turn of the attempt ran on `router/cc/claude-c`, and its final yield is an accepted report
- **THEN** the report check accepts the attempt, and Models records `router/cc/claude-c` for it

#### Scenario: No assignment

- **WHEN** the override for `architecture-oracle` is `@consult` and the configuration sets no `modelRoles.consult`, and the user asks for a consultation of a `standard` change, or re-runs a current review to get one
- **THEN** no attempt is dispatched on either path, and the user is told to set `modelRoles.consult`

#### Scenario: User skips

- **WHEN** the user answers that ask with skip and a reason
- **THEN** `consultation.md` is written with Status `skipped`, the user's reason verbatim and every attempt under Models, and round 1 follows

#### Scenario: Negative control

- **WHEN** the report check accepts a session file with a turn on a model name other than the resolved pin's, refuses one whose every turn ran on the resolved pin's model name through another provider, or compares with the definition's model while an override is set; or an instruction applies findings from a dispatch whose session file records a model name other than the pin's, dispatches an attempt while the pin does not resolve, writes a `skipped` record without the user's answer, or replaces a failed consultation with the author's own architecture review
- **THEN** that check or review of that instruction MUST fail
