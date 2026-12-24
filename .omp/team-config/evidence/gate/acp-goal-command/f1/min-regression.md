# Minimum row: Goal session mode with an ordinary message, and a prompt without a goal

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 26c55d6ba976ec6b4ede3806ba3520226985d1ec, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs regression` (exit code 0):

```text
   4.3s -- session open, model openai-codex/gpt-6-luna
   4.3s -> session/prompt: Reply with the single word pong.
   4.4s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   6.1s <- agent text: "pong"
   6.1s <- prompt response: end_turn
   6.4s -- session open, model openai-codex/gpt-6-luna
   6.4s -> session/set_mode: goal
   6.5s <- current_mode_update: goal
   6.5s -> session/prompt: Create c.txt containing the word three.
   6.5s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   8.0s <- tool_call: write: c.txt
   9.1s <- tool_call: read: c.txt
  10.2s <- tool_call: goal
  11.1s <- agent text: "Created `c.txt` containing `three`. Verified by reading the file."
  11.1s <- current_mode_update: default
  11.4s <- prompt response: end_turn
  11.4s -- files: c.txt="three"
```

- The first session has no goal: one reply, no mode update.
- In the second session the ordinary message becomes the goal's objective, as before this change, and the mode returns to `default` when the goal is complete.

Result: PASS
