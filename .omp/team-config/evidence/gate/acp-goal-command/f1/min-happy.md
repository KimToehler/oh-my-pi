# Minimum row: a two-step objective runs to completion

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at f8af57a0a5012ae7b7bad9751119917239e7cffd, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs happy` (exit code 0):

```text
   2.8s -- session open, model openai-codex/gpt-6-luna
   2.8s -> session/prompt: /goal Create a.txt containing the word one, then create b.txt containing the word two. Two separate steps.
   2.8s <- current_mode_update: goal
   2.8s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   5.1s <- tool_call: todo
   6.0s <- tool_call: write: a.txt
   8.0s <- tool_call: todo
   9.0s <- tool_call: write: b.txt
   9.9s <- tool_call: read: a.txt
  11.0s <- tool_call: read: b.txt
  12.2s <- tool_call: todo
  13.9s <- tool_call: todo
  15.0s <- tool_call: goal
  16.2s <- agent text: "Created `a.txt` containing `one`, then `b.txt` containing `two`. Verified both files."
  16.2s <- current_mode_update: default
  16.5s <- prompt response: end_turn
  16.5s -- files: a.txt="one", b.txt="two"
  16.5s -> session/prompt: /goal show
  16.8s <- agent text: "No goal set."
  16.8s <- prompt response: end_turn
```

- The mode turned to `goal` before the first tool call and back to `default` before the prompt's response.
- Both files exist with the asked contents when the prompt answers `end_turn`; the agent completed the goal itself.
- The completed goal is gone: `/goal show` answers `No goal set.` without a turn.

Result: PASS
