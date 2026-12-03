# Review

- **Verdict**: REJECT
- **Reviewed digest**: c07dbf0b8a21aaafe7346b91ad53330e4a93cb21122d778eba241cef1231866a
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanRevVpsR3A, PlanRevVpsR3B
- **Verifier**: blocker-verifier, VerifVpsR3
- **Models**: PlanRevVpsR3A openai-codex/gpt-6.1-sol; PlanRevVpsR3B openai-codex/gpt-6.1-sol; VerifVpsR3 openai-codex/gpt-6.1-sol
- **Round**: 3
- **Awaiting**: none
- **Override**: none

## Blockers

### Scope B (PlanRevVpsR3B)

1. {"area": "Verification — preserved-behaviour evidence", "defect": "No planned fresh-session scenario proves that a planner labels an already-passing test baseline-pass rather than claiming RED. The retained baseline runs test the validator's acceptance behaviour; the sizing sessions consume evidence rather than author its provenance. Ordinary planning of preserved behaviour could therefore violate the evidence-honesty requirement while all planned checks pass. The resulting evidence gap is reversible.", "evidence": "specs/verification-plan/spec.md:35,42-45 requires a retained baseline-pass run, GREEN run and no RED claim. design.md:103 maps this requirement only to identity/duplicate-field validator tests and their own baseline runs. tasks.md:13,20 names no planner session given an already-passing test.", "change": "Add a fresh planner-session fixture containing an existing passing test. Retain the successful baseline tool interaction and authored verification plan; require its proof to identify baseline-pass and GREEN evidence without claiming RED. Name its task and F1 evidence path."}
   - Verifier: confirmed, blocking: The preserved-behaviour scenario in specs/verification-plan/spec.md:42-45 requires an authored entry naming baseline-pass and GREEN without claiming RED. design.md:103 maps it only to validator identity/duplicate-field tests and their own baseline evidence. Tasks 1.1 and 3.1 retain acceptance baselines, but no named fresh planner session authors provenance for an already-passing test; the sizing sessions consume citations instead. A planner falsely claiming RED can therefore pass the planned checks. This leaves a material model-authored behaviour without proof.
2. {"area": "Verification — conflicting Proof fields", "defect": "The planned ambiguity tests cover repeated Level fields but not repeated conflicting Proof fields. A parser that rejects repeated Level while silently selecting one of two Proof values would pass every named test yet accept ambiguous evidence, violating an explicit gate criterion. Repeated proof fields are plausible model-authored input; the damage is reversible but breaks the acceptance contract.", "evidence": "specs/verification-plan/spec.md:35,115 explicitly requires rejection of conflicting Proof fields. design.md:55 promises that refusal, but design.md:103 and tasks.md:7 list only 'conflicting Level fields refused'; tasks.md:20 adds no conflicting-Proof observation.", "change": "Add a RED-first conflicting-Proof test, preferably parameterizing the repeated-field test over Level and Proof. Use an otherwise-valid plan and assert the verification-plan ambiguity diagnostic; include its retained RED and GREEN outputs in req-entries.md."}
   - Verifier: confirmed, blocking: specs/verification-plan/spec.md:35,115 and design.md D3 explicitly require rejection of conflicting Proof fields. Task 1.1 names a conflicting-Level test but no conflicting-Proof test; design.md:103 repeats that coverage, and task 3.1 adds no such input. A parser that rejects repeated Level but selects one repeated Proof passes the named checks while accepting expressly forbidden ambiguous evidence. Plausible model-authored repeated fields therefore expose a material acceptance-contract verification gap.

## Residuals

- Round 1 (PlanRevVpsR1A, PlanRevVpsR1B; triage VerifVpsR1): six findings confirmed blocking and fixed in c9d4ab550b (carried full-stack capture satisfies the merging-tree regression; fixture migration assigned; acceptance tests get baseline-pass plus GREEN; reviewer checks on a valid baseline plus one mutation per condition; QA sizing covers legacy and refused plans and missing negative-control rows and citations; tasks template F1 sizing checked).
- Round 2 (PlanRevVpsR2A, PlanRevVpsR2B; triage VerifVpsR2): four findings confirmed blocking (requirement identity without capability; RED contract against baseline-pass evidence, two findings; version-2 refusal through --digest and --reviewed untested) fixed in 38d48f18ad; budget spent, the user answered the exhaustion ask with Fix (2026-12-04) and approved further rounds.
