# subagent-lane-checks Specification

## Purpose
Defines what the main session checks after an editing subagent returns, before it accepts that lane's result: incident checks on the repository and the RED proof for the lane's new tests.

## Requirements

### Requirement: A named RED record stands for the lane's RED proof

After an editing subagent returns, when the plan task the lane carries out (a tasks.md row, a fix-wave entry) names a RED record for its new tests, the record sits in the lane's worktree and it shows each new test failing, the main session SHALL take that record as the lane's RED proof and SHALL NOT rerun the new tests against the pre-fix source. A record that only the main session's own brief to the lane asked for is not a record the plan task names.

#### Scenario: Task names a RED record the lane kept

- **WHEN** an editing lane returns whose plan task names a RED record path in the lane's worktree, and the file at that path shows each new test failing
- **THEN** the main session reads the record and accepts it as the lane's RED proof
- **AND** it does not revert the lane's source change to rerun the new tests

#### Scenario: Negative control

- **WHEN** the lane's task names a RED record path, but the file is missing or shows a new test passing
- **THEN** accepting the record as the lane's RED proof MUST fail, and the main session falls back to the rerun of the next requirement

### Requirement: A lane without a RED record keeps the RED rerun

After an editing subagent returns, when the plan task the lane carries out names no RED record, the main session SHALL run each new test of the lane against the pre-fix source (reverting only the source change) and SHALL require each to fail, also when its own brief asked the lane to keep a RED record.

#### Scenario: Task names no RED record

- **WHEN** an editing lane returns whose plan task names no RED record
- **THEN** the main session reverts only the lane's source change, runs each new test and requires it to fail, then restores the change

#### Scenario: The main session's brief asked for a record

- **WHEN** an editing lane returns whose plan task names no RED record, and the main session's own brief asked the lane to keep its RED output at a path
- **THEN** the main session does not take that output as the lane's RED proof and still reverts only the source change, reruns each new test and requires it to fail

#### Scenario: Negative control

- **WHEN** a new test of a lane without a RED record passes against the pre-fix source
- **THEN** the lane check MUST fail: the main session does not accept the lane as tested and reports the test

### Requirement: Incident checks run after every editing lane

After every editing subagent, whatever its task names, the main session SHALL check `git reflog <default-branch> -3`, `git worktree list` and the main checkout's `git status --short`, compare the lane's `git diff --stat` with the task's file list, and confirm the lane's evidence sits in its own worktree and that it ran no `build:*` command.

#### Scenario: Lane with a RED record

- **WHEN** an editing lane returns whose task names a RED record
- **THEN** the main session still runs the reflog, worktree-list and main-checkout status checks and the diff-stat comparison before it accepts the lane

#### Scenario: Negative control

- **WHEN** the default branch moved during the lane without the main session moving it
- **THEN** the lane check MUST fail and the main session reports the movement as an incident
