# F1 row: deadline

Scenario: a stalled validator at stop under the real 30 s host budget; a stalled plan validator at propose; B-02 measurement in this repository
Command: bun .omp/team-config/evidence/gate/merge-gate-fail-closed/f1/run-f1.ts --rows happy,deadline,opt-out,marker,causes --out .omp/team-config/evidence/gate/merge-gate-fail-closed/wave-2 (row deadline)
Expected: stop refused after the 25 s deadline and before 30 s with the stalled validator gone; propose blocked with the extension's plan-check reason, not the host's timeout text; repository claim check plus one validator run below 25 s
Observed: {"stop":{"decision":"block","reason":"Merge gate: the claim check did not finish within 25 s; the claim was not checked. Retry, or state plainly that the gate has NOT run and do not ask for merge approval."},"propose":{"block":true,"reason":"Merge gate: the plan check did not finish within 25 s; propose again in a later message."},"proposeElapsedMs":25003,"planValidatorEnded":true,"repositoryClaim":{"decision":"block","reason":"Merge gate: no team-config.merge-gate/v3 record .omp/team-config/evidence/gate/f1-absent-record.json with reviewed_sha cabf86b3275b869b57b694cbb6952d21ab5bf857 exists in this repository or its linked worktrees. Run review-work, or state plainly that the gate has NOT run and do not ask for merge approval."}}
Elapsed ms: 25011
Validator process ended: yes
Repository claim check ms: 80
Validator run upper bound ms: 337
Verdict: PASS
