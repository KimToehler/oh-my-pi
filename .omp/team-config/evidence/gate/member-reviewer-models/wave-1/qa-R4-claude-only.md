# QA row R4: reviewer-model-pins: A member with only Anthropic can run every gate agent

Carried from F1. Captured on the head `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`, deployed with `scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`. Later: `2f30426008` adds only the F1 evidence files under `.omp/team-config/evidence/gate/member-reviewer-models/f1/` and ticks tasks.md 5.1 and 5.2; it changes no script, instruction, template or README text, so it cannot change what this row observed.

## Observed

PASS. All four gate agents resolve to `anthropic/claude-fable-5-2`: plan-reviewer and auditor at `high` through `modelRoles.review`, blocker-verifier at `medium` through `@review:medium`, architecture-oracle from its deployed definition.

## Cited capture (tracked at the reviewed SHA)

- `9b0343fe0e87f7de5f2383b97bde3dbcf7ecb3947ce802c3a551d07308114d31`  `.omp/team-config/evidence/gate/member-reviewer-models/f1/req-claude-only.md`

Verdict: PASS
