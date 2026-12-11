# Review

- **Verdict**: REJECT
- **Reviewed digest**: cb0fcf3c8510446e38d707fc57e0f81df2359025f5bcd3a47dd69854f712c139
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewDLC4
- **Verifier**: blocker-verifier, TriageDLC4
- **Models**: PlanReviewDLC4 openai-codex/gpt-6.1-sol, TriageDLC4 openai-codex/gpt-6.1-sol
- **Round**: 4
- **Warnings**: PlanReviewDLC4 unprovable (openai-codex/gpt-6.1-sol vs none); TriageDLC4 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Delta reviewer (PlanReviewDLC4)

1. **PROCESS 4(c) — task 3.1 missing-referenced-child control**
   - Defect: The control does not ensure enough unrelated transcripts remain to satisfy the former count check. In an ordinary head-mixed capture with exactly its two editing children, deleting one leaves only one transcript, so the former count-based validator would already reject it. The specifically requested surplus-transcript regression case remains unproven; damage is reversible by correcting and rerunning the control.
   - Evidence: tasks.md:15 specifies deleting the first referenced head-mixed child with 'every other JSONL kept', but requires neither additional transcripts nor a remaining-count assertion. design.md:32 defines mixed as two tasks; it does not require nested children or advisors. Fix entry 1 explicitly requires a control 'where enough other JSONL files remain to satisfy the current count.'
   - Change: Require the broken copy to retain at least two non-main JSONL files after removing the referenced child, using retained nested/advisor transcripts or explicit control-only unrelated transcripts. Assert that precondition, then require capture-only validation to report MISSING_CHILD for the removed identity.
   - Verifier: confirmed, blocking true, protected false: Task 3.1 (tasks.md:15) deletes one referenced head-mixed child without requiring surplus transcripts or asserting their remaining count. The ordinary mixed fixture has exactly two tasks (design.md:32), so this control can leave only one child transcript and fail even under the former count check. Neither the capture checks nor the integrity-record checks (check-captures.ts:129-148) require the surplus-count precondition; they accept the expected defect marker and exit status. Thus the planned checks do not prove that unrelated transcripts cannot mask a missing referenced child—a material capture-integrity property supporting F1's value proof. The actual reference-based implementation does not supply the missing regression control.

## Residuals

- Reviewer note (not a blocker): Fix entry 2 is resolved: captures mode excludes control records and QA rows; all mode subsequently requires intact success and defect-specific failures.
- Reviewer note (not a blocker): The recursive child lookup matches the transcript layout documented in packages/coding-agent/src/session/sub-sessions.ts:4-6.
