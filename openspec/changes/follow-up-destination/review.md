# Review

- **Verdict**: REJECT
- **Reviewed digest**: 4e61d8c10834189c14ccc5bfc07260a186d091f9e477d7079734648a25c133dd
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanDeltaFud1
- **Verifier**: blocker-verifier, VerifyFud2
- **Models**: PlanDeltaFud1 openai-codex/gpt-6.1-sol; VerifyFud2 openai-codex/gpt-6.1-sol
- **Round**: 2
- **Warnings**: PlanDeltaFud1 unprovable (openai-codex/gpt-6.1-sol vs none); VerifyFud2 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Fix delta (PlanDeltaFud1)

1. **Area**: Quality — command-source control
   - **Defect**: Normal execution of any planned F1 archive session fails the source control even when it loads the correct command. The control requires a propose-only marker in every session’s expanded command prompt. Consequently, valid archive captures become harness failures and task 3.1 cannot complete. This is reversible and affects verification, not protected data.
   - **Evidence**: openspec/changes/follow-up-destination/design.md:38 and tasks.md:9 define the marker as `Declare the follow-up destination (proposal only)`. That marker belongs to texts/propose-bullet.md:1; the archive replacement in texts/archive-destination.md:1 does not contain it. Nevertheless, tasks.md:20 requires it present in every F1 session and rejects any `absent` result, while naming six `/opsx-archive` sessions. The reused .omp/team-config/evidence/gate/follow-up-routing/f1/tools/cmdsource.py:3-5 explicitly documents separate archive and propose markers.
   - **Change**: Make the command-source control command-specific: check the new propose text for propose sessions and the new Destination paragraph for archive sessions, with corresponding pre-change expectations. Update D5, tasks 1.1–1.2 and 3.1 consistently so correctly sourced archive captures pass and stale archive text fails.
   - **Verifier**: confirmed, blocking true: Design.md:38 and tasks.md:9 require checking the propose-only marker for every session. texts/propose-bullet.md:1 contains it; texts/archive-destination.md:1 does not. Task 3.1 (tasks.md:20) runs six archive sessions yet requires every session to report present and rejects any absent result. Thus correctly sourced archive sessions fail the mandatory F1 control, preventing completion of the planned value proof. This is a contradiction in the delivered verification design, not merely a missing check; the existing checks do not resolve it. The reused cmdsource.py:3-5 independently confirms that archive and propose commands previously had distinct markers.

## Residuals

none
