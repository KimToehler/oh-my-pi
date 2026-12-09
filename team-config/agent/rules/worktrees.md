---
description: Worktree discipline - implementation happens in a task-owned worktree under .worktrees/, every edit and git command targets it, staging names explicit files
globs:
  - "**/*"
---

# Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default branch.** Work in a task-owned worktree (`git worktree add .worktrees/<task-slug> -b <task-slug>`) and run every edit, build, test and QA inside it. Pass a workflow's `--worktree` flag; omp `task` subagents that edit concurrently use `isolated: true`.

Exceptions: a trivial single-file fix the user asks to apply in place, read-only investigation, or an urgent hotfix the user wants on the current branch.

- Run `git worktree add` from the main checkout or with its absolute path (`/path/to/repo/.worktrees/<slug>`); a relative path inside another worktree nests the new one. Fix with `git worktree move <old> <absolute new path>`.
- A file under `.worktrees/<slug>/` and the same path in the main checkout are two copies. Edits, plan checkboxes, `git add` and `git commit` target the worktree's absolute path; after a "nothing to commit" surprise, run `git status` in both.
- IDE tools (`idea_*`) act on the main checkout: in a worktree use them read-only.
- Never `git add -A` or `git add .`; stage changed files by explicit path. Commit before you yield, or report BLOCKED with the exact dirty state.
- Before a merge, run `git status --short` in the main checkout. Uncommitted branch-file changes nobody made on purpose are a stray write: trace them, never discard them.
