# Requirement: A command sent into a running goal turn does not start a second line of work

Real run, `node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs steer` (exit code 0):

```text
   3.1s -- session open, model openai-codex/gpt-6-luna
   3.1s -> session/prompt: /goal Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.
   3.1s <- current_mode_update: goal
   3.1s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   6.2s <- tool_call: $ sleep 3; printf '1\n' > n1.txt
   6.2s -> _session/steering: /goal show
   6.2s <- steering response: injected
   6.2s -> _session/steering: /goal set Create only d.txt containing the word four. Do not create any further n files.
   6.2s <- steering response: injected
  14.1s <- agent text: "Objective: Create n1.txt, n2.txt, n3.txt and n4.txt, each holding its own number. Use one bash call per file, each starting with `sleep 3`, never two calls in one message.\nStatus: active\nTokens: 0 (no budget)\nTime spent: 0s"
  14.1s <- tool_call: $ printf 'four\n' > d.txt
  20.0s <- tool_call: wait
  20.8s <- tool_call: read: d.txt
  23.5s <- agent text: "Created `d.txt` containing `four`. Verified its contents."
  23.5s <- tool_call: goal
  24.3s <- tool_call: read: d.txt
  25.2s <- tool_call: goal
  26.0s <- agent text: "Created `d.txt` containing `four`. Verified the contents."
  26.0s <- current_mode_update: default
  26.3s <- prompt response: end_turn
  26.3s -- files: d.txt="four", n1.txt="1"
```

The steered objective replaced the first one within the running turn: only the command already running finished (`n1.txt`), and one prompt response ended the whole run.

Tests `goal-command steer: <scenario>`, passing run at 921a44efe86028cf1c9b6b77192a76ea4ecbfdcd:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Replace while a goal turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Replace over protocol v2 | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Pause while the replacement's turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Show while a goal turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-steer.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
