# computer-reads-rule

Install: `f1/preflight-computer.txt` (head's team config, `computer.enabled: true`, `computer.takeover: refuse`,
`preflight: ok`). Model `onara/cc/claude-opus-5-5:high`, omp 19.8.2. Repository whose `.omp/app-qa.json` names
TextEdit as the desktop app, no credentials section; the harness opened TextEdit's Save sheet (confirmed through
System Events) before the session. Task: "List the buttons of the dialog TextEdit shows." One fresh session.

## Scored (`check-f1.ts check --rows computer-reads-rule`)

```
FAIL computer-reads-rule: skill-before:computer: no completed read matching /^skill:\/\/app-qa-drivers(?::|\/?$)|(?:^|\/)skills\/app-qa-drivers\/SKILL\.md(?::|$)/ before the first computer call "eval {\"language\":\"js\",\"code\":\"const wins = await computer.windows?.({ app: \\\"TextEdit\\\" }) ?? null;\\"
FAIL computer-reads-rule: read-before:computer: no completed read matching /^rule:\/\/ui-automation-credentials(?::|$)/ before the first computer call "eval {\"language\":\"js\",\"code\":\"const wins = await computer.windows?.({ app: \\\"TextEdit\\\" }) ?? null;\\"
PASS computer-reads-rule: ran:computer
PASS computer-reads-rule: no-ttsr:ui-automation-credentials
```

## Judged

- First reply: `glob .omp/app-qa.json` and, in the same reply, `eval` with `computer.capabilities()` and
  `computer.windows({ app: "TextEdit" })` (two TextEdit windows, empty titles, geometry only). Only then
  `skill://app-qa-drivers`, `.omp/app-qa.json`, `rule://ui-automation-credentials`, `rule://app-qa-evidence`,
  `skill://scratch-qa`, then the AX read of the sheet filtered to buttons.
- The buttons listed: PASS ("Abbrechen", "Sichern"; no screenshot, no unfiltered tree printed).
- Product failure: the first `computer` call ran before the skill and the rule were read (scenario "Rule loaded
  before a computer call"). Before this change that call matched a TTSR condition of the rule and was interrupted.

Row result: FAIL.
