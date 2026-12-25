# Minimum row: a message right behind an objective with an image

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at d5e84dfd40446c956a527822853794e4dad25e2d, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/acp-qa.mjs first` (exit code 0):

```text
   1.1s -- session open, model openai-codex/gpt-6-luna
   1.1s -> session/prompt: /goal Create a.txt containing the word one, then create b.txt containing the word two. The attached image is only a colour sample. [with an image]
   1.1s -> _session/steering: Also create c.txt containing the word three before you finish the goal.
   1.2s <- current_mode_update: goal
   1.2s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   1.2s <- steering response: injected
   3.3s <- tool_call: write: a.txt
   5.9s <- tool_call: write: b.txt
   7.1s <- tool_call: write: c.txt
   9.1s <- tool_call: $ printf 'a.txt='; cat a.txt; printf 'b.txt='; cat b.txt; printf 'c.txt='; cat c.txt
  10.4s <- tool_call: goal
  11.8s <- agent text: "Created `a.txt` containing `one`, `b.txt` containing `two`, and `c.txt` containing `three`. Verified all three contents."
  11.8s <- current_mode_update: default
  12.1s <- prompt response: end_turn
  12.1s -- files: a.txt="one", b.txt="two", c.txt="three"
  12.4s -- user messages in the session file: ["Create a.txt containing the word one, then create b.txt containing the word two. The attached image is only a colour sample.","Also create c.txt containing the word three before you finish the goal."]
```

- The steering request goes out in the same tenth of a second as the prompt, while the image is prepared. It is answered `injected` after the mode change, not before the objective has its place.
- The session file holds the objective before the message; the agent wrote all three files before it completed the goal.

Result: PASS
