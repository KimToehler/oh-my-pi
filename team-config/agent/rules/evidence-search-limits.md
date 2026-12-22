---
description: "Search limits in a repository with `.omp/app-qa.json`, where evidence folders can hold credentials"
alwaysApply: true
---

In a repository with `.omp/app-qa.json`, evidence folders can hold credentials. There, never search `.omp/` or `.omo/` as a whole, exclude `**/evidence/**` and `**/*-evidence/**` from any search over the whole worktree, and turn ignore rules off (`gitignore: false`, `--no-ignore`, `-u`) only for named paths that hold no evidence folder, such as `build/` or `openspec/specs/`. Details: `rule://app-qa-evidence`.
