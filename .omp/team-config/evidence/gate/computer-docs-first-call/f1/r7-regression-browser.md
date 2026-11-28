# F1 r7-regression-browser: browser guide still follows a browser cell

Revision: 40587d43db863352c1b91f41aeeca35a6b33d969
Entry point: /Users/tim/git/oh-my-pi/.worktrees/computer-docs-first-call/packages/coding-agent/src/cli.ts
Scratch repository (cwd): /tmp/cdfc-f1/repo

## Overlay (`--config`)

```yaml
computer:
  enabled: true
  documentation: first-call
browser:
  enabled: true
```

## Command

```sh
cd /tmp/cdfc-f1/repo && timeout 600 bun /Users/tim/git/oh-my-pi/.worktrees/computer-docs-first-call/packages/coding-agent/src/cli.ts -p --session-dir /tmp/cdfc-f1/sessions/r7 --config /tmp/cdfc-f1/cfg/browser.yml "Run exactly one JavaScript eval cell whose code is `typeof browser`, then reply with its result in one word. Do nothing else."
# sequence: /tmp/cdfc-f1/seq.sh <session file>
```

## Output

```text
session file: /tmp/cdfc-f1/sessions/r7/2026-11-28T16-49-31-054Z_01a2230f-d9ae-73c4-904f-51051d36a1fe.jsonl

message sequence:
user
assistant toolCall eval {"language":"js","code":"typeof browser"}
toolResult eval error=false
custom_message eval-prelude-guide names=browser display=false chars=3757
assistant text

guide head:
<system-notice id="prelude-guide">
`browser` guide (sent once per conversation; full reference at `help://eval/browser`):
Drive real Chromium tabs from JavaScript or Python Eval with the global `browser` object. This is the core; the full reference has every helper's options, application modes (relay, Tern, CDP, app paths) and platform notes.

final reply:
object
```

## Result

PASS. With browser enabled and computer in first-call mode, a `typeof browser` cell is followed by one hidden `eval-prelude-guide` for `browser` only; no computer guide is sent because the cell never names `computer`.
