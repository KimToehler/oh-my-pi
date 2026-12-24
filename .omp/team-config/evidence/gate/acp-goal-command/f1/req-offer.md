# Requirement: Goal commands are offered where Goal mode is offered

Real runs: every `available_commands_update` in `.omp/team-config/evidence/gate/acp-goal-command/f1/min-happy.md` lists `/goal` and `/guided-goal`.

Tests `goal-command offer: <scenario>`, passing run at 921a44efe86028cf1c9b6b77192a76ea4ecbfdcd:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Offered session | `.omp/team-config/evidence/gate/acp-goal-command/red/offer.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Goal mode turned off or session without tools | `.omp/team-config/evidence/gate/acp-goal-command/red/offer.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-offer.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
