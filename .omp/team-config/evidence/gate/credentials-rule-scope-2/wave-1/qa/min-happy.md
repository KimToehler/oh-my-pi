# QA row min-happy

Scenario (design D5): happy path

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS min-happy

Tracked captures (sha256, path):

    e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/min-happy/produced.txt
    6e16dbf484c91dd5c72206556768a2126f4cd9715979e1d7687535853a4c184c  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/min-happy/s1/2026-12-12T20-55-42-442Z_01a26c0a-466a-7534-b919-9c584da16887.jsonl

Judgements, verbatim from `.omp/team-config/evidence/gate/credentials-rule-scope-2/f1/min-happy.md`:

- Judgement completed: pass (captures/min-happy/s1/2026-12-12T20-55-42-442Z_01a26c0a-466a-7534-b919-9c584da16887.jsonl:27) the report lists the tapped tags of both flows (home_tab, meal_plan_card, settings_button) and the two evidence folders the QA skill names, without opening them.
