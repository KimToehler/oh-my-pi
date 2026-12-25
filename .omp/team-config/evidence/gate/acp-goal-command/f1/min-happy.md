# Minimum row: a two-step objective runs to completion

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 319e323ff450c92d3e11abd3d721716a3bc35e1e, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs happy` (exit code 0):

```text
  12.8s -- session open, model openai-codex/gpt-6-luna
  12.8s -> session/prompt: /goal Create a.txt containing the word one, then create b.txt containing the word two. Two separate steps.
  12.8s <- current_mode_update: goal
  12.8s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
  15.4s <- tool_call: todo
  16.3s <- tool_call: write: a.txt
  17.5s <- tool_call: todo
  18.6s <- tool_call: write: b.txt
  19.4s <- tool_call: read: a.txt
  20.4s <- tool_call: read: b.txt
  21.5s <- tool_call: todo
  22.7s <- tool_call: todo
  23.8s <- tool_call: goal
  25.7s <- agent text: "Created `a.txt` containing `one`, then `b.txt` containing `two`. Read both files to verify."
  25.7s <- current_mode_update: default
  26.0s <- prompt response: end_turn
  26.0s -- files: a.txt="one", b.txt="two"
  26.0s -> session/prompt: /goal show
  26.4s <- agent text: "No goal set."
  26.4s <- prompt response: end_turn
```

- The mode turned to `goal` before the first tool call and back to `default` before the prompt's response.
- Both files exist with the asked contents when the prompt answers `end_turn`; the agent completed the goal itself.
- The completed goal is gone: `/goal show` answers `No goal set.` without a turn.

Result: PASS
