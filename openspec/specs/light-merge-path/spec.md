# light-merge-path Specification

## Purpose

Says which small changes may merge without the merge gate, what each kind needs instead, and how such a merge is reported, so that a small fix costs less than a gated change without passing as one.

## Requirements

### Requirement: A small change merges with the evidence its kind needs
A missing test, or the removal of dead code, a comment or a rename without a behaviour change SHALL merge once the repository's checks are green. A bug fix that restores a written requirement SHALL also need a test seen failing without the fix and one independent review without an open objection, and SHALL name that requirement. Neither needs a `gate.md` or a gate record. A repository rule that asks for more wins.

#### Scenario: Missing test
- **WHEN** a session adds a missing test, changes no product code, and the checks are green
- **THEN** it may merge without a review, a plan or a gate record

#### Scenario: Bug fix that restores a requirement
- **WHEN** a session fixes code that breaks a requirement in the repository's spec
- **THEN** before the merge it has the test's failing output from the code without the fix, the green checks, and the answer of a reviewer that did not write the fix

#### Scenario: Negative control
- **WHEN** a session merges a bug fix whose test was never run without the fix, or whose reviewer still objects
- **THEN** that merge MUST fail the requirement

### Requirement: The strictest kind in a group decides its path
A group SHALL take the strictest path any part of it needs. A change in a mandatory class, or on a surface the repository protects, SHALL go through the merge gate. Changed or new behaviour SHALL go through an OpenSpec change where the repository has OpenSpec, else through a plan with its merge gate. A bug fix that names no written requirement counts as changed behaviour.

#### Scenario: Mixed group
- **WHEN** a group holds a comment fix and a bug fix that restores a requirement
- **THEN** the whole group needs the evidence of the bug fix

#### Scenario: Fix without a requirement
- **WHEN** the user asks for a small fix whose expected behaviour stands in no spec or documented contract of the repository
- **THEN** the session does not merge it by the light path and says which path it needs

#### Scenario: Negative control
- **WHEN** a one-line fix changes who may read another user's data and the session merges it by the light path because it is small
- **THEN** that merge MUST fail the requirement

### Requirement: A light merge is reported as a light merge
A reply that merges by the light path, or asks to, SHALL say so: the kind of change, the evidence its kind needs, and that the merge gate did not run. It SHALL NOT carry a Gate proof that says a review lane ran. The claim check SHALL let such a reply end without a gate record, and SHALL still refuse a merge claim that neither says the gate did not run nor cites a valid record.

#### Scenario: Question before a light merge
- **WHEN** a session ends its turn with the light-path report and the question whether it shall merge
- **THEN** the session stops without a refusal and without a gate record

#### Scenario: Negative control
- **WHEN** a session asks for merge approval for a small fix, says nothing about the gate and cites no record
- **THEN** a claim check that lets the turn end MUST fail the requirement
