# Requirement: Goal commands and a Stop apply in the order they were sent

The windows of this requirement last milliseconds, so the tests hold them open. A replacement of a goal whose turn already runs is in `.omp/team-config/evidence/gate/acp-goal-command/f1/req-steer.md`.

Tests `goal-command order: <scenario>`, passing run at b61957bc6b3b8ffa4239fd8613005b4dcf8cd5f3:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Stop while a command waits for the plan model switch | `.omp/team-config/evidence/gate/acp-goal-command/red/order.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Pause while the objective is prepared | `.omp/team-config/evidence/gate/acp-goal-command/red/order.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Replace while the objective is prepared | `.omp/team-config/evidence/gate/acp-goal-command/red/order.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Resume after pausing an objective still in preparation | `.omp/team-config/evidence/gate/acp-goal-command/red/order.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-order.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
