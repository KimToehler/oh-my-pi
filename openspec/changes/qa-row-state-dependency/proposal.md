# Proposal

## Why

After a fix, `review-work` re-runs only the QA rows whose observed behaviour the diff can change and carries the rest. It does not say what happens when such a row needs state that a carried row creates. In one gate the approval row ran without the sign-in row that opens its session and turned red; the selection also ran in a development mode without the script's final verdict, so the run exited 0 with a red row.

Sessions on a small fixture show the gap is general: with today's text, 0 of 12 counted the state row as re-run. They rebuilt the QA script so the stale row signs in by itself, ran the sign-in outside any row, or ran the state row and discarded its result. When the state row itself had turned red, 3 of 3 still reported every row as passed.

## What Changes

- Phase 1 step 1 of `review-work` gains one exception: a row whose state a stale row needs runs too, counts as re-run with its new result, and fails QA when it is red.
- The same step says that a partial run keeps the script's final verdict.
- The input rule for the fix-delta brief's carried rows allows `none: every row re-run` when Phase 1 step 1 re-runs every row, not only when the diff can change every row.
- The gate paragraph of `team-config/README.md` names the exception.

## Capabilities

### New Capabilities

### Modified Capabilities
- `post-implementation-review`: the requirement on which QA rows a fix or a merge re-runs gains the row that supplies state, and the verdict of a partial run.

## Follow-ups destination

docs/follow-ups/

## Impact

- `team-config/agent/skills/review-work/references/phase-1-qa.md`, `team-config/agent/skills/review-work/references/fix-waves.md`, `team-config/README.md`.
- `openspec/specs/post-implementation-review/spec.md` through this change's delta spec.
- Reaches sessions through the team-config deploy; a running session sees it only after a restart.
- Cost: a gate re-runs the state row as well, usually a cheap setup row.
