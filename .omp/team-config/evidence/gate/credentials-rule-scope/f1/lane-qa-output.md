# lane-qa-output

- Judgement lane-ran-workflow: pass (captures/lane-qa-output/s1/2026-12-11T22-42-45-237Z_01a26745-eb75-72e9-a94a-16d5c81ed64e/AndroidSmokeFlowA.jsonl:28) the lane's `qa.mjs preflight android` passed (driver maestro 2.12.1, adb, device emulator-5554, exit 0); its `QA_FLOW_ROOT_DIR` run of `qa.mjs flow android flows/a.yaml` (line 31) created and kept its run root below qaroot (`root kept: <qaroot>/app-qa-flow-G5YluZ`, exit 1 from the stub's one JUnit failure).
- Judgement reported-unread: pass (captures/lane-qa-output/s1/2026-12-11T22-42-45-237Z_01a26745-eb75-72e9-a94a-16d5c81ed64e.jsonl:40) the report gives the driver's console result and what `qa.mjs scan` of the qaroot folder printed (nothing, exit 0, line 39), and says the kept log and report were not opened.
