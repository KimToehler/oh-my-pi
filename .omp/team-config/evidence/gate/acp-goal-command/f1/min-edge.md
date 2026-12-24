# Minimum row: Stop during the first goal turn, show, resume

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 7ce7d7c8049fcd96c19d1fd4df22e19df294854f, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs edge` (exit code 0):

```text
   3.0s -- session open, model openai-codex/gpt-6-luna
   3.0s -> session/prompt: /goal Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.
   3.0s <- current_mode_update: goal
   3.0s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   9.1s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
   9.1s -> session/cancel
   9.4s <- prompt response: cancelled
  17.4s -- 8s after that: 0 further updates, text unchanged
  17.4s -- files: none
  17.4s -> session/prompt: /goal show
  17.7s <- agent text: "Objective: Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.\nStatus: paused (paused)\nTokens: 14,387 (no budget)\nTime spent: 6s"
  17.7s <- prompt response: end_turn
  17.7s -> session/prompt: /goal resume
  20.7s <- agent text: "Goal mode resumed."
  20.7s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
  26.7s <- tool_call: $ sleep 3; printf '2\n' > n2.txt
  32.2s <- tool_call: $ sleep 3; printf '3\n' > n3.txt
  37.6s <- tool_call: $ sleep 3; printf '4\n' > n4.txt
  43.7s <- tool_call: read: n1.txt,n2.txt,n3.txt,n4.txt
  44.8s <- tool_call: goal
  46.2s <- agent text: "Created `n1.txt` through `n4.txt`; each contains its matching number. Each file was created with a separate bash call beginning with `sleep 3`."
  46.2s <- current_mode_update: default
  46.5s <- prompt response: end_turn
  46.5s -- files: n1.txt="1", n2.txt="2", n3.txt="3", n4.txt="4"
```

- Stop during the first tool call answers `cancelled`; no update follows in the next 8 seconds and no file was written.
- `/goal show` reports the goal as paused. `/goal resume` finishes all four files inside its own prompt.

Result: PASS
