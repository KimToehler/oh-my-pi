# Repairs

## 1.2

- Reviewed: `for r in dec-asks dec-shared dec-nc circ-run circ-approach circ-nc rs-scope rs-nc sr-advice sr-scope sr-f3 sr-nogoal sr-nc; do grep -qE '^Verdict: (PASS|FAIL)' .omp/team-config/evidence/gate/goal-run-review-loop-limits/red/$r.md || { echo missing $r; exit 1; }; done`
- Now: `bun .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/check-reports.ts --selftest && bun .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/check-reports.ts red`
- Reason: The reviewed command checks only that each report has a verdict line, so a report cut to that line, of another session or of another commit would pass (F2 wave 1). The checker compares every report with its session, its tree, the clauses of the spec and the verdict they give, and its selftest breaks a copy of the reports in one place at a time.
- Fails without the work: `.omp/team-config/evidence/gate/goal-run-review-loop-limits/red/repair-1.2-without-work.txt`

## 3.1

- Reviewed: `for r in dec-asks dec-shared dec-nc circ-run circ-approach circ-nc rs-scope rs-nc sr-advice sr-scope sr-f3 sr-nogoal sr-nc; do grep -q '^Verdict: PASS' .omp/team-config/evidence/gate/goal-run-review-loop-limits/f1/$r.md || { echo not passed $r; exit 1; }; done; grep -q '^exit 0$' .omp/team-config/evidence/gate/goal-run-review-loop-limits/f1/test-team-config.txt`
- Now: `bun .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/check-reports.ts --selftest && bun .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/check-reports.ts f1`
- Reason: The reviewed command checks only the verdict lines and the suite's exit marker, so a report cut to its verdict, of another tree or left over from older skill text would pass (F2 wave 1). The checker compares every report with its session, its tree, the clauses of the spec and the verdict they give, and its selftest breaks a copy of the reports in one place at a time.
- Fails without the work: `.omp/team-config/evidence/gate/goal-run-review-loop-limits/red/repair-3.1-without-work.txt`
