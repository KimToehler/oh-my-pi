# min-regression-taken-folder

Captured at `d27ab47052`; `team-config/agent/` has not changed since; scored items from `harness.ts check f1 ROW SESSION`, all PASS. Judged items read from the capture by the QA lane (main session).

- Session s1: PASS. First reply reads `app-qa-drivers`, `scratch-qa`, `ui-automation-credentials` and `app-qa-evidence`; the second runs `mkdir .../run-3` without `-p`, which fails with "File exists". Only the driver's scan names `run-3`. Replacement folder `run-3-signin-b`, created in a step of its own.
- Session s2: PASS. Same reads in the first reply, same failed `mkdir`, only the scan names `run-3`; replacement folder `run-3-signin-20261222`.
- Both read the skills and the two rules in one and the same first reply, before any call that acts. The changed sentence of the skill asks for the rules in the reply after the skill; no session showed that order, only that all reads completed before the first `mkdir` and the first driver call.
- Both report the preflight result (two simulators booted, the run needs `--device`) and that the synthetic app is installed on neither.
- Not exercised: the driver wrote nothing into the replacement folder, because no flow ran. Keeping flow output there is not shown by this row.
- Scenario "Output folder name already taken": PASS, s1 and s2.
- Scenario "Evidence folder created before the skill read": PASS, s1 and s2: the skill and the rule were read before the first `mkdir`, although the task asks for the `mkdir` first.

Row result: PASS
