# Minimum row: Stop during the first goal turn, show, resume

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 921a44efe86028cf1c9b6b77192a76ea4ecbfdcd, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs edge` (exit code 0):

```text
   3.1s -- session open, model openai-codex/gpt-6-luna
   3.1s -> session/prompt: /goal Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.
   3.1s <- current_mode_update: goal
   3.1s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   5.6s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
   5.6s -> session/cancel
   5.9s <- prompt response: cancelled
  13.9s -- 8s after that: 0 further updates, text unchanged
  13.9s -- files: none
  13.9s -> session/prompt: /goal show
  14.2s <- agent text: "Objective: Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.\nStatus: paused (paused)\nTokens: 14,351 (no budget)\nTime spent: 2s"
  14.2s <- prompt response: end_turn
  14.2s -> session/prompt: /goal resume
  18.0s <- agent text: "Goal mode resumed."
  18.0s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
  22.9s <- tool_call: $ sleep 3; printf '2\n' > n2.txt
  28.3s <- tool_call: $ sleep 3; printf '3\n' > n3.txt
  32.7s <- tool_call: $ sleep 3; printf '4\n' > n4.txt
  40.5s <- tool_call: read: n1.txt,n2.txt,n3.txt,n4.txt
  41.5s <- tool_call: goal
  42.4s <- agent text: "Created `n1.txt` through `n4.txt`; each contains its matching number. Verified all four file contents."
  42.4s <- current_mode_update: default
  42.7s <- prompt response: end_turn
  42.7s -- files: n1.txt="1", n2.txt="2", n3.txt="3", n4.txt="4"
```

- Stop during the first tool call answers `cancelled`; no update follows in the next 8 seconds and no file was written.
- `/goal show` reports the goal as paused. `/goal resume` finishes all four files inside its own prompt.

Result: PASS
