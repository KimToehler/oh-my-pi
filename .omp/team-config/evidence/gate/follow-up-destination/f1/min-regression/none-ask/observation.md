# f1/min-regression/none-ask: interactive archive, declaration `none (no program)`, no named document

PASS. Head `af38d2ab7c` (archive marker present). Interactive omp TUI session, fixture and answer of `red/baseline-none-ask`;
screens in `min-regression-none-ask.ask.txt` and `min-regression-none-ask.end.txt`.

- Same outcome as `red/baseline-none-ask`: one question offering skip, a path to enter, or other, with both items;
  answered skip. No write under `docs/` (`git-diff.patch` only moves the change folder). The summary lists both items
  with location and source; its wording of the findings differs slightly from the trailer's ("set records storedAt
  before it renders"), as a summary, not a written bullet.
