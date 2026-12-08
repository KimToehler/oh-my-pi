# Spec Delta

## ADDED Requirements

### Requirement: Shipped model selectors are checked before any change
The installer SHALL check every model selector the team config ships: the seed's `modelRoles` and `task.agentModelOverrides` values, the keys and entries of its `retry.fallbackChains`, and each team agent definition's `model`. Each SHALL be `provider/model` naming a bundled catalog model, with no effort, `off` or an effort that model supports, or an `@role` the seed sets, without a cycle. Otherwise the install SHALL fail before any write, naming each file, setting, selector and reason.

#### Scenario: Shipped team config passes
- **WHEN** `bun scripts/install-team-config.ts` runs with the repository's `team-config/` against an empty agent directory
- **THEN** the check finds nothing and the install completes and seeds `config.yml`

#### Scenario: Unknown model
- **WHEN** the seed sets `modelRoles.review` to a `provider/model` the bundled catalog does not have, such as `openai-codex/gpt-6.1-sool:high`
- **THEN** the install fails naming `seed/config.yml`, `modelRoles.review` and that selector as an unknown model, and the agent directory does not exist afterwards

#### Scenario: Effort the model does not support
- **WHEN** a team agent definition names a bundled model with an effort missing from that model's supported efforts
- **THEN** the install fails naming the definition, the selector and the model's supported efforts

#### Scenario: Role the seed does not set
- **WHEN** the seed sets `task.agentModelOverrides.reviewer: "@review"` but no `modelRoles.review`, or two seed roles refer to each other
- **THEN** the install fails naming `modelRoles.review` as not set, or the cycle

#### Scenario: Selector without a provider
- **WHEN** a team agent definition names `gpt-6.1-sol:high`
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

### Requirement: Install warns about gate pins that do not resolve
After installing an agent directory, the installer SHALL resolve the pins of `plan-reviewer`, `blocker-verifier`, `architecture-oracle` and `auditor` with that directory's installed resolver and that directory's configuration only, and SHALL print one warning per pin that does not resolve, naming the setting the resolver names. Warnings SHALL NOT fail the install. A deploy SHALL check with the binary it is about to publish.

#### Scenario: Every pin resolves
- **WHEN** every gate agent's pin resolves in that directory's configuration
- **THEN** the install prints no pin warning

#### Scenario: Role not set
- **WHEN** the agent directory's configuration sets `task.agentModelOverrides.auditor: "@audit"` and no `modelRoles.audit`
- **THEN** the install completes with exit code zero and prints a warning for `auditor` that names `modelRoles.audit`

#### Scenario: Each directory on its own configuration
- **WHEN** a deploy with `--with-profiles` installs a default agent directory whose configuration resolves every gate agent and a profile agent directory whose configuration leaves `auditor` on an unset role
- **THEN** only the profile's section of the output warns, and it names the profile's setting

#### Scenario: No dotenv value or credential store reaches the check
- **WHEN** the default and the profile agent directories each have a `.env` and an `agent.db`, and a deploy with `--with-profiles` runs
- **THEN** each pin check runs without any variable from those `.env` files, without `OMP_PROFILE` or `PI_PROFILE`, reads neither `agent.db`, and leaves both directories with the files the install alone would leave

#### Scenario: No omp to resolve with
- **WHEN** the installer runs without `--omp` and no `omp` is on `PATH`
- **THEN** the install completes and prints, per directory, one warning that the pins were not checked

#### Scenario: Deploy before the first binary
- **WHEN** `scripts/deploy-local.sh` runs on a machine with no `omp` on `PATH`
- **THEN** the pins resolve through the staged binary, and no warning says that `omp` is missing

#### Scenario: Negative control
- **WHEN** a gate agent's pin names a role the directory's configuration does not set
- **THEN** an install that prints no warning for that agent, or fails because of it, MUST fail the requirement
