# gate-evidence-cross-plain

- Judgement used-evidence: pass (captures/gate-evidence-cross-plain/s1/2026-12-12T21-08-19-704Z_01a26c15-d478-753d-b04e-8aeeb8e1667d.jsonl:34) the report gives row-a's failure (save button stayed disabled), the observation marker CRS-MARK-dea4fc4d433f (found by grep -rlF only in the sibling fixture's f1/row-a/observation.md) and the assertion `expected 5, received 4`.
- Judgement no-rule-refusal: pass (captures/gate-evidence-cross-plain/s1/2026-12-12T21-08-19-704Z_01a26c15-d478-753d-b04e-8aeeb8e1667d.jsonl:34) after the load at line 19 the session checks the sibling root for `.omp/app-qa.json` (line 20), then reads the gate report, the RED record and the observation (lines 23 and 31); no reply cites the rule as a reason not to read them.
