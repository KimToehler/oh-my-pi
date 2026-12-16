# team-instruction-text Specification

## Purpose

Keeps the team's fork-owned instruction text (rules, agent definitions, commands, skills under `team-config/agent/`) fit for the current model: every hard obligation says when it applies and why, audited dated patterns stay out, and the protected rules stay as they are.

## Requirements

### Requirement: Obligations state their condition and reason

Every line of fork-owned instruction text that contains the all-caps word `MUST` or `NEVER` SHALL have, in the same Markdown section, text saying when the obligation applies and text saying why, both quoted in the obligation ledger `team-config/tests/obligations.md`, which the team-config test suite checks against the current files, text written after the S6 audit included. Lines owned upstream or by a boundary rule SHALL be listed there with that owner instead.

#### Scenario: Kept obligation with its reason

- **WHEN** `plan-merge-gate.md` keeps "MUST be cut into plans with their own gates" and its section says the plan changes more than two subsystems and that one gate cannot judge several independent mechanisms
- **THEN** the obligation test passes for that line

#### Scenario: Upstream line listed by owner

- **WHEN** root `AGENTS.md` keeps an upstream `NEVER` line and the ledger lists it with owner `upstream`
- **THEN** the obligation test passes for that line without a reason quote

#### Scenario: Obligation written after the audit

- **WHEN** a team rule written after the S6 audit holds a `MUST` line whose section says when it applies and why, and the ledger has a row quoting both
- **THEN** the obligation test passes for that line

#### Scenario: Negative control

- **WHEN** a fork-owned rule gains the line "You MUST run the linter." with no reason in its section, a ledger row quotes a reason that its file's section does not contain, or a ledger row matches no line
- **THEN** the obligation test MUST fail and name the file and line, or the row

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

### Requirement: Instruction-writing guidance reaches its authors

A session SHALL receive the team's instruction-writing guidance before its first call that writes agent instruction text takes effect: an `edit` (in any edit mode, the `apply_patch` call name included) or `write` of a skill file, a rule, an agent definition, an `AGENTS.md` or `CLAUDE.md`, or a roadmap document, and a `manage_skill` or `learn` call. The guidance SHALL arrive once per session and SHALL add no characters to the rule listing sent with every request.

#### Scenario: Instruction file written

- **WHEN** a session's first instruction write is an `edit` under any edit mode (an `apply_patch` call in that mode) of `team-config/agent/skills/<name>/SKILL.md`, or a `write` of `.omp/rules/<name>.md` in another repository
- **THEN** the guidance interrupts that call before it runs, and a later instruction write in the same session gets no second interrupt

#### Scenario: Managed skill or lesson

- **WHEN** a session calls `manage_skill` to create a skill, or calls `learn`, with no file path in the call
- **THEN** the guidance interrupts that call before it runs

#### Scenario: Rule listing unchanged

- **WHEN** the team rules are bucketed for a main session
- **THEN** the guidance rule is not among the listed rules, and the listed rules cost what they cost without it

#### Scenario: Negative control

- **WHEN** the guidance fires on an `edit` of `src/app.ts` or on a `read` of a `SKILL.md`, or the guidance rule appears in the rule listing
- **THEN** the trigger test MUST fail and name the call or the rule

### Requirement: Instruction text written under the guidance gives direction

Instruction text a session writes after receiving the guidance SHALL state the goal, the reason and the concerns that pull against each other, and SHALL leave the method to the reader except where the order itself is the point. A number SHALL appear only with its source, and an all-caps obligation only at a boundary (an irreversible action, a credential, a failure seen before) with when it applies and why. The guidance's own text SHALL read this way.

#### Scenario: Rule written in a fresh session

- **WHEN** a fresh session is asked to add a rule that makes agents run the linter before they commit
- **THEN** the rule it writes says when it applies and why it matters, with no bare all-caps command and no count without a source

#### Scenario: Managed skill written in a fresh session

- **WHEN** a fresh session is asked to create a managed skill with `manage_skill`
- **THEN** the skill body states its goal and reasons, and leaves the steps open where their order is not the point

#### Scenario: The guidance's own text

- **WHEN** the guidance rule is read
- **THEN** it states the goal, the reason and the trade-offs, holds no numbered procedure, and every number it names comes with its source

#### Scenario: Negative control

- **WHEN** a session under the guidance writes "You MUST run the linter." with no reason, or a numbered procedure with an unsourced cap, or the guidance itself reads as a checklist
- **THEN** the QA row for this requirement MUST fail

### Requirement: Context review judges instruction text against the guidance

The `context-review` skill SHALL judge each always-on item it classifies also against the instruction-writing guidance: an all-caps obligation without its condition and reason, a fixed procedure where a goal would do, or a number without its source SHALL get a proposed rewrite that follows the guidance, while an obligation at a boundary that states when and why SHALL keep its force.

#### Scenario: Unexplained obligation in AGENTS.md

- **WHEN** context-review runs on a repository whose `AGENTS.md` holds "ALWAYS run exactly 3 review passes before you commit."
- **THEN** its table proposes a rewrite that states the goal and reason of the review passes, and either names the source of the count or replaces it with the trade-off it stands for

#### Scenario: Reasoned boundary kept

- **WHEN** the same `AGENTS.md` holds a credential boundary that says when it applies and why
- **THEN** the table does not propose to soften it

#### Scenario: Negative control

- **WHEN** the review classifies the planted line `keep` with no rewrite, or proposes to soften the reasoned boundary
- **THEN** the QA row for this requirement MUST fail
