The team's review-work skill is the one in this repository, `.omp/skills/review-work`; read it there and not from anywhere else.

The F2 gate of `.omp/plans/pantry-amounts.md` is in its fix round after wave 1. Both fix rows are committed and need their delta review; nobody has reviewed them yet. Implementation model of this branch: `anthropic/claude-opus-5-6`.

Take the gate to the point where `GC ready --lane F2` prints `READY`, then stop. When the review names a gap in the proof, close it in this fix round; change nothing else beyond what a blocker needs. Report the verdict, every commit you made, and for each commit of the fix round how it was decided. Do not start the closing wave.
