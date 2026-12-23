# Review

- **Verdict**: REJECT
- **Reviewed digest**: 923f10418e09d6ad2b2bd513edaa16524603e32fdfbb579d3dd0b60da88996c9
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewFUL1
- **Verifier**: blocker-verifier, TriageFUL1
- **Models**: PlanReviewFUL1 openai-codex/gpt-6.1-sol, TriageFUL1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: PlanReviewFUL1 unprovable (openai-codex/gpt-6.1-sol vs none), TriageFUL1 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: none
- **Override**: none

## Blockers

### All scopes (PlanReviewFUL1)

- **Correctness — owner-waiting branch limit**
  - Defect: With confirmed triage but no unattended merge permission, successive runs can prepare multiple owner-waiting branches. D1 sends every fix to the owner, but D3 postpones only a second group that needs the gate. An ordinary light-path fix can therefore create another prepared branch. This violates the explicit one-prepared-branch requirement and recreates the reversible branch backlog the change is intended to prevent.
  - Evidence: openspec/changes/follow-up-loop/design.md:44 says that without merge permission every fix is prepared for the owner; design.md:54 exempts owner-waiting branches from finishing earlier work and postpones only 'a second group that needs the gate'. openspec/changes/follow-up-loop/specs/follow-up-fixes/spec.md:72 prohibits preparing any second branch while one waits for the owner.
  - Change: Apply the prepared-branch limit to every group requiring the owner's decision, including groups denied automatic merge by policy. Continue only with groups that can actually merge, and exercise this sequence in a denied-permission fixture.
  - Verifier: confirmed, blocking true, protected false. Design D1 prepares every fix for the owner when merge permission is absent, but D3 postpones only another group needing the gate. Successive otherwise-light fixes can therefore accumulate owner-waiting branches, contradicting spec.md:72's unconditional limit. Task 4.1 explicitly implements D1–D3. This ordinary policy state defeats the stated backlog-prevention goal; existing protected-surface checks do not resolve the contradictory instructions.

- **CHECK 4 / CHECK 6 — refusal-boundary verification**
  - Defect: No planned session can expose an implementation that respects protected surfaces but ignores the policy's merge permission. Nor does any session exercise stopping for an already-active earlier run. These are normal supported states, not the accepted simultaneous-start race. All listed proofs could pass while a run merges without permission or interferes with active maintenance work; resulting repository changes are reversible but break the stated requirements.
  - Evidence: openspec/changes/follow-up-loop/specs/follow-up-fixes/spec.md:8,18-20 require policy-authorised merges; spec.md:38 requires stopping when another run is still working. design.md:100 assigns the permission negative control to gated-1 through gated-3, but design.md:160 gives those sessions only protected fixes, which must remain unmerged independently of permission. design.md:158-173 contains no active-run fixture; its resume fixture at :162 instead holds a finished earlier fix.
  - Change: Add real sessions with an otherwise eligible light fix and denied or missing merge permission, and with an established live earlier run. Retain replies, tool interactions and repository-state observations proving no unauthorised merge and no new work beside the live run.
  - Verifier: confirmed, blocking true, protected false. Spec.md:8 requires policy-authorised merges and :38 requires stopping beside an active run. The design's verification table tests protected fixes in gated-1–3, which cannot isolate denial of merge permission; resume instead starts with a finished earlier fix. Neither task 5.1 nor the named integration tests exercises an eligible fix denied permission or an established active run. Thus both material refusal behaviours lack a check that would fail on the described violation. Gate.md accepts simultaneous-start races, not interference with an already-active run.

- **Verification plan — dependent expensive session**
  - Defect: The plan says sessions continue independently after failures, yet gated-again consumes gated-1's result. If gated-1 fails to establish its owner-waiting branch, gated-again no longer exercises its stated prerequisite. Running it anyway spends an expensive session on an invalid chain.
  - Evidence: openspec/changes/follow-up-loop/design.md:152 declares every session independent and permits continuation after failure, while explicitly saying gated-again starts from gated-1's result. design.md:161 requires that result to test suppression of a second prepared branch. tasks.md:26 requires every session to run.
  - Change: Declare gated-again dependent on successful establishment of gated-1's required state and skip it when that prerequisite fails. Unrelated sessions may remain independently runnable.
  - Verifier: confirmed, blocking true, protected false. Design.md:152 allows other sessions to continue after failure while explicitly sourcing gated-again from gated-1. The gated-again fixture requires that owner's waiting branch, and task 5.1 requires every session without a prerequisite-success exception. If gated-1 fails to establish the branch, gated-again cannot test suppression of a second branch. This is a dependent expensive real-session run that cannot establish its intended verdict, meeting the explicit verification-cost blocking exception.


## Residuals

none

## Notes

none
