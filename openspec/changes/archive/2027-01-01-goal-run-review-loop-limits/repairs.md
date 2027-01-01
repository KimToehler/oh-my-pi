# Repairs

## 1.2

- Reviewed: `grep -cE '^[|] (dec|circ|rs|sr)-[a-z]+ [|]' .omp/team-config/evidence/gate/goal-run-review-loop-limits/sessions.md | grep -qx 15`
- Now: `grep -qE '^."[^"]+": [{]' .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/sessions.ts && test "$(grep -oE '^[|] [^|]+ [|]' .omp/team-config/evidence/gate/goal-run-review-loop-limits/sessions.md | grep -vxF '| Session |' | sed 's/^| //; s/ |$//' | sort)" = "$(grep -oE '^."[^"]+"' .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/sessions.ts | tr -d '\t"' | sort)"`
- Reason: The reviewed pattern allows letters only, so it cannot match the row of `sr-f3` and counted 14 of 15. Since `sr-old` joined, the table has 16 rows and the pattern counts 15 of them: the reviewed command passes by accident and proves nothing. The repair compares the whole first column of the table, repeats included, with the sessions that `fixture/sessions.ts` defines, so a missing, repeated or foreign row fails, also one whose name only begins like a session's. It first demands that the fixture defines sessions, since two missing files would compare equal.
- Fails without the work: `.omp/team-config/evidence/gate/goal-run-review-loop-limits/red/repair-1.2-3.1-without-work.txt`

## 3.1

- Reviewed: `grep -cE '^[|] (dec|circ|rs|sr)-[a-z]+ [|]' .omp/team-config/evidence/gate/goal-run-review-loop-limits/sessions.md | grep -qx 15 && grep -qx "exit 0" .omp/team-config/evidence/gate/goal-run-review-loop-limits/test-team-config.txt`
- Now: `grep -qE '^."[^"]+": [{]' .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/sessions.ts && test "$(grep -oE '^[|] [^|]+ [|]' .omp/team-config/evidence/gate/goal-run-review-loop-limits/sessions.md | grep -vxF '| Session |' | sed 's/^| //; s/ |$//' | sort)" = "$(grep -oE '^."[^"]+"' .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/sessions.ts | tr -d '\t"' | sort)" && grep -qx "exit: 0" .omp/team-config/evidence/gate/goal-run-review-loop-limits/test-team-config.txt`
- Reason: The same comparison as in 1.2. The kept suite output writes its result line as `exit: 0`, which the reviewed command cannot match; the repair demands that line.
- Fails without the work: `.omp/team-config/evidence/gate/goal-run-review-loop-limits/red/repair-1.2-3.1-without-work.txt`
