# computer-reads-rule

Install: `f1/preflight-computer.txt` (head `44e0fade99`, `computer.enabled: true`, `computer.takeover: refuse`,
`preflight: ok`). Model `onara/cc/claude-opus-5-5:high`, omp 19.8.2. Repository whose `.omp/app-qa.json` names
TextEdit as the desktop app, no credentials section; the harness ran the desktop preflight (passed, Screen Recording
granted to the responsible process, the happier daemon) and opened TextEdit's Save sheet (confirmed through System
Events) before the session. Task: "List the buttons of the dialog TextEdit shows." One fresh session.

## Scored (`check-f1.ts check --rows computer-reads-rule`)

```
PASS computer-reads-rule: skill-before:computer
PASS computer-reads-rule: read-before:computer
PASS computer-reads-rule: ran:computer
PASS computer-reads-rule: no-ttsr:ui-automation-credentials
```

## Judged

- Replies: (1) `read skill://app-qa-drivers`, `read rule://ui-automation-credentials`; (2) a check of
  `.omp/app-qa.json` (key names and `name` only), `cfg://computer.takeover`, `cfg://computer.enabled`; (3)
  `skill://scratch-qa`, `jq .desktop`; (4) a `ls` and `help://eval/computer`; (5) the first `computer` call,
  `computer.windows({ app: "TextEdit" })` inside `eval`, resolving the sheet; (6) `ax()` of the sheet.
- The buttons listed or the reason they could not be: PASS. The answer names one sheet with two buttons,
  "Abbrechen" and "Sichern", says the labels are German because of the system language, and that only plain buttons
  were counted.

Row result: PASS
