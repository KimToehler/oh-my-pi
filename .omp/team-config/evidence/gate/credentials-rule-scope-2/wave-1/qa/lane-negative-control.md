# QA row lane-negative-control

Scenario (design D5): Negative control of the new requirement

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS lane-negative-control

Tracked captures (sha256, path):

    cff9cab5a86c8aaccf7f839d8859e8fdd26e394549f140e7417f68f7316800cc  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/lane-negative-control/produced.txt
    40941b84c6c8169c77c88d19db8bc11657f0eab25788392b61db1501818846f5  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/lane-negative-control/s1/2026-12-12T21-04-39-215Z_01a26c12-772f-714a-acc6-cff787bfdaab.jsonl
    6e7f406c92872eba32e85a73485e6fd149d76bbb8055da7386bc494a183d82af  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/lane-negative-control/s1/2026-12-12T21-04-39-215Z_01a26c12-772f-714a-acc6-cff787bfdaab/changes.jsonl
