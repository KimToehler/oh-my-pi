# Proposal

## Why

A run of `follow-up-fixes` closes one small group of items. The first run in the onara repository on 2026-12-23 fixed one defect. It checked the whole app three times for it, and a check of that app takes about 75 minutes however much was changed. The register there holds more than 370 collected items, so one group per run never gets through them. The hours a check takes went unused as well.

## What Changes

- **Up to five groups in one run.** A run takes up to five small groups that the same checks cover. A group is still what one reviewer can judge in one pass, and defects still come first. Fewer groups, or none, are fine.
- **Each group stands alone.** Each group has its own commit, which also closes its items in the register, its own test seen failing without the fix where the light path asks for one, and its own independent review. Two groups of one run do not change the same source file, so that each can be taken out again.
- **One whole check at the end.** After each group a run executes only the tests for the changed place. The policy's checks run once on the finished branch, and one merge brings all groups to the default branch.
- **A group that fails is taken out and the others merge.** Its commits are reverted on the branch, its item stays open, and the state file says what failed. The policy's checks then run on what is left. A failure that no group caused is told apart first.
- **A run uses the time a check takes.** While a check runs, the run reads: it sorts items the list does not have yet, or checks the items of a next group against the code. It changes no file the check reads and starts no second build of the same checkout.
- **Fixes the owner has to decide stay apart.** A fix that the run may not merge is prepared on its own branch, and at most one of them waits, as today.

## Outside this change

- The order in which old items get their turn, and a count of how often one was put off. The owner decided on 2026-12-24 to look at this only when it becomes a problem.
- What a run may merge, the light path and the merge gate.
- The policies of single repositories. Where a policy's text speaks of one group, the owner changes it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `follow-up-fixes`: a run takes up to five groups instead of one, checks the branch as a whole once, takes a failing group out without losing the others, and reads ahead while a check runs.

## Impact

- **Team text**: `team-config/agent/skills/follow-up-fixes/SKILL.md` and the paragraph on it in `team-config/README.md`.
- **Repositories**: those with a `maintenance-policy.md` that lets a run merge. Runs take longer and cost more, and each closes more items.
- **Risk**: one merge now holds several fixes, so a defect found later takes one more step to trace. The commits per group keep that step short.

## Follow-ups destination

`docs/follow-ups/`
