---
description: Read before changing a persisted format or a shared persistence API - prior-bytes fixtures, every caller's tests
globs:
  - "**/*.test.ts"
  - "**/*Test.kt"
  - "**/*IT.kt"
  - "**/*_test.py"
---

# Persistence compatibility

- **Backward-compat tests use the old on-disk bytes.** Hand-write the exact prior-version file; never create it through the current writer, which stamps the new fields and hides the bug the test exists for. A field that is optional on disk is converted where it is read (`revision ?? 0` when missing means zero), never passed on as `undefined`.
- **A changed persistence contract is verified at every production caller.** Grep every production caller of the shared API and run the tests of each caller's directory; compilation is not enough. A writer replacing existing state passes what it read immediately before the write (a revision, an expected version), with a regression test for each distinct production flow.
