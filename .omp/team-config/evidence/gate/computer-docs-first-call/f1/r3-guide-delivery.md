# F1 r3-guide-delivery: guide follows the first computer cell, once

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
cd /tmp/cdfc-f1/repo && timeout 600 bun /Users/tim/git/oh-my-pi/.worktrees/computer-docs-first-call/packages/coding-agent/src/cli.ts -p --session-dir /tmp/cdfc-f1/sessions/r3 --config /tmp/cdfc-f1/cfg/first-call.yml "Run exactly one JavaScript eval cell whose code is `typeof computer`, then reply with its result in one word. Do nothing else."
# sequence: /tmp/cdfc-f1/seq.sh <session file>
```

## Output

```text
session file: /tmp/cdfc-f1/sessions/r3/2026-11-28T16-49-31-068Z_01a2230f-d9bc-7713-ba0d-a05d936c4333.jsonl

message sequence:
user
assistant toolCall eval {"language":"js","code":"typeof computer"}
toolResult eval error=false
custom_message eval-prelude-guide names=computer display=false chars=22521
assistant text

guide markers: desktop_root=1 omp_takeover(input omp runs in takeover)=0 model_takeover(`takeover: true`, held control)=1
guide head:
<system-notice id="prelude-guide">
`computer` guide (sent once per conversation; full reference at `help://eval/computer`):
Control the host desktop from JavaScript or Python Eval with the global `computer` object: windows, screenshots, native input, OS accessibility (AX) trees, clipboard. It is not a standalone tool.

final reply:
object
```

## Result

PASS. After the batch holding the `typeof computer` cell, exactly one hidden (`display=false`) `eval-prelude-guide` message for `computer` (22521 chars) is in the session JSONL; it holds the full documentation (`Desktop root: \`displays\``).
