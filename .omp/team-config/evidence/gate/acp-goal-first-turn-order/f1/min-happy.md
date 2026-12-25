# Minimum row: a message right behind an objective with an image

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 7d058ccc9ce911e8cd5c54404475c1a2e8809a7e, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/acp-qa.mjs first` (exit code 0):

```text
   1.1s -- session open, model openai-codex/gpt-6-luna
   1.1s -> session/prompt: /goal Create a.txt containing the word one, then create b.txt containing the word two. The attached image is only a colour sample. [with an image]
   1.1s -> _session/steering: Also create c.txt containing the word three before you finish the goal.
   1.1s <- current_mode_update: goal
   1.1s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   1.1s <- steering response: injected
   2.7s <- tool_call: write: a.txt
   9.7s <- tool_call: write: b.txt
  11.1s <- tool_call: write: c.txt
  12.0s <- tool_call: read: a.txt
  13.0s <- tool_call: read: b.txt
  13.9s <- tool_call: read: c.txt
  15.0s <- tool_call: goal
  16.0s <- agent text: "Created and verified `a.txt` (`one`), `b.txt` (`two`), and `c.txt` (`three`)."
  16.0s <- current_mode_update: default
  16.3s <- prompt response: end_turn
  16.3s -- files: a.txt="one", b.txt="two", c.txt="three"
  16.7s -- user messages in the session file: ["Create a.txt containing the word one, then create b.txt containing the word two. The attached image is only a colour sample.","Also create c.txt containing the word three before you finish the goal."]
```

- The steering request goes out in the same tenth of a second as the prompt, while the image is prepared. It is answered `injected` after the mode change, not before the objective has its place.
- The session file holds the objective before the message; the agent wrote all three files before it completed the goal.

Result: PASS
