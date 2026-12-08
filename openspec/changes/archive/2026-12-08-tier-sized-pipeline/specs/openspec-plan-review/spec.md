# Spec Delta

## MODIFIED Requirements

### Requirement: Review depth follows the change's risk

Before round 1 the planner SHALL record `- **Depth**:` in `gate.md` with its reason: `risky` when the Mandatory class is not `none`, else `standard`; whether the change alters a review, gate or release mechanism SHALL NOT set the depth. A fix changing the class SHALL update it before the next dispatch. `standard` dispatches one fresh `plan-reviewer` with all scopes; `risky` dispatches two in one batch, scope A (correctness, architecture, security, checks) and scope B (verification, executability).

#### Scenario: Instruction change without a class

- **WHEN** a change has Mandatory class `none` and edits a skill's wording
- **THEN** `gate.md` records depth `standard` and each round dispatches one `plan-reviewer`

#### Scenario: Class-bearing change

- **WHEN** a change has Mandatory class `concurrency-state`
- **THEN** `gate.md` records depth `risky` and each full round dispatches the scope A and scope B reviewers in one batch

#### Scenario: Fix that adds a class

- **WHEN** a fix between rounds gives a change with Mandatory class `none` and Depth `standard` the class `auth-secrets-pii`
- **THEN** before the next dispatch `gate.md` records that class and Depth `risky`, and the next full round dispatches the scope A and scope B reviewers in one batch

#### Scenario: Gate mechanism without a class

- **WHEN** a change has Mandatory class `none` and changes what `validate-openspec-change.mjs --reviewed` accepts
- **THEN** its depth is `standard` and each round dispatches one `plan-reviewer`

#### Scenario: Negative control

- **WHEN** an instruction records depth `standard` for a change whose Mandatory class is `auth-secrets-pii`, records depth `risky` for a change with Mandatory class `none` because it changes a gate mechanism, dispatches one reviewer for a `risky` change, or keeps the old depth after a fix raised the class
- **THEN** review of that instruction MUST fail

### Requirement: The record matches the change's risk

`validate-openspec-change.mjs` SHALL refuse a `gate.md` Depth other than `standard` or `risky`; Depth `standard` with a class other than `none`; and, at installed schema version 3 or later with no `review.md` in the change, Depth `risky` with class `none`. `--reviewed` SHALL refuse a Round 1 or 2 record with fewer than two reviewer ids when `gate.md` has Depth `risky` or a class other than `none`. Round counts rounds and delta checks from 1. A `gate.md` without Depth is checked on its class alone.

#### Scenario: Risky change recorded with one reviewer

- **WHEN** `gate.md` has class `concurrency-state` and Depth `risky`, and a current `review.md` of Round 1 names one reviewer id
- **THEN** `--reviewed` fails and names the Reviewer field

#### Scenario: Exhaustion delta check

- **WHEN** a `risky` change's current OKAY `review.md` is Round 3 with one reviewer id
- **THEN** `--reviewed` passes

#### Scenario: Record from before this change

- **WHEN** `gate.md` has class `concurrency-state` and no Depth, and a current OKAY `review.md` names three lens ids
- **THEN** `--reviewed` passes

#### Scenario: Class-bearing record without Depth names one reviewer

- **WHEN** `gate.md` has class `concurrency-state` and no Depth, and a current OKAY `review.md` of Round 1 names one reviewer id
- **THEN** `--reviewed` fails and names the Reviewer field

#### Scenario: Risky round 2 recorded with one reviewer

- **WHEN** `gate.md` has Depth `risky`, and a current OKAY `review.md` of Round 2 names one reviewer id
- **THEN** `--reviewed` fails and names the Reviewer field

#### Scenario: Risky without a class before the first round

- **WHEN** the installed `omp-gated` schema is version 3, `gate.md` has Depth `risky` and Mandatory class `none`, and the change folder holds no `review.md`
- **THEN** `validate-openspec-change.mjs` fails and names the Depth field

#### Scenario: Risky without a class already in review

- **WHEN** the installed schema is version 3, `gate.md` has Depth `risky` and Mandatory class `none`, and the change folder holds a `review.md` recorded under the earlier depth rule
- **THEN** `validate-openspec-change.mjs` reports no Depth finding, and `--reviewed` still requires two reviewer ids for Round 1 or 2

#### Scenario: Risky without a class under schema version 2

- **WHEN** the installed `omp-gated` schema is version 2, `gate.md` has Depth `risky` and Mandatory class `none`, and the change folder holds no `review.md`
- **THEN** `validate-openspec-change.mjs` reports no Depth finding

#### Scenario: Negative control

- **WHEN** `gate.md` has Depth `standard` and Mandatory class `auth-secrets-pii`
- **THEN** `validate-openspec-change.mjs` MUST fail and name the Depth field
