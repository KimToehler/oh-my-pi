# Minimum row: Goal session mode with an ordinary message, and a prompt without a goal

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 921a44efe86028cf1c9b6b77192a76ea4ecbfdcd, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs regression` (exit code 0):

```text
   3.1s -- session open, model openai-codex/gpt-6-luna
   3.1s -> session/prompt: Reply with the single word pong.
   3.1s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   5.4s <- agent text: "pong"
   5.4s <- prompt response: end_turn
   5.6s -- session open, model openai-codex/gpt-6-luna
   5.6s -> session/set_mode: goal
   5.6s <- current_mode_update: goal
   5.6s -> session/prompt: Create c.txt containing the word three.
   5.6s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   7.1s <- tool_call: write: c.txt
   8.2s <- tool_call: read: c.txt
   9.5s <- tool_call: goal
  10.3s <- agent text: "Created `c.txt` containing `three`. Verified its contents."
  10.3s <- current_mode_update: default
  10.7s <- prompt response: end_turn
  10.7s -- files: c.txt="three"
```

- The first session has no goal: one reply, no mode update.
- In the second session the ordinary message becomes the goal's objective, as before this change, and the mode returns to `default` when the goal is complete.

Result: PASS
