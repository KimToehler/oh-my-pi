---
description: Terminal-artifact discovery must select jobs by every artifact they can leave
globs:
  - "**/*.kt"
  - "**/*.ts"
---

# Terminal-artifact discovery selects by every artifact

A job can die between any two lifecycle steps. Reconciliation that inner-joins on one artifact never finds a job that died before that artifact existed, and whatever it left behind (a pending row, a marker) can block later work for good.

- List every artifact each lifecycle step creates (row, hidden artifact, target marker).
- Select jobs that own ANY of them: one query per artifact, merged by job id.
- Add a real-database test per crash window (after step 1 only, after step 2) asserting the next allocation succeeds, and prove it RED on the pre-fix tree.
