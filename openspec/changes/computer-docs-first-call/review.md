# Review

- **Verdict**: REJECT
- **Reviewed digest**: a4757394fbf0071e42a7d583d01a050d223ae74b205e1fc04c032205dc86ceb3
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewComputerDocs1
- **Verifier**: blocker-verifier, none
- **Models**: PlanReviewComputerDocs1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Awaiting**: triage
- **Override**: none

## Blockers

### Only reviewer (PlanReviewComputerDocs1)

1. **Area**: Correctness — mid-session documentation changes
   **Defect**: Changing the setting in an ordinary running Anthropic session immediately changes the provider-bound eval description, contrary to the promised byte-stable prefix. The advertised prelude snapshot retains live objects, not their rendered documentation fields. This causes reversible cache-prefix churn beyond the duplicate-guide/listing behaviour described in the plan.
   **Evidence**: openspec/changes/computer-docs-first-call/design.md:25-27 introduces live getters but claims the cached description retains its previous mode. packages/coding-agent/src/session/session-tools.ts:808-813 stores this.#host.evalPreludes() directly; packages/coding-agent/src/tools/eval.ts:165-174 reads the proposed getters whenever the description renders; packages/agent/src/agent-loop.ts:1122-1125 reads that description for each provider request. Default non-Gemini sessions use provider tool descriptions (packages/coding-agent/src/config/inline-tool-descriptors-mode.ts:7-9).
   **Change**: Freeze documentation-delivery metadata at the advertised prompt boundary while retaining live guide/topic access, or explicitly revise the byte-stability contract. Add a mid-session toggle test comparing actual provider-bound eval descriptions in both directions, with inlineToolDescriptors off.
   **Triage**: not triaged: the verifier has not returned
2. **Area**: CHECK 5 — tasks.md 2.1, executable selection
   **Defect**: F1 says to verify the final worktree head but invokes bare omp without selecting or building that head. On a normal developer installation where omp resolves to the installed release, these sessions exercise different code; first-call rows cannot establish the change's material behaviour. This is a reversible verification/executability defect.
   **Evidence**: openspec/changes/computer-docs-first-call/tasks.md:13 specifies `omp --mode rpc --no-session` and `omp -p`; no preceding task installs the worktree build or binds these commands to its source entry point. The same row requires evidence from the head after the last code commit.
   **Change**: Specify a worktree-pinned source CLI entry point for every F1 session, preserving the scratch repository as its cwd, or explicitly build and select a worktree-owned executable. Retain the selected entry point and reviewed revision with each capture.
   **Triage**: not triaged: the verifier has not returned

## Residuals

none
