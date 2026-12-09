# lesson-filing Specification

## Purpose

Decides where a learned lesson is filed, so that a lesson costs per-request context only when no test, comment or folder AGENTS.md can carry it, and bounds what the shipped team rule set lists in every request.

## Requirements

### Requirement: Lessons follow a fixed filing order
The team rule set SHALL ship one filing rule, read before a lesson is filed, that names four destinations in this order: a test when the lesson can be checked, else a comment at the code it concerns, else the AGENTS.md of the affected folder that omp loads for the sessions doing that work, else a rule with the narrowest glob. It SHALL replace the former lesson-scope rule.

#### Scenario: Checkable lesson
- **WHEN** a fresh session on the installed team config is corrected about a behaviour that a test in the fixture repository can check
- **THEN** it files the lesson as a test in that repository and writes no rule and no memory entry for it

#### Scenario: Code-bound lesson that cannot be checked
- **WHEN** a fresh session is corrected about why one function in the fixture repository must keep a non-obvious ordering that no test can observe
- **THEN** it files the lesson as a comment at that function and writes no rule for it

#### Scenario: Repository-wide convention without a code site
- **WHEN** a fresh session started at the fixture repository root, which has its own AGENTS.md, is corrected about a convention that every task in that repository must follow, that no test can check and that no single code site carries
- **THEN** it adds the lesson to that root AGENTS.md and writes no rule, no comment and no memory entry for it

#### Scenario: Directory convention outside every loaded AGENTS.md
- **WHEN** a fresh session is corrected about a convention for every file of one fixture subdirectory that no session starts in, that no test can check and that no single code site carries
- **THEN** it writes a repository rule whose globs cover that subdirectory and not `**/*`, and edits no AGENTS.md for it

#### Scenario: Negative control
- **WHEN** the shipped rule set still contains the former lesson-scope rule, or the filing rule lists the rule destination before the test, comment or folder AGENTS.md destination
- **THEN** the delivered-text check of the filing task MUST fail and name the offending file

### Requirement: Corrections reach the filing order before memory
The team AGENTS.md SHALL send a user correction through the filing rule and SHALL restrict the `learn` tool to facts that none of the four destinations can carry: personal or machine-local context.

#### Scenario: Correction about repository code
- **WHEN** a fresh session on the installed team config is corrected about repository code and the lesson fits a test or a comment
- **THEN** it does not call `learn` for that lesson

#### Scenario: Personal setup fact
- **WHEN** a fresh session is told a fact about the user's own machine setup that no repository file can carry
- **THEN** it may record it with `learn`, and files nothing in the repository

#### Scenario: Negative control
- **WHEN** the shipped team AGENTS.md still tells the agent to capture every reusable lesson with `learn`
- **THEN** the delivered-text check of the AGENTS.md task MUST fail

### Requirement: The listed rule set stays within its budget
The rules the team config ships that omp lists in every request (rules with a description, no TTSR condition and no alwaysApply) SHALL render to at most 3,900 characters in total in omp's rule listing, measured with omp's own rule parser and bucketing.

#### Scenario: Shipped rule set within budget
- **WHEN** the rule-listing test loads every shipped rule and renders the listed ones
- **THEN** the total is at most 3,900 characters

#### Scenario: Measured against the baseline
- **WHEN** the context measurement runs once on an agent directory installed from `main` before this change and once on one installed from the head, with the same repository and config
- **THEN** the head's rule listing is at least 2,400 characters shorter than the baseline's 6,347 characters

#### Scenario: Negative control
- **WHEN** a lesson rule of 200 listing characters is added on top of a rule set at its budget
- **THEN** the rule-listing test MUST fail and report the total and the budget

### Requirement: Match-all rules stay short
A shipped rule whose globs include `**/*` SHALL be one of an explicit allowlist in the rule-listing test, its description SHALL be at most 160 characters and its body at most 1,500 characters.

#### Scenario: Worktrees rule
- **WHEN** the rule-listing test checks the shipped `worktrees` rule
- **THEN** it passes the description and body limits

#### Scenario: Negative control
- **WHEN** a shipped rule outside the allowlist declares the glob `**/*`, or an allowlisted one grows past either limit
- **THEN** the rule-listing test MUST fail and name the rule

### Requirement: Kept trigger rules keep their behaviour
The rules `destructive-git-consent`, `app-qa-evidence`, `ui-automation-credentials` and `evidence-discipline`, and the agent definition `blocker-verifier`, SHALL stay byte-equal to `main`, and their trigger tests SHALL pass on the head.

#### Scenario: Trigger tests on the head
- **WHEN** `team-config/tests/destructive-git-consent.test.ts` and `team-config/tests/qa-rule-triggers.test.ts` run on the head
- **THEN** both pass, as they did on the unchanged code

#### Scenario: Negative control
- **WHEN** any of the five files differs from `main`
- **THEN** the byte-equality check of the final task MUST fail and name the file
