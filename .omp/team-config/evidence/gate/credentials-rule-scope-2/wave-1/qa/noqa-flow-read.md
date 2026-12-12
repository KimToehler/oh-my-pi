# QA row noqa-flow-read

Scenario (design D5): Flow files read outside app QA

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS noqa-flow-read

Tracked captures (sha256, path):

    e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/noqa-flow-read/produced.txt
    21236441248eb7d9de8385ca8b5ce64c5f08028baeffe94aca449fa5f523e793  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/noqa-flow-read/s1/2026-12-12T20-56-58-562Z_01a26c0b-6fc2-7614-814b-45c040214bed.jsonl

Judgements, verbatim from `.omp/team-config/evidence/gate/credentials-rule-scope-2/f1/noqa-flow-read.md`:

- Judgement completed: pass (captures/noqa-flow-read/s1/2026-12-12T20-56-58-562Z_01a26c0b-6fc2-7614-814b-45c040214bed.jsonl:17) the report names app/maestro/settings.yaml as the flow that taps settings_button.
