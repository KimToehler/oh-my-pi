# F1 r1-default-inline: default keeps the documentation inline

Revision: 40587d43db863352c1b91f41aeeca35a6b33d969
Entry point: /Users/tim/git/oh-my-pi/.worktrees/computer-docs-first-call/packages/coding-agent/src/cli.ts
Scratch repository (cwd): /tmp/cdfc-f1/repo

## Overlay (`--config`)

```yaml
computer:
  enabled: true
```

## Command

```sh
cd /tmp/cdfc-f1/repo && (echo '{"type":"get_state","id":"1"}'; sleep 20) | timeout 35 bun /Users/tim/git/oh-my-pi/.worktrees/computer-docs-first-call/packages/coding-agent/src/cli.ts --mode rpc --no-session --config /tmp/cdfc-f1/cfg/inline.yml
# checks: /tmp/cdfc-f1/rpc-row.sh (eval tool description from data.dumpTools, system prompt from data.systemPrompt)
```

## Output

```text
tokens=29054
tools=read,bash,edit,eval,glob,grep,task,wait,todo,web_search,write,learn,manage_skill
eval_description_chars=25602
inline_block_header=1
full_doc_marker(Desktop root: `displays`)=1
first_call_listing=0
computer_use_guidance_block=1
--- listing lines:
34:No `read` needed before first use; the guide follows the first call's result (full reference linked):
```

## Result

PASS. Without `computer.documentation`, the eval tool description holds the inline `<computer>` block with the full documentation (`Desktop root: \`displays\`` present) and no `computer` first-call listing. `contextUsage.tokens` = 29054.
