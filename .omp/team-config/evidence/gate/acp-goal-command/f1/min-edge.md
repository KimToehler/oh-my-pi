# Minimum row: Stop during the first goal turn, show, resume

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at b61957bc6b3b8ffa4239fd8613005b4dcf8cd5f3, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs edge` (exit code 0):

```text
   4.3s -- session open, model openai-codex/gpt-6-luna
   4.3s -> session/prompt: /goal Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.
   4.3s <- current_mode_update: goal
   4.4s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   9.7s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
   9.7s -> session/cancel
  10.0s <- prompt response: cancelled
  18.0s -- 8s after that: 0 further updates, text unchanged
  18.0s -- files: none
  18.0s -> session/prompt: /goal show
  18.3s <- agent text: "Objective: Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.\nStatus: paused (paused)\nTokens: 271 (no budget)\nTime spent: 5s"
  18.3s <- prompt response: end_turn
  18.3s -> session/prompt: /goal resume
  19.8s <- agent text: "Goal mode resumed."
  19.8s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
  25.9s <- tool_call: $ sleep 3; printf '2\n' > n2.txt
  30.7s <- tool_call: $ sleep 3; printf '3\n' > n3.txt
  37.1s <- tool_call: $ sleep 3; printf '4\n' > n4.txt
  45.3s <- tool_call: read: n1.txt
  45.3s <- tool_call: read: n2.txt
  45.3s <- tool_call: read: n3.txt
  45.3s <- tool_call: read: n4.txt
  46.3s <- tool_call: goal
  47.3s <- agent text: "Created `n1.txt` through `n4.txt`; each contains its matching number. Verified all four file contents."
  47.3s <- current_mode_update: default
  47.7s <- prompt response: end_turn
  47.7s -- files: n1.txt="1", n2.txt="2", n3.txt="3", n4.txt="4"
```

- Stop during the first tool call answers `cancelled`; no update follows in the next 8 seconds and no file was written.
- `/goal show` reports the goal as paused. `/goal resume` finishes all four files inside its own prompt.

Result: PASS
