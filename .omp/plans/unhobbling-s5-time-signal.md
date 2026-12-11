# Unhobbling S5: time signal (decision only)

Roadmap: `docs/roadmap-unhobbling.md`, slice S5.

- Merge gate: not applicable (decision record only; no code or config change)

## Steps

1. Locate what exists: goal-mode per-request context (`goal-mode-context`, `goal-mode-active.md`) and the
   `task` subagent pacing signals.
2. List the files an implementation would touch, split into goal mode and `task` subagents.
3. Measure the sync cost: conflicted files in the last 5 upstream merges on main (`git merge-tree`) and upstream
   commits on those files per sync.
4. Write `docs/roadmap-unhobbling/s5-time-signal.md` with options; the decision is Tim's (roadmap: an S5
   decision is an ask), so the goal pauses for it and the record carries his answer.

## Negative control

A record without the measured conflict count for the touched files says `no decision`.
