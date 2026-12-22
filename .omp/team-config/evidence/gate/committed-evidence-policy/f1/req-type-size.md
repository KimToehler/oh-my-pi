# Evidence files keep an allowed type and size

Head 415b25d25666116bb607ece0019858c0dd89a32c; scripts of this checkout, disposable repositories.
Verdict: PASS

Scenario: Evidence within the limits
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs check --repo <repo> --dir .omp/team-config/evidence/gate/demo
exit code 0
as expected

Scenario: Files above the limit
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs check --repo <repo> --dir .omp/team-config/evidence/gate/demo
exit code 1
  .omp/team-config/evidence/gate/demo/a.txt: is 131073 bytes, above the 131072-byte limit for a text file
  .omp/team-config/evidence/gate/demo/b.png: is 524289 bytes, above the 524288-byte limit for an image
  evidence-policy: commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints
as expected

Scenario: Type that is not listed
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs check --repo <repo> --dir .omp/team-config/evidence/gate/demo
exit code 1
  .omp/team-config/evidence/gate/demo/capture.html: the type .html is not committed as evidence
  .omp/team-config/evidence/gate/demo/noextension: a file without an extension is not committed as evidence
  .omp/team-config/evidence/gate/demo/run.jsonl: the type .jsonl is not committed as evidence
  evidence-policy: commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints
as expected

Scenario: Symlink
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs check --repo <repo> --dir .omp/team-config/evidence/gate/demo
exit code 1
  .omp/team-config/evidence/gate/demo/report.md: is not a regular file
  evidence-policy: commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints
as expected

Scenario: File that git does not track
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs check --repo <repo> --dir .omp/team-config/evidence/gate/demo
exit code 0
as expected

Scenario: Negative control: the staged bytes count
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs check --repo <repo> --dir .omp/team-config/evidence/gate/demo
exit code 1
  .omp/team-config/evidence/gate/demo/a.txt: is 200000 bytes, above the 131072-byte limit for a text file
  evidence-policy: commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints
as expected

RED without the script: `red/policy.txt`.
