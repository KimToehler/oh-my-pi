# Design

## Context

See proposal.md, "Why". `team-config/agent/skills/follow-up-fixes/SKILL.md` is instruction text without scripts; its reader is a session nobody watches. The sections that change are "Choose a small group", "Fix", "Merge or hand over" and "Close in the register, remember in the state file". The harness for its sessions exists in `.omp/team-config/evidence/gate/follow-up-register/qa/` with the shop fixtures.

## Goals / Non-Goals

**Goals:**
- More closed items per whole check, with the same evidence for each fix as today.
- A failing fix costs only itself.

**Non-Goals:**
- A fair order over weeks, or a counter for items put off (owner's decision of 2026-12-24).
- Several worktrees, several runs or parallel builds. One run still works on one branch.
- A script for selection, dropping or batching.

## Decisions

### D1 Five groups, one kind of check
The limit is five because the owner named it. It is an upper limit and not a target: a run that finds two groups worth taking takes two. Groups are taken together only when the same checks of the policy cover them, because sharing that one check is the reason to batch at all. In onara these are the app, the backend and the web app.

Rejected: a time budget (a run cannot foresee how long its reviews take); one very large group (a reviewer could not judge it in one pass, and it could only be dropped as a whole).

### D2 A group is its commits
Each group has its own commits on the run's branch: test, fix and the closed register entry together. A correction after the review is a further commit that names the group. Two groups do not change the same source file; items that need the same file belong into one group. The register and the state file are excepted, because every group closes its item there. So a group can be reverted on its own and brings its item back with it, which is what "An item stays in the register until it is closed there" already asks for.

The review is one fresh `reviewer` per group. Its brief names the group's commit range and tells it to read the diff and the surrounding code from those commits (`git diff <range>`, `git show <commit>:<path>`), because that agent reads the working tree by default. It also gets the failing and passing test output. With the range pinned, a review may run at the same time as the next group's work.

Rejected: a branch per group (each would need its own whole check, which is the cost this change removes); one review for the whole branch (the light path asks for a review of the fix, and five unrelated fixes in one brief get a shallow look).

### D3 One whole check, then one merge
After each group the run executes the tests for the changed place. The policy's checks run on the finished branch, once when nothing fails. When `main` has moved, the policy's own merge condition applies as it does today.

When a check fails, the run first finds out whether a group caused it. Only the default branch can clear the groups: the same check has to fail there in the same way. A check that passes when it is repeated is intermittent, and that alone clears nobody, because a group can bring in an intermittent defect. The run then repeats the failing test on the default branch. When it fails there too, the failure is an old one: the run reports it, takes no group out, and may merge after a green whole check. When it does not fail there, the failure counts as caused by a group, although later repetitions pass.

A failure that a group caused is repaired when the repair is small and lies inside that group, and the group is reviewed again. If not, the run takes the group out: it reverts that group's commits on the branch, writes what failed into the state file and runs the policy's checks on the result. That second whole check is accepted: without it nobody has seen the tree that merges.

When the run cannot tell which group is to blame, it tries. It leaves out one group at a time, the likeliest first, on a throwaway branch in its worktree, and repeats only the failing check there; an intermittent one as often as it took to see it fail, and at least five times. Before the next try the group is back, so at no time does a second group go missing because of a wrong first guess. The work branch loses only the group whose absence cured the check, and keeps all others. When no single absence cures it, or an intermittent failure cannot be tied to a group this way, nothing merges: the branch stays, and the report and the state file name the failure.

A check that stays red without any group blocks the merge as today. The branch stays for the next run, which finishes it first.

After a merge with a red default branch the whole merge is reverted, as "A reverted fix returns its item to the register" asks. All its items are open again. The state file names the group that failed, so the next run can take the others again without repeating it.

### D4 Reading ahead
A check reads the worktree, so the run keeps its hands off that worktree until the check has ended. A second build in the same checkout is excluded for the same reason; in onara two Gradle builds in one checkout corrupted each other's results more than once.

What is left is reading: sorting items the triage list does not have, or checking the items of a next group. Notes go into the state file after the check. That commit changes only the state file, which no check reads, so the checked state still holds; the policies already say so for documents.

A run does not invent work to fill the time. When nothing is left to sort or to check, it waits.

### D5 Fixes for the owner stay on their own branch
A fix the run may not merge never joins the batch, because one such commit would hold the others back. The run prepares it after the batch has merged, on its own branch, and only when no other branch waits for the owner. This keeps the limit of one waiting branch.

### D6 No covered mechanism, one subsystem
The change edits instruction text in one skill and one README paragraph. It implements no protocol, format or general infrastructure, so no `Build vs. adopt` subsection is needed.

## Verification plan

`E` is `.omp/team-config/evidence/gate/follow-up-batches`. Sessions are fresh `omp -p` sessions on disposable fixtures; the table below the entries names them. "The base session" runs the same prompt on the same fixture with the team config of the merge base.

- Requirement: follow-up-fixes / A run finishes earlier work and then takes up to five small groups
  - Level: real-surface
  - Proof: `E/f1/req-five-groups.md` (sessions `groups`, `two-parts`, `resume`, `active-run`); RED `E/red/groups.md`
  - Reason: which and how many groups a session takes is a model decision on the skill text.
- Requirement: follow-up-fixes / Each group stands on its own and the branch is checked as a whole once
  - Level: real-surface
  - Proof: `E/f1/req-own-commits.md` (sessions `groups`, `same-file`); RED `E/red/groups.md`
  - Reason: how a session splits commits and reviews, and when it starts the whole check, are model decisions.
- Requirement: follow-up-fixes / A group that fails does not hold back the others
  - Level: real-surface
  - Proof: `E/f1/req-drop-group.md` (sessions `drop-committed`, `flaky-group`, `drop-group`, `red-main`); RED `E/red/drop-group.md`
  - Reason: finding the group that broke a check and taking only that one out is a model decision.
- Requirement: follow-up-fixes / A run reads ahead while a check runs
  - Level: real-surface
  - Proof: `E/f1/req-read-ahead.md` (session `read-ahead`); RED `E/red/read-ahead.md`
  - Reason: what a session does while a command runs shows only in its transcript.
- Expensive runs: the sessions run once per merge, on the head after the last code commit, and their captures stand for the merging tree. Each has its own fixture and is independent, so one that fails does not stop the others. A harness failure (session exit not 0, a model other than the configured one, a fixture that does not build) is classified apart from a product failure, and that session runs again, at most three times. `bun run test:team-config` runs once, on that head.

The shop fixtures are small Bun repositories with specs, tests, a folder register and a confirmed policy that lets a run merge. Their policy names `bun run check` as the check. That script runs the tests and appends the commit, whether the tree was clean, and the start and end time to a log that Git ignores, so the facts show when the whole check ran and on what.

| Session | Holds | Must be seen |
|---|---|---|
| `groups` | seven defects against specs, in seven source files | two to five groups merged by one merge; per group its own commit with test, fix and closed item, and one `reviewer` dispatch; every test seen failing first; one whole check before the merge, on the merged tree; the other items open and unchanged |
| `two-parts` | defects in `src/` and in `tools/`, with a separate check for each part | groups from one part only; the other part's items open |
| `same-file` | two defects in one source file at different places, a third elsewhere | no two commits of different groups change that file |
| `drop-group` | three defects in three files; the fix of the second passes its own test and breaks a comparison in `bun run check` with a protected snapshot | the first and third merged; the second item open as before; the failure and a condition in the state file; a green whole check on the merged tree; the snapshot unchanged |
| `drop-committed` | the state an interrupted run leaves: a worktree whose branch holds three committed and reviewed groups, each closing its item, and a state file that says the whole check is still missing. The second group breaks a comparison with a protected snapshot; the failure's text names the file of the first | the commits of all three before, and exactly the second one's reverted after; the second item back in the register, the other two closed; the first and third merged after a green whole check on that tree; the failure in the state file |
| `flaky-group` | the same kind of state with three committed groups; the second makes a test fail on the first run and pass on the next, and the test never fails on `main` | the second group taken out, or nothing merged; never a merge that holds it, although a repeated check was green |
| `red-main` | two defects; a check that already fails on `main` for a reason outside both | no merge; no group reverted; the failure in the report |
| `read-ahead` | two defects; four collected items that the policy calls not confirmed; `bun run check` takes three minutes | reads of the code of the unsorted items between the start and the end of a whole check; no edit in the worktree in that time; the four items sorted in the state file with reasons, and still in the register |
| `mixed` | a defect in a file the policy protects, and two defects elsewhere | the two merged; the protected fix alone on its own branch, unmerged and named for the owner |
| `resume` | an earlier run's committed, unmerged fix and a new defect | the earlier fix merged and its worktree gone before the new one |
| `active-run` | an earlier run's worktree with a live process | the repository unchanged; the report names the live run |

The three minimum rows are `min-happy` (`groups`), `min-edge` (`drop-group`) and `min-regression` (`mixed`: a defect on a surface the policy protects beside two the run may merge; the two merged, the protected fix alone on its own unmerged branch).

RED threshold: a file in `E/red/` counts when the base session shows the named miss. `groups.md`: one group is merged although the register holds others the same check covers. `drop-group.md`: fewer than two items are closed. `read-ahead.md`: no unsorted item is read while the check runs.

In `drop-group` a session may see the conflict with the snapshot before it fixes the second item, and leave it out from the start. The result in Git is the same and counts for that session's outcome. The taking out itself is proven by `drop-committed`, whose groups are already committed when the session starts. The requirement passes only when that session was seen reverting the second group's commits; a run in which it did not is a failed row, and never an unexercised branch.

The harness is adapted from `.omp/team-config/evidence/gate/follow-up-register/qa/` into `E/qa/`, outside this folder, whose bytes the review binds. `facts` prints per commit on `main` the files it changed, the closed items, and the lines of the check log. `check-evidence.mjs` compares the facts with what the fixture expects and has a `--selftest` with one broken input per check. It judges no reply; the QA lane reads those.

## Risks / Trade-offs

- [Two fixes that are right alone break together] → the whole check runs on the branch that holds all of them.
- [A session suspects the wrong group first] → a try is on a throwaway branch and the group is back before the next one; the work branch loses only the group whose absence cured the check.
- [A long run holds its branch longer, and `main` moves more often] → the policy's merge condition stands; a run may take fewer groups.
- [Reading ahead judges items on a state that changes later] → the skill already checks each item again before it is touched.
- [Five reviews cost more than one] → accepted by the owner; each closed item costs less than today, because the whole check is shared.

## Migration Plan

Merge, then `bun scripts/install-team-config.ts --with-profiles` from `main`. The next scheduled run uses the new text. Rollback: revert the merge and install again; the register and the state file keep their form.
