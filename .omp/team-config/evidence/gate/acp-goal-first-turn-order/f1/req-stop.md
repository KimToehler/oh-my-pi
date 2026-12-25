# Requirement: A Stop drops waiting input

The windows of this requirement last milliseconds, so the tests hold the image of the first turn back.

Tests `goal-first-turn stop: <scenario> (<way in>)`, passing run at f47b67a3928984c4b8cf0711ea482eec9fb80c68:

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Stop while a message waits | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/stop.txt`, `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-baseline.txt` | 3 of 4 ways in fail before the change; 1 held before, failing with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Session closed while a message waits | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/stop.txt`, `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-baseline.txt` | 3 of 4 ways in fail before the change; 1 held before, failing with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Stop while a message waits for the plan model switch | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/stop.txt` | 1 of 1 ways in fail before the change | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| New prompt replaces the running turn while a message waits | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/stop.txt` | 1 of 1 ways in fail before the change | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-stop.txt` | the mutation run fails | not applicable: the unmutated tests pass in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

Result: PASS
