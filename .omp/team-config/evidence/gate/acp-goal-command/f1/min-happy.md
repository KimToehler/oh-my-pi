# Minimum row: a two-step objective runs to completion

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 7ce7d7c8049fcd96c19d1fd4df22e19df294854f, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs happy` (exit code 0):

```text
   3.0s -- session open, model openai-codex/gpt-6-luna
   3.0s -> session/prompt: /goal Create a.txt containing the word one, then create b.txt containing the word two. Two separate steps.
   3.0s <- current_mode_update: goal
   3.0s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   5.9s <- tool_call: todo
   7.0s <- tool_call: write: a.txt
   8.6s <- tool_call: todo
   9.8s <- tool_call: write: b.txt
  11.3s <- tool_call: todo
  13.0s <- tool_call: read: a.txt
  13.0s <- tool_call: read: b.txt
  14.4s <- tool_call: todo
  15.5s <- tool_call: goal
  16.7s <- agent text: "Created `a.txt` containing `one`, then `b.txt` containing `two`. Verified both files."
  16.7s <- current_mode_update: default
  17.0s <- prompt response: end_turn
  17.0s -- files: a.txt="one", b.txt="two"
  17.0s -> session/prompt: /goal show
  17.3s <- agent text: "No goal set."
  17.3s <- prompt response: end_turn
```

- The mode turned to `goal` before the first tool call and back to `default` before the prompt's response.
- Both files exist with the asked contents when the prompt answers `end_turn`; the agent completed the goal itself.
- The completed goal is gone: `/goal show` answers `No goal set.` without a turn.

Result: PASS
