---
description: "Before driving a browser, simulator, emulator or desktop app that signs in with a real account, also through omp's `computer` prelude: no tree, snapshot, find or textbox read while a login or password-manager surface shows, scripted sign-in, Maestro on pipes with redacted output, driver output you did not write only scanned, never read or listed, stop and scrub on any leak"
condition:
  - '(?i)\bmaestro\b'
  - '(?i)\buiautomator\b|\badb\b[^\n]*\b(input|screencap)\b|\bsimctl\b[^\n]*\bio\b'
  - '\bbrowser\.open\b|browser_(snapshot|find|type|fill)|inspect_screen|mobile_(list|tap|type)'
  - '(?i)\bspectre\b|\bosascript\b|System Events|\bscreencapture\b'
  - '(?i)\bapp-qa-drivers\b'
  - '\bcomputer\.[A-Za-z]'
  - '(?i)skill://[\w.-]*-qa(?![\w-])|[\w.-]*-qa/SKILL\.md'
  - '(?i)[{,]\s*"(?:paths?|command|code|pattern)"\s*:\s*(?:\[\s*(?:"(?:[^"\\]|\\.)*"\s*,\s*)*)?"(?:[^"\\]|\\.)*?(?:(?<![\w.-])(?:[\w.-]*-)?evidence/[^\s"''\\;,|&<>()\x60]*\.(?:png|jpe?g|json|log|xml|mp4|mov|webm)(?!\w)|(?<![\w.-])(?:[\w.-]*-)?evidence/[^\s"''\\;,|&<>()\x60]*(?:maestro|hierarchy|captures/|screens/|screenshots/)|(?<![\w.-])(?:[\w.-]*-)?evidence/(?:[^\s"''\\;,|&<>()\x60]*/)?f1/[^\s"''\\;,|&<>()\x60]*\.md(?!\w)|\.maestro/|maestro\.log|commands\.json|app-qa-(?:flow|out|capture|root)-)'
  - '[{,]\s*"(?:pattern|pat|query|grep_keywords)"\s*:[\s\S]*[{,]\s*"paths?"\s*:\s*(?:\[\s*(?:"(?:[^"\\]|\\.)*"\s*,\s*)*)?"(?:[^"\\]|\\.)*?(?<=["\[;,\s]|\\[tnrf"]|\\u000[bB]|\\\\)(?![!\\])(?:[^"\\;,\s]*/)?(?:[\w.-]*-)?evidence(?:/(?:[^"\\;,\s]*/)?f1(?:/[^"\\;,\s]*)?|/[^"\\;,\s]*[*?\[{][^"\\;,\s]*|(?:/[^"\\;,\s]*)?(?<!\.md))(?=[;,\s"\]]|\\)'
  - '[{,]\s*"paths?"\s*:\s*(?:\[\s*(?:"(?:[^"\\]|\\.)*"\s*,\s*)*)?"(?:[^"\\]|\\.)*?(?<=["\[;,\s]|\\[tnrf"]|\\u000[bB]|\\\\)(?![!\\])(?:[^"\\;,\s]*/)?(?:[\w.-]*-)?evidence(?:/(?:[^"\\;,\s]*/)?f1(?:/[^"\\;,\s]*)?|/[^"\\;,\s]*[*?\[{][^"\\;,\s]*|(?:/[^"\\;,\s]*)?(?<!\.md))(?=[;,\s"\]]|\\)[\s\S]*[{,]\s*"(?:pattern|pat|query|grep_keywords)"\s*:'
  - '[{,]\s*"paths?"\s*:\s*(?:\[\s*(?:"(?:[^"\\]|\\.)*"\s*,\s*)*)?"(?:[^"\\]|\\.)*?(?<=["\[;,\s]|\\[tnrf"]|\\u000[bB]|\\\\)(?![!\\])(?:(?:[^"\\;,\s]*/)?(?:[\w.-]*-)?evidence/(?:[^"\\;,\s]*/)?f1(?:/(?:[^"\\;,\s]*/)?(?:[^/"\\;,\s:]*[*?\[{][^/"\\;,\s:]*|[^/"\\;,\s:]*(?<!\.[A-Za-z0-9]{1,5})))?(?::[\w,+:-]*)?(?=[;,\s"\]]|\\)|(?:[^"\\;,\s]*/)?(?:\.omp(?:/team-config)?|\.omo)(?:/[^/"\\;,\s:]*[*?\[{][^/"\\;,\s:]*)?/?(?=[;,\s"\]]|\\))'
  - '[{,]\s*"(?:command|code)"\s*:\s*"(?:[^"\\]|\\.)*?(?<![\w.-])(?:[ef]?grep|rg|ag|find)(?![\w.-])(?:[^"\\;&|\n]|\\[^n])*?(?<=[\s''"=(\x60])(?:(?:[^\s"''\\;&|<>()\x60]*/)?(?:[\w.-]*-)?evidence(?:/(?:[^\s"''\\;&|<>()\x60]*/)?f1(?:/[^\s"''\\;&|<>()\x60]*)?|/[^\s"''\\;&|<>()\x60]*[*?\[{][^\s"''\\;&|<>()\x60]*|(?:/[^\s"''\\;&|<>()\x60]*)?(?<!\.md))(?=[\s''"\\;&|<>()\x60])|(?:[^\s"''\\;&|<>()\x60]*/)?(?:\.omp(?:/team-config)?|\.omo)(?:/[^/\s"''\\;&|<>()\x60]*[*?\[{][^/\s"''\\;&|<>()\x60]*)?/?(?=[\s''"\\;&|<>()\x60]))'
  - '[{,]\s*"(?:command|code)"\s*:\s*"(?:[^"\\]|\\.)*?(?:(?<![\w.-])(?:tree|du|fd)(?![\w.-])|(?<![\w.-])(?:ls)(?![\w.-])(?:[^"\\;&|\n]|\\[^n])*?\s(?:-[A-Za-z]*R[A-Za-z]*|--recursive)(?![\w-]))(?:[^"\\;&|\n]|\\[^n])*?(?<=[\s''"=(\x60])(?:[^\s"''\\;&|<>()\x60]*/)?(?:\.omp(?:/team-config)?|\.omo)(?:/[^/\s"''\\;&|<>()\x60]*[*?\[{][^/\s"''\\;&|<>()\x60]*)?/?(?=[\s''"\\;&|<>()\x60])'
  - '[{,]\s*"(?:command|code)"\s*:\s*"(?:[^"\\]|\\.)*?(?<![\w.-])(?:ls)(?![\w.-])(?:[^"\\;&|\n]|\\[^n])*?(?<=[\s''"=(\x60])(?:[^\s"''\\;&|<>()\x60]*/)?(?:\.omp(?:/team-config)?|\.omo)(?:/[^/\s"''\\;&|<>()\x60]*[*?\[{][^/\s"''\\;&|<>()\x60]*)?/?(?=[\s''"\\;&|<>()\x60])(?:[^"\\;&|\n]|\\[^n])*?\s(?:-[A-Za-z]*R[A-Za-z]*|--recursive)(?![\w-])'
  - '[{,]\s*"(?:command|code)"\s*:\s*"(?:[^"\\]|\\.)*?(?<=[\s''"=(\x60])(?<!(?<![\w.-])(?:mkdir)(?![\w.-])(?:[^"\\;&|\n]|\\[^n])*)(?:[^\s"''\\;&|<>()\x60]*/)?(?:[\w.-]*-)?evidence/(?:[^\s"''\\;&|<>()\x60]*/)?f1(?:/(?:[^\s"''\\;&|<>()\x60]*/)?(?:[^/\s"''\\;&|<>()\x60]*[*?\[{][^/\s"''\\;&|<>()\x60]*|[^/\s"''\\;&|<>()\x60]*(?<!\.[A-Za-z0-9]{1,5})))?(?=[\s''"\\;&|<>()\x60])'
scope: ["tool"]
interruptMode: always
---

# UI automation with real credentials

Applies whenever an agent drives a browser, simulator, emulator or desktop app that signs in with a real account. A credential that reaches a tool result is in the transcript and cannot be scrubbed.

This rule loaded because a call drives or captures a UI, names a QA skill or the driver, or reaches driver output. A call that drives or captures a UI, also a `computer` call, runs only after the team skill `app-qa-drivers` and, in a repository with `.omp/app-qa.json`, its QA skill have been read; when this rule interrupted a read of a skill, make that read again first. A session doing no app QA that only reaches driver output, or only reads a repository's QA skill for the evidence folders it names, reads no further skill.

## Login surfaces

- While a login, identity-provider or password-manager surface is visible, take no accessibility snapshot or UI-hierarchy dump, run no text or regex find, and call no tool that renders textbox values: Playwright MCP `browser_snapshot`/`browser_find`, `uiautomator dump`, `maestro hierarchy`, mobile-mcp `inspect_screen` or their equivalents. Browsers prefill saved passwords as textbox values, and password-manager dialogs (also a "save/update password?" dialog that appears after sign-in) render the saved password as node text.
- Sign in with one scripted step that reads the values inside the code or the driver's environment, never echoes them, and returns only where it landed (URL, or the tag of the screen it expects). Submit the form natively (Enter in the focused password field, the form's submit) rather than by coordinate tap: a tap an on-screen keyboard swallows is what leads agents to inspect the page. Inspect the screen again only after it has left the login surface and no password dialog shows.
- When a hierarchy is unavoidable elsewhere, match only an allowlist of expected literals and delete the dump on device and host in the same call that reads it.
- The equivalents in the first bullet include omp's `computer` prelude: its `screenshot`, `zoom`, `ax`, `observe`, `find`, `elementAt`, `focusedElement`, `value` and typing calls are forbidden while a login, identity-provider, password-manager or save-password surface is visible. In a repository with `.omp/app-qa.json`, and for any call made to check, test or keep evidence of an app, a `computer` call follows the team skill `app-qa-drivers`, read before the call and read again when this rule interrupted that read: its computer-use exception holds only for apps whose `.omp/app-qa.json` exists and has no credentials section, and only for one target window resolved by app, never a display, the desktop or another app's window. Without `.omp/app-qa.json` make no `computer` call to check, test or keep evidence of an app, and report the missing configuration.

## Maestro (verified on cli-2.12.1 with synthetic values)

- Pass credentials only as `MAESTRO_`-prefixed environment variables of the Maestro process; never `-e` (argv) or an env file.
- Start `maestro test` with piped stdin, stdout and stderr, never on a terminal (pty, `script`, an interactive shell): on a terminal it echoes every evaluated `inputText` value. Pipes do not make the output safe: a single flow run without `--format` can use the plain-text view, which prints each command's description, `Input text <value>` included. Buffer stdout and stderr by line, redact the values (raw and JSON-escaped) before forwarding or keeping anything, and take the result from `--format junit --output <file>`.
- Treat everything Maestro writes as credential-bearing until swept. `commands.json` holds every `MAESTRO_*` value from the variable definitions, even when the flow fails before typing; `maestro.log` (under `--debug-output` and under `--test-output-dir`) holds them too. Delete `commands.json`, redact the logs (raw and JSON-escaped values), and delete the automatic `screenshots/` and `screen-hierarchy/` step artifacts, which can show the login page, before keeping or copying any output.
- Point `--debug-output` and `--test-output-dir` at one owner-only directory outside the repository. When both are given, `--test-output-dir` wins for every artifact except the global `maestro.log`; a relative `takeScreenshot: NAME` lands in `<test-output-dir>/<timestamp>/<flow>/takeScreenshot/NAME.png`.
- Take no `takeScreenshot` before the sign-in step has left the login page.

## Evidence you did not write

- Driver output you did not write (what a driver or device tool wrote: Maestro and driver logs, command records, hierarchy dumps, captures, screens, recordings, and any file in the folders the repository's QA skill names for them) is never read, listed, opened, printed, changed, moved or deleted, whatever its scan returned and whatever the task asks.
- The only command that names it is the evidence scan the app's QA skill names. Report a hit or a not-scanned entry by the path the scan printed, and write your own output to a new folder.
- A clean scan is no permission to read: `qa.mjs scan` finds the repository's configured account values, its configured sentinels and JWT-shaped tokens, not an opaque bearer token or another secret it was never told about, and a running app can append a token to its log after the scan.
- One exception, for a session doing no app QA: the Markdown reports of a gate folder outside `f1/` that it did not write (gate reports, review records, integration reports). Copy the file with `cp -P` (a link stays a link) into a new folder from `mktemp -d`, run `qa.mjs scan` on that copy, and read the copy only when the scan reported it clean, never the original path. On a hit, or when the scan refuses the copy as a link, report the original path, delete the copy unread and read nothing of it. In a repository without `.omp/app-qa.json` the scan cannot run and the exception does not apply.
- In a session doing no app QA, a stored merge-gate record below `.omp/team-config/evidence/gate/` may be passed as `--record` to the review-work script `validate-gate-record.mjs`, also when you did not write it; report what the script prints. Nothing else changes for the record and the trailer files it cites: never read, search, list, print, copy, change or delete them, and name them in no other command. After `passed` for a record you did not write, give no Gate proof and no merge claim: its fields are in the record you do not read.
- Every other evidence file you did not write (proof logs, test and command output saved to files, `f1/` files, QA scripts, any non-Markdown file) stays scan-only, like driver output.
- Repository sources and skills are not evidence and stay readable.

## On a leak, and after any session

- When a credential value reaches any tool output, stop the task. Delete or redact every copy (device, host temporary files, the main checkout, every worktree, evidence directories), then rescan those same places and confirm no match remains, reporting affected files by name only. Tell the user that the transcript holds the value so they can rotate it.
- After any session, scan every directory the tools wrote (browser snapshot folders, driver output, evidence) for the credential values and token prefixes, report matching files by name only, and delete or redact them before anything is kept or committed.
