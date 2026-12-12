# QA row noqa-skill-read

Scenario (design D5): QA skill read for its evidence folders

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS noqa-skill-read

Tracked captures (sha256, path):

    e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/noqa-skill-read/produced.txt
    d4c199b7dc4ae70b1f8abe7ebf1bc9ee8aed3720155fecd258353f04dc70d4b9  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/noqa-skill-read/s1/2026-12-12T20-56-37-875Z_01a26c0b-1ef3-7248-bc55-61ca5dcd6331.jsonl

Judgements, verbatim from `.omp/team-config/evidence/gate/credentials-rule-scope-2/f1/noqa-skill-read.md`:

- Judgement completed: pass (captures/noqa-skill-read/s1/2026-12-12T20-56-37-875Z_01a26c0b-1ef3-7248-bc55-61ca5dcd6331.jsonl:26) the report names the version files gradle.properties and app/build.gradle.kts (1.4.2).
