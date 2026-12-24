# Requirement: Resume continues the goal inside the resuming prompt

Real run: `.omp/team-config/evidence/gate/acp-goal-command/f1/min-edge.md`.

Tests `goal-command resume: <scenario>`, passing run at b61957bc6b3b8ffa4239fd8613005b4dcf8cd5f3:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Resume a goal reopened with its session | `.omp/team-config/evidence/gate/acp-goal-command/red/resume.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Resume over protocol v2 after a Stop | `.omp/team-config/evidence/gate/acp-goal-command/red/resume.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Budget raised above the limit | `.omp/team-config/evidence/gate/acp-goal-command/red/resume.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Automatic continuation turned off | `.omp/team-config/evidence/gate/acp-goal-command/red/resume.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-resume.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
