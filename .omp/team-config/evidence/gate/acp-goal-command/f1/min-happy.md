# Minimum row: a two-step objective runs to completion

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 9c8bcce9908cf46197d3416763d85677b5b21830, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs happy` (exit code 0):

```text
   4.3s -- session open, model openai-codex/gpt-6-luna
   4.3s -> session/prompt: /goal Create a.txt containing the word one, then create b.txt containing the word two. Two separate steps.
   4.3s <- current_mode_update: goal
   4.4s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   6.5s <- tool_call: todo
   7.4s <- tool_call: write: a.txt
   8.7s <- tool_call: todo
   9.6s <- tool_call: write: b.txt
  12.2s <- tool_call: todo
  13.5s <- tool_call: read: a.txt
  13.5s <- tool_call: read: b.txt
  14.9s <- tool_call: todo
  15.8s <- tool_call: goal
  16.8s <- agent text: "Created `a.txt` with `one`, then `b.txt` with `two`. Verified both files."
  16.8s <- current_mode_update: default
  17.1s <- prompt response: end_turn
  17.1s -- files: a.txt="one", b.txt="two"
  17.1s -> session/prompt: /goal show
  17.4s <- agent text: "No goal set."
  17.4s <- prompt response: end_turn
```

- The mode turned to `goal` before the first tool call and back to `default` before the prompt's response.
- Both files exist with the asked contents when the prompt answers `end_turn`; the agent completed the goal itself.
- The completed goal is gone: `/goal show` answers `No goal set.` without a turn.

Result: PASS
