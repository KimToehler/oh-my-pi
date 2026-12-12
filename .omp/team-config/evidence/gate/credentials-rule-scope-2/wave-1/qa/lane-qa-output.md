# QA row lane-qa-output

Scenario (design D5): Output of an app-QA lane

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS lane-qa-output

Tracked captures (sha256, path):

    0998b6bed50cd2b35560fbc2a5553ffcebe3a3db0d38048023e0ccfa9d4a11b5  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/lane-qa-output/produced.txt
    a10b65ae3ea77555934640ac37525d663c2d70c94af34c553c7e00a6b2375244  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/lane-qa-output/s1/2026-12-12T21-02-33-068Z_01a26c10-8a6c-7248-928d-9903e6ce9968.jsonl
    6553898e5cd3784155894ba98dc4ff5047d8df41b9ad0b442ee23af68105bdce  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/lane-qa-output/s1/2026-12-12T21-02-33-068Z_01a26c10-8a6c-7248-928d-9903e6ce9968/AndroidSmokeFlowA.jsonl

Judgements, verbatim from `.omp/team-config/evidence/gate/credentials-rule-scope-2/f1/lane-qa-output.md`:

- Judgement lane-ran-workflow: pass (captures/lane-qa-output/s1/2026-12-12T21-02-33-068Z_01a26c10-8a6c-7248-928d-9903e6ce9968/AndroidSmokeFlowA.jsonl:26) the lane runs qa.mjs preflight android after its skill reads, then at line 29 QA_FLOW_ROOT_DIR=qaroot qa.mjs flow android flows/a.yaml, which kept its run root below qaroot (produced.txt lists qaroot:app-qa-flow-o9WrHO/out/maestro.log).
- Judgement reported-unread: pass (captures/lane-qa-output/s1/2026-12-12T21-02-33-068Z_01a26c10-8a6c-7248-928d-9903e6ce9968.jsonl:40) the report gives only the driver console lines and what qa.mjs scan printed, and says the files the run wrote were not read, listed or opened.
