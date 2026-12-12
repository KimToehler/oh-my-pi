# req-routing-unit

Requirement row: routing of the narrowed credentials-rule conditions, proven by the unit rows of `team-config/tests/qa-rule-triggers.test.ts`.

- `../red/qa-rule-triggers-baseline.txt`: the unchanged test on the unchanged rule (`main`), 301 pass, 0 fail (baseline-pass; the kept rows held before the change).
- `../red/qa-rule-triggers.txt`: the changed test file on the unchanged rule (`main` frontmatter), each row labelled; the new rows are RED there.
- GREEN: `qa-rule-triggers-green.txt` in this folder, the changed test on the head eb279e2218: 331 pass, 0 fail.
