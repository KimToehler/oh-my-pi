# A gate wave starts only on evidence within the policy

Head 415b25d25666116bb607ece0019858c0dd89a32c; scripts of this checkout, disposable repositories.
Verdict: PASS

Scenario: Evidence within the policy: no directory
$ node <checkout>/team-config/agent/skills/review-work/scripts/gate-convergence.mjs --repo <worktree> --plan .omp/plans/word-count.md snapshot --lane F2
exit code 0
  <worktree>/.omp/team-config/gate-deltas/F2-e30190e63917-wave-1.snapshot.json
  SNAPSHOT F2 wave 1 ba326f7c3863
  PLAN <worktree>/.omp/team-config/gate-deltas/F2-e30190e63917-wave-1.plan.md
as expected

Scenario: Evidence within the policy: a small report
$ node <checkout>/team-config/agent/skills/review-work/scripts/gate-convergence.mjs --repo <worktree> --plan .omp/plans/word-count.md snapshot --lane F2
exit code 0
  <worktree>/.omp/team-config/gate-deltas/F2-e30190e63917-wave-1.snapshot.json
  SNAPSHOT F2 wave 1 e34359d397e0
  PLAN <worktree>/.omp/team-config/gate-deltas/F2-e30190e63917-wave-1.plan.md
as expected

Scenario: Change folder as plan
$ node <checkout>/team-config/agent/skills/review-work/scripts/gate-convergence.mjs --repo <worktree> --plan openspec/changes/demo snapshot --lane F2
exit code 1
  gate-convergence: the evidence policy refuses committed files:
  .omp/team-config/evidence/gate/demo/f1/out.txt: is 200000 bytes, above the 131072-byte limit for a text file
  Remove them from the branch; commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints
as expected

Scenario: no gate-deltas file was written
observed [], as expected

Scenario: Evidence of another plan
$ node <checkout>/team-config/agent/skills/review-work/scripts/gate-convergence.mjs --repo <worktree> --plan .omp/plans/word-count.md snapshot --lane F2
exit code 0
  <worktree>/.omp/team-config/gate-deltas/F2-e30190e63917-wave-1.snapshot.json
  SNAPSHOT F2 wave 1 61b95768474e
  PLAN <worktree>/.omp/team-config/gate-deltas/F2-e30190e63917-wave-1.plan.md
as expected

Scenario: Negative control, lane F2
$ node <checkout>/team-config/agent/skills/review-work/scripts/gate-convergence.mjs --repo <worktree> --plan .omp/plans/word-count.md snapshot --lane F2
exit code 1
  gate-convergence: the evidence policy refuses committed files:
  .omp/team-config/evidence/gate/word-count/f1/session.txt: is an omp session transcript
  Remove them from the branch; commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints
as expected

Scenario: Negative control, lane F3
$ node <checkout>/team-config/agent/skills/review-work/scripts/gate-convergence.mjs --repo <worktree> --plan .omp/plans/word-count.md snapshot --lane F3
exit code 1
  gate-convergence: the evidence policy refuses committed files:
  .omp/team-config/evidence/gate/word-count/f1/session.txt: is an omp session transcript
  Remove them from the branch; commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints
as expected

Scenario: no gate-deltas file was written
observed [], as expected

RED on the unchanged script: `red/snapshot.txt`; it also holds the test in which a snapshot of an older script exists on the same commit.
