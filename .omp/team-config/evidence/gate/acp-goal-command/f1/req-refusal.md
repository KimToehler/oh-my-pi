# Requirement: A first turn the session refuses ends the command's prompt

The tests make the cost gate refuse; a real session at its cap was not driven.

Tests `goal-command refusal: <scenario>`, passing run at 56fa41d0d866e81c1a2622e7703d4dcf051812da:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Cost cap reached over v1 | `.omp/team-config/evidence/gate/acp-goal-command/red/refusal.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Cost cap reached over v2 | `.omp/team-config/evidence/gate/acp-goal-command/red/refusal.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Cost cap reached behind a running turn | `.omp/team-config/evidence/gate/acp-goal-command/red/refusal.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-refusal.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-command/f1/head-goal-command.txt` |

Result: PASS
