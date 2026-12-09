# Review

- **Verdict**: REJECT
- **Reviewed digest**: 3f8ca717c07f69e4371559cc15c7c85227f204890f3c2956777bd0ff5463f648
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewA2, PlanReviewB2
- **Verifier**: blocker-verifier, BlockerTriage2
- **Models**: PlanReviewA2 openai-codex/gpt-6.1-sol, PlanReviewB2 openai-codex/gpt-6.1-sol, BlockerTriage2 openai-codex/gpt-6.1-sol
- **Round**: 2
- **Warnings**: PlanReviewA2 unprovable (openai-codex/gpt-6.1-sol vs none), PlanReviewB2 unprovable (openai-codex/gpt-6.1-sol vs none), BlockerTriage2 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Scope B (PlanReviewB2)

1. area: Executability / tasks 1.1 and 3.1
   defect: With the relative evidence paths specified by the tasks, session transcripts are written inside the disposable fixture instead of the retained capture directory. models.txt and calls.txt therefore remain empty, evidence verification fails, and fixture cleanup deletes the transcripts. This blocks every model-behaviour proof; recovery requires rerunning the sessions.
   evidence: tasks.md:3 defines E as a relative path; tasks.md:7,16 use its capture directories. qa/run-session.sh:7 creates "$C/session" in the caller's directory, but :10-11 changes to "$FX" before passing that relative path to --session-dir. packages/coding-agent/src/session/session-manager.ts:1373 resolves sessionDir against the process directory. qa/run-session.sh:20-24 subsequently searches the original capture directory, and qa/run.sh:11 deletes the fixture on exit.
   change: Canonicalize the capture directory before changing directories, and use that absolute path consistently for --session-dir and all capture processing. Add a focused harness control using the task's relative capture path that demonstrates transcripts and model/tool-call captures survive fixture cleanup.
   result: confirmed, blocking true, protected false: Tasks.md:3,7,16 prescribe relative capture paths. qa/run-session.sh:7 creates the retained session directory before :10 changes into the fixture; :11 passes the still-relative path to --session-dir. SessionManager resolves it against that process directory (session-manager.ts:1373), placing transcripts inside the fixture. The loop at run-session.sh:20-24 consequently finds no transcripts in the retained directory, leaving models.txt and calls.txt empty, and run.sh:11 removes the fixture on exit. This is a delivery/executability defect, not merely missing verification: later checks detecting empty evidence do not resolve it. Ordinary execution of tasks 1.1 and 3.1 loses the transcripts needed for the material model-behaviour proof.

## Residuals

none
