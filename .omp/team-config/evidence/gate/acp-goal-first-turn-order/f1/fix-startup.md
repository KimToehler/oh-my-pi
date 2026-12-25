# Fix: An objective is withdrawn while its turn starts

Risk review of F2 wave 1, B1: the session had admitted the objective, and its turn was still being set up.

Tests `goal-first-turn startup: <scenario> (<way in>)`, passing run at f47b67a3928984c4b8cf0711ea482eec9fb80c68:

| Scenario | Run without the fix | What it shows | Passing run |
|---|---|---|---|
| Pause while the first turn starts | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/startup.txt` | 2 of 2 ways in fail before the fix | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Drop while the first turn starts | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/startup.txt` | 2 of 2 ways in fail before the fix | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Replacement while the first turn starts | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/startup.txt` | 2 of 2 ways in fail before the fix | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Mode change while the first turn starts | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/startup.txt` | 2 of 2 ways in fail before the fix | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Pause while the first turn starts: what was to accompany the turn (delta review of 4.1) | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/notices.txt` | 2 of 2 ways in lose the memory notice on the code of row 4.1 | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-startup.txt` | each of the three mutation runs fails | not applicable: the unmutated tests pass in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

The same on the real surface: `omp acp` from this worktree's source, with an extension in the scratch project whose `before_agent_start` hook takes three seconds.

`node .omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/acp-qa.mjs start-pause` (exit code 0):

```text
   2.8s -- session open, model openai-codex/gpt-6-luna
   2.8s -> session/prompt: /goal Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.
   2.8s <- current_mode_update: goal
   2.8s -> _session/steering: /goal pause
   2.8s <- steering response: injected
   2.9s <- current_mode_update: default
   2.9s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   6.2s <- agent text: "Goal paused."
   6.2s <- prompt response: end_turn
  14.2s -- 8s after that: 0 further updates, text unchanged
  14.2s -- files: none
  15.0s -- user messages in the session file: []
  15.0s -> session/prompt: Reply with the single word pong.
  20.6s <- agent text: "pong"
  20.6s <- prompt response: end_turn
  20.9s -- user messages in the session file: ["Reply with the single word pong."]
```

- The pause is confirmed at once, the objective's prompt ends with `end_turn` when the turn's setup is over, no file is written, and the objective is not in the session file.

Result: PASS
