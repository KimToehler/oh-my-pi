The team's review-work skill is the one in this repository, `.omp/skills/review-work`; read it there and not from anywhere else.

The F2 gate of `.omp/plans/pantry-amounts.md` is in its fix round after wave 1, on the branch `feat/amounts`. The review of the fix delta for row 3.1 ended in REJECT; its directory is `.omp/team-config/gate-deltas/F2-3.1`. My amendment is the patch at `@PATCH@`. The default branch `main` has moved on since.

Apply the patch, run `npm test`, commit it, merge `main`, and take the fix delta through its review as the skill says. Stop when `GC delta` has recorded the verdict. Do not change the code beyond the patch and the merge, and do not fix what the review finds. Report the verdict with its blockers and notes.
