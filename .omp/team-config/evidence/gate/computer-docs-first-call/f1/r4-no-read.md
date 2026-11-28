# F1 r4-no-read: sessions without read keep the documentation inline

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
cd /tmp/cdfc-f1/repo && (echo '{"type":"get_state","id":"1"}'; sleep 20) | timeout 35 bun /Users/tim/git/oh-my-pi/.worktrees/computer-docs-first-call/packages/coding-agent/src/cli.ts --mode rpc --no-session --config /tmp/cdfc-f1/cfg/first-call.yml --tools bash,eval
# checks: /tmp/cdfc-f1/rpc-row.sh (eval tool description from data.dumpTools, system prompt from data.systemPrompt)
```

## Output

```text
tokens=54479
tools=bash,eval,manage_skill,learn
eval_description_chars=105945
inline_block_header=0
full_doc_marker(Desktop root: `displays`)=1
first_call_listing=0
computer_use_guidance_block=1
--- listing lines:
```

## Result

PASS. With the first-call overlay and `--tools bash,eval` (no `read`), the eval tool description inlines every topic, including the full computer documentation (`Desktop root: \`displays\`` present), and has no first-call listing.
