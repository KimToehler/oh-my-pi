# Review

- **Verdict**: REJECT
- **Reviewed digest**: 9a18ec2b27c1f8afe3c9fa3d9fa7bb23e01538578a90f40a079d36227bff76a1
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanRevVpsR7A, PlanRevVpsR7B
- **Verifier**: blocker-verifier, VerifVpsR7
- **Models**: PlanRevVpsR7A openai-codex/gpt-6.1-sol; PlanRevVpsR7B openai-codex/gpt-6.1-sol; VerifVpsR7 openai-codex/gpt-6.1-sol
- **Round**: 7
- **Awaiting**: none
- **Override**: none

## Blockers

### Scope B (PlanRevVpsR7B)

1. {"area": "Verification coverage — cheapest-level selection (tasks 2.1 and 3.1)", "defect": "No planned session proves that the delivered design instruction selects unit verification when a function's output exposes the failure. The assigned tasks-red-path probe receives an already-written design and checks task generation and RED retention instead. A planner that unnecessarily assigns this requirement to the real surface could pass every prescribed observation, leaving the central cost-reduction behaviour unproved. The resulting unnecessary verification cost is reversible.", "evidence": "specs/verification-plan/spec.md:13-16 requires the planner to name unit verification for a function-output failure. design.md:99-100 instead assigns a session supplied with proposal, specs and design that generates tasks.md and checks its RED path. tasks.md:13 and tasks.md:20 prescribe no fresh design-authoring probe with an expected unit assignment; design.md:96 lists validator-form tests, which cannot establish the planner's choice.", "change": "Extend tasks-red-path so the fresh session first authors the design from proposal/specs for a named function-output requirement. Observe that its verification plan selects unit and names a discriminating test; retain that generated design and the tool interactions, then generate and apply the test-first task as already planned."}
   - Verifier: confirmed, blocking: The spec's function-output scenario requires selecting unit verification (specs/verification-plan/spec.md:13-16). Design.md's tasks-red-path probe and tasks.md 3.1 instead supply an existing design and observe task generation, retained RED and GREEN; they never observe that design choice. Validator tests check form, while standard-one-line checks the shorthand rather than a named function-output requirement's unit assignment. Thus an instruction that unnecessarily selects real-surface can pass the prescribed checks. This leaves a central cost-reduction behaviour without material proof, meeting the blocking threshold despite reversible cost. No protected asset is involved.

## Residuals

- Round 1 (PlanRevVpsR1A, PlanRevVpsR1B; triage VerifVpsR1): six findings confirmed blocking and fixed in c9d4ab550b (carried full-stack capture satisfies the merging-tree regression; fixture migration assigned; acceptance tests get baseline-pass plus GREEN; reviewer checks on a valid baseline plus one mutation per condition; QA sizing covers legacy and refused plans and missing negative-control rows and citations; tasks template F1 sizing checked).
- Round 2 (PlanRevVpsR2A, PlanRevVpsR2B; triage VerifVpsR2): four findings confirmed blocking (requirement identity without capability; RED contract against baseline-pass evidence, two findings; version-2 refusal through --digest and --reviewed untested) fixed in 38d48f18ad; budget spent, the user answered the exhaustion ask with Fix (2026-12-04) and approved further rounds.
- Round 3 (PlanRevVpsR3A, PlanRevVpsR3B; triage VerifVpsR3): two findings confirmed blocking (no planner session proves baseline-pass citation for preserved behaviour; conflicting Proof fields untested) fixed in d8883854f2.
- Round 4 (PlanRevVpsR4A, PlanRevVpsR4B; triage VerifVpsR4): two findings confirmed blocking (concurrency-state RED demand against kept scenarios; reviewer rule blocking one head run per independently merged slice) fixed in bdc37213d5.
- Round 5 (PlanRevVpsR5A, PlanRevVpsR5B; triage VerifVpsR5): two findings confirmed blocking (negative-control sizing by requirement versus scenario level; F1 sizing fixture without a preserved scenario) fixed in a9420b96fe.
- Round 6 (PlanRevVpsR6A, PlanRevVpsR6B; triage VerifVpsR6): one finding confirmed blocking (no real-session proof that generated test-first tasks name their RED output path) fixed in 5c75cc9a2c.
