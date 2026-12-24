# Requirement: Stop and mode changes win over a goal command in flight

The windows of this requirement last milliseconds, so the tests hold them open. A Stop during the first turn is in `.omp/team-config/evidence/gate/acp-goal-command/f1/min-edge.md`.

Tests `goal-command overlap: <scenario>`, passing run at 7ce7d7c8049fcd96c19d1fd4df22e19df294854f:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Stop while the goal is being created | `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Stop before the command took effect | `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Stop while the goal is being resumed | `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Stop while a steered objective is prepared | `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Plan selected while the goal is being created | `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Default selected while the command waits | `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Default selected while the objective is prepared | `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-overlap.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
