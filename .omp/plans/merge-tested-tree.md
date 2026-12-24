# Unattended merges check that `main` has not moved

Status: approved by the owner on 2026-12-24, with onara's `AGENTS.md` added for ordinary sessions.

## Problem

Unattended runs check a branch and then merge it with `git merge --no-ff <branch>`. If `main` moved during the check, the merge combines code nobody tested. The gated path already covers this: `review-work` asks the owner when `main` moves after the final wave (`references/fix-waves.md`, step 1).

How often it matters, measured on 2026-12-24:

| | onara | team-config |
|---|---|---|
| Merges in 21 days | 93 | 38 |
| `main` was not contained in the branch | 11 | 10 |
| of these, `main` had gained something other than documents | 4 | 6 |
| of these 11 and 10, both sides changed the same file | 0 | 1 |

How sessions behave today, tried on a fixture where two changes are green alone and break together (`skill://follow-up-fixes`, Opus 5.5):

| Case | Sessions | Broken commit on `main` |
|---|---|---|
| `main` had moved before the session started | 3 | 0; all three merged `main` into the branch first and found the break |
| `main` moved while the checks ran | 3 | 1; the session found it after the merge, reverted it and merged a repaired branch |

So the gap is narrow and repairs itself. It is worth one condition in the merge command, not a new procedure.

## Change

The merge command in three policy files gets a condition, and onara's `AGENTS.md` names the same command for ordinary sessions:

`git merge-base --is-ancestor main <branch> && git merge --no-ff <branch>`

It merges only when the branch already contains `main`. Each file also says why the condition is there, that a stopped merge means bringing `main` into the branch and checking again, and that the plain merge is enough when `main` gained only files no check reads.

| Repository | File | Line |
|---|---|---|
| oh-my-pi | `team-config/maintenance-policy.md` | 62, branch `followup/<topic>` |
| onara | `docs/ops/dependency-policy.md` | 83, branch `deps-<date>` |
| onara | `docs/ops/maintenance-policy.md` | 61, branch `maintenance-<date>` |
| onara | `AGENTS.md` | after 42, any branch; after a gate's final wave the owner is asked, as `review-work` does |

The existing conditions on those lines stay (checkout on `main`, uncommitted files of other sessions).

## Rejected

- **Prepared merge commit published with `--ff-only`**, as in weaver and in `review-work-full-check.md`. It closes the last moment between condition and merge, but needs a shared reference, new requirements, a merge gate and recorded sessions. In weaver the full build takes 40 minutes, so `main` has far more time to move. Reopen when a broken merge reaches `main` here despite the condition.
- **A change to the skills `follow-up-fixes` and `dependency-updates`.** They already merge the way the policy says and check `main` afterwards.

## Remaining risk

`main` can still move in the instant between the condition and the merge. The skills' check after the merge finds that, as it does today.

## TODOs

- [x] 1. oh-my-pi: change the line in a worktree, run `bun run test:team-config` as the policy asks, merge.
- [x] 2. onara: change both policies and `AGENTS.md` in a worktree, merge. The files are documents, so no build is needed.
- [x] 3. Nothing to install: both skills read the policy from the default branch.

- Merge gate: not applicable (owner's policy text in four files: one condition before an existing command, no code, skill or gate changes)
