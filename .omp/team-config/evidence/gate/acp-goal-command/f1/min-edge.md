# Minimum row: Stop during the first goal turn, show, resume

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 56fa41d0d866e81c1a2622e7703d4dcf051812da, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs edge` (exit code 0):

```text
   4.0s -- session open, model openai-codex/gpt-6-luna
   4.0s -> session/prompt: /goal Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.
   4.0s <- current_mode_update: goal
   4.0s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   5.9s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
   5.9s -> session/cancel
   6.2s <- prompt response: cancelled
  14.2s -- 8s after that: 0 further updates, text unchanged
  14.2s -- files: none
  14.2s -> session/prompt: /goal show
  14.5s <- agent text: "Objective: Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.\nStatus: paused (paused)\nTokens: 527 (no budget)\nTime spent: 1s"
  14.5s <- prompt response: end_turn
  14.5s -> session/prompt: /goal resume
  15.8s <- agent text: "Goal mode resumed."
  15.8s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
  21.2s <- tool_call: $ sleep 3; printf '2\n' > n2.txt
  25.6s <- tool_call: $ sleep 3; printf '3\n' > n3.txt
  30.0s <- tool_call: $ sleep 3; printf '4\n' > n4.txt
  33.9s <- tool_call: read: n1.txt
  34.8s <- tool_call: read: n2.txt
  35.7s <- tool_call: read: n3.txt
  36.5s <- tool_call: read: n4.txt
  37.8s <- tool_call: goal
  39.0s <- agent text: "Created `n1.txt` through `n4.txt`; each contains its matching number. Verified all four file contents."
  39.0s <- current_mode_update: default
  39.3s <- prompt response: end_turn
  39.3s -- files: n1.txt="1", n2.txt="2", n3.txt="3", n4.txt="4"
```

- Stop during the first tool call answers `cancelled`; no update follows in the next 8 seconds and no file was written.
- `/goal show` reports the goal as paused. `/goal resume` finishes all four files inside its own prompt.

Result: PASS
