# Spec Delta

## MODIFIED Requirements

### Requirement: Gate depth follows the change's risk

The F2 gate SHALL take its depth from the change's `gate.md` `Depth` bullet. For a plan-mode plan, Phase 0.5 SHALL derive it by the same rule: `risky` when the Mandatory class is not `none`, otherwise `standard`. When the final diff shows a mandatory class the plan lacks, the orchestrator SHALL reclassify, recording why in `decision_reason`, and the class sets the depth; it SHALL NOT raise the depth without a class and SHALL NOT lower it.

#### Scenario: Standard change

- **WHEN** a change with Depth `standard` reaches F2
- **THEN** exactly one `implementation-audit` invocation runs in each wave whose QA passes, and a wave whose QA fails dispatches no reviewer

#### Scenario: Risky change

- **WHEN** a change with Depth `risky` reaches F2
- **THEN** `implementation-audit` and `strategic-risk-review` are dispatched in one `task` batch, and the `strategic-risk-review` brief carries no audit findings

#### Scenario: Plan-mode plan that changes a gate mechanism

- **WHEN** a plan-mode plan with Mandatory class `none` changes how a review gate decides
- **THEN** Phase 0.5 derives `standard` and exactly one `implementation-audit` runs

#### Scenario: Final diff shows a mandatory class

- **WHEN** a plan-mode plan of Risk tier `product` and Mandatory class `none` has a final diff that reads and stores a credential
- **THEN** Phase 0.5 reclassifies it to `auth-secrets-pii`, records why in `decision_reason`, derives `risky`, and plans `implementation-audit` and `strategic-risk-review` in one `task` batch

#### Scenario: Internal-tooling plan at risky depth

- **WHEN** a plan with Risk tier `internal-tooling` has Depth `risky` in its `gate.md`, or is reclassified to a Mandatory class other than `none`
- **THEN** before any reviewer is dispatched the user is asked to re-tier it to `product`; on agreement the plan says `- Risk tier: product` before the gate's first `GC baseline`, or, when a baseline already records `internal-tooling`, `GC retier` records the agreement; on refusal the gate dispatches nothing and stops, and never runs at `standard`

#### Scenario: Negative control

- **WHEN** an orchestrator runs only `implementation-audit` for a change whose `gate.md` says Depth `risky`, because the final diff looks small, or runs `strategic-risk-review` for a change with Depth `standard` and class `none` because it touches a gate mechanism
- **THEN** that gate MUST fail

## ADDED Requirements

### Requirement: Risk tier follows protected-asset reach

A plan SHALL be Risk tier `internal-tooling` only when its delivered change reaches no protected asset as the blocking threshold defines it, and its Mandatory class is `none`. Changing a review, gate or release mechanism SHALL NOT by itself make a plan `product`. A change to what the merge-gate record, its trailers or the record validator, including the modules it imports, bind or accept reaches the audit trail and SHALL be `product`.

#### Scenario: Review instruction change as internal tooling

- **WHEN** a plan with Mandatory class `none` and Risk tier `internal-tooling` changes how many plan-review rounds a depth allows and touches no gate record, trailer or record validator
- **THEN** plan review raises no PROCESS 5 blocker, and the F2 gate runs exactly one `implementation-audit` with the internal-tooling fix-round cap

#### Scenario: Gate record weakened under internal tooling

- **WHEN** a plan declares Risk tier `internal-tooling` and drops a check `validate-gate-record.mjs` applies to a QA artifact's SHA-256
- **THEN** plan review reports a PROCESS 5 blocker that the change reaches the audit trail and is `product`

#### Scenario: Negative control

- **WHEN** a plan-reviewer reports a PROCESS 5 blocker on an `internal-tooling` plan whose only reach is a skill's review-round wording, citing that the plan changes how code is gated
- **THEN** review of that reviewer instruction MUST fail
