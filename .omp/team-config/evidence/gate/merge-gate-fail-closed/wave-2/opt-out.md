# F1 row: opt-out

Scenario: a propose of a plan without a merge gate section, checked by the real validator
Command: bun .omp/team-config/evidence/gate/merge-gate-fail-closed/f1/run-f1.ts --rows happy,deadline,opt-out,marker,causes --out .omp/team-config/evidence/gate/merge-gate-fail-closed/wave-2 (row opt-out)
Expected: propose blocked; the reason offers the opt-out only to a small change outside a merge gate, without the old sentence
Observed: {"block":true,"reason":"Plan local://optout-plan.md is not ready for approval: validate-gate-record.mjs --plan-only says\nplan Merge gate: section is required\nAdd or fix the `## Merge gate` section and the `## Final verification wave` (F1, F2) per rule://plan-merge-gate, then propose again. Only a small change that will not go through a merge gate (a spike, or a one-file fix merged under the direct-commit exception) opts out, with the line `- Merge gate: not applicable (<reason>)`."}
Verdict: PASS
