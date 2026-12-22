# Raw captures have a local place that outlives the worktree

Head 415b25d25666116bb607ece0019858c0dd89a32c; scripts of this checkout, disposable repositories.
Verdict: PASS

Scenario: Run from a linked worktree
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs raw-dir --repo <worktree> --slug demo
exit code 0
  <main>/.omp/team-config/evidence/raw/demo
as expected

Scenario: the path lies in the main worktree
observed "<main>/.omp/team-config/evidence/raw/demo", as expected

Scenario: Directory that already exists
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs raw-dir --repo <worktree> --slug demo
exit code 0
  <main>/.omp/team-config/evidence/raw/demo
as expected

Scenario: the file is unchanged
observed "complete output\n", as expected

Scenario: git sees nothing to add
$ git -C <main> status --porcelain -uall
exit code 0
as expected

Scenario: the linked worktree is removed
$ git -C <main> worktree remove <worktree>
exit code 0
as expected

Scenario: the file is still there
$ ls <main>/.omp/team-config/evidence/raw/demo
exit code 0
  trailer-full.txt
as expected

Scenario: Slug that leaves the folder: ../gate
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs raw-dir --repo <main> --slug ../gate
exit code 1
  evidence-policy: --slug must be one path segment of letters, digits, `.`, `_` and `-` that starts with a letter or digit
as expected

Scenario: Slug that leaves the folder: a/b
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs raw-dir --repo <main> --slug a/b
exit code 1
  evidence-policy: --slug must be one path segment of letters, digits, `.`, `_` and `-` that starts with a letter or digit
as expected

Scenario: Slug that leaves the folder: ..
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs raw-dir --repo <main> --slug ..
exit code 1
  evidence-policy: --slug must be one path segment of letters, digits, `.`, `_` and `-` that starts with a letter or digit
as expected

Scenario: only demo exists below raw/
observed ["demo"], as expected

Scenario: Negative control: the main worktree leaves raw/ addable
$ node <checkout>/team-config/agent/skills/review-work/scripts/evidence-policy.mjs raw-dir --repo <worktree> --slug demo
exit code 1
  evidence-policy: git does not ignore .omp/team-config/evidence/raw/demo/ in <main>; add the line /.omp/team-config/evidence/raw/ to its .gitignore
as expected

Scenario: nothing was created
observed false, as expected

RED without the script: `red/policy.txt`.
