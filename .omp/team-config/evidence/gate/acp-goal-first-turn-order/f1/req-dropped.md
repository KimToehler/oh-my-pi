# Requirement: Waiting input goes on when the first turn does not come

The windows of this requirement last milliseconds, so the tests hold the image of the first turn back.

Tests `goal-first-turn dropped: <scenario> (<way in>)`, passing run at 2c0945d2bb12ebcaccf2ea055875c7098ba55cc2:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Mode change while a message waits | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/dropped.txt`, `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-baseline.txt` | 1 of 4 ways in fail before the change; 3 held before, failing with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Preparation fails while a message waits | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/dropped.txt`, `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-baseline.txt` | 1 of 4 ways in fail before the change; 3 held before, failing with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Refused first turn while a message waits | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/dropped.txt` | 2 of 2 ways in fail before the change | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Pause before the preparation fails | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/dropped.txt`, `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-baseline.txt` | 0 of 2 ways in fail before the change; 2 held before, failing with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-dropped.txt` | the mutation run fails | not applicable: the unmutated tests pass in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

Result: PASS
