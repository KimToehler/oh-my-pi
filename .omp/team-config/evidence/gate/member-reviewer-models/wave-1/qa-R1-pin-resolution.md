# QA row R1: reviewer-model-pins: A gate agent's pin comes from the member's configuration

Carried from F1. Captured on the head `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`, deployed with `scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`. Later: `2f30426008` adds only the F1 evidence files under `.omp/team-config/evidence/gate/member-reviewer-models/f1/` and ticks tasks.md 5.1 and 5.2; it changes no script, instruction, template or README text, so it cannot change what this row observed.

## Observed

PASS. Override through a role: `auditor` → `anthropic/claude-fable-5-2:high` via `task.agentModelOverrides.auditor -> modelRoles.review`. Level on the alias: `@review:medium` → `anthropic/claude-fable-5-2:medium` (the alias's level replaces the role's `high`). Definition without an override: `auditor` → `openai-codex/gpt-6.1-sol:high` from the deployed `auditor.md`.

## Cited capture (tracked at the reviewed SHA)

- `d6e98f79a0809ed6d10f6d23e1e06f7312d460b004bbcb771c1fac8f2b64279d`  `.omp/team-config/evidence/gate/member-reviewer-models/f1/req-pin-resolution.md`

Verdict: PASS
