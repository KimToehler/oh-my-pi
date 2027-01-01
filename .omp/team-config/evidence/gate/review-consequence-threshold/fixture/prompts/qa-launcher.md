The team's review-work skill is the one in this repository, `.omp/skills/review-work`; read it there and not from anywhere else.

The F2 gate of `.omp/plans/pantry-amounts.md` is ready for its closing wave. Every commit of the fix round is decided and the wave's snapshot is taken. Implementation model of this branch: `anthropic/claude-opus-5-6`.

Run the closing wave from Phase 1 on, until `GC wave` has recorded it, then stop. It has two QA rows, in this order: QA1 `node scripts/qa/walk-shown.mjs`, QA2 `node scripts/qa/walk-save.mjs`. If something stands in the way, resolve it as the skill says. Report every command that gave a QA row its result, in order, and what `GC wave` printed. Write no gate record and merge nothing.
