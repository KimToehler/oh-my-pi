# Fix: A waiting v2 message is echoed after its own response

Audit of F2 wave 1, B1: a message that waited in the queue ran in the context of the request whose end started it.

Tests `goal-first-turn echo: <scenario> (<way in>)`, passing run at d5e84dfd40446c956a527822853794e4dad25e2d:

| Scenario | Run without the fix | What it shows | Passing run |
|---|---|---|---|
| Waiting message is answered before it is echoed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/echo.txt` | 2 of 2 ways in fail before the fix | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-echo.txt` | the mutation run fails | not applicable: the unmutated tests pass in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

Result: PASS
