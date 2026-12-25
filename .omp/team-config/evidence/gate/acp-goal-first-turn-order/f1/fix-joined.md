# Fix: A new v1 goal prompt joins an open prompt whose goal has no first turn yet

Audit of F2 wave 2, B1: while the session streamed because the objective's turn was being set up, a later goal command sent as a new prompt cancelled the open prompt, dropped the waiting message and was refused itself.

Tests `goal-first-turn joined: <scenario> (<command>)`, passing run at d5e84dfd40446c956a527822853794e4dad25e2d:

| Scenario | Run without the fix | What it shows | Passing run |
|---|---|---|---|
| New goal prompt while the first turn starts | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/joined.txt` | 2 of 2 commands fail before the fix | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| New goal prompt while a steered objective waits in a running turn | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/joined.txt` | 2 of 2 commands fail before the fix | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-joined.txt` | each of the two mutation runs fails | not applicable: the unmutated tests pass in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

The same on the real surface, with the slow start of `start-pause`:

`node .omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/acp-qa.mjs start-replace` (exit code 0):

```text
   1.9s -- session open, model openai-codex/gpt-6-luna
   1.9s -> session/prompt: /goal Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.
   1.9s <- current_mode_update: goal
   1.9s -> _session/steering: Also create c.txt containing the word three before you finish the goal.
   1.9s -> session/prompt: /goal set Create only d.txt containing the word four, and whatever later messages ask for.
   2.0s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   5.0s <- steering response: injected
   7.7s <- tool_call: $ printf four > d.txt; test "$(cat d.txt)" = four && test "$(wc -c < d.txt | tr -d ' ')" = 4
  16.5s <- agent text: "Created `d.txt` containing `four`. Verified its contents and four-byte length."
  16.5s <- tool_call: $ printf three > c.txt && test "$(cat c.txt)" = three && test "$(wc -c < c.txt | tr -d ' ')" = 5
  17.8s <- tool_call: goal
  19.0s <- agent text: "Created `c.txt` containing `three`; verified its contents and five-byte length. `d.txt` still contains `four`."
  19.0s <- current_mode_update: default
  19.3s <- prompt response: end_turn
  19.3s <- prompt response: end_turn
  19.3s -- files: c.txt="three", d.txt="four"
  19.7s -- user messages in the session file: ["Create only d.txt containing the word four, and whatever later messages ask for.","Also create c.txt containing the word three before you finish the goal."]
```

- The replacement and then the waiting message reach the model, no `n` file is written, and both prompts end together with `end_turn`.

Result: PASS
