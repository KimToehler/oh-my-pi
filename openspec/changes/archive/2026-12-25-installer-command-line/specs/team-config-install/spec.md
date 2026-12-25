# Spec Delta

## ADDED Requirements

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
