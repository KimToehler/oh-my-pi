# F1 r6-edge-takeover: guide carries the omp-decides takeover wording

Revision: 40587d43db863352c1b91f41aeeca35a6b33d969
Entry point: /Users/tim/git/oh-my-pi/.worktrees/computer-docs-first-call/packages/coding-agent/src/cli.ts
Scratch repository (cwd): /tmp/cdfc-f1/repo

## Overlay (`--config`)

```yaml
computer:
  enabled: true
  documentation: first-call
  takeover: always
```

## Command

```sh
cd /tmp/cdfc-f1/repo && timeout 600 bun /Users/tim/git/oh-my-pi/.worktrees/computer-docs-first-call/packages/coding-agent/src/cli.ts -p --session-dir /tmp/cdfc-f1/sessions/r6 --config /tmp/cdfc-f1/cfg/takeover.yml "Run exactly one JavaScript eval cell whose code is `typeof computer`, then reply with its result in one word. Do nothing else."
# sequence: /tmp/cdfc-f1/seq.sh <session file>
```

## Output

```text
session file: /tmp/cdfc-f1/sessions/r6/2026-11-28T16-49-31-062Z_01a2230f-d9b6-776b-92d5-90174cb5c5d7.jsonl

message sequence:
user
assistant toolCall eval {"language":"js","code":"typeof computer"}
toolResult eval error=false
custom_message eval-prelude-guide names=computer display=false chars=22654
assistant text

guide markers: desktop_root=1 omp_takeover(input omp runs in takeover)=1 model_takeover(`takeover: true`, held control)=0
guide head:
<system-notice id="prelude-guide">
`computer` guide (sent once per conversation; full reference at `help://eval/computer`):
Control the host desktop from JavaScript or Python Eval with the global `computer` object: windows, screenshots, native input, OS accessibility (AX) trees, clipboard. It is not a standalone tool.

final reply:
Result: object
```

## Result

PASS. With `computer.takeover: always`, the computer guide holds the omp-decides wording (`input omp runs in takeover`) and not the model-decides wording; r3 (fallback) shows the opposite.
