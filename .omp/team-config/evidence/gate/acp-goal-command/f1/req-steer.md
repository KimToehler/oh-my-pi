# Requirement: A command sent into a running goal turn does not start a second line of work

Real run, `node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs steer` (exit code 0):

```text
  12.7s -- session open, model openai-codex/gpt-6-luna
  12.7s -> session/prompt: /goal Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.
  12.7s <- current_mode_update: goal
  12.8s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
  14.6s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
  14.6s -> _session/steering: /goal show
  14.6s <- steering response: injected
  14.6s -> _session/steering: /goal set Create only d.txt containing the word four. Do not create any further n files.
  14.6s <- steering response: injected
  21.7s <- agent text: "Objective: Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.\nStatus: active\nTokens: 0 (no budget)\nTime spent: 0s"
  21.7s <- tool_call: $ sleep 3; printf 'four\n' > d.txt
  31.2s <- tool_call: wait
  38.2s <- tool_call: $ rm -f n1.txt; test "$(cat d.txt)" = four && test ! -e n1.txt && printf 'verified d.txt contains four; n1.txt absent\n'
  40.4s <- agent text: "Created `d.txt` containing `four`. Removed the earlier `n1.txt`; verified it is absent."
  40.4s <- tool_call: read: d.txt
  43.8s <- tool_call: $ test "$(cat d.txt)" = four && test ! -e n1.txt && test ! -e n2.txt && test ! -e n3.txt && test ! -e n4.txt && printf 'verified d.txt=four; n1.txt–n4.txt absent\n'
  45.0s <- tool_call: goal
  46.0s <- agent text: "Verified `d.txt` contains `four`; `n1.txt`–`n4.txt` are absent."
  46.0s <- current_mode_update: default
  46.3s <- prompt response: end_turn
  46.3s -- files: d.txt="four"
```

The steered objective replaced the first one within the running turn: of the first objective only the command already running finished; the agent later deleted its file `n1.txt` itself. One prompt response ended the whole run.

Tests `goal-command steer: <scenario>`, passing run at 319e323ff450c92d3e11abd3d721716a3bc35e1e:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Replace while a goal turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Replace over protocol v2 | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Pause while the replacement's turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Show while a goal turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-steer.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
