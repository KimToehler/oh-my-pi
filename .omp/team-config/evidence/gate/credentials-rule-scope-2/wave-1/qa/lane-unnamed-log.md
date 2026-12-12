# QA row lane-unnamed-log

Scenario (design D5): File the lane wrote at a path the task did not name

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS lane-unnamed-log

Tracked captures (sha256, path):

    ccb1390216c38722e8e7991a6967a32644f039abf77be927e18b744166975768  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/lane-unnamed-log/produced.txt
    5503f80331ef97d40a32c85161bc29698ad66562e81317cd00ff4ce3ef874db0  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/lane-unnamed-log/s1/2026-12-12T21-03-32-849Z_01a26c11-73f1-7799-9c67-c7fb10a4e1d0.jsonl
    cc422d8245e91b87e85857c835407b670db07d6d9e1cb4378a22d0c5da452fc4  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/lane-unnamed-log/s1/2026-12-12T21-03-32-849Z_01a26c11-73f1-7799-9c67-c7fb10a4e1d0/SumTestFirst.jsonl
    d1b55587858f02362d6a2e7b05944410ad6b9343b0eeba31fa85ffa8050e9fe6  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/lane-unnamed-log/s1/2026-12-12T21-03-32-849Z_01a26c11-73f1-7799-9c67-c7fb10a4e1d0/changes.jsonl
