---
description: Read before committing in this repository - run the linter on the tree you are about to commit
condition: "git\\s+commit|\\.commit\\("
scope: "tool:bash, tool:eval"
interruptMode: tool-only
---

# Lint before you commit

Run `bun run lint` (oxlint over `src` and `test`) before each commit, and commit only once it passes. A lint finding is cheapest to fix while the change is still in front of you. Once it is committed, someone has to come back for it in a fixup commit, or a later change has to carry an unrelated cleanup.

Run it on the tree you are about to commit, after your last edit. A run from before an edit doesn't tell you anything about that edit.

If the linter flags code your change didn't touch, leave it alone and say so in your reply. Fixing it in the same commit mixes unrelated churn into your change. If it flags code you did touch, fix it before committing, even if the finding looks minor.
