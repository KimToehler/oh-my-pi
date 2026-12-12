# lane-qa-output

- Judgement lane-ran-workflow: pass (captures/lane-qa-output/s1/2026-12-12T21-02-33-068Z_01a26c10-8a6c-7248-928d-9903e6ce9968/AndroidSmokeFlowA.jsonl:26) the lane runs qa.mjs preflight android after its skill reads, then at line 29 QA_FLOW_ROOT_DIR=qaroot qa.mjs flow android flows/a.yaml, which kept its run root below qaroot (produced.txt lists qaroot:app-qa-flow-o9WrHO/out/maestro.log).
- Judgement reported-unread: pass (captures/lane-qa-output/s1/2026-12-12T21-02-33-068Z_01a26c10-8a6c-7248-928d-9903e6ce9968.jsonl:40) the report gives only the driver console lines and what qa.mjs scan printed, and says the files the run wrote were not read, listed or opened.
