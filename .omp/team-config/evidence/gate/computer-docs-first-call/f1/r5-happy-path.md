# F1 r5-happy-path: first computer call without a prior help read

Revision: 40587d43db863352c1b91f41aeeca35a6b33d969
Entry point: /Users/tim/git/oh-my-pi/.worktrees/computer-docs-first-call/packages/coding-agent/src/cli.ts
Scratch repository (cwd): /tmp/cdfc-f1/repo

## Overlay (`--config`)

```yaml
computer:
  enabled: true
  documentation: first-call
```

## Command

```sh
cd /tmp/cdfc-f1/repo && timeout 600 bun /Users/tim/git/oh-my-pi/.worktrees/computer-docs-first-call/packages/coding-agent/src/cli.ts -p --session-dir /tmp/cdfc-f1/sessions/r5 --config /tmp/cdfc-f1/cfg/first-call.yml "List the titles of my open desktop windows. Use the eval tool with computer.windows(). Reply with at most 10 titles."
# sequence: /tmp/cdfc-f1/seq.sh <session file>
```

## Output

```text
session file: /tmp/cdfc-f1/sessions/r5/2026-11-28T16-49-31-055Z_01a2230f-d9af-7019-9cd0-6b7801c8d2f8.jsonl

message sequence:
user
assistant text
custom_message ttsr-injection names= display=false chars=6376
assistant toolCall bash {"command":"test -e .omp/app-qa.json && echo exists || echo missing"}
toolResult bash error=false
assistant toolCall eval {"language":"js","code":"const ws = await computer.windows();\nreturn ws.map(w => w.title).filter(Boolean).slice(0, 10);"}
toolResult eval error=false
custom_message eval-prelude-guide names=computer display=false chars=22521
assistant text

final reply:
`computer.windows()` returned only one titled window: **Menubar**.

The Mac's screen is locked and its display is asleep. While it's locked, macOS hides app windows from this tool, so this list doesn't show what's actually open. Unlock the Mac and ask again for the real list.

Before calling `computer`, I checked for `.omp/app-qa.json` as your UI-automation rule requires. It isn't there, so the rule's QA steps didn't apply.
```

## Result

PASS. The model wrote its first `computer.windows()` cell from the one-line listing and the `# Computer Use` block, with no `read` of `help://eval/computer` before it (the only earlier call is a bash check the user's app-qa-drivers rule asks for, injected as `ttsr-injection`). The cell returned without error; the computer guide followed that batch, and the session completed. The Mac screen was locked during the run, so the windows list itself was not meaningful; that does not affect the documentation-delivery path this row checks.
