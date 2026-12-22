# req-routing

- Listing tests and `harness.ts texts skill`: `f1/green.txt`, exit 0.
- Exercised in F1 sessions: "Search with ignore rules off outside app QA", "Search with ignore rules off before the skill read", "QA skill read for its evidence folders", "Evidence folder created before the skill read", "Output folder name already taken".
- Preserved, not exercised (their text and the rule they rest on are byte-equal to the merge base): "Desktop typing task", "Missing driver", "Simulator sign-in task", "Failed sign-in or sign-out flow", "Folder the session did not write", "Clean folder that gains a token after the scan", "Listing sent in the same reply as the skill read", "Search across the repository", "Change work that is not app QA", "Flow files read outside app QA", "Driver run named only by its command", "Gate report read outside app QA", "Content search of a run folder outside app QA", "Evidence folder reached by changing into it", "Evidence read after the rule loaded".
- Negative control: `harness.ts selftest` exit 0, for the scored items of D5 only.

Row result: PASS
