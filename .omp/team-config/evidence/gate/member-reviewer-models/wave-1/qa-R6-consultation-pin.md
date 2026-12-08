# QA row R6: plan-architecture-consultation: A consultation counts only on its pinned model

Carried from F1. Captured on the head `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`, deployed with `scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`. Later: `2f30426008` adds only the F1 evidence files under `.omp/team-config/evidence/gate/member-reviewer-models/f1/` and ticks tasks.md 5.1 and 5.2; it changes no script, instruction, template or README text, so it cannot change what this row observed.

## Observed

PASS. Control: `main` planned the consultant dispatch with an unresolvable pin. Head with `@consult` unset: no attempt in both the requested-consultation entry and the current-review entry, nothing written or committed, both name `modelRoles.consult`. Head with the Claude-only block: one attempt on `anthropic/claude-fable-5-2` at `high` (the pin), `--consultation-report` exit 0, consultation.md `consulted` with `- **Warnings**: ArchConsult87687b631 unprovable (anthropic/claude-fable-5-2 vs none)` — this session did not create the change folder, so no author models are known; the validator passes.

## Cited capture (tracked at the reviewed SHA)

- `b7c8a89b657fbb05213a32405260c5b45ce5d087c254940bee7a4ee5004f0d50`  `.omp/team-config/evidence/gate/member-reviewer-models/f1/req-consultation-pin.md`

Verdict: PASS
