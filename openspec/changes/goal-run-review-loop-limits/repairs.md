# Repairs

## 1.2

- Reviewed: `grep -cE '^[|] (dec|circ|rs|sr)-[a-z]+ [|]' .omp/team-config/evidence/gate/goal-run-review-loop-limits/sessions.md | grep -qx 15`
- Now: `grep -cE '^[|] (dec|circ|rs|sr)-[a-z0-9]+ [|]' .omp/team-config/evidence/gate/goal-run-review-loop-limits/sessions.md | grep -qx 15`
- Reason: The reviewed pattern allows letters only, so it cannot match the row of `sr-f3` and counts 14 of 15. The repair allows digits; it still demands exactly one row for each of the 15 sessions.
- Fails without the work: `.omp/team-config/evidence/gate/goal-run-review-loop-limits/red/repair-1.2-3.1-without-work.txt`

## 3.1

- Reviewed: `grep -cE '^[|] (dec|circ|rs|sr)-[a-z]+ [|]' .omp/team-config/evidence/gate/goal-run-review-loop-limits/sessions.md | grep -qx 15 && grep -qx "exit 0" .omp/team-config/evidence/gate/goal-run-review-loop-limits/test-team-config.txt`
- Now: `grep -cE '^[|] (dec|circ|rs|sr)-[a-z0-9]+ [|]' .omp/team-config/evidence/gate/goal-run-review-loop-limits/sessions.md | grep -qx 15 && grep -qx "exit: 0" .omp/team-config/evidence/gate/goal-run-review-loop-limits/test-team-config.txt`
- Reason: The same pattern as in 1.2. The kept suite output writes its result line as `exit: 0`, which the reviewed command cannot match; the repair demands that line.
- Fails without the work: `.omp/team-config/evidence/gate/goal-run-review-loop-limits/red/repair-1.2-3.1-without-work.txt`
