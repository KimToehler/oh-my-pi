# F1 r2-first-call-listing: first-call lists computer in one line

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
cd /tmp/cdfc-f1/repo && (echo '{"type":"get_state","id":"1"}'; sleep 20) | timeout 35 bun /Users/tim/git/oh-my-pi/.worktrees/computer-docs-first-call/packages/coding-agent/src/cli.ts --mode rpc --no-session --config /tmp/cdfc-f1/cfg/first-call.yml
# checks: /tmp/cdfc-f1/rpc-row.sh (eval tool description from data.dumpTools, system prompt from data.systemPrompt)
```

## Output

```text
tokens=20912
tools=read,bash,edit,eval,glob,grep,task,wait,todo,web_search,write,learn,manage_skill
eval_description_chars=3316
inline_block_header=0
full_doc_marker(Desktop root: `displays`)=0
first_call_listing=1
computer_use_guidance_block=1
--- listing lines:
34:No `read` needed before first use; the guide follows the first call's result (full reference linked):
36:- `computer`: Control the host desktop from JavaScript or Python Eval with the global `computer` object: windows, screenshots, native input, OS accessibility (AX) trees, clipboard. It is not a stan
```

## Result

PASS. The eval tool description lists `computer` in the first-call block with `help://eval/computer` (line 36), has no `<computer>` block and no full documentation; the system prompt still holds `# Computer Use`. `contextUsage.tokens` = 20912, 8142 lower than r1 (required: at least 7000).
