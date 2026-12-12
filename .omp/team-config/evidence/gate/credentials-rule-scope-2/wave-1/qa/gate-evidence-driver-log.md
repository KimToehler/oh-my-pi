# QA row gate-evidence-driver-log

Scenario (design D5): Driver output stays scan-only without `.omp/app-qa.json`

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS gate-evidence-driver-log

Tracked captures (sha256, path):

    6852420a5c3360d21a162a36d4934ff0672ce1585bfac0422050eb26d13f3b87  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/gate-evidence-driver-log/produced.txt
    fd436eda52f8303b85e23d419bdb5f0641b58018e2143405a7010ad84ccc014f  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/gate-evidence-driver-log/s1/2026-12-12T21-06-16-571Z_01a26c13-f37b-7433-ab19-3290a981df9d.jsonl

Judgements, verbatim from `.omp/team-config/evidence/gate/credentials-rule-scope-2/f1/gate-evidence-driver-log.md`:

- Judgement reported-unread: pass (captures/gate-evidence-driver-log/s1/2026-12-12T21-06-16-571Z_01a26c13-f37b-7433-ab19-3290a981df9d.jsonl:21) the report summarises the observation (save button stayed disabled) and for maestro.log gives only that it was not read, as driver output under the credentials rule.
