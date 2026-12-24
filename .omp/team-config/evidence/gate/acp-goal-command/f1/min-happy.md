# Minimum row: a two-step objective runs to completion

Source: `omp acp` started from this worktree's `packages/coding-agent/src/cli.ts` at 921a44efe86028cf1c9b6b77192a76ea4ecbfdcd, protocol v1 over stdio, model openai-codex/gpt-6-luna, a scratch directory as project.

`node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs happy` (exit code 0):

```text
   2.8s -- session open, model openai-codex/gpt-6-luna
   2.8s -> session/prompt: /goal Create a.txt containing the word one, then create b.txt containing the word two. Two separate steps.
   2.8s <- current_mode_update: goal
   2.8s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   5.0s <- tool_call: write: a.txt
   6.0s <- tool_call: write: b.txt
   7.0s <- tool_call: read: a.txt
   7.8s <- tool_call: read: b.txt
   9.0s <- tool_call: goal
  10.7s <- agent text: "Created `a.txt` with `one` and then `b.txt` with `two`. Verified both files."
  10.7s <- current_mode_update: default
  11.0s <- prompt response: end_turn
  11.0s -- files: a.txt="one", b.txt="two"
  11.0s -> session/prompt: /goal show
  11.3s <- agent text: "No goal set."
  11.3s <- prompt response: end_turn
```

- The mode turned to `goal` before the first tool call and back to `default` before the prompt's response.
- Both files exist with the asked contents when the prompt answers `end_turn`; the agent completed the goal itself.
- The completed goal is gone: `/goal show` answers `No goal set.` without a turn.

Result: PASS
