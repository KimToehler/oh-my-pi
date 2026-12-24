# Minimum row: Goal session mode with an ordinary message, and a prompt without a goal

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at f8af57a0a5012ae7b7bad9751119917239e7cffd, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs regression` (exit code 0):

```text
   2.8s -- session open, model openai-codex/gpt-6-luna
   2.8s -> session/prompt: Reply with the single word pong.
   2.8s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   4.5s <- agent text: "pong"
   4.5s <- prompt response: end_turn
   4.7s -- session open, model openai-codex/gpt-6-luna
   4.7s -> session/set_mode: goal
   4.7s <- current_mode_update: goal
   4.7s -> session/prompt: Create c.txt containing the word three.
   4.7s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   6.3s <- tool_call: write: c.txt
   8.1s <- tool_call: read: c.txt
   9.4s <- tool_call: goal
  10.2s <- agent text: "Created `c.txt` containing `three`."
  10.2s <- current_mode_update: default
  10.6s <- prompt response: end_turn
  10.6s -- files: c.txt="three"
```

- The first session has no goal: one reply, no mode update.
- In the second session the ordinary message becomes the goal's objective, as before this change, and the mode returns to `default` when the goal is complete.

Result: PASS
