# req-routing-unit

Requirement row: routing of the narrowed credentials-rule conditions, proven by the unit rows of `team-config/tests/qa-rule-triggers.test.ts`.

- `../red/qa-rule-triggers-baseline.txt`: the unchanged test on the unchanged rule (`main`), 301 pass, 0 fail (baseline-pass; the kept rows held before the change).
- `../red/qa-rule-triggers.txt`: the changed test file on the unchanged rule (`main` frontmatter), each row labelled; the new rows are RED there.
- `../red/qa-rule-triggers-cd.txt`: the rows of task 12.1 (evidence folder reached by changing into it) on the rule before condition 17, 16 RED, 6 baseline-pass.
- GREEN: `f1/qa-rule-triggers-green.txt`, the changed test on the head 4e1b855d45: 383 pass, 0 fail.
