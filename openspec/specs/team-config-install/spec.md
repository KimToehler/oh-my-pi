# team-config-install Specification

## Purpose

Defines what the team-config seed and deploy do with the plan location for new and existing installs, so plans land in omp's default directory without overwriting anyone's local configuration.

## Requirements

### Requirement: Seed leaves plans at the omp default
The `config.yml` that the installer seeds into a new agent directory SHALL NOT set `plan.autosaveDir`, so plan autosave resolves to omp's default `<cwd>/.omp/plans`. It SHALL keep `plan.autosave: true` and the existing plan review settings.

#### Scenario: Fresh install
- **WHEN** `bun scripts/install-team-config.ts` runs against an agent directory with no `config.yml`
- **THEN** the seeded `config.yml` parses as YAML, `plan.autosave` is `true` and `plan.autosaveDir` is absent

#### Scenario: Negative control
- **WHEN** `team-config/seed/config.yml` still sets `plan.autosaveDir: .omo/plans`
- **THEN** the seed check from tasks.md MUST fail with a non-zero exit; a clean exit with that value is a defect

### Requirement: Deploy notice for a retired plan directory
When the agent directory's existing `config.yml` sets `plan.autosaveDir` to a path with a `.omo` segment, the installer SHALL print a notice that names the file, the key and its value and says plans now default to `.omp/plans` once the key is removed. It SHALL leave `config.yml` byte-identical and SHALL still finish the install.

#### Scenario: Custom plan directory
- **WHEN** the existing `config.yml` sets `plan.autosaveDir: docs/plans`, or does not set it
- **THEN** the installer prints no plan-directory notice

#### Scenario: Unreadable config
- **WHEN** the existing `config.yml` is not valid YAML
- **THEN** the installer prints no plan-directory notice, leaves the file unchanged and completes the install

#### Scenario: Negative control
- **WHEN** the existing `config.yml` sets `plan.autosaveDir: .omo/plans` and the installer runs
- **THEN** a silent or rewriting install MUST fail the requirement: the run reports the notice and `config.yml` stays byte-identical; no notice, or a rewritten file, is a defect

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

### Requirement: Install warns about gate pins that do not resolve
After installing an agent directory, the installer SHALL resolve the pins of `plan-reviewer`, `blocker-verifier`, `architecture-oracle` and `auditor` with the shipped resolver, from that directory's `config.yml` and agent definitions only, without starting a process, and SHALL print one warning per pin that does not resolve, naming the setting the resolver names. Warnings SHALL NOT fail the install.

#### Scenario: Every pin resolves
- **WHEN** every gate agent's pin resolves in that directory's configuration
- **THEN** the install prints no pin warning

#### Scenario: Role not set
- **WHEN** the agent directory's configuration sets `task.agentModelOverrides.auditor: "@audit"` and no `modelRoles.audit`
- **THEN** the install completes with exit code zero and prints a warning for `auditor` that names `modelRoles.audit`

#### Scenario: Each directory on its own configuration
- **WHEN** a deploy with `--with-profiles` installs a default agent directory whose configuration resolves every gate agent and a profile agent directory whose configuration leaves `auditor` on an unset role
- **THEN** only the profile's section of the output warns, and it names the profile's setting

#### Scenario: Only configuration and definitions are read
- **WHEN** the default and the profile agent directories each have a `.env` and an `agent.db`, and a deploy with `--with-profiles` runs
- **THEN** the pin checks open neither file, start no process, and leave both directories with the files the install alone would leave

#### Scenario: Configuration that does not parse
- **WHEN** an agent directory's `config.yml` is not valid YAML after the install
- **THEN** the install completes and prints, for that directory, one warning that the pins were not checked

#### Scenario: No omp on the machine
- **WHEN** the installer runs, as on a first deploy, with no `omp` on `PATH`
- **THEN** the pins resolve as with one, and no warning mentions `omp`

#### Scenario: Negative control
- **WHEN** a gate agent's pin names a role the directory's configuration does not set
- **THEN** an install that prints no warning for that agent, or fails because of it, MUST fail the requirement

### Requirement: Shipped setting references are checked before any change
The installer SHALL check every omp setting the shipped team-config Markdown names: the key of an `omp config get` or `omp config set` command, the path of a `cfg://` URL, and a dotted key of a code span `key: value` or after the word setting whose first segment opens a registered setting. Each SHALL name a registered setting (a `cfg://` path may name a group) and each value one it accepts; else the install SHALL fail before any write, naming file, line, reference and reason.

#### Scenario: Shipped team config passes
- **WHEN** `bun scripts/install-team-config.ts` runs with the repository's `team-config/` against an empty agent directory
- **THEN** the setting check finds nothing and the install completes

#### Scenario: Removed setting name
- **WHEN** a shipped skill tells the session to run `omp config get computer.backgroundFallback`, or to read `cfg://computer.backgroundFallback`, a setting omp no longer registers, and the installer runs
- **THEN** the install fails naming the skill's file and line, `computer.backgroundFallback` and that the setting is unknown, and the agent directory does not exist afterwards

#### Scenario: Value the setting does not accept
- **WHEN** a shipped rule names the code span `computer.takeover: takeover`, runs `omp config set computer.enabled maybe`, or runs `omp config set wait.idleTimeout banana`, a string the setting's own validation rejects
- **THEN** the install fails naming the file, line and reference and the reason omp's own setting checks give for the value, the checks a settings write runs (for `computer.takeover` its valid values, for `wait.idleTimeout` its duration format)

#### Scenario: Setting named in prose
- **WHEN** a shipped rule names the code span `computer.backgroundFallback` right after the word setting on one line, and the code span `computer.enabled` right after the word settings on another
- **THEN** the install fails naming the first line and `computer.backgroundFallback` as an unknown setting, names nothing for the second line, and the agent directory does not exist afterwards

#### Scenario: Setting group
- **WHEN** a shipped skill reads `cfg://computer`, the group of the `computer.*` settings
- **THEN** the setting check finds nothing in it and the install completes

#### Scenario: Names that are not settings
- **WHEN** shipped Markdown names prelude calls such as `computer.apps.open` or `computer.window(id)`, code spans such as `self.lock: Mutex<()>`, `display: none` or `usage: { totalTokens: 0 }`, or the placeholder command `omp config get KEY`
- **THEN** the setting check finds nothing in them and the install completes

#### Scenario: Every reference problem in one run
- **WHEN** two shipped files each name one unknown setting and a third names a value its setting does not accept
- **THEN** the one failed run names all three

#### Scenario: Negative control
- **WHEN** a shipped skill names `computer.backgroundFallback` in an `omp config get` command and the installer runs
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

### Requirement: Unknown arguments stop the install before any change
The installer SHALL accept no argument, `--with-profiles`, and `--help` or `-h`. Any other option, a value given to one of these flags, or a positional argument SHALL end the run with a non-zero exit code before any agent directory is created or changed, and stderr SHALL name the argument and hold the usage text.

#### Scenario: Unknown option on a first install
- **WHEN** `bun scripts/install-team-config.ts --dry-run` runs with an agent directory that does not exist
- **THEN** it exits non-zero, stderr names `--dry-run` and holds the usage text, and the agent directory still does not exist

#### Scenario: Value or positional argument
- **WHEN** the installer runs with `--with-profiles=false`, or with a path as a positional argument
- **THEN** it exits non-zero, stderr names that argument, and the agent directory does not exist

#### Scenario: Unknown option next to a known one
- **WHEN** the installer runs with `--with-profiles --dry-run`, or with `--help --dry-run`
- **THEN** it exits non-zero, stderr names `--dry-run`, and the agent directory does not exist

#### Scenario: Known arguments still install
- **WHEN** the installer runs without arguments, or with `--with-profiles`
- **THEN** it installs as before and exits zero

#### Scenario: Negative control
- **WHEN** the installer runs with the misspelt `--with-profile` over an agent directory that holds a locally edited shipped file
- **THEN** a run that exits zero, replaces that file, or changes or creates any other file in the directory MUST fail the requirement

### Requirement: Help prints the usage and installs nothing
With `--help` or `-h` and no unknown argument, the installer SHALL print a usage text on stdout that names the command, `--with-profiles` and `--help`, SHALL exit with code zero, and SHALL NOT create or change any agent directory.

#### Scenario: Help
- **WHEN** the installer runs with `--help`, with `-h`, or with `--help --with-profiles`, and the agent directory does not exist
- **THEN** stdout holds the usage text, stderr is empty, the exit code is zero, and the agent directory still does not exist

#### Scenario: Negative control
- **WHEN** the installer runs with `--help` over an agent directory that holds a locally edited shipped file
- **THEN** a run that replaces that file, creates a backup, or prints `Team config →` MUST fail the requirement
