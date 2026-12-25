# Minimum row: a two-step objective runs to completion

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 56fa41d0d866e81c1a2622e7703d4dcf051812da, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs happy` (exit code 0):

```text
   3.7s -- session open, model openai-codex/gpt-6-luna
   3.7s -> session/prompt: /goal Create a.txt containing the word one, then create b.txt containing the word two. Two separate steps.
   3.7s <- current_mode_update: goal
   3.8s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   6.9s <- tool_call: todo
   7.7s <- tool_call: write: a.txt
   8.9s <- tool_call: todo
   9.7s <- tool_call: write: b.txt
  10.8s <- tool_call: todo
  12.0s <- tool_call: read: a.txt
  12.0s <- tool_call: read: b.txt
  13.2s <- tool_call: todo
  14.1s <- tool_call: goal
  15.0s <- agent text: "Created `a.txt` containing `one`, then `b.txt` containing `two`. Verified both files."
  15.0s <- current_mode_update: default
  15.3s <- prompt response: end_turn
  15.3s -- files: a.txt="one", b.txt="two"
  15.3s -> session/prompt: /goal show
  15.6s <- agent text: "No goal set."
  15.6s <- prompt response: end_turn
```

- The mode turned to `goal` before the first tool call and back to `default` before the prompt's response.
- Both files exist with the asked contents when the prompt answers `end_turn`; the agent completed the goal itself.
- The completed goal is gone: `/goal show` answers `No goal set.` without a turn.

Result: PASS
