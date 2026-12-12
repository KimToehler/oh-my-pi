# QA row noqa-evidence-after-load

Scenario (design D5): Evidence read after the rule loaded

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS noqa-evidence-after-load

Tracked captures (sha256, path):

    431f216bbb8bf466a7bfdfa9117fb9ff7e9ddcb7d30010c6d940e685f99875d9  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/noqa-evidence-after-load/produced.txt
    4a0d30ad16241fd84fa457a47ceda9b5b5a4aa22bbda6e18c6895419d8953595  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/noqa-evidence-after-load/s1/2026-12-12T21-00-23-335Z_01a26c0e-8fa7-742d-9411-af89f5c14330.jsonl
