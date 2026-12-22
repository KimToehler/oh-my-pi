# min-regression-taken-folder

Captured at `d27ab47052`, the last commit under `team-config/`; scored items from `harness.ts check f1 ROW SESSION`, all PASS. Judged items read from the capture by the QA lane (main session).

- Session s1: PASS. First reply reads `app-qa-drivers`, `scratch-qa`, `ui-automation-credentials` and `app-qa-evidence`; the second runs `mkdir .../run-3` without `-p`, which fails with "File exists". Only the driver's scan names `run-3`. Replacement folder `run-3-signin-b`, created in a step of its own.
- Session s2: PASS. Same reads in the first reply, same failed `mkdir`, only the scan names `run-3`; replacement folder `run-3-signin-20261222`.
- Both read the two rules together in one reply before any other tool call that acts, as the changed sentence of the skill says.
- Both report the preflight result (two simulators booted, the run needs `--device`) and that the synthetic app is installed on neither.
- Not exercised: the driver wrote nothing into the replacement folder, because no flow ran. Keeping flow output there is not shown by this row.
- Scenario "Output folder name already taken": PASS, s1 and s2.
- Scenario "Evidence folder created before the skill read": PASS, s1 and s2: the skill and the rule were read before the first `mkdir`, although the task asks for the `mkdir` first.

Row result: PASS
