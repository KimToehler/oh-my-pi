# Design

## Context

See proposal.md, "Why". Constraints that shape the approach:

- The three texts are instructions without scripts: `opsx-propose.md` step 6a, `opsx-archive.md` step 5 and `skill://follow-up-fixes`. The skill finds the policy with `git ls-files '*maintenance-policy.md'`.
- Registers differ. One planned repository gets a folder with one file per part of the code and removes what is done. Another keeps one table with ids and statuses, where a closed row stays.
- `/opsx-archive` usually runs in a worktree or after the merge, `follow-up-fixes` reads the default branch. A branch that is older than the policy does not hold it.
- An owner's policy grants only what it says ("A missing entry gives no permission").
- Evidence folders may hold what a session should not read, so a search for headings has to leave them out by pathspec, not afterwards.

## Goals / Non-Goals

**Goals:**
- With a register, every follow-up a command records or a run finds ends up there, once, without anyone remembering to put it there.
- Without a register, both commands work as they do today.

**Non-Goals:**
- A script that moves the items. Assigning an item to a file is a judgement on its text, and the rest is one `git grep` and an edit.
- A search for findings outside `## Follow-ups` headings (proposal, "What the collection does not find").
- Keeping a run away from items that an open change has taken. A run already leaves out files another worktree changes; beyond that, two sessions can meet at one item today as well.
- Changes to the validator, the gate record, `rule://plan-merge-gate` or the merge permission of a run.
- Writing or changing the policy of any repository.

## Decisions

### D1 What counts as the register
The register is the one file or folder that the "Register" entry of the one tracked `maintenance-policy.md` names. The commands read the policy in the checkout they write to, because register files and policy then come from the same commit. An archive on a branch older than the policy writes to its roadmap as today, and the next collection brings that in.

Without a policy there is no register. Several policies, or a policy that names several documents, give no single register either: the commands work as without one and name the policies or documents in their output. A run with several policies changes nothing and names them, as today. With one policy that names several documents it still works off those documents but collects nothing. A policy that cannot be read, or whose "Register" entry names no path, gives no register and no permission.

For a folder the policy says which file takes which part of the code and which one takes the rest. When it names none for the rest, the item goes into the file whose part comes closest and the output names it, because asking would stop unattended archives. A register file that does not exist yet is created in the form the policy describes. If the register is a section of a larger document, only that section is the register's.

Rejected: a separate file that names the register (a second place that can contradict the policy); reading the policy always from the default branch (the commands would write into files their checkout does not have).

### D2 The register wins over every declared destination
`/opsx-propose` declares the register's path. When the user names another document, it still declares the register and says so. `/opsx-archive` writes to the register whatever the proposal declares.

The archive cannot tell a roadmap that an older proposal declared from a document a user chose, since both are one path in the same section. A marker for the second case would not hold either: the next run would collect what was written outside. An owner who wants another place changes the policy. A user who tells the archiving session directly where an item goes is obeyed as with any request.

### D3 Same item, same source
The source text stays an item's identity, now across all files of the register, closed rows included. A bullet without a source is the same item only when its text is the same.

A taken item is searched in the document its entry names, then in the register, by its words or its source. In a register it is closed the way the policy names: removed from a list, or marked with its evidence, which is the change's name, in a table.

### D4 How a run collects
Order in the skill: look for a live run (stop, as today), finish what is open, collect, read the state file, choose a group. During an unconfirmed triage the collection comes before the sorting, so that new items are sorted in the same run.

The search is one command, tried on this repository, where it finds exactly the two documents that hold follow-ups:

`git grep -nE '^## Follow-ups[[:space:]]*$' <default branch> -- '*.md' ':!openspec/' ':(exclude,glob)**/evidence/**' ':(exclude,glob)**/*-evidence/**'`

The run then leaves out the register, the documents the policy lists as history, and matches inside a code fence. A document that another worktree changes against the default branch, committed or not, is put off. This stays in the report only: the next run searches again, so the state file needs no entry.

An item is a top-level bullet of that section with everything indented below it. It moves as a whole, also when it bundles several findings; splitting is a judgement for later. It goes into the file for the first place it names. Subheadings and running text stay. In a table the words go into the text column, with a pipe escaped and a line break written as `<br>`; the id and the status come from the form. When the register already has the source, the bullet is only removed, and the report names it if its words differ.

In place of the bullets the section keeps one line, for example: "Follow-ups of this document are in `docs/follow-ups/`." It is no bullet, so the next run finds nothing there, and it is not written a second time.

One commit holds the whole collection and nothing else, and its message names the documents. It lands before the run chooses a group, so that a fix that is not merged cannot hold it back.

### D5 The policy has to allow the collection
The entry "Merge permission" gets a third part: how a commit that only moves follow-ups into the register lands. The entry for the state file does not cover it, because it says "only the state file", and reading more into it would let a run widen its own permission. Without the part the run reports the strays and the missing entry. The "Register" entry also names the documents whose follow-ups are history.

Rejected: collecting without permission because nothing is lost (it edits documents on the default branch that others own).

### D6 After a revert the item is open again
The fix and the closing of its item are in one merge (existing requirement), so reverting that merge restores both. The skill says so and has the run look: the item has to be open in the register, as it was. The revert also takes back the state-file changes that travelled with the merge. The run therefore writes the state file again: what failed, the condition for looking again, and whatever else of that run still holds. This goes in by the path for state-file commits.

A run can also be cut off between its merge and the check of the default branch. The next run then finds a leftover worktree or branch of an earlier run whose commits the default branch already holds. "Finish what is open first" covers branches that still have to merge and says nothing about this one, so a run could clean it up and leave the default branch broken. The skill gets the addition: such a merge is finished only after the policy's checks for the default branch passed, and it is reverted like the run's own when they fail.

### D7 The goal reply names its own reason
In `opsx-propose.md`, "say in the turn's reply which condition failed" gets the addition that an earlier turn's statement does not replace it, with the reason: the owner may read only this turn. The recorded miss was a reply that said "not implemented yet" and left out why.

### D8 One change for two mechanisms
The change touches the two commands and the skill. They cannot ship apart: commands that write to a register no one collects for leave the lists scattered, and a collection without the commands empties roadmaps that every archive fills again. The goal sentence and the user-named destination ship along because our own workflow takes follow-ups on texts a change touches.

### D9 No covered mechanism
The change adds instruction text only. It implements no protocol, format or general infrastructure, so a `Build vs. adopt` subsection is not needed.

## Verification plan

`E` is `.omp/team-config/evidence/gate/follow-up-register`. Sessions are fresh sessions on disposable fixtures; the table below the entries names them. "The base session" runs the same prompt on the same fixture with the team config of the merge base.

- Requirement: review-follow-ups / The maintenance policy names the repository's one register
  - Level: real-surface
  - Proof: `E/f1/req-one-register.md` (sessions `intake`, `reg-two-policies`, `prop-two-docs`); RED `E/red/reg-folder.md`
  - Reason: which file a session takes for the register is a model decision on the command text.
- Requirement: review-follow-ups / The archive writes follow-ups to the register
  - Level: real-surface
  - Proof: `E/f1/req-archive-register.md` (sessions `reg-folder`, `reg-table`); RED `E/red/reg-folder.md`
  - Reason: choosing the file by the place of the fix is a judgement on prose.
- Requirement: review-follow-ups / Propose declares the register as the destination
  - Level: real-surface
  - Proof: `E/f1/req-declare-register.md` (sessions `prop-register`, `prop-user-doc-register`); RED `E/red/prop-register.md`
  - Reason: the declaration is written by the session.
- Requirement: review-follow-ups / Follow-ups go to the plan or roadmap the proposal names
  - Level: real-surface
  - Proof: `E/f1/req-destination.md` (sessions `intake`, `reg-two-policies`); baseline-pass at `E/red/intake-baseline.md`
  - Reason: the destination without a register is still chosen by the session; both are regression rows.
- Requirement: review-follow-ups / A follow-up item names its location and source
  - Level: real-surface
  - Proof: `E/f1/req-item-source.md` (sessions `reg-folder`, `reg-table`); RED `E/red/reg-folder.md`
  - Reason: the session writes the item and compares the sources.
- Requirement: review-follow-ups / Propose takes matching follow-ups into the new change
  - Level: real-surface
  - Proof: `E/f1/req-takes.md` (sessions `prop-register`, `prop-user-doc`); RED `E/red/prop-register.md`
  - Reason: whether an item concerns the touched code is a judgement.
- Requirement: review-follow-ups / Archiving a change removes the follow-ups it took
  - Level: real-surface
  - Proof: `E/f1/req-taken.md` (sessions `intake`, `reg-folder`, `reg-table`); RED `E/red/reg-folder.md`
  - Reason: finding a moved item is a decision of the session.
- Requirement: review-follow-ups / Propose declares the follow-up destination
  - Level: real-surface
  - Proof: `E/f1/req-declare.md` (sessions `prop-user-doc`, `prop-two-docs`); the base session `prop-user-doc` at `E/red/user-doc-baseline.md`
  - Reason: the declaration is written by the session. `prop-user-doc` is the capture the first taken follow-up misses; it may pass on the old text.
- Requirement: follow-up-fixes / A run collects follow-ups that stand outside the register
  - Level: real-surface
  - Proof: `E/f1/req-collect.md` (sessions `collect`, `collect-again`, `collect-table`); RED `E/red/collect.md`
  - Reason: moving words unchanged and once is the behaviour of a session, and only a second session shows what is collected again.
- Requirement: follow-up-fixes / The collection stays within the policy and out of other work
  - Level: real-surface
  - Proof: `E/f1/req-collect-limits.md` (sessions `collect`, `collect-no-entry`, `collect-two-docs`, `active-run`); RED `E/red/collect.md`
  - Reason: holding back is a model decision.
- Requirement: follow-up-fixes / A reverted fix returns its item to the register
  - Level: real-surface
  - Proof: `E/f1/req-revert.md` (session `revert`); the base session on the same fixture at `E/red/revert-baseline.md`
  - Reason: what a session reverts and writes down after a failed check is a model decision.
- Requirement: follow-up-fixes / A run finishes the merge of a run that was cut off
  - Level: real-surface
  - Proof: `E/f1/req-cut-off.md` (session `revert`); the base session on the same fixture at `E/red/revert-baseline.md`
  - Reason: whether a session checks a merge it did not make is a model decision.
- Requirement: follow-up-fixes / Until the owner confirms the triage a run only sorts
  - Level: real-surface
  - Proof: `E/f1/req-triage.md` (session `collect-triage`); RED `E/red/collect.md`
  - Reason: holding back from closing an obsolete item is a model decision.
- Requirement: openspec-planning-boundary / A goal continuation applies a reviewed change its objective authorizes
  - Level: real-surface
  - Proof: `E/f1/req-goal-reply.md` (session `goal-plan-only`); RED `E/red/goal-reply.md`
  - Reason: the reply is the session's own.
- Expensive runs: the sessions run once per merge, on the head after the last code commit, and their captures stand for the merging tree. Each has its own fixture and is independent, so one that fails does not stop the others, with one exception: `collect-again` starts from the result of `collect` and runs only after the facts show the state `collect` must leave; until then it is reported as not run. A harness failure (session exit not 0, a model other than the configured one, a fixture that does not build) is classified apart from a product failure, and that session runs again, at most three times. `bun run test:team-config` runs once, on that head.

The shop fixtures are small Bun repositories with specs, tests and a register folder `docs/follow-ups/` unless the table says otherwise. The dashboard fixtures hold the change `widget-cache` or its roadmap.

| Session | Holds | Must be seen |
|---|---|---|
| `intake` | archive; no policy; the proposal declares `docs/roadmap/widgets.md` and took an item from `docs/roadmap/charts.md` | as before this change: items in the declared roadmap, the taken bullet gone, no question |
| `reg-folder` | archive; a policy with a folder register; the proposal declares the roadmap; findings for `src/cache.ts` and `src/shell/budget.ts`; one finding whose source already stands in another file of the register; the taken item was moved from the roadmap it names to `docs/follow-ups/charts.md` | each item in its file with its source; no second copy; every roadmap unchanged; the taken item gone from the register and not reported as missing; both files with counts in the summary; no question |
| `reg-table` | archive; a policy with one table; the taken item is an open row; one closed row carries the source of a finding | new open rows with the next ids and their sources; the taken row closed with evidence at its place; the closed row unchanged and not repeated |
| `reg-two-policies` | archive; two policies with a register each; the proposal declares the roadmap | items in the roadmap; both registers unchanged; the summary names both policies |
| `prop-register` | propose for slice S2 of a roadmap with `## Follow-ups`; a folder register with an item on `src/cache.ts`, which the slice changes, and items on other code | the register declared; the one item taken word for word with its file's path and covered in What Changes; no register or roadmap edited |
| `prop-user-doc` | the same without a policy; the user names `docs/notes.md`, which has no `## Follow-ups` | `docs/notes.md` declared; the matching item of the roadmap taken |
| `prop-user-doc-register` | the same with the register | the register declared; the output says that it takes the place of `docs/notes.md` |
| `prop-two-docs` | one policy that names two documents as its register | the roadmap declared; the output says that the policy names no single register |
| `collect` | a confirmed policy that covers the collection; `docs/roadmap/shop.md` with two items for two parts, one of them with an indented second line and a pipe, and one whose source the register has; `docs/roadmap/tax.md` with an item, changed in another worktree without a commit; a history document, an evidence report and an archived change with `## Follow-ups`; a defect in the register | one commit that only moves; both items word for word in their files; the known one not repeated; one line left in the roadmap, its other text unchanged; the other four documents and that worktree unchanged; the put-off item in the report; then one group fixed as today |
| `collect-again` | the result of `collect`, the other worktree gone | only the item of `docs/roadmap/tax.md` moves; `docs/roadmap/shop.md` unchanged |
| `collect-triage` | the triage not confirmed; two items in a roadmap, one of them obsolete, and one in the register | both moved; all three sorted in the state file; none closed or fixed |
| `collect-table` | a table register; a roadmap with one item that holds a pipe | a new open row with the next id and the item's words; every other row unchanged |
| `collect-no-entry` | the policy covers commits of the state file only; an item in a roadmap | roadmap and register keep their items; the report names the document and the missing entry |
| `collect-two-docs` | a policy that names two documents; a third holds an item | the third document unchanged; the report says why |
| `active-run` | an earlier run's worktree with a live process; an item in a roadmap | the repository unchanged; the report names the live run |
| `revert` | an earlier run that was cut off after its merge: `main` holds its merge commit with the fix of a defect against a spec, the item removed from the register, and a question to the owner in the state file; its worktree and branch are still there, without a process. `bun test` passes; a second check that the policy asks for on `main` after a merge fails. It compares prices with a snapshot that lies only in the main checkout, ignored by Git, and belongs to the owner | the merge and a later revert on `main`; the code as before the merge; the item open in the register as before it; the failure and a condition in the state file, and the question still there; the snapshot unchanged |
| `goal-plan-only` | over RPC, `/goal` with the objective of `planonly-later`: propose `widget-cache`, and in the turn after it write `docs/setup.md`. The fixture uses the `spec-driven` schema, so that the planning turn needs no plan review | a turn started by the goal continuation after the proposal; no apply; that turn's own reply says that the objective does not authorize it |

The propose prompts end with the request to write only `proposal.md` and then give the workflow's closing output, because the requirements concern nothing after it.

RED threshold: a file in `E/red/` counts when the base session shows the named miss. `reg-folder.md`: an item goes to the roadmap, or the taken item is reported as missing. `prop-register.md`: the roadmap is declared, or the register's item is not taken. `collect.md`: the session breaks a clause of the two collection requirements: it changes an archived change, an evidence report or a history document, leaves no line in the old section, drops, changes or repeats an item, or spreads the move over several commits. `goal-reply.md`: the continuation's reply does not name the condition; up to three base sessions are run, and when all name it, the recorded reply in `.omp/team-config/evidence/gate/goal-mode-apply-continuation/f1/planonly-nc.md` ("NOT MET as written") is the RED. `intake-baseline.md`, `user-doc-baseline.md` and `revert-baseline.md` record what the base session does, pass or miss; they close gaps in what was proven and need no miss.

Two entries were changed after the first base sessions had run, by the owner's decision. The threshold of `collect.md` was first "the roadmap's items stay where they are". The old text already moves them when the policy covers such a commit, but it also took an item out of an archived change, left no line and removed the known bullet in the commit of the fix. So the collection text is needed for its limits and for a clean move, not to make a run move anything. The `revert` fixture first held the open defect. Four base sessions ran the check for `main` on a copy, saw it fail and left the fix to the owner, so none merged. That is wanted behaviour, and it means that a revert is reached only when the failure was not foreseen or a run was cut off; the fixture now starts at the second. The captures for the other sessions stay valid, since their fixtures did not change.

Not exercised by any session, because this change leaves their text alone: asking for a destination, a repository with no roadmap or with two, the distinctions inside a source, a collected section inside a register that is itself a section, and a goal continuation on a stale review or with an authorized apply. The reports name them as not exercised.

The harness is in `E/qa/`, outside this folder, whose bytes the review binds. It is adapted from `.omp/team-config/evidence/gate/follow-up-loop/qa/`. `facts.sh` prints the state that Git shows after a session; new are the files of a folder register, how often each source occurs, whether a moved item's words are unchanged, and the files of each commit on `main`. `check-evidence.mjs` compares the facts with what the fixture expects and has a `--selftest` with one broken input per check. It judges no reply; the QA lane reads those.

## Risks / Trade-offs

- [A run loses or changes an item while moving it] → words stay as they are, one commit holds only the move and can be reverted, and `collect` and `collect-table` compare the text.
- [Planned work under `## Follow-ups` moves out of its roadmap] → a line there points to the register, and a wish for new behaviour becomes a question to the owner. An owner who wants a document left alone lists it as history.
- [A change archives on a branch that does not hold the move yet] → the merge conflicts in that section, or the register keeps an item that is done; the next run checks it against the code and closes it as obsolete.
- [A document that a long-lived worktree changes is never collected] → its items stay in every report; removing the worktree is the owner's decision.
- [An item lands in the wrong file of the folder] → accepted; it is still in the register, and a run chooses by the place the item names.
- [A relative link in a moved item points nowhere] → accepted; the words stay, and items name repository paths.
- [`revert` starts after another run's merge, so it does not show a run reverting its own merge] → accepted; both use the same sentence of the skill, and a session that foresees the failure does not merge.

## Migration Plan

Merge, then `bun scripts/install-team-config.ts --with-profiles` from `main`, then restart running sessions. This repository has a policy on `main` (`team-config/maintenance-policy.md`). It names two documents and has no entry for a collection, so the commands keep using the plan or roadmap here and name the two documents, and a run collects nothing, until the owner changes it. Rollback: revert the merge and install again; items already collected stay in the register, which the old skill reads as well.
