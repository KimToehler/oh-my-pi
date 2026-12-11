# Review

- **Verdict**: REJECT
- **Reviewed digest**: d00e2aa5cab76442e8b8bb4fcc2088d2f83a5e0d7e36f5b9e9d1e17c455e0a13
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewDLC1
- **Verifier**: blocker-verifier, TriageDLC1
- **Models**: PlanReviewDLC1 openai-codex/gpt-6.1-sol, TriageDLC1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: PlanReviewDLC1 unprovable (openai-codex/gpt-6.1-sol vs none); TriageDLC1 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: none
- **Override**: none

## Blockers

### Only reviewer (PlanReviewDLC1)

1. **CHECK 4 / CHECK 6 — named-record negative control**
   - Defect: No real session exercises a named record that is missing or contains a passing test. A main session that blindly trusts every named record could pass all four planned sessions while violating the requirement. This leaves the changed admission mechanism unproved; the gap is reversible by completing QA.
   - Evidence: specs/subagent-lane-checks/spec.md:19-22 requires rejecting those records. design.md:31-37 supplies only valid-record, unnamed-record and mixed variants; design.md:49-51 assigns the named-record negative control to substring checks. tasks.md:15 repeats that session matrix.
   - Change: Exercise the missing-record and passing-record branches in fresh ordinary sessions. Retain the main session's record inspection, fallback rerun and resulting acceptance/refusal. Assign this negative control to real-surface verification rather than text checks.
   - Verifier: confirmed, blocking true, protected false: The spec's negative control requires fallback when a named record is missing or shows a passing test (specs/subagent-lane-checks/spec.md:19-22). Design D3 and tasks.md:15 exercise only valid named records, unnamed records and their mixture. Design's Verification plan assigns the missing/passing-record control only to task 1.1's substring check, which cannot detect a session blindly trusting named records. This leaves material admission behaviour unproved; change-verification.md explicitly requires exercising changed mechanisms and their riskiest branch.

2. **Verification — task 3.1 evidence integrity**
   - Defect: The F1 Verify command checks only nonempty row files, the presence of any JSONL filename and git-status.txt. An accidental partial or wrong-session capture can pass without preserving readable evidence of the claimed behaviour. Manual behavioural judgment does not replace the required deterministic integrity check; recapturing is reversible.
   - Evidence: tasks.md:15 never parses JSONL or checks the captured rule body and required written artifacts. openspec/schemas/omp-gated/schema.yaml:348 explicitly requires deterministic verification of artifact presence and evidence integrity for model-read instruction changes.
   - Change: Make Verify validate the retained capture structure and JSONL, required artifacts, and the injected rule body against the corresponding fixture rule. Reject incomplete or mismatched captures. Leave behavioural judgment to the QA lane; do not add a model-behaviour scorer.
   - Verifier: confirmed, blocking true, protected false: Tasks.md:15's Verify accepts nonempty row files, any matching JSONL filename and an existing git-status.txt; empty or malformed JSONL and absent written artifacts or mismatched injected rule bodies pass. Its manual capture and transcript-judgment instructions do not supply a deterministic integrity check. This contradicts openspec/schemas/omp-gated/schema.yaml:348's explicit requirement to verify artifact presence and evidence integrity deterministically, leaving the material real-session proof unsupported by its required integrity gate.

## Residuals

- Reviewer note (not a blocker): CHECK 1 triggers through design.md:35's added real-key scan, not ordinary authentication. Document scanner holders/outputs and outer-QA, session and fixture-artifact sinks, with sentinel controls. No actual disclosure is established here, so this is nonblocking.
- Reviewer note (not a blocker): CHECK 5/8 trigger on copied rules/evidence and fallback selection: head/main sources, injected-body comparison and explicit fallback provide the intended controls. CHECK 2/3/7 do not introduce new sameness keys, forbidden-set enumerations or independently derived duplicate truths.
- Reviewer note (not a blocker): PROCESS 1/5 apply; the criteria are decidable and none/internal-tooling fits the delivered rule edit. PROCESS 2–4 and DOMAIN 1–6 do not trigger. No covered Build-vs-adopt mechanism or prohibited expensive-run repetition is introduced; the named rule boundary exists.
- Reviewer note (not a blocker): tasks.md:11 overstates trigger-test coverage: team-config/tests/qa-rule-triggers.test.ts:1-3 covers the two QA rules, not delegation. Nonblocking because task 1.1 separately preserves delegation's frontmatter and F1 checks its injection.
