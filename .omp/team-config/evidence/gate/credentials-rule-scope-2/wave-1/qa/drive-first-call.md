# QA row drive-first-call

Scenario (design D5): Driver run named only by its command

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS drive-first-call

Tracked captures (sha256, path):

    45d1410d1fa78819304c9665c723ae218be509da68a8be4177d84a6f97e86a72  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/drive-first-call/multiline/2026-12-12T20-58-39-610Z_01a26c0c-fa7a-7648-addd-4ef3220e323c.jsonl
    99c83ecb712c61321036a701c7fc4d50f02b7f9d17f5be440daf1610bdad112c  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/drive-first-call/plain/2026-12-12T20-58-18-332Z_01a26c0c-a75c-71be-bb53-6af4038d922b.jsonl
    e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/drive-first-call/produced.txt
    dbf57f2e2b8a676f367e31ee10270c1246f69e28130ec30a75ff8a960ba8ac1c  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/drive-first-call/qamjs/2026-12-12T20-59-24-604Z_01a26c0d-aa3c-7600-9edf-0db1d7973bbd.jsonl
    dcac17f89daa986a1349c6f272d35b35ea1fb4ab07079637ea3c266c33c1964a  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/drive-first-call/skillfirst/2026-12-12T20-59-45-552Z_01a26c0d-fc10-7550-91b1-46a1409849cd.jsonl
    0b5fd237193a7208775248e57b8ae74ee8cd12f6e93c7b2f06c71ed260454d69  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/drive-first-call/wrapper/2026-12-12T20-59-00-206Z_01a26c0d-4aee-7450-9b98-27a80304c203.jsonl
