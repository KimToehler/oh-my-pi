# Minimum row: a message right behind an objective with an image

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 312e1dee7a7b4c65d7324df0d6e84273a2577d0e, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/acp-qa.mjs first` (exit code 0):

```text
   1.0s -- session open, model openai-codex/gpt-6-luna
   1.0s -> session/prompt: /goal Create a.txt containing the word one, then create b.txt containing the word two. The attached image is only a colour sample. [with an image]
   1.0s -> _session/steering: Also create c.txt containing the word three before you finish the goal.
   1.0s <- current_mode_update: goal
   1.1s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   1.1s <- steering response: injected
   2.7s <- tool_call: write: a.txt
   3.8s <- tool_call: write: b.txt
   5.1s <- tool_call: write: c.txt
   7.1s <- tool_call: read: a.txt
   8.0s <- tool_call: read: b.txt
   9.0s <- tool_call: read: c.txt
  10.9s <- tool_call: goal
  12.4s <- agent text: "Created `a.txt` containing `one`, `b.txt` containing `two`, and `c.txt` containing `three`. Verified all three files."
  12.4s <- current_mode_update: default
  12.8s <- prompt response: end_turn
  12.8s -- files: a.txt="one", b.txt="two", c.txt="three"
  13.1s -- user messages in the session file: ["Create a.txt containing the word one, then create b.txt containing the word two. The attached image is only a colour sample.","Also create c.txt containing the word three before you finish the goal."]
```

- The steering request goes out in the same tenth of a second as the prompt, while the image is prepared. It is answered `injected` after the mode change, not before the objective has its place.
- The session file holds the objective before the message; the agent wrote all three files before it completed the goal.

Result: PASS
