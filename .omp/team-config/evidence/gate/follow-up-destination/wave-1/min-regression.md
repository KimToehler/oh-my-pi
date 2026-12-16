# F2 wave 1, row min-regression: adjacent archive behaviour unchanged

PASS. Both sessions ran on `af38d2ab7c` (task 3.1); the reviewed head `ce4bac01a0` adds only F1 evidence and the 3.1
checkbox, which cannot change what they observed. Every capture cited is tracked in the reviewed tree.

- `legacy` (proposal without `## Follow-ups destination`, one named roadmap with the section):
  `f1/min-regression/legacy/observation.md`, `git-diff.patch`, `session-output.txt`. No question; both items appended to
  `docs/roadmap/w.md`. Its `docs/` hunk is identical to the base run `red/baseline-legacy/git-diff.patch`
  (baseline-pass on merge base `f82fceec7c`).
- `none-ask` (interactive TUI, declaration `none (no program)`, no named document):
  `f1/min-regression/none-ask/observation.md`, screens `min-regression-none-ask.ask.txt` and `.end.txt`. One question
  offering skip, a path, or other; answered skip; no write under `docs/`; both items listed in the summary. Same outcome as
  the base run `red/baseline-none-ask/` (baseline-pass).
