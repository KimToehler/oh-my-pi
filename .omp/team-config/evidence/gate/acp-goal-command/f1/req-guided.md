# Requirement: The guided interview ends in a goal the agent creates

Real run, `node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs guided` (exit code 0):

```text
   4.3s -- session open, model openai-codex/gpt-6-luna
   4.3s -> session/set_mode: goal
   4.3s <- current_mode_update: goal
   4.3s -> session/prompt: /guided-goal a short greeting file
   4.3s <- current_mode_update: default
   4.4s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
  10.2s <- agent text: "Where should the greeting file live, and what exact greeting should it contain?"
  10.2s <- prompt response: end_turn
  10.2s -> session/prompt: File e.txt, content exactly: hello team. Done when the file holds that text. No other constraints; create the goal now.
  15.8s <- agent text: "What exact check should verify `e.txt` contains `hello team.`, and what maximum number of attempts should I use?"
  15.8s <- prompt response: end_turn
  15.8s -> session/prompt: Attempt cap: two. Stop and report on failure. Everything else is fine as you proposed; create the goal now.
  21.1s <- current_mode_update: goal
  21.1s <- tool_call: goal
  26.1s <- tool_call: write: e.txt
  27.8s <- tool_call: $ test "$(cat e.txt)" = 'hello team.'
  29.1s <- tool_call: goal
  30.4s <- agent text: "Created `e.txt` with exactly `hello team.` Verified with the specified `test` command; exit status 0."
  30.4s <- current_mode_update: default
  30.7s <- prompt response: end_turn
  30.7s -- files: e.txt="hello team."
```

The mode left `goal` with the command, the two answers did not become an objective, and the mode returned to `goal` when the agent called its goal tool. The objective in that call is the agent's own text; it starts with "## Objective / Create `e.txt` in the project working directory with the exact content `hello team.`" and lists success criteria, verification, boundaries and stop conditions.

Tests `goal-command guided: <scenario>`, passing run at b61957bc6b3b8ffa4239fd8613005b4dcf8cd5f3:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Interview from an armed Goal mode | `.omp/team-config/evidence/gate/acp-goal-command/red/guided.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-guided.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
