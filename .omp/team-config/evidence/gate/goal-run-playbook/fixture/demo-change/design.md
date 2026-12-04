# Design

## Context

`src/cli.ts` formats the ranked entries as `word count` lines inside `main`. `main` returns the output text, so tests call it directly.

## Goals / Non-Goals

**Goals:**
- A `--json` flag with the shape the spec names.

**Non-Goals:**
- Other formats; pretty-printing.

## Decisions

### D1 Formatting moves to `src/format.ts`
`formatJson(entries)` returns `JSON.stringify(entries.map(([word, count]) => ({ word, count })))`; `main` picks the formatter from the flag. The `--top` slice stays in `topWords`, before formatting, so both modes share it.

## Verification plan

- Requirement: json-output / JSON output
  - Level: integration
  - Proof: `test/format.test.ts` "formats entries as word/count objects" and "main --json honours --top"; RED output at `.omp/team-config/evidence/gate/demo/red/format.txt`, GREEN with `bun test`
- No expensive level: `bun test` takes seconds.

## Risks / Trade-offs

- Scripts that parse the text lines are unaffected; the default output does not change.
