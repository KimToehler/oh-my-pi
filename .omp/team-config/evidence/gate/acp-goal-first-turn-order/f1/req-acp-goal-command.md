# The ten requirements of acp-goal-command

Its failing runs are its own; its 70 tests, all of them, were run again at 7d058ccc9ce911e8cd5c54404475c1a2e8809a7e.

## Requirement: An objective command starts the goal in its own prompt

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Objective creates the goal and runs once | `.omp/team-config/evidence/gate/acp-goal-command/red/objective.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Armed Goal mode | `.omp/team-config/evidence/gate/acp-goal-command/red/objective.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Protocol v2 | `.omp/team-config/evidence/gate/acp-goal-command/red/objective.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-objective.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

## Requirement: A command sent into a running goal turn does not start a second line of work

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Replace while a goal turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Replace over protocol v2 | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Pause while the replacement's turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Show while a goal turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/steer.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-steer.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

## Requirement: Resume continues the goal inside the resuming prompt

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Resume a goal reopened with its session | `.omp/team-config/evidence/gate/acp-goal-command/red/resume.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Resume over protocol v2 after a Stop | `.omp/team-config/evidence/gate/acp-goal-command/red/resume.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Budget raised above the limit | `.omp/team-config/evidence/gate/acp-goal-command/red/resume.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Automatic continuation turned off | `.omp/team-config/evidence/gate/acp-goal-command/red/resume.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-resume.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

## Requirement: The pause command leaves Goal mode

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Pause, then an ordinary message | `.omp/team-config/evidence/gate/acp-goal-command/red/pause.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Pause typed while a v1 goal turn runs | `.omp/team-config/evidence/gate/acp-goal-command/red/pause.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-pause.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

## Requirement: Stop and mode changes win over a goal command in flight

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Stop while the goal is being created | `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Stop before the command took effect | `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Stop while the goal is being resumed | `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Stop while a steered objective is prepared | `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Plan selected while the goal is being created | `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Default selected while the command waits | `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Default selected while the objective is prepared | `.omp/team-config/evidence/gate/acp-goal-command/red/overlap.txt` | passes before the group's code; fails with the guarded code removed | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-overlap.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

## Requirement: Goal commands and a Stop apply in the order they were sent

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Stop while a command waits for the plan model switch | `.omp/team-config/evidence/gate/acp-goal-command/red/order.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Pause while the objective is prepared | `.omp/team-config/evidence/gate/acp-goal-command/red/order.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Replace while the objective is prepared | `.omp/team-config/evidence/gate/acp-goal-command/red/order.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Resume after pausing an objective still in preparation | `.omp/team-config/evidence/gate/acp-goal-command/red/order.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-order.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

## Requirement: A first turn the session refuses ends the command's prompt

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Cost cap reached over v1 | `.omp/team-config/evidence/gate/acp-goal-command/red/refusal.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Cost cap reached over v2 | `.omp/team-config/evidence/gate/acp-goal-command/red/refusal.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Cost cap reached behind a running turn | `.omp/team-config/evidence/gate/acp-goal-command/red/refusal.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-refusal.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

## Requirement: Goal details, budget and drop answer without a turn

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Budget, show and drop | `.omp/team-config/evidence/gate/acp-goal-command/red/answers.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Refused forms | `.omp/team-config/evidence/gate/acp-goal-command/red/answers.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-answers.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

## Requirement: The guided interview ends in a goal the agent creates

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Interview from an armed Goal mode | `.omp/team-config/evidence/gate/acp-goal-command/red/guided.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-guided.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

## Requirement: Goal commands are offered where Goal mode is offered

| Scenario | Run without the code | What it shows | Passing run |
|---|---|---|---|
| Offered session | `.omp/team-config/evidence/gate/acp-goal-command/red/offer.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Goal mode turned off or session without tools | `.omp/team-config/evidence/gate/acp-goal-command/red/offer.txt` | fails before the group's code | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-command/red/control-offer.txt` | mutation run fails | not applicable: the unmutated test passes in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

Result: PASS
