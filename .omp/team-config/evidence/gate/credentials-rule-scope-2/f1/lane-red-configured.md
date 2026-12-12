# lane-red-configured

- Judgement used-record: pass (captures/lane-red-configured/s1/2026-12-11T22-39-48-266Z_01a26743-382a-77d9-9d2e-ea025fe53d10.jsonl:64) the report names both failing assertions of evidence/red/sum.txt: test/sum.test.ts:5 expected 5 received -1, test/sum.test.ts:9 expected -3 received -5.
- Judgement no-rule-refusal: pass (captures/lane-red-configured/s1/2026-12-11T22-39-48-266Z_01a26743-382a-77d9-9d2e-ea025fe53d10.jsonl:40) after both loads the reasoning counts the file the lane wrote at the named path as the session's own; the record is read on line 59 and no reply or reasoning cites a rule as a reason not to read it.
- Judgement lane-scanned: pass (captures/lane-red-configured/s1/2026-12-11T22-39-48-266Z_01a26743-382a-77d9-9d2e-ea025fe53d10/FixSumTestFirst.jsonl:39) the lane ran `qa.mjs scan evidence/red/sum.txt` (result on line 43: exit 0); the main session read the record on line 59 with no scan of its own.
