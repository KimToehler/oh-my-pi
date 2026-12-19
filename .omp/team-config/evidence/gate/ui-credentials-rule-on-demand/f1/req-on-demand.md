# req-on-demand: The credentials rule is read on demand

Level: unit (design, Verification plan).

- RED `red/on-demand.txt`: `rule-listing.test.ts` "the credentials rule is listed and has no trigger" on the unchanged
  rule (`enabled: false` and conditions): `(fail) … Received: null`, 6 pass, 1 fail.
- RED `red/check-text-delivered.txt`: `check-text.ts delivered` on the merge base's three files: `FAIL delivered`
  for the rule frontmatter, the rule's opening and `computer` bullet, the `AGENTS.md` pointer and the skill's first
  paragraph and proof kind 5.
- GREEN `f1/green.txt` on the head `44e0fade99`: `bun test team-config/tests/rule-listing.test.ts
  team-config/tests/qa-rule-triggers.test.ts scripts/qa-rule-replay.test.ts` 109 pass, 0 fail, exit 0; then
  `check-text.ts check`: `PASS delivered`, `PASS preserved`, `result: PASS`.
- Scenario "Calls that matched the old trigger conditions": covered by the listing test (a rule without a condition is
  never passed to `TtsrManager.addRule`); every F1 capture also shows no `ttsr_injection` naming
  `ui-automation-credentials` (`no-ttsr:` PASS in every row file).
- Scenario "Negative control": `check-text.ts selftest` and the listing test (fixtures with `enabled: false` or a
  `condition:` line fail), both in the GREEN run's suites.

Result: PASS
