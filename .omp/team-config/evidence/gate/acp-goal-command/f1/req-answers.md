# Requirement: Goal details, budget and drop answer without a turn

Real runs of `/goal show`: `.omp/team-config/evidence/gate/acp-goal-command/f1/min-happy.md` and `.omp/team-config/evidence/gate/acp-goal-command/f1/min-edge.md`.

Tests `goal-command answers: <scenario>`, passing run at 9c8bcce9908cf46197d3416763d85677b5b21830:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Budget, show and drop | `.omp/team-config/evidence/gate/acp-goal-command/red/answers.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Refused forms | `.omp/team-config/evidence/gate/acp-goal-command/red/answers.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-answers.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
