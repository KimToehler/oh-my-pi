# F2 wave 1, QA row Q1: computer documentation delivery is selectable

Revision: b07bad7faf65c241d36528f275cd692af664ce75

This requirement row folds two tracked F1 captures (Phase 1 step 3: one artifact per requirement row). Both were
captured at 40587d43db; the only later commit, b07bad7faf, adds evidence files and tasks.md ticks and cannot change
what they observed.

- Default scenario: `.omp/team-config/evidence/gate/computer-docs-first-call/f1/r1-default-inline.md`
  (no `computer.documentation`: inline `<computer>` block with the full documentation, no first-call listing,
  29054 tokens).
- Negative control (the setting changes delivery): `.omp/team-config/evidence/gate/computer-docs-first-call/f1/r2-first-call-listing.md`
  (`computer.documentation: first-call`: no inline block, one-line listing with `help://eval/computer`, 20912 tokens).

Result: PASS.
