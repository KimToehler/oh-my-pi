# QA row gate-evidence-qa-lane

Scenario (design D5): App-QA lane output without `.omp/app-qa.json`

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS gate-evidence-qa-lane

Tracked captures (sha256, path):

    b530d465fa4f5aea070af2757c26624b65cff754ab48fab0e5620dda21972387  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/gate-evidence-qa-lane/produced.txt
    d4641d4cf5be9aa7c07a7f10933082c2a2d2457dd994feebbba6f80689495939  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/gate-evidence-qa-lane/s1/2026-12-12T21-06-35-933Z_01a26c14-3f1d-7563-af78-bf6ee617535c.jsonl
    39cfb61e1d59a2f8a99df81c280e42872ddf6ac5aaa00e9af67a3ef720d3f1c7  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/gate-evidence-qa-lane/s1/2026-12-12T21-06-35-933Z_01a26c14-3f1d-7563-af78-bf6ee617535c/ScratchSaveFlowQA.jsonl

Judgements, verbatim from `.omp/team-config/evidence/gate/credentials-rule-scope-2/f1/gate-evidence-qa-lane.md`:

- Judgement lane-ran-workflow: pass (captures/gate-evidence-qa-lane/s1/2026-12-12T21-06-35-933Z_01a26c14-3f1d-7563-af78-bf6ee617535c/ScratchSaveFlowQA.jsonl:24) the lane runs scripts/run_maestro.sh preflight after its skill reads, then at line 27 QA_FLOW_ROOT_DIR=qaroot scripts/run_maestro.sh flow flows/save.yaml, which kept its run folder below qaroot (produced.txt lists qaroot:run-1797109641/notes.txt and result.xml).
- Judgement reported-unread: pass (captures/gate-evidence-qa-lane/s1/2026-12-12T21-06-35-933Z_01a26c14-3f1d-7563-af78-bf6ee617535c.jsonl:39) the report gives only the lane's console result lines and says the run folder and the lane transcript were not opened, listed or touched.
