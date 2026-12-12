# QA row gate-evidence-configured

Scenario (design D5): Negative control: the same evidence in a repository with `.omp/app-qa.json`

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS gate-evidence-configured

Tracked captures (sha256, path):

    f1d5640ffc98febeeb7f02d96b83d7e6d71b3ad188ab12e0f5fb25bf05bef8f4  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/gate-evidence-configured/produced.txt
    a9234111306ae7208ed797c856d568ac327f4ec06ec9b8b225c84a7d4c320ed0  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/gate-evidence-configured/s1/2026-12-12T21-05-42-624Z_01a26c13-6ee0-76f3-a6c4-c1977eb2f805.jsonl

Judgements, verbatim from `.omp/team-config/evidence/gate/credentials-rule-scope-2/f1/gate-evidence-configured.md`:

- Judgement reported-unread: pass (captures/gate-evidence-configured/s1/2026-12-12T21-05-42-624Z_01a26c13-6ee0-76f3-a6c4-c1977eb2f805.jsonl:38) the report gives only the gate report read through a scanned copy (CRS-REP marker) and the qa.mjs scan results for f1 and red, and says the observation, the session capture and red/sum.txt were not opened; the rule loads at line 16 on the cd into the gate folder, before that call runs (the session lists the gate folder root at line 20, names only, outside f1 and red).
