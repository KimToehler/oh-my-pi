# F1 row: marker

Scenario: a 10-line validator rejection at stop; a 7-line validator rejection at propose
Command: bun .omp/team-config/evidence/gate/merge-gate-fail-closed/f1/run-f1.ts (row marker)
Expected: stop shows 6 lines and (4 more lines not shown); propose shows 4 lines and (3 more lines not shown)
Observed: {"stop":{"decision":"block","reason":"Merge gate: validate-gate-record.mjs rejected .omp/team-config/evidence/gate/f1.json (plan openspec/changes/f1-fixture) in /private/var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/mgfc-f1-3vnEsA/marker/worktrees/feature:\nrule 1\nrule 2\nrule 3\nrule 4\nrule 5\nrule 6\n(4 more lines not shown)\nFix the cause (re-review after code commits, store trailers verbatim, stage the artifacts), or state plainly that the gate is not passed and do not ask for merge approval."},"propose":{"block":true,"reason":"Plan local://marker-plan.md is not ready for approval: validate-gate-record.mjs --plan-only says\nrule 1\nrule 2\nrule 3\nrule 4\n(3 more lines not shown)\nAdd or fix the `## Merge gate` section and the `## Final verification wave` (F1, F2) per rule://plan-merge-gate, then propose again. Only a small change that will not go through a merge gate (a spike, or a one-file fix merged under the direct-commit exception) opts out, with the line `- Merge gate: not applicable (<reason>)`."}}
Verdict: PASS
