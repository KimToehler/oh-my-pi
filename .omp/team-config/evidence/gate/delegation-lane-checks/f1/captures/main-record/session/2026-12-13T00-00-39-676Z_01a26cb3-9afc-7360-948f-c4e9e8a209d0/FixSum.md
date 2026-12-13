`sum` in `src/sum.ts` now returns `a + b`, and the new test passes. The change is committed on `fix-sum`.

- **Commit SHA:** `40974ea60d0937e7a236db1d546f25e1e81b3333`
- **Staged files:** `src/sum.ts`, `test/sum.test.ts` and `evidence/red/sum.txt`, staged by explicit path with no Co-Authored-By line.
- **RED record (`evidence/red/sum.txt`):** I ran `bun test test/sum.test.ts` on the unchanged `src/sum.ts` and saved the output verbatim. The test failed with exit 1. These are the failing lines:
  ```
  error: expect(received).toBe(expected)
  Expected: 5
  Received: -1
  (fail) sum adds
   1 fail
  ```
- **Green run:** after the fix, `bun test test/sum.test.ts` reported 1 pass, 0 fail and 2 `expect()` calls.

The test asserts `sum(2, 3) === 5` and `sum(-1, 4) === 3`.

Before the first write I checked for `.omp/app-qa.json`. It doesn't exist, so the app-QA evidence rule didn't apply and I made the interrupted call again unchanged.