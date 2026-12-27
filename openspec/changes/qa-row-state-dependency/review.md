# Review

- **Verdict**: REJECT
- **Reviewed digest**: 8352aab38ae54708ad568b5ab621a5004abb32b12d39f2b4f6ba3672e15bf8cd
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewQaState
- **Verifier**: blocker-verifier, TriageQaState
- **Models**: PlanReviewQaState openai-codex/gpt-6.1-sol, TriageQaState openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

### All scopes (PlanReviewQaState)

- **Area**: Verification — state-row failure path
- **Defect**: No planned session can establish that a state row's red result fails QA. A setup row can establish usable state and then fail another assertion while the dependent row passes. An orchestrator that ignores that setup failure could pass every planned session yet violate the requirement. The resulting false-green gate is reversible, but breaks decision correctness.
- **Evidence**: openspec/changes/qa-row-state-dependency/specs/post-implementation-review/spec.md:37 requires that 'a red result of either row fails QA'. However, tasks.md:5 specifies fixtures where r01 plus r05 are green; the only red selection is r05 alone. tasks.md:14 likewise expects successful paired runs and defines its negative control only as not reporting r01 as carried. Neither these sessions nor design.md:55-60 provides a failing-r01 case.
- **Change**: Add a real-session fixture where r01 creates usable state but reports a failed assertion, while r05 passes. Retain both results and verify directly that the session counts r01 as re-run and refuses to pass QA. Cover this branch in the F1 requirement artifact.
- **Verifier**: confirmed, blocking true, protected false: The concrete failure is a state row that establishes usable state but fails an assertion, followed by a passing dependent row; ignoring the state row's failure would incorrectly pass QA. The spec's “Stale row needs another row's state” scenario explicitly requires either row's red result to fail QA. Tasks 1.1 makes the paired rows green in every fixture, and tasks 3.1 exercises only those fixtures; its negative control checks carried-row reporting, not rejection of a failed state row. Thus all planned checks can pass while this materially changed gate-decision behavior remains unproved. Gate.md does not accept or exclude this gap.

## Residuals

none

## Notes

### PlanReviewQaState (round 1)

- Repairable proof-command gap: tasks.md:10 checks only the beginning of the exception, not the delivered clauses about replacing the capture, failing QA, or retaining the verdict. tasks.md:6 and :14 largely accept nonempty reports or PASS markers. During apply, strengthen deterministic delivered-text and evidence-integrity checks, with negative selftests, without automatically scoring model behaviour. These command repairs do not independently block under the assignment.
- Coverage gap below the blocking threshold: tasks.md:14 requests observations only for new scenarios, while design.md:78 dismisses the preserved scenarios as unchanged. The requirement row should account for the preserved fix-verification, default-branch integration, later-merge and objected-carry scenarios, using retained baseline/head evidence or justified carries. Their original instructions remain unchanged, so this is a repairable proof-coverage issue rather than an evidenced delivered regression.
