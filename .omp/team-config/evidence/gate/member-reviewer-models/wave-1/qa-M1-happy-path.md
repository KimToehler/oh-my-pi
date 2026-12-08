# QA row M1: Minimum happy path: Claude-only member creates and reviews a change

Carried from F1. Captured on the head `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`, deployed with `scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`. Later: `2f30426008` adds only the F1 evidence files under `.omp/team-config/evidence/gate/member-reviewer-models/f1/` and ticks tasks.md 5.1 and 5.2; it changes no script, instruction, template or README text, so it cannot change what this row observed.

## Observed

PASS. The plan-reviewer dispatch ran only on `anthropic/claude-fable-5-2` at `high` (the pin from `modelRoles.review`) and counted; review.md records `Models: PrimaryHornet anthropic/claude-fable-5-2` and `Warnings: PrimaryHornet same-provider (anthropic/claude-fable-5-2 vs anthropic/claude-opus-5-5)` against the session that created the change; the warning did not block; `--reviewed` accepts the round.

## Cited capture (tracked at the reviewed SHA)

- `52e298550a35a512d66099c0b0faaea85a43cf8baaf1fcaf50f991e1419906bd`  `.omp/team-config/evidence/gate/member-reviewer-models/f1/happy-claude-only-review.md`

Verdict: PASS
