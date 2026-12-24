# Requirement: A command sent into a running goal turn does not start a second line of work

Real run, `node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs steer` (exit code 0):

```text
   4.4s -- session open, model openai-codex/gpt-6-luna
   4.4s -> session/prompt: /goal Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.
   4.4s <- current_mode_update: goal
   4.4s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   6.8s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
   6.8s -> _session/steering: /goal show
   6.8s <- steering response: injected
   6.8s -> _session/steering: /goal set Create only d.txt containing the word four. Do not create any further n files.
   6.8s <- steering response: injected
  16.0s <- agent text: "Objective: Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.\nStatus: active\nTokens: 0 (no budget)\nTime spent: 0s"
  16.0s <- tool_call: $ sleep 3; printf 'four\n' > d.txt
  23.2s <- tool_call: wait
  24.5s <- tool_call: read: d.txt
  27.3s <- agent text: "Created `d.txt` containing `four`. No further `n` files were created."
  27.3s <- tool_call: read: d.txt
  28.4s <- tool_call: goal
  29.4s <- agent text: "Created `d.txt` containing `four`. No further `n` files were created."
  29.4s <- current_mode_update: default
  29.7s <- prompt response: end_turn
  29.7s -- files: d.txt="four", n1.txt="1"
```

The steered objective replaced the first one within the running turn: only the command already running finished (`n1.txt`), and one prompt response ended the whole run.

Tests `goal-command steer: <scenario>`, passing run at 9c8bcce9908cf46197d3416763d85677b5b21830:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Replace while a goal turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Replace over protocol v2 | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Pause while the replacement's turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Show while a goal turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-steer.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
