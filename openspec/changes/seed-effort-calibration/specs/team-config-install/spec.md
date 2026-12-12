# Spec Delta

## ADDED Requirements

### Requirement: Seed default role runs at the measured effort
The `config.yml` that the installer seeds into a new agent directory SHALL set `modelRoles.default` to `anthropic/claude-opus-5-5:medium`, the effort the S2 effort calibration adopted. It SHALL keep `modelRoles.slow` and `modelRoles.plan` at `anthropic/claude-opus-5-5:xhigh`, and SHALL change no other seed key in the same change.

#### Scenario: New agent directory gets the calibrated effort
- **WHEN** the installer seeds `config.yml` into a new agent directory from the team config at the change's head
- **THEN** the seeded `config.yml` parses as YAML, `modelRoles.default` is `anthropic/claude-opus-5-5:medium`, and `modelRoles.slow` and `modelRoles.plan` are `anthropic/claude-opus-5-5:xhigh`

#### Scenario: Existing agent directory keeps its own effort
- **WHEN** an agent directory already holds a `config.yml` with `modelRoles.default: anthropic/claude-opus-5-5:high` and the installer runs from the team config at the change's head
- **THEN** the installer seeds nothing and that `config.yml` is byte-identical afterwards

#### Scenario: Negative control
- **WHEN** `team-config/seed/config.yml` still sets `modelRoles.default` to `anthropic/claude-opus-5-5:high`, or sets `modelRoles.slow` or `modelRoles.plan` to anything other than `anthropic/claude-opus-5-5:xhigh`, or differs from the change's base in any key other than `modelRoles.default`
- **THEN** the seed check from tasks.md MUST fail with a non-zero exit naming the offending key; a clean exit with that seed is a defect
