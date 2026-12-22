# Spec Delta

## MODIFIED Requirements

### Requirement: Team config names only built-in providers
Every model the seeded `config.yml` names (model roles, fallback chains, provider order, enabled models, compaction thresholds, agent overrides) and every `model` pin in the team and repository agent definitions SHALL use a built-in provider, `anthropic` or `openai-codex`. A role reference such as `@review` counts as the model its seeded role names. The installer SHALL seed no `models.yml`.

#### Scenario: Fresh install
- **WHEN** `bun scripts/install-team-config.ts` runs against an empty agent directory
- **THEN** it seeds `config.yml` and no `models.yml`, and every model the seeded `config.yml` and the installed agent definitions name, with each role reference expanded through the seeded roles, starts with `anthropic/` or `openai-codex/`

#### Scenario: Existing installation keeps its own routes
- **WHEN** the agent directory already has a `config.yml` and a `models.yml` that name a custom router provider, and the installer runs
- **THEN** both files stay byte-identical, and the installed agent definitions pin the native routes

#### Scenario: Negative control
- **WHEN** `team-config/seed/config.yml` names a model through a provider other than `anthropic` or `openai-codex` (for example `onara/cc/claude-a`), an agent definition pins such a model directly or through a role reference whose seeded role names one, or `team-config/seed/models.yml` exists
- **THEN** the provider check from tasks.md MUST fail with a non-zero exit; a clean exit is a defect

### Requirement: Shipped model selectors are checked before any change
The installer SHALL check every model selector the team config ships: the seed's `modelRoles` and `task.agentModelOverrides` values, the keys and entries of its `retry.fallbackChains`, and each team agent definition's `model`. Each SHALL be `provider/model` naming a bundled catalog model, with no effort, `off` or an effort that model supports, or an `@role` the seed sets, without a cycle. Otherwise the install SHALL fail before any write, naming each file, setting, selector and reason.

#### Scenario: Shipped team config passes
- **WHEN** `bun scripts/install-team-config.ts` runs with the repository's `team-config/` against an empty agent directory
- **THEN** the check finds nothing and the install completes and seeds `config.yml`

#### Scenario: Unknown model
- **WHEN** the seed sets `modelRoles.review` to a `provider/model` the bundled catalog does not have, such as `openai-codex/gpt-unknown:high`
- **THEN** the install fails naming `seed/config.yml`, `modelRoles.review` and that selector as an unknown model, and the agent directory does not exist afterwards

#### Scenario: Effort the model does not support
- **WHEN** a team agent definition names a bundled model with an effort missing from that model's supported efforts
- **THEN** the install fails naming the definition, the selector and the model's supported efforts

#### Scenario: Role the seed does not set
- **WHEN** the seed sets `task.agentModelOverrides.reviewer: "@review"` but no `modelRoles.review`, or two seed roles refer to each other
- **THEN** the install fails naming `modelRoles.review` as not set, or the cycle

#### Scenario: Selector without a provider
- **WHEN** a team agent definition names `gpt-a:high`
- **THEN** the install fails naming the definition and that the selector has no provider

#### Scenario: Every problem in one run
- **WHEN** the seed and two agent definitions each hold one failing selector
- **THEN** the one failed run names all three

#### Scenario: Deploy across profiles
- **WHEN** a failing selector is shipped and the installer runs with `--with-profiles` against a default agent directory and a profile agent directory that both hold an earlier install
- **THEN** it exits non-zero, and every file in both directories, their manifests included, is byte-identical to before

#### Scenario: Negative control
- **WHEN** the seed names a model the bundled catalog does not have, or an `@role` the seed does not set, and the installer runs
- **THEN** an install that writes or creates any file, or exits zero, MUST fail the requirement

### Requirement: Seed default role runs at the measured effort
The `config.yml` that the installer seeds into a new agent directory SHALL set `modelRoles.default`, `modelRoles.slow` and `modelRoles.plan` each to exactly one `provider/model` with an effort. `default` SHALL run at `medium`, the effort the S2 effort calibration adopted, and `slow` and `plan` at `xhigh`. Moving a role to another model SHALL keep its effort; only a new effort measurement changes an effort.

#### Scenario: New agent directory gets the calibrated effort
- **WHEN** the installer seeds `config.yml` into a new agent directory from the team config
- **THEN** the seeded `config.yml` parses as YAML, `modelRoles.default` names one `provider/model` at `medium`, and `modelRoles.slow` and `modelRoles.plan` each name one `provider/model` at `xhigh`

#### Scenario: Model update keeps the efforts
- **WHEN** the seed moves `default`, `slow` and `plan` to a newer model and keeps their efforts
- **THEN** the seed check passes without a change to this requirement

#### Scenario: Existing agent directory keeps its own effort
- **WHEN** an agent directory already holds a `config.yml` whose `modelRoles.default` names another model or effort than the seed, and the installer runs
- **THEN** the installer seeds nothing and that `config.yml` is byte-identical afterwards

#### Scenario: Negative control
- **WHEN** `team-config/seed/config.yml` sets `modelRoles.default` at `high` or without an effort, sets `modelRoles.slow` or `modelRoles.plan` at anything other than `xhigh`, or sets one of the three to a role reference
- **THEN** the seed check in the team-config test suite MUST fail naming the offending role; a pass with that seed is a defect
