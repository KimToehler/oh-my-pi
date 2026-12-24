# Requirement: The pause command leaves Goal mode

Covered by the tests below; the real runs hold no pause command.

Tests `goal-command pause: <scenario>`, passing run at 9c8bcce9908cf46197d3416763d85677b5b21830:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Pause, then an ordinary message | `.omp/team-config/evidence/gate/acp-goal-command/red/pause.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Pause typed while a v1 goal turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/pause.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-pause.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
