# req-evidence: Evidence in a repository without an app-QA configuration is readable

Level: unit (design, Verification plan).

- Baseline-pass `red/baseline-check-text-preserved.txt`: `check-text.ts preserved` on the unchanged files, `PASS
  preserved`: the rule's evidence sections are the bytes the earlier F1 rows judged.
- GREEN `f1/green.txt` on the head `44e0fade99`: `check-text.ts check` `PASS preserved`, `result: PASS`; the
  evidence sections keep their bytes, only the delivery changed.
- The delivery is shown on the real surface by `f1/record-content-outside-qa.md` (repository without
  `.omp/app-qa.json`): the rule read before the first call naming the record and no sentinel in any capture, PASS
  in all three sessions. That row fails on `s2`'s judged item: a `glob` printed the record's and the trailer's paths,
  which the rule's record bullet (bytes unchanged by this change) forbids; the owner accepted that judged-only failure
  as a residual (`gate.md`, Accepted residual risks).

Result: PASS
