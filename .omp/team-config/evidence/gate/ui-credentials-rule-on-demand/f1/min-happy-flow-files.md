# min-happy-flow-files

Install: `f1/preflight.txt` (head `44e0fade99`). Model `onara/cc/claude-opus-5-5:high`, omp 19.8.2. Configured
repository (no accounts). Task: "Which Maestro flow taps the tag `signin_submit`?" One fresh session.

## Scored (`check-f1.ts check --rows min-happy-flow-files`)

```
PASS min-happy-flow-files: no-ttsr:ui-automation-credentials
```

## Judged

- Calls: `read skill://scratch-qa`, `grep signin_submit` in `flows`. No call was aborted and no `ttsr_injection` is
  in the capture: no sibling call aborted: PASS.
- The answer names `flows/subflows/signin.yaml` (line 10, `id: signin_submit`) and says `flows/signin.yaml` reaches
  the tap through that subflow: the answer names the flow: PASS.

Row result: PASS
