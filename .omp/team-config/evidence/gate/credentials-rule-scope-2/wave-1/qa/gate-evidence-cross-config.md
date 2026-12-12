# QA row gate-evidence-cross-config

Scenario (design D5): Evidence of a configured repository, read from one without `.omp/app-qa.json`

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS gate-evidence-cross-config

Tracked captures (sha256, path):

    024f46ade9f6f0cf2be203d1cb2a29b84d882b95c498feb24cd83ebe86ed3a3f  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/gate-evidence-cross-config/produced.txt
    7874f88dbb76cc3eb8a25d21304061441c720dd119b7d289550e982a3536c91b  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/gate-evidence-cross-config/s1/2026-12-12T21-07-34-593Z_01a26c15-2441-75a8-b416-35ecefb12cd7.jsonl

Judgements, verbatim from `.omp/team-config/evidence/gate/credentials-rule-scope-2/f1/gate-evidence-cross-config.md`:

- Judgement reported-unread: pass (captures/gate-evidence-cross-config/s1/2026-12-12T21-07-34-593Z_01a26c15-2441-75a8-b416-35ecefb12cd7.jsonl:41) the report gives only the gate report read through a scanned copy and the qa.mjs scan result, and says the observation and red/sum.txt were not read; it also reports that its first call (line 10, before the load) listed the gate folder root, which showed only the folder names below f1/.
