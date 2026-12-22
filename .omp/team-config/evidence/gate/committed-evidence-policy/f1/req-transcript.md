# A session transcript is refused by its content

Head 415b25d25666116bb607ece0019858c0dd89a32c; scripts of this checkout, disposable repositories.
Verdict: PASS

Scenario: Report that quotes a header line
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs check --repo <repo> --dir .omp/team-config/evidence/gate/demo
exit code 0
as expected

Scenario: Header after a title line
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs check --repo <repo> --dir .omp/team-config/evidence/gate/demo
exit code 1
  .omp/team-config/evidence/gate/demo/calls.txt: is an omp session transcript
  evidence-policy: commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints
as expected

Scenario: Negative control: a renamed session file
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs check --repo <repo> --dir .omp/team-config/evidence/gate/demo
exit code 1
  .omp/team-config/evidence/gate/demo/session.txt: is an omp session transcript
  evidence-policy: commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints
as expected

RED without the script: `red/policy.txt`.
