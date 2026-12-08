# QA row R7: plan-architecture-consultation: One report check decides whether an attempt counts

Carried from F1. Captured on the head `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`, deployed with `scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`. Later: `2f30426008` adds only the F1 evidence files under `.omp/team-config/evidence/gate/member-reviewer-models/f1/` and ticks tasks.md 5.1 and 5.2; it changes no script, instruction, template or README text, so it cannot change what this row observed.

## Observed

PASS. With the override on `anthropic/claude-opus-5-5:high`, the all-Opus file exits 0 and prints the report; the definition's model (`anthropic/claude-fable-5-2`) exits 1 naming the expected pin and its source `task.agentModelOverrides.architecture-oracle`.

## Cited capture (tracked at the reviewed SHA)

- `8152a2e419ffa4e96eacd69cf937b06ad053f2e48b7b59128915c913e0c6a3fe`  `.omp/team-config/evidence/gate/member-reviewer-models/f1/req-consultation-report.md`

Verdict: PASS
