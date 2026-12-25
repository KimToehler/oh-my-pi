# Requirement: Input sent after a goal command waits for its first turn

The windows of this requirement last milliseconds, so the tests hold the image of the first turn back.

Tests `goal-first-turn order: <scenario> (<way in>)`, passing run at 2c0945d2bb12ebcaccf2ea055875c7098ba55cc2:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Message after an objective | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/order.txt`, `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-baseline.txt` | 3 of 4 ways in fail before the change; 1 held before, failing with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Message after an interview | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/order.txt`, `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-baseline.txt` | 3 of 4 ways in fail before the change; 1 held before, failing with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Skill after an objective | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/order.txt`, `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-baseline.txt` | 3 of 4 ways in fail before the change; 1 held before, failing with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Extension command after an objective | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/order.txt` | 2 of 2 ways in fail before the change | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Compact and a message after an objective | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/order.txt` | 4 of 4 ways in fail before the change | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Message sent while earlier input still waits | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/order.txt` | 1 of 1 ways in fail before the change | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Goal command waits for the open prompt to end | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/order.txt` | 1 of 1 ways in fail before the change | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-order.txt` | the mutation run fails | not applicable: the unmutated tests pass in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

Result: PASS
