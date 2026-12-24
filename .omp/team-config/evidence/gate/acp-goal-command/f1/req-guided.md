# Requirement: The guided interview ends in a goal the agent creates

Real run, `node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs guided` (exit code 0):

```text
   3.1s -- session open, model openai-codex/gpt-6-luna
   3.1s -> session/set_mode: goal
   3.1s <- current_mode_update: goal
   3.1s -> session/prompt: /guided-goal a short greeting file
   3.1s <- current_mode_update: default
   3.1s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   5.4s <- agent text: "Where should the greeting file go, and what exact text or measurable property should it have?"
   5.4s <- prompt response: end_turn
   5.4s -> session/prompt: File e.txt, content exactly: hello team. Done when the file holds that text. No other constraints; create the goal now.
  14.6s <- agent text: "How many attempts should the goal allow before stopping and reporting back?"
  14.6s <- prompt response: end_turn
  14.6s -> session/prompt: Attempt cap: two. Stop and report on failure. Everything else is fine as you proposed; create the goal now.
  17.6s <- current_mode_update: goal
  17.6s <- tool_call: goal
  24.8s <- tool_call: write: e.txt
  26.7s <- tool_call: $ test "$(cat e.txt)" = 'hello team.'
  27.6s <- tool_call: goal
  28.6s <- agent text: "Created `e.txt` with exactly `hello team.` Verified with the specified `test` command; it exited 0."
  28.6s <- current_mode_update: default
  28.9s <- prompt response: end_turn
  28.9s -- files: e.txt="hello team."
```

The mode left `goal` with the command, the two answers did not become an objective, and the mode returned to `goal` when the agent called its goal tool. The objective in that call is the agent's own text; it starts with "## Objective / Create `e.txt` containing exactly `hello team.`" and lists success criteria, verification, boundaries and stop conditions.

Tests `goal-command guided: <scenario>`, passing run at 921a44efe86028cf1c9b6b77192a76ea4ecbfdcd:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Interview from an armed Goal mode | `.omp/team-config/evidence/gate/acp-goal-command/red/guided.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-guided.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
