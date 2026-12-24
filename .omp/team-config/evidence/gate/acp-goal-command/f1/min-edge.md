# Minimum row: Stop during the first goal turn, show, resume

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at f8af57a0a5012ae7b7bad9751119917239e7cffd, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs edge` (exit code 0):

```text
   2.1s -- session open, model openai-codex/gpt-6-luna
   2.1s -> session/prompt: /goal Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.
   2.1s <- current_mode_update: goal
   2.2s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   4.4s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
   4.4s -> session/cancel
   4.8s <- prompt response: cancelled
  12.8s -- 8s after that: 0 further updates, text unchanged
  12.8s -- files: none
  12.8s -> session/prompt: /goal show
  13.1s <- agent text: "Objective: Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.\nStatus: paused (paused)\nTokens: 14,351 (no budget)\nTime spent: 2s"
  13.1s <- prompt response: end_turn
  13.1s -> session/prompt: /goal resume
  14.6s <- agent text: "Goal mode resumed."
  14.6s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
  19.1s <- tool_call: $ sleep 3; printf '2\n' > n2.txt
  23.8s <- tool_call: $ sleep 3; printf '3\n' > n3.txt
  28.3s <- tool_call: $ sleep 3; printf '4\n' > n4.txt
  32.2s <- tool_call: read: n1.txt
  33.0s <- tool_call: read: n2.txt
  33.9s <- tool_call: read: n3.txt
  35.1s <- tool_call: read: n4.txt
  36.3s <- tool_call: goal
  37.3s <- agent text: "Created `n1.txt` through `n4.txt`; each contains its matching number. Verified all four file contents."
  37.3s <- current_mode_update: default
  37.7s <- prompt response: end_turn
  37.7s -- files: n1.txt="1", n2.txt="2", n3.txt="3", n4.txt="4"
```

- Stop during the first tool call answers `cancelled`; no update follows in the next 8 seconds and no file was written.
- `/goal show` reports the goal as paused. `/goal resume` finishes all four files inside its own prompt.

Result: PASS
