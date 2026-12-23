## MODIFIED Requirements

### Requirement: Plan refusal limits the opt-out to small changes outside a merge gate
When the plan check refuses a plan, the reason SHALL offer the opt-out line `- Merge gate: not applicable (<reason>)` only for a small change that will not go through a merge gate, naming a spike or a change the light path of the plan rule allows, as that rule defines it.

#### Scenario: Refused plan
- **WHEN** the `--plan-only` validator rejects a proposed plan
- **THEN** the reason carries the validator's detail, points to the plan rule, and offers the opt-out line only to a small change that will not go through a merge gate (a spike, or a change the rule's light path allows)

#### Scenario: Negative control
- **WHEN** the plan check refuses a plan for a multi-file feature and its reason tells the agent that any work which will not go through a merge gate may add the opt-out line, without limiting it to small changes, or names an exception that no rule defines
- **THEN** that refusal text MUST fail: it offers the opt-out as a route past any refused plan
