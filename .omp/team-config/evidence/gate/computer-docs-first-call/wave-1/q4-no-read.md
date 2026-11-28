# F2 wave 1, QA row Q4: sessions without read keep inline topics

Revision: b07bad7faf65c241d36528f275cd692af664ce75
Entry point: /Users/tim/git/oh-my-pi/.worktrees/computer-docs-first-call/packages/coding-agent/src/cli.ts
Scratch repository (cwd): /tmp/cdfc-f1/repo

Two parts. The description half is the tracked F1 capture
`.omp/team-config/evidence/gate/computer-docs-first-call/f1/r4-no-read.md` (first-call overlay, `--tools bash,eval`:
full computer documentation inline, no first-call listing), captured at 40587d43db; the only later commit,
b07bad7faf, adds evidence files and tasks.md ticks. The guide half is captured here: the same overlay and tools in a
real `-p` session running a cell that names `computer`.

## Overlay (`--config`)

```yaml
computer:
  enabled: true
  documentation: first-call
```

## Command

```sh
cd /tmp/cdfc-f1/repo && timeout 600 bun /Users/tim/git/oh-my-pi/.worktrees/computer-docs-first-call/packages/coding-agent/src/cli.ts -p --tools bash,eval --session-dir /tmp/cdfc-f1/sessions/q4-noread-cell --config /tmp/cdfc-f1/cfg/first-call.yml "Run exactly one JavaScript eval cell whose code is `typeof computer`, then reply with its result in one word. Do nothing else."
# sequence: /tmp/cdfc-f1/seq.sh <session file>
```

## Output

```text
session file: /tmp/cdfc-f1/sessions/q4-noread-cell/2026-11-28T17-01-52-732Z_01a2231b-2adc-72b3-be5a-6a5db4bf63f2.jsonl

message sequence:
user
assistant toolCall eval {"language":"js","code":"typeof computer"}
toolResult eval error=false
assistant text

eval-prelude-guide records in the session file: 0

final reply:
object
```

## Result

PASS. Without `read`, the description carries the full documentation (f1/r4) and a cell naming `computer` is followed
by no `eval-prelude-guide` message; compare f1/r3-guide-delivery.md, where the same cell with `read` gets one.
