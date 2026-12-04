# Review

- **Verdict**: REJECT
- **Reviewed digest**: 12088a56fe4919db2c7f042e30769eda8f3c5cd53eadf58024230c535270c1ff
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanRevVpsR4A, PlanRevVpsR4B
- **Verifier**: blocker-verifier, VerifVpsR4
- **Models**: PlanRevVpsR4A openai-codex/gpt-6.1-sol; PlanRevVpsR4B openai-codex/gpt-6.1-sol; VerifVpsR4 openai-codex/gpt-6.1-sol
- **Round**: 4
- **Awaiting**: none
- **Override**: none

## Blockers

### Scope A (PlanRevVpsR4A)

1. {"area": "correctness", "defect": "Preserved concurrency scenarios simultaneously require RED and forbid claiming RED. A normal concurrency-state change retains already-passing scenarios from a modified requirement; those scenarios cannot satisfy both criteria. This causes a reversible planning/gate stall.", "evidence": "openspec/changes/verification-plan-sizing/specs/verification-plan/spec.md:68 requires every concurrency-state scenario's test to be seen failing; :35 and :42-45 require baseline-pass evidence and prohibit RED claims for already-passing scenarios. design.md:33 also prescribes baseline-pass for preserved behaviour. openspec/schemas/omp-gated/schema.yaml:130-133 requires retaining the entire modified requirement, including its existing scenarios.", "change": "Explicitly distinguish changed scenarios requiring observed RED from preserved scenarios requiring baseline-pass plus GREEN, including in the concurrency-state requirement and its scenarios."}
   - Verifier: confirmed, blocking: The spec's concurrency-state requirement (specs/verification-plan/spec.md:68) unconditionally requires every scenario's test to be seen failing, reiterated by its interleaving scenario, while the preserved-behaviour requirement (:35, :42-45) forbids RED for tests already passing unchanged. design.md D2 explicitly prescribes baseline-pass for preserved behaviour, and schema.yaml:130-133 requires retaining existing scenarios in modified requirements. An ordinary concurrency change preserving existing scenarios therefore cannot satisfy both rules. This is a delivered-contract contradiction, not merely missing verification; it blocks valid product-change planning and is not an accepted residual or blocking exclusion in gate.md.
2. {"area": "correctness", "defect": "The proposed reviewer instruction rejects any per-slice full-stack run, including one justified run before each independently shipped slice merges. Such a plan obeys once-per-merge and needs no default-branch rerun, yet the new instruction makes it blocking. The resulting false rejection is reversible.", "evidence": "openspec/changes/verification-plan-sizing/design.md:88, proposal.md:17 and tasks.md:14 make a full-stack run required 'per slice branch or again on the default branch' blocking. However, specs/verification-plan/spec.md:82 permits one capture representing each merging tree, and :84-87 explicitly accepts the head capture without a subsequent default-branch run.", "change": "Tie rejection to redundant runs for the same merge/proof scope. Explicitly permit one justified head run for each independently merged slice; align the reviewer sentence with the requirement."}
   - Verifier: confirmed, blocking: design.md D7, proposal.md's review-instruction bullet, and tasks.md 2.2 explicitly make a full-stack run required 'per slice branch or again on the default branch' blocking. That disjunction rejects a normal plan with one justified head capture per independently merged slice and no default-branch rerun. In contrast, specs/verification-plan/spec.md's once-per-merge requirement permits captures representing each merging tree and rejects per-slice runs AND another default-branch run. The proposed reviewer rule thus falsely blocks compliant independently shipped changes. Planned baseline QA does not resolve a delivered-rule contradiction, and gate.md does not exclude it.

## Residuals

- Round 1 (PlanRevVpsR1A, PlanRevVpsR1B; triage VerifVpsR1): six findings confirmed blocking and fixed in c9d4ab550b (carried full-stack capture satisfies the merging-tree regression; fixture migration assigned; acceptance tests get baseline-pass plus GREEN; reviewer checks on a valid baseline plus one mutation per condition; QA sizing covers legacy and refused plans and missing negative-control rows and citations; tasks template F1 sizing checked).
- Round 2 (PlanRevVpsR2A, PlanRevVpsR2B; triage VerifVpsR2): four findings confirmed blocking (requirement identity without capability; RED contract against baseline-pass evidence, two findings; version-2 refusal through --digest and --reviewed untested) fixed in 38d48f18ad; budget spent, the user answered the exhaustion ask with Fix (2026-12-04) and approved further rounds.
- Round 3 (PlanRevVpsR3A, PlanRevVpsR3B; triage VerifVpsR3): two findings confirmed blocking (no planner session proves baseline-pass citation for preserved behaviour; conflicting Proof fields untested) fixed in d8883854f2.
