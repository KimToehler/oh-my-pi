# Requirement: The guided interview ends in a goal the agent creates

Real run, `node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs guided` (exit code 0):

```text
   3.0s -- session open, model openai-codex/gpt-6-luna
   3.0s -> session/set_mode: goal
   3.0s <- current_mode_update: goal
   3.0s -> session/prompt: /guided-goal a short greeting file
   3.0s <- current_mode_update: default
   3.0s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   9.9s <- agent text: "What exact greeting should the file contain, and where should it be created?"
   9.9s <- prompt response: end_turn
  10.0s -> session/prompt: File e.txt, content exactly: hello team. Done when the file holds that text. No other constraints; create the goal now.
  15.5s <- agent text: "How many attempts should I allow before stopping, and should I stop and ask you if anything blocks creating or verifying `e.txt`?"
  15.5s <- prompt response: end_turn
  15.5s -> session/prompt: Attempt cap: two. Stop and report on failure. Everything else is fine as you proposed; create the goal now.
  18.6s <- current_mode_update: goal
  18.6s <- tool_call: goal
  23.5s <- tool_call: write: e.txt
  24.8s <- tool_call: read: e.txt
  30.0s <- tool_call: goal
  31.0s <- agent text: "Created `e.txt` with exactly `hello team.` and verified its contents."
  31.0s <- current_mode_update: default
  31.3s <- prompt response: end_turn
  31.3s -- files: e.txt="hello team."
```

The mode left `goal` with the command, the two answers did not become an objective, and the mode returned to `goal` when the agent called its goal tool. The objective in that call is the agent's own text; it starts with "## Objective / Create `e.txt` containing exactly `hello team.`" and lists success criteria, verification, boundaries and stop conditions.

Tests `goal-command guided: <scenario>`, passing run at 7ce7d7c8049fcd96c19d1fd4df22e19df294854f:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Interview from an armed Goal mode | `.omp/team-config/evidence/gate/acp-goal-command/red/guided.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-guided.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
