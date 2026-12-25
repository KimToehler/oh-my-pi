# Minimum row: Goal session mode with an ordinary message, and a prompt without a goal

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 319e323ff450c92d3e11abd3d721716a3bc35e1e, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs regression` (exit code 0):

```text
  12.8s -- session open, model openai-codex/gpt-6-luna
  12.8s -> session/prompt: Reply with the single word pong.
  12.8s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
  14.2s <- agent text: "pong"
  14.2s <- prompt response: end_turn
  14.4s -- session open, model openai-codex/gpt-6-luna
  14.4s -> session/set_mode: goal
  14.5s <- current_mode_update: goal
  14.5s -> session/prompt: Create c.txt containing the word three.
  14.5s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
  15.9s <- tool_call: write: c.txt
  16.9s <- tool_call: read: c.txt
  17.9s <- tool_call: goal
  18.8s <- agent text: "Created `c.txt` containing `three`."
  18.8s <- current_mode_update: default
  19.1s <- prompt response: end_turn
  19.1s -- files: c.txt="three"
```

- The first session has no goal: one reply, no mode update.
- In the second session the ordinary message becomes the goal's objective, as before this change, and the mode returns to `default` when the goal is complete.

Result: PASS
