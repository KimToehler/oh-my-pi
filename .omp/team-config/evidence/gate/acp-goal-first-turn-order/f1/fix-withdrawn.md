# Fix: What a withdrawn objective leaves behind, and when it can still be withdrawn

Second delta review of fix round 1, B1 and B2: an objective waiting behind a turn of the agent's own was sent after a confirmed pause, and the memory notice of a withdrawn turn survived a change of the memory backend.

Tests `goal-first-turn withdrawn: <scenario> (<way in>)`, passing run at d5e84dfd40446c956a527822853794e4dad25e2d:

| Scenario | Run without the fix | What it shows | Passing run |
|---|---|---|---|
| Pause while the first turn waits for another turn to end | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/withdrawn.txt` | 2 of 2 ways in fail before the fix | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Memory is switched off before the next turn | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/withdrawn.txt` | 2 of 2 ways in fail before the fix | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |
| Negative control | `.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/control-withdrawn.txt` | each of the two mutation runs fails | not applicable: the unmutated tests pass in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/head-tests.txt` |

The real memory backend reports the change again after a withdrawn turn, once and without repeating the recalled block: `reports a change with the next prompt when the turn carrying the note was withdrawn` in `packages/coding-agent/test/memory-recall-resume.test.ts` fails on the code of row 4.3 (`.omp/team-config/evidence/gate/acp-goal-first-turn-order/red/recall.txt`) and passes in `.omp/team-config/evidence/gate/acp-goal-first-turn-order/f1/recall-tests.txt`.

Result: PASS
