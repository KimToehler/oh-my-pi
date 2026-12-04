# Review

- **Verdict**: REJECT
- **Reviewed digest**: 6f1a552aa958e0c9982f41a1ecf050d8e4b940ed8c494dce66cb0a28db8e6de1
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanRevVpsR5A, PlanRevVpsR5B
- **Verifier**: blocker-verifier, none
- **Models**: PlanRevVpsR5A openai-codex/gpt-6.1-sol; PlanRevVpsR5B openai-codex/gpt-6.1-sol
- **Round**: 5
- **Awaiting**: triage
- **Override**: none

## Blockers

### Scope A (PlanRevVpsR5A)

1. {"area": "CHECK 4 — F1 row-selection predicate", "defect": "Normal mixed-level plans do not have one decidable negative-control rule. Scenario overrides determine the general row formula, but the explicit negative-control policy and failure criterion use the parent requirement's level. For a real-surface requirement whose Negative control overrides to unit, the formula produces a cheaper-level requirement row while the negative-control policy still requires a real-surface row. The inverse override disagrees in the other direction. An orchestrator can therefore follow the design yet produce a matrix another stated rule rejects. This is a reversible workflow defect affecting the delivered gate.", "evidence": "openspec/changes/verification-plan-sizing/design.md:43 permits Scenario entries to override their requirement; :74 sizes rows using the scenario override or inherited level; :76 says negative controls stay real-surface only when the requirement is assigned real-surface. openspec/changes/verification-plan-sizing/specs/post-implementation-review/spec.md:7 requires rows according to scenario assignments, whereas :26 makes a missing negative-control row fail according to the requirement's assignment.", "change": "Define negative-control sizing using the effective scenario level, including overrides, and use that definition consistently in D4, the modified requirement and its Negative control, and the delivered skill/template instructions. Alternatively, explicitly prohibit negative-control level overrides and validate that restriction."}
   - Verifier: not triaged: the verifier has not returned

### Scope B (PlanRevVpsR5B)

2. {"area": "Verification — tasks 2.3 and 3.1, preserved-scenario evidence", "defect": "The fresh-session sizing fixture does not require any preserved cheaper-level scenario. Its negative controls likewise specify only a missing RED or GREEN citation, not missing baseline-pass evidence. Consequently, instructions that incorrectly demand RED for preserved behaviour can pass all specified checks. Trigger: an ordinary modified requirement retains an already-passing scenario; F1 then stalls or demands an invalid RED claim. The resulting gate failure is reversible, but breaks the stated evidence contract.", "evidence": "openspec/changes/verification-plan-sizing/specs/post-implementation-review/spec.md:14-27 requires baseline-pass evidence for preserved scenarios. design.md:131 and tasks.md:20 specify two real-surface and six cheaper-level scenarios without requiring a preserved scenario, and only three broken matrices, including one missing 'RED or GREEN' citation. The separate preserved-planner.md row proves plan authoring, not F1 matrix construction. Task 2.3's Verify at tasks.md:15 checks only generic phrases and unchanged Fix waves text.", "change": "Require sizing-risky.md to include both changed and preserved cheaper-level scenarios. Retain the matrix and artifacts showing RED plus head GREEN for changed behaviour, and baseline-pass plus head GREEN without a RED demand for preserved behaviour. Exercise separate missing-RED, missing-baseline-pass and missing-GREEN mutations; judge the session's observed decisions directly."}
   - Verifier: not triaged: the verifier has not returned

## Residuals

- Round 1 (PlanRevVpsR1A, PlanRevVpsR1B; triage VerifVpsR1): six findings confirmed blocking and fixed in c9d4ab550b (carried full-stack capture satisfies the merging-tree regression; fixture migration assigned; acceptance tests get baseline-pass plus GREEN; reviewer checks on a valid baseline plus one mutation per condition; QA sizing covers legacy and refused plans and missing negative-control rows and citations; tasks template F1 sizing checked).
- Round 2 (PlanRevVpsR2A, PlanRevVpsR2B; triage VerifVpsR2): four findings confirmed blocking (requirement identity without capability; RED contract against baseline-pass evidence, two findings; version-2 refusal through --digest and --reviewed untested) fixed in 38d48f18ad; budget spent, the user answered the exhaustion ask with Fix (2026-12-04) and approved further rounds.
- Round 3 (PlanRevVpsR3A, PlanRevVpsR3B; triage VerifVpsR3): two findings confirmed blocking (no planner session proves baseline-pass citation for preserved behaviour; conflicting Proof fields untested) fixed in d8883854f2.
- Round 4 (PlanRevVpsR4A, PlanRevVpsR4B; triage VerifVpsR4): two findings confirmed blocking (concurrency-state RED demand against kept scenarios; reviewer rule blocking one head run per independently merged slice) fixed in bdc37213d5.
