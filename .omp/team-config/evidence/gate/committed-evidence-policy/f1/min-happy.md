# min-happy: a report within the policy passes the wave start and the record check

Head 415b25d25666116bb607ece0019858c0dd89a32c; scripts of this checkout, disposable repositories.
Verdict: PASS

Scenario: the report is addable without force
$ git -C <worktree> add -- .omp/team-config/evidence/gate/word-count/f1-report.md
exit code 0
as expected

Scenario: baseline
$ node <checkout>/team-config/agent/skills/review-work/scripts/gate-convergence.mjs --repo <worktree> --plan .omp/plans/word-count.md baseline --sha HEAD
exit code 0
  BASELINE 3535dfd5e4bb recorded
as expected

Scenario: snapshot
$ node <checkout>/team-config/agent/skills/review-work/scripts/gate-convergence.mjs --repo <worktree> --plan .omp/plans/word-count.md snapshot --lane F2
exit code 0
  <worktree>/.omp/team-config/gate-deltas/F2-e30190e63917-wave-1.snapshot.json
  SNAPSHOT F2 wave 1 3535dfd5e4bb
  PLAN <worktree>/.omp/team-config/gate-deltas/F2-e30190e63917-wave-1.plan.md
as expected

Scenario: record
$ node <checkout>/team-config/agent/skills/review-work/scripts/validate-gate-record.mjs --record .omp/team-config/evidence/gate/word-count.json --plan .omp/plans/word-count.md --repo <worktree>
exit code 0
  passed
as expected
