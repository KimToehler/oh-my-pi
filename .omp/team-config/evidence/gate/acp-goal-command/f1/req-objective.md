# Requirement: An objective command starts the goal in its own prompt

Real run: `.omp/team-config/evidence/gate/acp-goal-command/f1/min-happy.md`.

Tests `goal-command objective: <scenario>`, passing run at 7ce7d7c8049fcd96c19d1fd4df22e19df294854f:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Objective creates the goal and runs once | `.omp/team-config/evidence/gate/acp-goal-command/red/objective.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Armed Goal mode | `.omp/team-config/evidence/gate/acp-goal-command/red/objective.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Protocol v2 | `.omp/team-config/evidence/gate/acp-goal-command/red/objective.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-objective.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
