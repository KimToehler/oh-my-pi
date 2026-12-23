# Proposal

## Why

Follow-ups land in the plan or roadmap a change came from. After a few programs a repository has many lists: the first one this workflow is being set up in has about 520 items in eight documents. A run of `follow-up-fixes`, a new proposal and a planned code audit all need the same thing, the open items for the code they touch, and none of the lists is arranged that way. A change that belongs to no roadmap often has no destination at all.

Pointing the commands at one place is not enough. Older changes still name their roadmap as the destination, and sessions write follow-ups by hand. Unless something collects these, the lists scatter again.

## What Changes

- **One register per repository.** `maintenance-policy.md` already names the register for the fixer. Its entry now also counts for `/opsx-propose` and `/opsx-archive`. A register is one file or one folder; for a folder the policy says which file takes which part of the code.
- **What belongs in it.** Found defects, risks and missing tests. Planned work stays in its roadmap.
- **`/opsx-archive` writes to the register.** Each item goes into the file for the place where the fix would be made, in the form the policy describes, and still names its source. The register wins over a destination an older proposal declared, so changes that are already open need no edit.
- **`/opsx-propose` reads the register.** It takes matching items from the files for the code the change touches, and declares the register as the destination, also when the user names another document; the output then says so.
- **`follow-up-fixes` collects strays at the start of every run.** It looks for bullets under a `## Follow-ups` heading in tracked Markdown on the default branch, outside the register:
  - it moves each one into the register word for word and leaves one line in the old section that points there;
  - it adds no second copy of an item the register already has, going by the source the item names;
  - it closes and judges nothing while moving. A moved item is sorted and checked like any other, and a wish for new behaviour among them becomes a question to the owner, as today;
  - it leaves out `openspec/`, evidence folders and the documents the policy lists as history, and puts off a document that another open worktree changes until that worktree is gone;
  - it also collects before the owner has confirmed the triage, because nothing is lost by moving, and it says in the report what it moved;
  - it needs the owner's word for it: the policy says how a commit that only moves follow-ups lands. Without that entry the run reports the strays and moves nothing.
- **A moved item can still be closed by the change that took it.** An open change names the document it took an item from. When the archive no longer finds the bullet there, it looks in the register before it reports the bullet as missing.
- **A merge that was never checked is finished.** When a run was cut off between its merge and the check of the default branch, the next run does that check, and reverts the merge when it fails.
- **Without a policy nothing changes.** The commands keep using the plan or roadmap, and the fixer only reports. With several policies, or one that names several documents as its register, the commands do the same and say so.

The three taken follow-ups concern the same texts. The sessions that prove this change cover a destination the user names, now with and without a register, and a run whose checks fail after the merge, which has to bring its item back into the register. The propose text also says that a goal reply names the condition that stopped it.

## What the collection does not find

It finds what stands under a `## Follow-ups` heading. A finding that exists only in a chat, in a `TODO` comment, in running text or under another heading stays unseen, and so does one in a branch that is not merged. Guessing at those would move planned work and old notes into the register.

## Outside this change

- Setting up the register in a repository: writing the policy, moving the existing lists there and adjusting roadmap text that names its own section as the destination.
- The audit skill `codebase-audit`. It will write to the same register.
- What counts as a follow-up, and the merge rules of the fixer.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review-follow-ups`: the archive routes items to the repository's register when a policy names one, propose reads and declares it, and a taken item is also found there after it was moved.
- `follow-up-fixes`: a run moves follow-ups from outside the register into it before it chooses a group, an item whose fix is reverted returns to the register, and a merge whose check was cut off is checked by the next run.
- `openspec-planning-boundary`: a goal reply names the condition that kept the continuation from applying.

## Impact

- **Team text**: `team-config/agent/commands/opsx-propose.md` (follow-up steps and the goal-mode paragraph), `team-config/agent/commands/opsx-archive.md` step 5, `team-config/agent/skills/follow-up-fixes/SKILL.md` (a run, and "Writing a policy"), and `team-config/README.md` with the OpenSpec bump procedure, because both commands carry team additions.
- **Repositories**: only those with a `maintenance-policy.md` notice a difference. This repository has one since this change was planned. It names two documents as its register and says nothing about a collection, so nothing is collected here until the owner names one file or folder and the way a collection lands. That edit is the owner's and not part of this change.
- **Risk**: a run edits documents it did not write. It only moves bullets, word for word, and one commit holds the move, so it can be read and reverted. A document that several branches change all the time may wait long for its turn; its items stay visible in the report until then.

## Follow-ups taken

- `team-config/README.md`: - No propose capture has the user name the follow-up destination, so a proposal that declares the eligible roadmap instead of the user's document (or refuses a user-named document without `## Follow-ups`) would go unnoticed; the archive's new-section fixture supplies that declaration directly. `team-config/agent/commands/opsx-propose.md:127`. Source: `follow-up-destination` `.omp/team-config/evidence/gate/follow-up-destination/f2/trailer-implementation-audit-wave2.txt`, N2
- `team-config/README.md`: - No fixture lets the checks fail after a merge, so a run that reverts the code but leaves its register item closed would go unnoticed, and later runs would skip the unfinished work. `team-config/agent/skills/follow-up-fixes/SKILL.md:81`. Source: `follow-up-loop` `.omp/team-config/evidence/gate/follow-up-loop/wave-1/trailer-implementation-audit.md`, N3
- `team-config/README.md`: - A goal continuation that does not apply left the failed condition out of its own reply (`planonly-later`; named one turn earlier in the proposal output), although the Goal-mode continuation paragraph requires it, so an owner reading only that turn cannot tell why the goal stopped short of apply. `team-config/agent/commands/opsx-propose.md:16`. Source: `goal-mode-apply-continuation` `.omp/team-config/evidence/gate/goal-mode-apply-continuation/wave-2/trailer-implementation-audit.txt`, Residual note 1

## Follow-ups destination

`team-config/README.md`
