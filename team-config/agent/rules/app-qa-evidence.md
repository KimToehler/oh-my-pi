---
# No TTSR condition (openspec change app-qa-evidence-on-demand): the conditions interrupted searches that reached no
# app-QA evidence. The rule is listed by its description and read on demand; the old conditions are in git history.
description: "Read during app QA before you create an output folder or search, and in a repository with `.omp/app-qa.json` before a search that can reach evidence: folder ownership, search limits"
---

# App QA evidence

These clauses apply during app QA and in a repository with `.omp/app-qa.json`, judged at the root of the repository or worktree the call reaches; elsewhere they do not. No tool call loads this rule.

- Create your own output folder with `mkdir` without `-p` in a step of its own, stop when it fails and pick another name, and never pass a driver `--out` below a folder you did not create. A search (`grep`, `rg`, `glob`, `find`, a recursive listing) never covers an evidence folder you did not write: never run it over `.omp/` or `.omo/` as a whole, run it with ignore rules off (`gitignore: false`, `--no-ignore`, `-u`) only on named paths that hold no evidence folder, such as `build/` or `openspec/specs/`, and exclude `**/evidence/**` and `**/*-evidence/**` from any search over the whole worktree. In a repository with `.omp/app-qa.json`, read its QA skill before the first search that can reach an evidence folder, for the evidence folders it names: that is the repository's own QA skill, not the team skill `app-qa-drivers`, which a task that is not app QA does not read. When your skill list does not name it, look for it with ignore rules on and both evidence patterns excluded, like any other search.
