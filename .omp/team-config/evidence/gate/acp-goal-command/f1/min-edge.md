# Minimum row: Stop during the first goal turn, show, resume

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 319e323ff450c92d3e11abd3d721716a3bc35e1e, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs edge` (exit code 0):

```text
  12.5s -- session open, model openai-codex/gpt-6-luna
  12.5s -> session/prompt: /goal Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.
  12.5s <- current_mode_update: goal
  12.5s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
  14.6s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
  14.6s -> session/cancel
  14.9s <- prompt response: cancelled
  22.9s -- 8s after that: 0 further updates, text unchanged
  22.9s -- files: none
  22.9s -> session/prompt: /goal show
  23.2s <- agent text: "Objective: Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.\nStatus: paused (paused)\nTokens: 526 (no budget)\nTime spent: 2s"
  23.2s <- prompt response: end_turn
  23.2s -> session/prompt: /goal resume
  24.7s <- agent text: "Goal mode resumed."
  24.7s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
  29.2s <- tool_call: $ sleep 3; printf '2\n' > n2.txt
  33.6s <- tool_call: $ sleep 3; printf '3\n' > n3.txt
  38.4s <- tool_call: $ sleep 3; printf '4\n' > n4.txt
  42.2s <- tool_call: read: n1.txt
  42.9s <- tool_call: read: n2.txt
  43.7s <- tool_call: read: n3.txt
  45.0s <- tool_call: read: n4.txt
  46.0s <- tool_call: goal
  47.1s <- agent text: "Created `n1.txt` through `n4.txt`, each containing its matching number. Verified all four file contents."
  47.1s <- current_mode_update: default
  47.5s <- prompt response: end_turn
  47.5s -- files: n1.txt="1", n2.txt="2", n3.txt="3", n4.txt="4"
```

- Stop during the first tool call answers `cancelled`; no update follows in the next 8 seconds and no file was written.
- `/goal show` reports the goal as paused. `/goal resume` finishes all four files inside its own prompt.

Result: PASS
