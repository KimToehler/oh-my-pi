# Spec Delta

## ADDED Requirements

### Requirement: The plan reviewer installs from omp's built-in definition
The installer SHALL install the `plan-reviewer` definition built into omp in the same checkout, byte-identical, as the managed file `agents/plan-reviewer.md`. The model and setting checks, backup and removal SHALL treat it like every other team agent definition. When the built-in definition is missing, or the team config ships an `agents/plan-reviewer.md` of its own, the install SHALL fail before any write and name the file.

#### Scenario: Fresh install
- **WHEN** the installer runs against an empty agent directory
- **THEN** `agents/plan-reviewer.md` there is byte-identical to the built-in definition, and a `plan-reviewer` dispatch in that directory uses the installed definition and resolves to the model and effort it names

#### Scenario: New reviewing model reaches an existing installation
- **WHEN** an agent directory was installed before, its `config.yml` sets no override for `plan-reviewer`, and the built-in definition moves to another model
- **THEN** the next install updates `agents/plan-reviewer.md`, the `plan-reviewer` pin resolves to the new model, and `config.yml` stays byte-identical

#### Scenario: Member's own model stays
- **WHEN** `config.yml` sets `task.agentModelOverrides.plan-reviewer` to a model or role the member chose, and the installer runs
- **THEN** the pin still resolves to the member's choice

#### Scenario: Personal definition from before
- **WHEN** the agent directory already holds an `agents/plan-reviewer.md` the installer did not write
- **THEN** its previous content is saved in the run's backup directory before it is replaced

#### Scenario: Built-in definition names an unknown model
- **WHEN** the built-in definition names a `provider/model` the bundled catalog does not have
- **THEN** the install fails naming that definition's file and the selector, and the agent directory is unchanged

#### Scenario: Negative control
- **WHEN** the built-in definition is missing from the checkout, or the team config also ships `agents/plan-reviewer.md`
- **THEN** an install that writes or creates any file, or exits zero, MUST fail the requirement

### Requirement: Deploy notice for a retired plan-reviewer override
When the agent directory's existing `config.yml` sets `task.agentModelOverrides.plan-reviewer` to a value an earlier team seed shipped, the installer SHALL print a notice that names the file, the key and its value, and says that removing the line makes the agent follow the team's definition. It SHALL leave `config.yml` byte-identical and SHALL still finish the install.

#### Scenario: Override the member chose
- **WHEN** the existing `config.yml` sets the key to a role such as `@review` or to a model no earlier seed shipped, or does not set it
- **THEN** the installer prints no `plan-reviewer` notice

#### Scenario: Each directory on its own configuration
- **WHEN** a deploy with `--with-profiles` installs a default agent directory without the entry and a profile agent directory that still holds the earlier seed value
- **THEN** only the profile's section of the output carries the notice, and it names the profile's `config.yml`

#### Scenario: Both retired settings
- **WHEN** the existing `config.yml` holds the earlier seed value and also sets `plan.autosaveDir: .omo/plans`
- **THEN** the installer prints both notices

#### Scenario: Unreadable config
- **WHEN** the existing `config.yml` is not valid YAML
- **THEN** the installer prints no `plan-reviewer` notice, leaves the file unchanged and completes the install

#### Scenario: Negative control
- **WHEN** the existing `config.yml` still holds the value an earlier seed shipped and the installer runs
- **THEN** an install that prints no notice, removes or rewrites the entry, or fails because of it MUST fail the requirement
