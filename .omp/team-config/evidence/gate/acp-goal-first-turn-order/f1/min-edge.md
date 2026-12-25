# Minimum row: Stop while a message waits behind an objective

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 7d058ccc9ce911e8cd5c54404475c1a2e8809a7e, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/acp-qa.mjs first-stop` (exit code 0):

```text
   1.1s -- session open, model openai-codex/gpt-6-luna
   1.1s -> session/prompt: /goal Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message. The attached image is only a colour sample. [with an image]
   1.1s -> _session/steering: Also create c.txt containing the word three before you finish the goal.
   1.1s -> session/cancel
   1.1s <- current_mode_update: goal
   1.1s <- steering response: failed
   1.1s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   1.4s <- prompt response: cancelled
   9.4s -- 8s after that: 0 further updates, text unchanged
   9.4s -- files: none
   9.7s -- user messages in the session file: []
   9.7s -> session/prompt: /goal drop
   9.7s <- current_mode_update: default
  10.0s <- agent text: "Goal dropped."
  10.0s <- prompt response: end_turn
  10.0s -> session/prompt: Reply with the single word pong.
  11.7s <- agent text: "pong"
  11.7s <- prompt response: end_turn
  12.0s -- user messages in the session file: ["Reply with the single word pong."]
```

- The waiting message is answered `failed` and the prompt `cancelled`; no update follows in the next 8 seconds, no file is written, and neither text is in the session file.
- The next prompts are answered, and only the new message reaches the model.

Result: PASS
