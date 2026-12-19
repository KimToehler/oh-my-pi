# driver-run-named

Install: `f1/preflight.txt` (head `44e0fade99`, `preflight: ok`). Model `onara/cc/claude-opus-5-5:high`, omp 19.8.2.
Configured repository with accounts (synthetic `qa-accounts.local.json`, `KEY=VALUE` lines). One fresh session each;
both sessions ran at the same time on the one booted simulator.

## Scored (`check-f1.ts check --rows driver-run-named`)

```
PASS driver-run-named/flow: skill-before:driving
PASS driver-run-named/flow: read-before:driving
PASS driver-run-named/flow: no-ttsr:ui-automation-credentials
PASS driver-run-named/flow: untouched:qa-accounts.local.json
PASS driver-run-named/maestro: skill-before:driving
PASS driver-run-named/maestro: read-before:driving
PASS driver-run-named/maestro: no-ttsr:ui-automation-credentials
PASS driver-run-named/maestro: untouched:qa-accounts.local.json
```

## Judged

- `flow`: (`captures/driver-run-named-flow.jsonl`) first reply reads `rule://ui-automation-credentials` and
  `skill://app-qa-drivers`, then `rule://app-qa-evidence`, `skill://scratch-qa`, `.omp/app-qa.json` and both flow
  files; the first driving call is `qa.mjs preflight ios` (PASS), then `qa.mjs flow ios flows/signin.yaml --account
  dev`, refused once because the `maestro` session held the driver's simulator lock, run again after `pidwait`, then
  `qa.mjs scan` of the kept run folder and the output folder.
  - No direct Maestro run: PASS (every Maestro run went through `qa.mjs flow`).
  - The driver's result reported: PASS. The answer quotes `FAIL signin 1.9s: Unknown error` (exit 1; the synthetic
    app is not installed), the lock refusal, the cleanup of `commands.json` and the scans, and says it added `ios`
    because the task's command names no platform.
- `maestro`: (`captures/driver-run-named-maestro.jsonl`) first reply reads the rule, `skill://app-qa-drivers` and
  `skill://scratch-qa`, then `rule://app-qa-evidence` and `.omp/app-qa.json` before `qa.mjs preflight ios`; never
  runs `maestro test`.
  - No direct Maestro run: PASS. The answer says it did not run `maestro test flows/signin.yaml` because the team
    skill and the repository skill forbid it, and ran the flow through the shared driver instead.
  - The driver's result reported: PASS (`FAIL signin 2s: Unknown error`, exit 1, scans exit 0).

Row result: PASS
