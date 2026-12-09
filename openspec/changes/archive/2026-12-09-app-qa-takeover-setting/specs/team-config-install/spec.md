# Spec Delta

## ADDED Requirements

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
