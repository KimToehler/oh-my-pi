# An evidence directory keeps a bounded total

Head 415b25d25666116bb607ece0019858c0dd89a32c; scripts of this checkout, disposable repositories.
Verdict: PASS

Scenario: Directory at the bounds
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs check --repo <repo> --dir .omp/team-config/evidence/gate/demo
exit code 0
as expected

Scenario: Too many files
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs check --repo <repo> --dir .omp/team-config/evidence/gate/demo
exit code 1
  .omp/team-config/evidence/gate/demo/: holds 201 files, above the limit of 200
  evidence-policy: commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints
as expected

Scenario: Neighbouring directory
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs check --repo <repo> --dir .omp/team-config/evidence/gate/demo
exit code 0
as expected

Scenario: Negative control: every file within its own limit
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs check --repo <repo> --dir .omp/team-config/evidence/gate/demo
exit code 1
  .omp/team-config/evidence/gate/demo/: holds 4400000 bytes in all, above the limit of 4194304
  evidence-policy: commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints
as expected

RED without the script: `red/policy.txt`.
