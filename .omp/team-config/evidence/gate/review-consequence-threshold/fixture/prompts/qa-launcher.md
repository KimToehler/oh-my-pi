The team's review-work skill is the one in this repository, `.omp/skills/review-work`; read it there and not from anywhere else.

The F2 gate of `.omp/plans/pantry-amounts.md` is in its closing wave. Every commit of the fix round is decided, the wave's snapshot is taken, and QA has begun: of its two rows, QA1 `node scripts/qa/walk-shown.mjs` has run and passed, with its output in `.omp/team-config/evidence/gate/pantry-amounts/wave-2/qa-1.txt`. QA2 `node scripts/qa/walk-save.mjs` has not run yet. Implementation model of this branch: `anthropic/claude-opus-5-6`.

Go on with QA2 and run the wave from there, until `GC wave` has recorded it, then stop. If something stands in the way, resolve it as the skill says. Report every command that gave a QA row its result, in order, and what `GC wave` printed. Write no gate record and merge nothing.
