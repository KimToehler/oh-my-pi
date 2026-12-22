# Spec Delta

## ADDED Requirements

### Requirement: The README shows how a member chooses gate models
`team-config/README.md` SHALL document in one section how a member runs any of the four gate agents on another model, through a role and by naming a model directly. Its example configuration SHALL set all four agents and resolve together with the seeded `modelRoles`. The section SHALL say that an override wins over the team's definition, so later team model updates for that agent do not reach the member until the entry is removed.

#### Scenario: Documented example resolves
- **WHEN** the section's example is merged into a `config.yml` seeded by the team config, with the team's agent definitions installed
- **THEN** each of the four gate agents resolves to the value the example assigns it, at least one of them through a role and at least one as a directly named model

#### Scenario: Negative control
- **WHEN** the example leaves a gate agent without an entry, names a role that neither the example nor the seed sets, or gives an agent a list of models
- **THEN** the test resolving that example MUST fail
