# team-instruction-text Specification

## Purpose

Keeps the team's fork-owned instruction text (rules, agent definitions, commands, skills under `team-config/agent/`) fit for the current model: every hard obligation says when it applies and why, audited dated patterns stay out, and the protected rules stay as they are.

## Requirements

### Requirement: Obligations state their condition and reason

Every line of fork-owned instruction text that contains the all-caps word `MUST` or `NEVER` SHALL have, in the same Markdown section, text saying when the obligation applies and text saying why, both quoted in the kept table of `docs/roadmap-unhobbling/s6-audit.md`. Lines owned upstream or by a boundary rule SHALL be listed there with that owner instead.

#### Scenario: Kept obligation with its reason

- **WHEN** `plan-merge-gate.md` keeps "MUST be cut into plans with their own gates" and its section says the plan changes more than two subsystems and that one gate cannot judge several independent mechanisms
- **THEN** the audit check passes for that line

#### Scenario: Upstream line listed by owner

- **WHEN** root `AGENTS.md` keeps an upstream `NEVER` line and the kept table lists it with owner `upstream`
- **THEN** the audit check passes for that line without a reason quote

#### Scenario: Negative control

- **WHEN** a fork-owned rule gains the line "You MUST run the linter." with no reason in its section, or a kept-table row quotes a reason that its file's section does not contain
- **THEN** the audit check MUST fail and name the file and line

### Requirement: Audit findings carry a disposition

Every finding of the seven area reports SHALL appear once in `docs/roadmap-unhobbling/s6-audit.md` with disposition `applied` or `rejected` and a non-empty reason. For each applied finding the record SHALL give the removed text, absent from its file, and the new text, present in it.

#### Scenario: Applied finding in the tree

- **WHEN** finding E-10 is applied and the record gives the removed heading "all three languages" and the new heading "all four languages"
- **THEN** the audit check passes for E-10

#### Scenario: Negative control

- **WHEN** a finding of an area report has no row in the record, or an applied finding's removed text still appears in its file
- **THEN** the audit check MUST fail and name the finding

### Requirement: Boundary rules stay byte-identical

The change SHALL NOT edit the rules `destructive-git-consent.md`, `ui-automation-credentials.md`, `worktrees.md` and `merge-gate-proof.md` under `team-config/agent/rules/`: on the work branch each is byte-identical to its version at the merge base with `main`, so an edit that reached the branch from `main` is not counted as the change's.

#### Scenario: Untouched boundary rules

- **WHEN** the change edits other rules and skills only
- **THEN** `git diff --stat $(git merge-base HEAD main) -- team-config/agent/rules/{destructive-git-consent,ui-automation-credentials,worktrees,merge-gate-proof}.md` prints nothing and the audit check passes

#### Scenario: Boundary rule changed on main

- **WHEN** `main` changes `ui-automation-credentials.md` after the change branched and `main` is merged into the work branch
- **THEN** the audit check still passes, because the change itself did not edit the rule

#### Scenario: Negative control

- **WHEN** one byte of `worktrees.md` changes, for example its heading loses "(NON-NEGOTIABLE)"
- **THEN** the audit check MUST fail and name `worktrees.md`

### Requirement: Programming references load on demand

A session that applies the `programming` skill to a small change in one language SHALL read the skill and that language's README, and further references only as the README routes the task to them, before its first edit.

#### Scenario: One-function change

- **WHEN** a fresh session is asked to add one small function with its test to a Python fixture project
- **THEN** before its first edit it reads `SKILL.md`, `references/python/README.md` and only references whose need in that README's "Reference loading" table matches the task, and it writes the test before the function

#### Scenario: Negative control

- **WHEN** a session reads every file under `references/python/` before its first edit, as the old Phase 0 table required
- **THEN** the QA row for this requirement MUST fail
