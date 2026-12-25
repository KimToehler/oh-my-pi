# Requirement: A later goal command overtakes waiting input

The windows of this requirement last milliseconds, so the tests hold the image of the first turn back.

Tests `goal-first-turn overtake: <scenario> (<way in>)`, passing run at 7d058ccc9ce911e8cd5c54404475c1a2e8809a7e:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Pause overtakes a waiting message | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/overtake.txt`, `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-baseline.txt` | 1 of 4 ways in fail before the change; 3 held before, failing with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Replacement overtakes a waiting message | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/overtake.txt`, `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-baseline.txt` | 3 of 4 ways in fail before the change; 1 held before, failing with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Goal command sent as a new prompt overtakes a waiting message | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/overtake.txt` | 2 of 2 ways in fail before the change | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Steered goal command follows one sent as a new prompt | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/overtake.txt` | 1 of 1 ways in fail before the change | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Goal command sent as a new prompt while an earlier one still waits | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/overtake.txt` | 1 of 1 ways in fail before the change | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-overtake.txt` | the mutation run fails | not applicable: the unmutated tests pass in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

Result: PASS
