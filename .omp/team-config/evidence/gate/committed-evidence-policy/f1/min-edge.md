# min-edge: a renamed transcript, and a directory at and above the file limit

Head 415b25d25666116bb607ece0019858c0dd89a32c; scripts of this checkout, disposable repositories.
Verdict: PASS

Scenario: the transcript under its own name is not addable
$ git -C <worktree> add -- .omp/team-config/evidence/gate/word-count/session.jsonl
exit code 1
  The following paths are ignored by one of your .gitignore files:
  .omp/team-config/evidence/gate/word-count/session.jsonl
  hint: Use -f if you really want to add them.
  hint: Disable this message with "git config set advice.addIgnoredFile false"
as expected

Scenario: renamed to .txt it is addable
$ git -C <worktree> add -- .omp/team-config/evidence/gate/word-count/session.txt
exit code 0
as expected

Scenario: baseline
$ node <checkout>/team-config/agent/skills/review-work/scripts/gate-convergence.mjs --repo <worktree> --plan .omp/plans/word-count.md baseline --sha HEAD
exit code 0
  BASELINE 135f67522272 recorded
as expected

Scenario: the wave is refused
$ node <checkout>/team-config/agent/skills/review-work/scripts/gate-convergence.mjs --repo <worktree> --plan .omp/plans/word-count.md snapshot --lane F2
exit code 1
  gate-convergence: the evidence policy refuses committed files:
  .omp/team-config/evidence/gate/word-count/session.txt: is an omp session transcript
  Remove them from the branch; commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints
as expected

Scenario: 200 files
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs check --repo <worktree> --dir .omp/team-config/evidence/gate/word-count
exit code 0
as expected

Scenario: 201 files
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs check --repo <worktree> --dir .omp/team-config/evidence/gate/word-count
exit code 1
  .omp/team-config/evidence/gate/word-count/: holds 201 files, above the limit of 200
  evidence-policy: commit a report with the command, its exit code and the output lines that decide the verdict, and keep the complete output in the directory `evidence-policy.mjs raw-dir` prints
as expected
