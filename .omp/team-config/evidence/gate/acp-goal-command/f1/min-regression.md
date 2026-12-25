# Minimum row: Goal session mode with an ordinary message, and a prompt without a goal

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 263282a7927347be5b9b9ca3339cf03e600fe00f, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs regression` (exit code 0):

```text
   2.9s -- session open, model openai-codex/gpt-6-luna
   2.9s -> session/prompt: Reply with the single word pong.
   3.0s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   4.4s <- agent text: "pong"
   4.4s <- prompt response: end_turn
   4.7s -- session open, model openai-codex/gpt-6-luna
   4.7s -> session/set_mode: goal
   4.7s <- current_mode_update: goal
   4.7s -> session/prompt: Create c.txt containing the word three.
   4.7s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   6.2s <- tool_call: write: c.txt
   7.3s <- tool_call: read: c.txt
   8.4s <- tool_call: goal
   9.2s <- agent text: "Created `c.txt` containing `three`. Verified its contents."
   9.2s <- current_mode_update: default
   9.5s <- prompt response: end_turn
   9.5s -- files: c.txt="three"
```

- The first session has no goal: one reply, no mode update.
- In the second session the ordinary message becomes the goal's objective, as before this change, and the mode returns to `default` when the goal is complete.

Result: PASS
