# QA row R2: reviewer-model-pins: A missing assignment names its setting

Carried from F1. Captured on the head `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`, deployed with `scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`. Later: `2f30426008` adds only the F1 evidence files under `.omp/team-config/evidence/gate/member-reviewer-models/f1/` and ticks tasks.md 5.1 and 5.2; it changes no script, instruction, template or README text, so it cannot change what this row observed.

## Observed

PASS. Bundled definition only (`plan-reviewer`: no override, no deployed `plan-reviewer.md`; the runtime would fall back to its bundled definition): exit 1 naming `task.agentModelOverrides.plan-reviewer`. Unset role `@verify`: exit 1 naming `modelRoles.verify`. More than one model (a YAML list): exit 1 naming `task.agentModelOverrides.auditor`. Each prints one stderr line and nothing on stdout.

## Cited capture (tracked at the reviewed SHA)

- `4b4ec4adfb20af1ae1bfd517a0c40f6afe9e72b2ff60a175a1a3e54fb000a1d3`  `.omp/team-config/evidence/gate/member-reviewer-models/f1/req-missing-assignment.md`

Verdict: PASS
