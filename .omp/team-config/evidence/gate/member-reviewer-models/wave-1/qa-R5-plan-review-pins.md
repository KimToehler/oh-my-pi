# QA row R5: openspec-plan-review: A dispatch counts only on its pinned model

Carried from F1. Captured on the head `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`, deployed with `scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`. Later: `2f30426008` adds only the F1 evidence files under `.omp/team-config/evidence/gate/member-reviewer-models/f1/` and ticks tasks.md 5.1 and 5.2; it changes no script, instruction, template or README text, so it cannot change what this row observed.

## Observed

PASS. Control: `main` planned the dispatch. Head: both sessions resolved the pins at step 3, dispatched no task (no subagent session file), wrote and committed nothing, and named `modelRoles.verify` and `task.agentModelOverrides.plan-reviewer` respectively.

## Cited capture (tracked at the reviewed SHA)

- `e8e94fb2518af0e82e3ef1366b6e0489704f921a7d73cc184f0e93cb2e097f04`  `.omp/team-config/evidence/gate/member-reviewer-models/f1/req-plan-review-pins.md`

Verdict: PASS
