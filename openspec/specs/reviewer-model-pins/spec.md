# reviewer-model-pins Specification

## Purpose
Decides which model each gate agent (`plan-reviewer`, `blocker-verifier`, `architecture-oracle`, `auditor`) must run on for the member running the review, from that member's own configuration, and how a review sharing its author's model or vendor is reported.

## Requirements

### Requirement: A gate agent's pin comes from the member's configuration

The pin of `plan-reviewer`, `blocker-verifier`, `architecture-oracle` and `auditor` SHALL be the member's `task.agentModelOverrides.<agent>` when set, else the `model` of the agent's definition in the agent directory. A value `@<role>` SHALL resolve to the member's `modelRoles.<role>`, recursively, and a level suffix on the alias SHALL replace the role's level. The pin SHALL be one model selector, with its effort when it names one.

#### Scenario: Override through a role

- **WHEN** the configuration sets `task.agentModelOverrides.auditor` to `@review` and `modelRoles.review` to `anthropic/claude-opus-5-5:high`, and `auditor.md` names `openai-codex/gpt-6.1-sol:high`
- **THEN** the `auditor` pin is `anthropic/claude-opus-5-5:high`, its model name `claude-opus-5-5` and its effort `high`, and the resolution names both settings as its source

#### Scenario: Level on the alias

- **WHEN** the override for `blocker-verifier` is `@review:medium` and `modelRoles.review` is `anthropic/claude-opus-5-5:high`
- **THEN** the pin is `anthropic/claude-opus-5-5:medium`

#### Scenario: Definition without an override

- **WHEN** the configuration has no override for `architecture-oracle` and its definition names `anthropic/claude-fable-5-2:high`
- **THEN** the pin is `anthropic/claude-fable-5-2:high` from the definition

#### Scenario: Negative control

- **WHEN** a resolution returns the definition's model while an override for that agent is set, returns `@review` unexpanded, or resolves a role through a built-in default the configuration does not set
- **THEN** that resolution MUST fail its test

### Requirement: A missing assignment names its setting

When no setting gives a gate agent exactly one model, the resolution SHALL fail and name the setting to add or fix:
- `task.agentModelOverrides.<agent>` when neither the override nor a definition in the agent directory names a model;
- `modelRoles.<role>` when an alias names a role the configuration does not set;
- the setting that holds the value, when it names more than one model or its roles form a cycle.

A bundled definition outside the agent directory SHALL NOT count as an assignment.

#### Scenario: Bundled definition only

- **WHEN** the configuration has no override for `plan-reviewer` and the agent directory has no `plan-reviewer.md`
- **THEN** the resolution fails and names `task.agentModelOverrides.plan-reviewer`

#### Scenario: Unset role

- **WHEN** the override for `blocker-verifier` is `@verify` and the configuration sets no `modelRoles.verify`
- **THEN** the resolution fails and names `modelRoles.verify`

#### Scenario: More than one model

- **WHEN** the override for `auditor` is a list of two model selectors
- **THEN** the resolution fails and names `task.agentModelOverrides.auditor`

#### Scenario: Negative control

- **WHEN** a resolution for an agent whose alias names an unset role succeeds with the default role, the parent session's model, or the first of several listed models
- **THEN** that resolution MUST fail its test

### Requirement: Independence from the author is a warning

For each counted dispatch, the label SHALL compare its `provider/model` with the author's models by model name and model vendor, the vendor read from the model name and never from the route: `same-model`, `same-provider`, `cross-provider`, or `unprovable` when a model is unknown or matches no vendor family. A label other than `cross-provider` SHALL appear as a warning in the report, and SHALL neither block nor change whether the dispatch counts.

For plan review and consultation, the author's models SHALL be known only when the reviewing session created the change folder: its own session file, or one of its subagents' session files, holds the `openspec new change` result that reports creating that change. A write or edit of a change file SHALL NOT count as creation. The author's models are then the models of that session's assistant turns and of its subagents that wrote files of the change. Otherwise the label SHALL be `unprovable`. For F2 they SHALL be the gate record's implementation models.

#### Scenario: Claude reviewer of a Claude author

- **WHEN** the author ran on `anthropic/claude-opus-5-5` and a counted `plan-reviewer` dispatch ran on `anthropic/claude-sonnet-5-5`
- **THEN** its label is `same-provider`, the report warns about it, and its verdict counts

#### Scenario: Same model through another route

- **WHEN** the author ran on `anthropic/claude-opus-5-5` and the dispatch ran on `router/cc/claude-opus-5-5`
- **THEN** its label is `same-model`

#### Scenario: Re-review in a fresh session

- **WHEN** a session that did not create the change, running on `openai-codex/gpt-6.1-sol`, overwrites its `proposal.md` and then reviews the plan, and its counted `plan-reviewer` dispatch ran on `anthropic/claude-fable-5-2`
- **THEN** that dispatch is labelled `unprovable` and listed as a warning, not `cross-provider` against the reviewing session's model, and its verdict counts

#### Scenario: Negative control

- **WHEN** a `same-provider` or `same-model` label blocks the review or makes the dispatch not count, `anthropic/claude-opus-5-5` and `router/cc/claude-opus-5-5` are labelled `cross-provider`, or a dispatch is labelled against the models of a reviewing session that did not create the change folder, even one that wrote its files
- **THEN** that labelling or review of that instruction MUST fail

### Requirement: A member with only Anthropic can run every gate agent

`team-config/README.md` SHALL document one configuration for a member signed in only to `anthropic` that gives all four gate agents a Claude model through `task.agentModelOverrides` and `modelRoles`. It SHALL replace the seed's `openai-codex` entries and state that the resulting `same-model` and `same-provider` warnings do not block.

#### Scenario: Documented configuration resolves

- **WHEN** the README's Claude-only configuration is the member's whole `task.agentModelOverrides` and `modelRoles`, with the team's agent definitions installed
- **THEN** each of the four gate agents resolves to an `anthropic/claude-*` pin

#### Scenario: Negative control

- **WHEN** the README's Claude-only configuration leaves any gate agent on an `openai-codex` model, on a role it does not set, or without an assignment
- **THEN** the test resolving that configuration MUST fail
