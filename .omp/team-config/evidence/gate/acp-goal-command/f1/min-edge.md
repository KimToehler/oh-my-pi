# Minimum row: Stop during the first goal turn, show, resume

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 263282a7927347be5b9b9ca3339cf03e600fe00f, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs edge` (exit code 0):

```text
   3.0s -- session open, model openai-codex/gpt-6-luna
   3.0s -> session/prompt: /goal Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.
   3.0s <- current_mode_update: goal
   3.0s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   5.4s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
   5.4s -> session/cancel
   5.7s <- prompt response: cancelled
  13.7s -- 8s after that: 0 further updates, text unchanged
  13.7s -- files: none
  13.7s -> session/prompt: /goal show
  14.0s <- agent text: "Objective: Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.\nStatus: paused (paused)\nTokens: 14,352 (no budget)\nTime spent: 2s"
  14.0s <- prompt response: end_turn
  14.0s -> session/prompt: /goal resume
  15.4s <- agent text: "Goal mode resumed."
  15.4s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
  19.9s <- tool_call: $ sleep 3; printf '2\n' > n2.txt
  24.4s <- tool_call: $ sleep 3; printf '3\n' > n3.txt
  28.8s <- tool_call: $ sleep 3; printf '4\n' > n4.txt
  32.7s <- tool_call: read: n1.txt
  33.6s <- tool_call: read: n2.txt
  34.5s <- tool_call: read: n3.txt
  35.4s <- tool_call: read: n4.txt
  36.3s <- tool_call: goal
  37.5s <- agent text: "Created `n1.txt` through `n4.txt`; each contains its matching number. Verified all four files."
  37.5s <- current_mode_update: default
  37.8s <- prompt response: end_turn
  37.8s -- files: n1.txt="1", n2.txt="2", n3.txt="3", n4.txt="4"
```

- Stop during the first tool call answers `cancelled`; no update follows in the next 8 seconds and no file was written.
- `/goal show` reports the goal as paused. `/goal resume` finishes all four files inside its own prompt.

Result: PASS
