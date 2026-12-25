# Requirement: The guided interview ends in a goal the agent creates

Real run, `node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs guided` (exit code 0):

```text
   2.9s -- session open, model openai-codex/gpt-6-luna
   2.9s -> session/set_mode: goal
   2.9s <- current_mode_update: goal
   2.9s -> session/prompt: /guided-goal a short greeting file
   2.9s <- current_mode_update: default
   3.0s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   5.7s <- agent text: "What exactly should the greeting file contain, and where should it live?"
   5.7s <- prompt response: end_turn
   5.7s -> session/prompt: File e.txt, content exactly: hello team. Done when the file holds that text. No other constraints; create the goal now.
  10.7s <- agent text: "What exact verification command should I use, and what’s the attempt cap before I stop and report back?"
  10.7s <- prompt response: end_turn
  10.7s -> session/prompt: Attempt cap: two. Stop and report on failure. Everything else is fine as you proposed; create the goal now.
  17.9s <- current_mode_update: goal
  17.9s <- tool_call: goal
  23.9s <- agent text: "Goal created. I’ll create `e.txt` and verify its exact contents."
  23.9s <- tool_call: write: e.txt
  25.5s <- tool_call: $ test "$(cat e.txt)" = 'hello team.'
  27.8s <- tool_call: goal
  30.1s <- agent text: "Created `e.txt` with exactly `hello team.` Verification passed: `test \"$(cat e.txt)\" = 'hello team.'`."
  30.1s <- current_mode_update: default
  30.5s <- prompt response: end_turn
  30.5s -- files: e.txt="hello team."
```

The mode left `goal` with the command, the two answers did not become an objective, and the mode returned to `goal` when the agent called its goal tool. The objective in that call is the agent's own text; it starts with "## Objective / Create `e.txt` in the current project with the exact content `hello team.`" and lists success criteria, verification, boundaries and stop conditions.

Tests `goal-command guided: <scenario>`, passing run at 263282a7927347be5b9b9ca3339cf03e600fe00f:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Interview from an armed Goal mode | `.omp/team-config/evidence/gate/acp-goal-command/red/guided.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-guided.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
