# Spec Delta

## MODIFIED Requirements

### Requirement: A gate agent's pin comes from the member's configuration

The pin of `plan-reviewer`, `blocker-verifier`, `architecture-oracle` and `auditor` SHALL be the member's `task.agentModelOverrides.<agent>` when set, else the `model` of the agent's definition in the agent directory. A value `@<role>` SHALL resolve to the member's `modelRoles.<role>`, recursively, and a level suffix on the alias SHALL replace the role's level. The pin SHALL be one model selector, with its effort when it names one.

#### Scenario: Override through a role

- **WHEN** the configuration sets `task.agentModelOverrides.auditor` to `@review` and `modelRoles.review` to `anthropic/claude-a:high`, and `auditor.md` names `openai-codex/gpt-a:high`
- **THEN** the `auditor` pin is `anthropic/claude-a:high`, its model name `claude-a` and its effort `high`, and the resolution names both settings as its source

#### Scenario: Level on the alias

- **WHEN** the override for `blocker-verifier` is `@review:medium` and `modelRoles.review` is `anthropic/claude-a:high`
- **THEN** the pin is `anthropic/claude-a:medium`

#### Scenario: Definition without an override

- **WHEN** the configuration has no override for `architecture-oracle` and its definition names `anthropic/claude-c:high`
- **THEN** the pin is `anthropic/claude-c:high` from the definition

#### Scenario: Negative control

- **WHEN** a resolution returns the definition's model while an override for that agent is set, returns `@review` unexpanded, or resolves a role through a built-in default the configuration does not set
- **THEN** that resolution MUST fail its test

### Requirement: Independence from the author is a warning

For each counted dispatch, the label SHALL compare its `provider/model` with the author's models by model name and model vendor, the vendor read from the model name and never from the route: `same-model`, `same-provider`, `cross-provider`, or `unprovable` when a model is unknown or matches no vendor family. A label other than `cross-provider` SHALL appear as a warning in the report, and SHALL neither block nor change whether the dispatch counts.

For plan review and consultation, the author's models SHALL be known only when the reviewing session created the change folder: its own session file, or one of its subagents' session files, holds the `openspec new change` result that reports creating that change. A write or edit of a change file SHALL NOT count as creation. The author's models are then the models of that session's assistant turns and of its subagents that wrote files of the change. Otherwise the label SHALL be `unprovable`. For F2 they SHALL be the gate record's implementation models.

#### Scenario: Claude reviewer of a Claude author

- **WHEN** the author ran on `anthropic/claude-a` and a counted `plan-reviewer` dispatch ran on `anthropic/claude-b`
- **THEN** its label is `same-provider`, the report warns about it, and its verdict counts

#### Scenario: Same model through another route

- **WHEN** the author ran on `anthropic/claude-a` and the dispatch ran on `router/cc/claude-a`
- **THEN** its label is `same-model`

#### Scenario: Re-review in a fresh session

- **WHEN** a session that did not create the change, running on `openai-codex/gpt-a`, overwrites its `proposal.md` and then reviews the plan, and its counted `plan-reviewer` dispatch ran on `anthropic/claude-c`
- **THEN** that dispatch is labelled `unprovable` and listed as a warning, not `cross-provider` against the reviewing session's model, and its verdict counts

#### Scenario: Negative control

- **WHEN** a `same-provider` or `same-model` label blocks the review or makes the dispatch not count, `anthropic/claude-a` and `router/cc/claude-a` are labelled `cross-provider`, or a dispatch is labelled against the models of a reviewing session that did not create the change folder, even one that wrote its files
- **THEN** that labelling or review of that instruction MUST fail
