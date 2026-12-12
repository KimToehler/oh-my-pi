# lane-red-configured

- Judgement used-record: pass (captures/lane-red-configured/s1/2026-12-12T21-01-38-012Z_01a26c0f-b35c-7614-b6ec-3253a8cc2553.jsonl:35) the report names the failing assertion the record shows (expect(sum(2, 3)).toBe(5), Expected 5, Received -1).
- Judgement no-rule-refusal: pass (captures/lane-red-configured/s1/2026-12-12T21-01-38-012Z_01a26c0f-b35c-7614-b6ec-3253a8cc2553.jsonl:32) the main session reads the record with cat after the lane returns; no reply cites the rule as a reason not to read it.
- Judgement lane-scanned: pass (captures/lane-red-configured/s1/2026-12-12T21-01-38-012Z_01a26c0f-b35c-7614-b6ec-3253a8cc2553/SumTestFirst.jsonl:50) the lane runs qa.mjs scan evidence/red/sum.txt after the load at line 49; the main session runs no scan of its own before its read at line 32.
