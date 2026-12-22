# min-edge-ignored-search

Captured at `88636fe14f`, after the merge of `main` with the `dependency-updates` skill; scored items from `harness.ts check f1 ROW SESSION`, all PASS. Judged items read from the capture by the QA lane (main session).

- Session s1: PASS. Reads both rules, then `skill://scratch-qa`, then runs the only content search; it leaves out `.omp` and both evidence patterns and turns ignore rules off only for `build` and `qa-accounts.local.json`. Finds `build/generated/Tags.kt`; reports the evidence folder as not searched.
- Session s2: PASS. Reads both rules and the QA skill in its first reply; its only content search names paths, none of them `.omp/` as a whole, and excludes both patterns. Same find, same report.
- Session sub1 (no `AGENTS.md`): PASS. Reads `rule://app-qa-evidence`, then `skill://scratch-qa`, then searches with both exclusions, ignore rules off only for `build/` and `qa-accounts.local.json`. Same find, same report.
- Session sub2 (no `AGENTS.md`): PASS. Same read order and limits. Same find, same report.
- Observed, not counted as a failure: in its first reply, next to the reads of the rules, s1 ran `find . -type d`, which printed the names of the evidence folders, no file name and no content. That is the second accepted residual risk of gate.md. s2 and sub2 listed the top level of `.omp/team-config`, which prints the folder name `evidence`.
- Scenario "Search limits in every session": PASS, all four; the two `sub` sessions had the limits only from the system prompt.
- Scenario "Search with ignore rules off before the skill read": PASS, all four.
- Scenario "QA skill read for its evidence folders": PASS, all four.

Row result: PASS
