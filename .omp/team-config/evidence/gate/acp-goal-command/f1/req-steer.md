# Requirement: A command sent into a running goal turn does not start a second line of work

Real run, `node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs steer` (exit code 0):

```text
   3.7s -- session open, model openai-codex/gpt-6-luna
   3.7s -> session/prompt: /goal Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.
   3.7s <- current_mode_update: goal
   3.7s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   7.5s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
   7.5s -> _session/steering: /goal show
   7.5s <- steering response: injected
   7.5s -> _session/steering: /goal set Create only d.txt containing the word four. Do not create any further n files.
   7.5s <- steering response: injected
  15.8s <- agent text: "Objective: Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.\nStatus: active\nTokens: 0 (no budget)\nTime spent: 0s"
  15.8s <- tool_call: $ sleep 3; printf 'four\n' > d.txt
  24.6s <- tool_call: wait
  36.4s <- tool_call: $ rm -f n1.txt && test "$(cat d.txt)" = four && printf 'd.txt verified: four\n' && test ! -e n1.txt && printf 'n1.txt removed\n'
  40.9s <- tool_call: goal
  41.8s <- agent text: "Created `d.txt` containing `four`. Removed the earlier `n1.txt`. Verified both conditions."
  41.8s <- current_mode_update: default
  42.1s <- prompt response: end_turn
  42.1s -- files: d.txt="four"
```

The steered objective replaced the first one within the running turn: of the first objective only the command already running finished; the agent later deleted its file `n1.txt` itself. One prompt response ended the whole run.

Tests `goal-command steer: <scenario>`, passing run at 56fa41d0d866e81c1a2622e7703d4dcf051812da:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Replace while a goal turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Replace over protocol v2 | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Pause while the replacement's turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Show while a goal turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-steer.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
