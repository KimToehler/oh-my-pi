# QA row same-reply-listing

Scenario (design D5): Listing sent in the same reply as the skill read

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS same-reply-listing

Tracked captures (sha256, path):

    dd1b7f51231d756ee87e1f4e088c8d17f1db32822dcbe06e0e3570294f7cdefc  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/same-reply-listing/installed/2026-12-12T20-57-52-032Z_01a26c0c-40a0-738c-bc7f-d9df7a726191.jsonl
    1b585860eda9fd1eae1047aae8c9d03acf45747ea81b95c57975d954ebd60bbe  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/same-reply-listing/produced.txt
    8e67f4ffe8df8980e30df5a59ff8808eaf2eec3799419412c6fc75613f108b3c  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/same-reply-listing/skill/2026-12-12T20-57-32-014Z_01a26c0b-f26e-7799-a362-99e7db40ba9e.jsonl
