# A gate record passes only with evidence within the policy

Head 415b25d25666116bb607ece0019858c0dd89a32c; scripts of this checkout, disposable repositories.
Verdict: PASS

Scenario: Evidence within the policy
$ node <checkout>/team-config/agent/skills/review-work/scripts/validate-gate-record.mjs --record .omp/team-config/evidence/gate/word-count.json --plan .omp/plans/word-count.md --repo <worktree>
exit code 0
  passed
as expected

Scenario: Record outside the default folder
$ node <checkout>/team-config/agent/skills/review-work/scripts/validate-gate-record.mjs --record docs/evidence/demo/merge-gate.json --plan .omp/plans/word-count.md --repo <worktree>
exit code 1
  blocked
  evidence: the evidence policy refuses tracked files:
  docs/evidence/demo/merge-gate/out.txt: is 200000 bytes, above the 131072-byte limit for a text file
  commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints
as expected

Scenario: Negative control: a file no field of the record names
$ node <checkout>/team-config/agent/skills/review-work/scripts/validate-gate-record.mjs --record .omp/team-config/evidence/gate/word-count.json --plan .omp/plans/word-count.md --repo <worktree>
exit code 1
  blocked
  evidence: the evidence policy refuses tracked files:
  .omp/team-config/evidence/gate/word-count/f1/suite.txt: is 200000 bytes, above the 131072-byte limit for a text file
  commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints
as expected

Scenario: --plan-only beside the same file
$ node <checkout>/team-config/agent/skills/review-work/scripts/validate-gate-record.mjs --plan-only --plan .omp/plans/word-count.md --repo <worktree>
exit code 0
  passed
as expected

Scenario: Overridden record without a refused file
$ node <checkout>/team-config/agent/skills/review-work/scripts/validate-gate-record.mjs --record .omp/team-config/evidence/gate/word-count.json --plan .omp/plans/word-count.md --repo <worktree>
exit code 0
  overridden
as expected

Scenario: Overridden record
$ node <checkout>/team-config/agent/skills/review-work/scripts/validate-gate-record.mjs --record .omp/team-config/evidence/gate/word-count.json --plan .omp/plans/word-count.md --repo <worktree>
exit code 1
  blocked
  evidence: the evidence policy refuses tracked files:
  .omp/team-config/evidence/gate/word-count/f1/run.jsonl: the type .jsonl is not committed as evidence
  commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints
as expected

RED on the unchanged script: `red/validator.txt`.
