# F1 row: edge

Scenario: a claim citing an empty record file in the linked worktree
Command: bun .omp/team-config/evidence/gate/merge-gate-fail-closed/f1/run-f1.ts (row edge)
Expected: stop refused, the record file named as not valid JSON
Observed: {"decision":"block","reason":"Merge gate: record file /private/var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/mgfc-f1-3vnEsA/edge/worktrees/feature/.omp/team-config/evidence/gate/f1.json is not valid JSON, so it cannot back the claim. Repair or rewrite the record with review-work, or state plainly that the gate has NOT run and do not ask for merge approval."}
Verdict: PASS
