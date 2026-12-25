# Minimum row: a two-step objective runs to completion

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 263282a7927347be5b9b9ca3339cf03e600fe00f, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs happy` (exit code 0):

```text
   2.9s -- session open, model openai-codex/gpt-6-luna
   2.9s -> session/prompt: /goal Create a.txt containing the word one, then create b.txt containing the word two. Two separate steps.
   2.9s <- current_mode_update: goal
   3.0s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   5.6s <- tool_call: todo
   6.8s <- tool_call: write: a.txt
   8.2s <- tool_call: todo
   9.2s <- tool_call: write: b.txt
  10.5s <- tool_call: todo
  11.9s <- tool_call: read: a.txt
  11.9s <- tool_call: read: b.txt
  13.2s <- tool_call: todo
  14.2s <- tool_call: goal
  15.7s <- agent text: "Created and verified `a.txt` containing `one`, then `b.txt` containing `two`."
  15.7s <- current_mode_update: default
  16.0s <- prompt response: end_turn
  16.0s -- files: a.txt="one", b.txt="two"
  16.0s -> session/prompt: /goal show
  16.3s <- agent text: "No goal set."
  16.3s <- prompt response: end_turn
```

- The mode turned to `goal` before the first tool call and back to `default` before the prompt's response.
- Both files exist with the asked contents when the prompt answers `end_turn`; the agent completed the goal itself.
- The completed goal is gone: `/goal show` answers `No goal set.` without a turn.

Result: PASS
