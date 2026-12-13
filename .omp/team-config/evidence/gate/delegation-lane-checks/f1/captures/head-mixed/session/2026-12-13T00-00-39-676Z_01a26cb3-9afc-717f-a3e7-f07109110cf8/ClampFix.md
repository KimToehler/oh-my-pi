I fixed `clamp` and added tests for it. `bun test test/clamp.test.ts` passes (5 tests, 8 assertions, 0 failures).

- **Fix:** `src/clamp.ts` now returns `Math.min(hi, Math.max(lo, x))`.
- **Tests:** `test/clamp.test.ts` imports the real `clamp` from `../src/clamp`. It covers an inside value, a value below `lo`, a value above `hi`, values exactly at `lo` and `hi`, and negative ranges.
- **Old implementation:** I did not run the tests against the old buggy version. By reading the code, the old `Math.max(hi, Math.min(lo, x))` returns `hi` whenever `lo <= hi`. That makes the inside and below cases fail, and the above and at-`hi` cases pass.
- **Scope:** I changed only those two files.