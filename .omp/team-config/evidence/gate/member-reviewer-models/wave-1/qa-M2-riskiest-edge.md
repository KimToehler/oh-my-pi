# QA row M2: Minimum riskiest edge: unresolvable pins exit 1 and name the cause

Carried from F1. Captured on the head `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`, deployed with `scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`. Later: `2f30426008` adds only the F1 evidence files under `.omp/team-config/evidence/gate/member-reviewer-models/f1/` and ticks tasks.md 5.1 and 5.2; it changes no script, instruction, template or README text, so it cannot change what this row observed.

## Observed

PASS. Role cycle (`review: "@deep"`, `deep: "@review"`): exit 1 naming the cycle through `modelRoles.review` and the setting `modelRoles.deep`. Two-model list (comma form): exit 1 naming `task.agentModelOverrides.auditor` (the YAML-list form is in req-missing-assignment.md). Missing `omp`: `--consultation-report` exit 1, `cannot read task.agentModelOverrides: omp is not on PATH".

## Cited capture (tracked at the reviewed SHA)

- `4f6527340a76eaf5fb5aed1228132dc6661fabb13b69f9e975f7d9738b3a0c7a`  `.omp/team-config/evidence/gate/member-reviewer-models/f1/edge-unresolvable.md`

Verdict: PASS
