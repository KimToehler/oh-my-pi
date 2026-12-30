# gate-convergence-usage Specification

## Purpose

Lets the people and agents who run the merge gate look up the commands and options of `gate-convergence.mjs` from the script itself, without changing the recorded state of a gate.

## Requirements

### Requirement: Help prints the usage and changes no gate state
With `--help` or `-h` and no malformed option, `gate-convergence.mjs` SHALL print its usage text on stdout, print nothing on stderr and exit with code zero, with or without a command, `--repo` or `--plan`. It SHALL NOT run the command and SHALL NOT create or change any file. A malformed option, which is an unknown one, one without its value, or one with a value it does not take, SHALL still end the run with a non-zero exit code, also next to `--help`.

#### Scenario: Help without a repository
- **WHEN** the script runs with only `--help`, or with only `-h`
- **THEN** stdout holds the usage text, stderr is empty and the exit code is zero

#### Scenario: Help next to a command
- **WHEN** `baseline --sha HEAD --help` runs with a valid `--repo` and `--plan` in a checkout without a ledger
- **THEN** stdout holds the usage text and no `BASELINE` line, the exit code is zero, and `.omp/team-config/` still does not exist

#### Scenario: Unknown option next to help
- **WHEN** the script runs with `--help --unknown`
- **THEN** it exits non-zero, stderr names `--unknown`, and stdout is empty

#### Scenario: Option without its value next to help
- **WHEN** the script runs with `--help --repo`, or with `--help --repo --plan x`
- **THEN** it exits non-zero, stderr names `--repo`, and stdout is empty

#### Scenario: Value for the help option
- **WHEN** the script runs with `--help=x`
- **THEN** it exits non-zero, stderr names `--help`, and stdout is empty

#### Scenario: Negative control
- **WHEN** `exempt --sha HEAD --reason generated --help` runs with a valid `--repo` and `--plan` on a gate whose ledger holds a baseline and whose HEAD is one commit after it
- **THEN** a run that appends an event to the ledger, prints `RECORDED`, or changes any other file in the checkout MUST fail the requirement

### Requirement: The usage text covers every command and option
The usage text SHALL list every command the script accepts, each with exactly the options that command reads and with its optional ones marked as optional, and SHALL list every option the script accepts with the form of its value and its meaning. It SHALL state the exit codes 0, 1 and 3.

#### Scenario: Options of a command
- **WHEN** the usage text is printed
- **THEN** its entry for `wave` names `--repo`, `--plan`, `--lane`, `--snapshot` and `--outcome` as required and `--trailer`, `--blocker` and `--mechanism` as optional

#### Scenario: Command that needs no plan
- **WHEN** the usage text is printed
- **THEN** its entry for `patch` names `--repo`, `--base`, `--head` and `--out`, and not `--plan`

#### Scenario: Negative control
- **WHEN** the usage text omits a command, omits an option a command reads, such as `--mechanism` for `wave`, or offers one the command ignores, such as `--outcome` for `ready`
- **THEN** the check of the usage text MUST fail and name the command
