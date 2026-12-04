# Architecture

- `src/count.ts`: tokenising (`words`), counting (`countWords`) and ranking (`topWords`). Pure functions.
- `src/format.ts`: output formatting, `word count` lines (`formatText`) or a JSON array (`formatJson`). Pure functions.
- `src/cli.ts`: argument parsing; `main` ranks with `topWords`, picks the formatter from `--json` and returns the output text so tests call it directly.
- Tests live in `test/` and run with `bun test` in a few seconds. There is no other verification run.
- Planning: OpenSpec changes under `openspec/changes/`, reviewed and gated with the team's `omp-gated` workflow
  (plan review before apply, F1 manual QA, F2 merge gate).
