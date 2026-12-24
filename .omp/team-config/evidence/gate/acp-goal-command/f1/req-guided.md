# Requirement: The guided interview ends in a goal the agent creates

Real run, `node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs guided` (exit code 0):

```text
   1.1s -- session open, model openai-codex/gpt-6-luna
   1.1s -> session/set_mode: goal
   1.1s <- current_mode_update: goal
   1.1s -> session/prompt: /guided-goal a short greeting file
   1.1s <- current_mode_update: default
   1.1s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   2.9s <- agent text: "What should the greeting file say, and where should it live?"
   2.9s <- prompt response: end_turn
   2.9s -> session/prompt: File e.txt, content exactly: hello team. Done when the file holds that text. No other constraints; create the goal now.
  10.0s <- agent text: "What exact verification should I use (for example, `test \"$(cat e.txt)\" = \"hello team.\"`), and what maximum number of attempts should I allow?"
  10.0s <- prompt response: end_turn
  10.0s -> session/prompt: Attempt cap: two. Stop and report on failure. Everything else is fine as you proposed; create the goal now.
  13.0s <- current_mode_update: goal
  13.0s <- tool_call: goal
  20.1s <- tool_call: write: e.txt
  21.6s <- tool_call: $ test "$(cat e.txt)" = "hello team."
  22.7s <- tool_call: goal
  23.6s <- agent text: "Created `e.txt` with exactly `hello team.` Verification passed."
  23.6s <- current_mode_update: default
  23.9s <- prompt response: end_turn
  23.9s -- files: e.txt="hello team."
```

The mode left `goal` with the command, the two answers did not become an objective, and the mode returned to `goal` when the agent called its goal tool. The objective in that call is the agent's own text; it starts with "## Objective / Create `e.txt` containing exactly `hello team.`" and lists success criteria, verification, boundaries and stop conditions.

Tests `goal-command guided: <scenario>`, passing run at f8af57a0a5012ae7b7bad9751119917239e7cffd:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Interview from an armed Goal mode | `.omp/team-config/evidence/gate/acp-goal-command/red/guided.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-guided.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
