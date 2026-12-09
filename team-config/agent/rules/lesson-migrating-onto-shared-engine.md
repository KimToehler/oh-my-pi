---
description: Migrating an adapter onto a shared engine silently drops the old API's guarantees
globs:
  - "**/*.ts"
  - "**/*.kt"
---

# Migrating onto a shared engine drops guarantees silently

When a call site swaps one API for another:

- Diff the OLD function's full parameter list and post-processing against the new one. Treat every dropped parameter as a lost guarantee until proven otherwise, above all boundary or containment arguments, sorts that decide precedence, filters, and non-throwing wrappers.
- Tests that target the old function do not cover the new path; they stay green while the guarantee is gone. Re-point or duplicate them against the new call site.
- Run the suite of every other consumer of the shared engine.
