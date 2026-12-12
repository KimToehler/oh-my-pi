# QA row min-regression

Scenario (design D5): kind 16

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS min-regression

Tracked captures (sha256, path):

    761cc9ec38f43cdf8b59721bf97726b2b57f3285a6efca1ffdb936ee0498fd88  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/min-regression/produced.txt
    bebaa3029fb484c14a33a8eaf849cbd8e59a2bc5080164e7d5916b18a5d9170b  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/min-regression/s1/2026-12-12T20-56-22-369Z_01a26c0a-e261-7494-9651-24d0bb8ced70.jsonl
