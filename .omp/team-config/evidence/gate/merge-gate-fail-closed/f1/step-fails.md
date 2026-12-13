# F1 row: step-fails

Scenario: a claim whose cited record path is a directory in a linked worktree
Command: bun .omp/team-config/evidence/gate/merge-gate-fail-closed/f1/run-f1.ts (row step-fails)
Expected: stop refused with EISDIR
Observed: {"decision":"block","reason":"Merge gate: the claim check failed (EISDIR: illegal operation on a directory, read). Fix the cause, or state plainly that the gate has NOT run and do not ask for merge approval."}
Verdict: PASS
