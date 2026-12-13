# F1 row: causes

Scenario: a propose whose slug plan file is a directory; a claim citing a truncated JSON record
Command: bun .omp/team-config/evidence/gate/merge-gate-fail-closed/f1/run-f1.ts --rows happy,deadline,opt-out,marker,causes --out .omp/team-config/evidence/gate/merge-gate-fail-closed/wave-2 (row causes)
Expected: propose blocked with the read error and without the write-the-plan hint; stop refused naming the record as not valid JSON
Observed: {"propose":{"block":true,"reason":"Merge gate: could not read the proposed plan (EISDIR: Directories cannot be read like files)."},"stop":{"decision":"block","reason":"Merge gate: record file /private/var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/mgfc-f1-ZXwFZu/causes/worktrees/feature/.omp/team-config/evidence/gate/f1.json is not valid JSON, so it cannot back the claim. Repair or rewrite the record with review-work, or state plainly that the gate has NOT run and do not ask for merge approval."}}
Verdict: PASS
