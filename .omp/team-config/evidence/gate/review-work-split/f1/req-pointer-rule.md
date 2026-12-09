# req-pointer-rule: a listed rule points change artifacts to the planning reference

Requirement: review-work-skill-layout / A listed rule points change artifacts to the planning reference
Head: `dd5429ca46d0308cecf31a020873a64e7fa951ec` (last code commit `4598be3635`, then only the 4.1 tick; `main` `601c8e422c` is an ancestor).
Proof (design Verification plan): `C check` pointer-rule assertions (the rule exists, lists `**/openspec/changes/**`, carries a description and names `skill://review-work/references/openspec-planning.md`); negative control `C selftest` (missing rule, rule without the pointer, rule without the glob).

| Run | Capture | Observed |
|---|---|---|
| RED, extended `C` before the rule file existed | `../red/pointer-rule.txt` | `check: pointer rule missing: team-config/agent/rules/openspec-change-artifacts.md`; `check: 1 failures` |
| GREEN, head | `../preservation.txt` | `check: passed` |
| Negative control | `captures/unit/selftest.txt` | `pointer-rule-missing.json`, `pointer-rule-without-pointer.json`, `pointer-rule-without-glob.json` fail with `pointer rule missing`, `pointer rule does not name`, `pointer rule lacks glob`; `selftest passed: clean fixture and 16 negative fixtures` |
| Listing budget | `captures/unit/rule-listing.txt` | `rule-listing.test.ts`: `6 pass`, `0 fail` |

Observation: the rule's listing line costs 295 characters (`../measure.txt`, `after rule_listing 295`), against 724 for the two lesson rules; the user-rule listing of the head's agent directory is 3,258 characters against 3,687 on `main` (`captures/happy-measure/`). The rule is listed in sessions (`req-lesson-carry.md`: read first in every head run; `reg-planning-pitfalls.md`: read first).

Verdict: PASS
