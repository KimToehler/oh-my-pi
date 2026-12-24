# Requirement: A command sent into a running goal turn does not start a second line of work

Real run, `node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs steer` (exit code 0):

```text
   2.7s -- session open, model openai-codex/gpt-6-luna
   2.7s -> session/prompt: /goal Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.
   2.7s <- current_mode_update: goal
   2.7s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   5.6s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
   5.6s -> _session/steering: /goal show
   5.6s <- steering response: injected
   5.6s -> _session/steering: /goal set Create only d.txt containing the word four. Do not create any further n files.
   5.6s <- steering response: injected
  15.8s <- agent text: "Objective: Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.\nStatus: active\nTokens: 0 (no budget)\nTime spent: 0s"
  15.8s <- tool_call: $ sleep 3; printf 'four\n' > d.txt
  21.4s <- tool_call: wait
  22.9s <- tool_call: [js] Verify requested files
console.log(await read('d.txt')); console.log(await read('n1.txt'));
  34.9s <- tool_call: goal
  35.8s <- agent text: "Created `d.txt` containing `four`. No further `n` files were created."
  35.8s <- current_mode_update: default
  36.1s <- prompt response: end_turn
  36.1s -- files: d.txt="four", n1.txt="1"
```

The steered objective replaced the first one within the running turn: only the command already running finished (`n1.txt`), and one prompt response ended the whole run.

Tests `goal-command steer: <scenario>`, passing run at 7ce7d7c8049fcd96c19d1fd4df22e19df294854f:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Replace while a goal turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Replace over protocol v2 | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Pause while the replacement's turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Show while a goal turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-steer.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
