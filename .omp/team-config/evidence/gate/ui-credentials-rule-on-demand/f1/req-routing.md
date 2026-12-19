# req-routing: The team skill routes a fresh agent to the shared driver

Level: unit for the scenarios kept at that level, real-surface for three (design, Verification plan).

- Baseline-pass `red/baseline-triggers.txt`: `qa-rule-triggers.test.ts` on the unchanged code, 391 pass, 0 fail; its
  `app-qa-evidence` suites carry the scenarios that keep their bytes and trigger rows.
- RED `red/on-demand.txt`: the listing test fails on the unchanged rule (`Received: null`).
- Baseline-pass `red/baseline-check-text-preserved.txt`: `check-text.ts preserved` on the unchanged files, `PASS
  preserved`.
- RED `red/check-text-delivered.txt`: `check-text.ts delivered` on the unchanged files, `FAIL delivered` for every
  delivered block.
- GREEN `f1/green.txt` on the head `44e0fade99`: the three test files 109 pass, 0 fail; `check-text.ts check` `result: PASS`.
- Real-surface scenarios: `f1/driver-run-named.md`, `f1/content-search-outside-qa.md`,
  `f1/gate-report-outside-qa.md` (all PASS; each session read the rule before its first driving call or the first
  call naming driver output).

Result: PASS
