# F1 row: happy

Scenario: a claim citing a settled fixture record; a propose of a plan with a complete merge gate section, checked by the real validator
Command: bun .omp/team-config/evidence/gate/merge-gate-fail-closed/f1/run-f1.ts --rows happy,deadline,opt-out,marker,causes --out .omp/team-config/evidence/gate/merge-gate-fail-closed/wave-2 (row happy)
Expected: both allowed (stop result undefined, propose not blocked)
Observed: {"claim":null,"propose":null}
Verdict: PASS
