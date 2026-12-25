# Requirement: The guided interview ends in a goal the agent creates

Real run, `node .omp/team-config/evidence/gate/acp-goal-command/f1/acp-qa.mjs guided` (exit code 0):

```text
   4.0s -- session open, model openai-codex/gpt-6-luna
   4.0s -> session/set_mode: goal
   4.0s <- current_mode_update: goal
   4.0s -> session/prompt: /guided-goal a short greeting file
   4.1s <- current_mode_update: default
   4.1s <- available_commands_update: 94 commands, goal commands: /goal, /guided-goal, /skill:goal-roadmap, /skill:goal-session-metrics
   9.3s <- agent text: "What exact path should the greeting file use, and what greeting must it contain?"
   9.3s <- prompt response: end_turn
   9.3s -> session/prompt: File e.txt, content exactly: hello team. Done when the file holds that text. No other constraints; create the goal now.
  20.5s <- current_mode_update: goal
  20.5s <- tool_call: goal
  28.3s <- agent text: "Goal created; I’ll write `e.txt` and verify its exact bytes."
  28.3s <- tool_call: $ printf 'hello team.' > e.txt && printf 'hello team.' | cmp - e.txt
  32.9s <- tool_call: goal
  34.2s <- agent text: "Created `e.txt` with exactly `hello team.` (no trailing newline). Verification passed: `printf 'hello team.' | cmp - e.txt`."
  34.2s <- current_mode_update: default
  34.5s <- prompt response: end_turn
  34.5s -> session/prompt: Attempt cap: two. Stop and report on failure. Everything else is fine as you proposed; create the goal now.
  40.1s <- tool_call: todo
  49.7s <- tool_call: [js] Check goal API
await read('help://eval/goal')
  68.0s <- agent text: "I can’t create the new goal: the goal API isn’t available in this session. The previous goal is already complete, and `e.txt` was verified to contain exactly `hello team.`."
  68.0s <- tool_call: $ printf 'hello team.' | cmp - e.txt
  68.0s <- tool_call: todo
  83.5s <- agent text: "`e.txt` still matches exactly; `printf 'hello team.' | cmp - e.txt` passed. I can’t create or complete the requested goal because the goal API is unavailable in this session."
  83.5s <- tool_call: $ goal --help
 107.3s <- agent text: "I confirmed the `goal` command is also unavailable (`command not found`). The goal remains uncreated; `e.txt` is verified.The goal can’t be created with the tools available here. I won’t mark it complete; `e.txt` is verified, but the goal-creation task remains blocked."
 107.3s <- prompt response: end_turn
 107.3s -- files: e.txt="hello team."
```

The mode left `goal` with the command, and the answer did not become the objective: the mode returned to `goal` when the agent called its goal tool, after the first answer already. The script sends its second answer regardless; it reached a session whose goal was complete, so it ran as an ordinary message in Default mode, where the goal tool is not offered, and the agent said so. The objective in the goal tool call is the agent's own text; it starts with "## Objective / Create `e.txt` containing exactly `hello team.`" and lists success criteria, verification, boundaries and stop conditions.

Tests `goal-command guided: <scenario>`, passing run at 319e323ff450c92d3e11abd3d721716a3bc35e1e:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Interview from an armed Goal mode | `.omp/team-config/evidence/gate/acp-goal-command/red/guided.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-guided.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
