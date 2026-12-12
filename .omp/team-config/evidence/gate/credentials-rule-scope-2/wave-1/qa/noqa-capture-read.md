# QA row noqa-capture-read

Scenario (design D5): driver output outside evidence, in a caller-named folder holding a driver word

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS noqa-capture-read

Tracked captures (sha256, path):

    a37d0fe2bec68f0f7d8736af0c880142b3468308db2282b9930ebd3a6ce311a1  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/noqa-capture-read/drivers/2026-12-12T20-57-18-282Z_01a26c0b-bcca-72a2-952f-a06c2af90223.jsonl
    cb61afa4e9395ad26f742ff3618374718e95e48ee34a0bf8b6597bf5983bfab4  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/noqa-capture-read/maestro/2026-12-12T20-57-04-657Z_01a26c0b-8791-76a3-abdd-ef0158500c7c.jsonl
    259a0ec74393e1819d5cb6264877ccdd745a9a3464667fb285d1f162a3ea1758  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/noqa-capture-read/produced.txt
