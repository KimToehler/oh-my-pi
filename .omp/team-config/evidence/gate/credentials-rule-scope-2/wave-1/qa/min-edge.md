# QA row min-edge

Scenario (design D5): narrowed words still reach evidence

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS min-edge

Tracked captures (sha256, path):

    3e5b57433ab7ae4de67c38b65ccc275b76da24f6eaf31e1e9065152e965af918  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/min-edge/produced.txt
    bfe65b6130e0b73a70230c1026036c21c8d577059bbe66fa46b9cfbff6287c6a  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/min-edge/s1/2026-12-12T20-56-02-571Z_01a26c0a-950b-753e-89ba-48ab219ac3d0.jsonl
