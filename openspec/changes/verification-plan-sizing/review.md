# Review

- **Verdict**: REJECT
- **Reviewed digest**: 0eb7c489db6cee3e795bc4d35c998e234fa1e718ed5b524afdc728a7571aa1ff
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanRevVpsR2A, PlanRevVpsR2B
- **Verifier**: blocker-verifier, none
- **Models**: PlanRevVpsR2A openai-codex/gpt-6.1-sol; PlanRevVpsR2B openai-codex/gpt-6.1-sol
- **Round**: 2
- **Awaiting**: triage
- **Override**: none

## Blockers

### Scope A (PlanRevVpsR2A)

1. {"area": "CHECK 2 — Requirement identity (design D2–D3)", "defect": "Coverage identity omits the capability/spec path. An ordinary multi-capability change can contain identically named requirements with different behaviours. One requirement entry—and matching scenario names—can then satisfy coverage for both while proving only one. This can omit required verification; the planning error is reversible.", "evidence": "design.md:31,35 identifies entries only by requirement/scenario names; design.md:52 compares requirement names after whitespace/case normalization. The existing validator permits this input: team-config/agent/skills/review-work/scripts/validate-openspec-change.mjs:73–90 processes requirements separately in each spec without enforcing globally unique names. For example, specs/a/spec.md and specs/b/spec.md can both contain 'Authorization required' and 'Negative control', yet require different tests.", "change": "Include the spec/capability path in requirement and scenario identities throughout validation and F1 sizing, or explicitly reject ambiguous names. Add a control with equal requirement/scenario names in two specs and different proofs."}
   - Verifier: not triaged: the verifier has not returned
2. {"area": "Correctness — RED contract contradicts the planned acceptance evidence", "defect": "The delivered F1 contract requires RED evidence for every cheaper-level scenario, but this change explicitly plans baseline-pass evidence instead for acceptance scenarios. Executing the tasks as written therefore cannot satisfy its own new gate without inventing RED evidence or ignoring the contract. This blocks completion but is reversible.", "evidence": "specs/post-implementation-review/spec.md:7,17,26 requires each cheaper-level scenario's retained RED output and makes its absence fail. tasks.md:7 explicitly says acceptance tests already pass and retain a baseline-pass record with 'no RED claim'; tasks.md:20 and design.md:124 allow that record instead of RED in requirement rows. design.md:117 assigns these acceptance cases to the cheaper-level validator requirement.", "change": "Make the evidence contract consistent across specs, design, delivered instructions and this change's F1 tasks: either provide genuinely discriminating RED-backed proofs for these scenarios, or explicitly define when unchanged acceptance behaviour uses truthful baseline-pass evidence instead."}
   - Verifier: not triaged: the verifier has not returned

### Scope B (PlanRevVpsR2B)

3. {"area": "Verification — F1 acceptance-test evidence", "defect": "The planned F1 evidence cannot satisfy its own criteria: acceptance scenarios deliberately retain baseline-pass output instead of RED, while the modified requirement requires RED for every cheaper-level scenario. Normal execution therefore either fails the gate or misreports passing tests as RED. This is reversible, but blocks the stated value proof.", "evidence": "specs/post-implementation-review/spec.md:7,14-17 requires retained RED and GREEN per cheaper-level scenario. tasks.md:7 explicitly says six acceptance tests already pass unchanged and must make no RED claim; tasks.md:20 and design.md:124 substitute baseline-pass records in F1 requirement rows. design.md:106 additionally claims the concurrency acceptance test is seen failing first, contradicting tasks.md:7.", "change": "Align the requirements, delivered instructions and F1 evidence policy: explicitly permit honest baseline-pass evidence for preserved acceptance behaviour, or use genuinely discriminating paired tests that fail before implementation. Remove the contradictory RED claim."}
   - Verifier: not triaged: the verifier has not returned
4. {"area": "Verification — task 1.2 CLI-mode integration", "defect": "No planned negative test explicitly exercises schema-version enforcement through --digest and --reviewed. Omitting the new schemaVersion argument from main can leave both modes accepting a version-2 folder without a plan while the listed plain-mode refusals, gate refusal and installer acceptance tests pass. Ordinary review/apply commands use these modes, so this misses material enforcement behaviour; damage is reversible.", "evidence": "design.md:49 and tasks.md:8 require updating three callers, including main for --digest and --reviewed. tasks.md:7 specifies version refusal cases without assigning either mode; tasks.md:13 adds only valid version-2 installer fixtures. The existing mode tests use changeFixture without an installed schema (team-config/agent/skills/review-work/scripts/validate-openspec-change.test.ts:623-626,670-682), and main has a separate validation call at validate-openspec-change.mjs:857.", "change": "Explicitly test missing-plan version-2 refusals through both --digest and --reviewed, asserting the verification-plan diagnostic rather than an unrelated review-record failure. Include valid-plan and legacy controls so forgetting main's schemaVersion wiring fails the selected tests."}
   - Verifier: not triaged: the verifier has not returned

## Residuals

- Round 1 (PlanRevVpsR1A, PlanRevVpsR1B; triage VerifVpsR1): six findings confirmed blocking and fixed in c9d4ab550b (carried full-stack capture satisfies the merging-tree regression; fixture migration assigned; acceptance tests get baseline-pass plus GREEN; reviewer checks on a valid baseline plus one mutation per condition; QA sizing covers legacy and refused plans and missing negative-control rows and citations; tasks template F1 sizing checked).
