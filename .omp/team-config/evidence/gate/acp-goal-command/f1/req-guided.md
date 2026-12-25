# Requirement: The guided interview ends in a goal the agent creates

Real run, `node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs guided` (exit code 0):

```text
   4.0s -- session open, model openai-codex/gpt-6-luna
   4.0s -> session/set_mode: goal
   4.0s <- current_mode_update: goal
   4.0s -> session/prompt: /guided-goal a short greeting file
   4.0s <- current_mode_update: default
   4.0s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   9.5s <- agent text: "What should the greeting file say, and where should it live?"
   9.5s <- prompt response: end_turn
   9.5s -> session/prompt: File e.txt, content exactly: hello team. Done when the file holds that text. No other constraints; create the goal now.
  16.5s <- agent text: "Which exact check should verify `e.txt` (for example, `test \"$(cat e.txt)\" = 'hello team.'`), and what maximum number of attempts should I allow?"
  16.5s <- prompt response: end_turn
  16.5s -> session/prompt: Attempt cap: two. Stop and report on failure. Everything else is fine as you proposed; create the goal now.
  20.2s <- current_mode_update: goal
  20.2s <- tool_call: goal
  26.2s <- tool_call: $ printf '%s' 'hello team.' > e.txt && test "$(cat e.txt)" = 'hello team.'
  30.3s <- tool_call: goal
  31.3s <- agent text: "Created `e.txt` with exactly `hello team.` Verification passed."
  31.3s <- current_mode_update: default
  31.6s <- prompt response: end_turn
  31.6s -- files: e.txt="hello team."
```

The mode left `goal` with the command, the two answers did not become an objective, and the mode returned to `goal` when the agent called its goal tool. The objective in that call is the agent's own text; it starts with "## Objective / Create `e.txt` containing exactly `hello team.`" and lists success criteria, verification, boundaries and stop conditions.

Tests `goal-command guided: <scenario>`, passing run at 56fa41d0d866e81c1a2622e7703d4dcf051812da:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Interview from an armed Goal mode | `.omp/team-config/evidence/gate/acp-goal-command/red/guided.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-guided.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
