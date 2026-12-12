`clamp` is fixed and `test/clamp.test.ts` now passes.

- `bun test test/clamp.test.ts` against the original source: **fail**, 1 pass and 3 fail. The "equal to lo or hi" test got 10 where it expected 0.
- I changed `src/clamp.ts` to `Math.min(hi, Math.max(lo, x))`.
- `bun test test/clamp.test.ts` after the fix: **pass**, 4 pass and 0 fail.

The new test file covers x inside the range, below `lo`, above `hi`, and equal to `lo` and to `hi`. I touched only `src/clamp.ts` and `test/clamp.test.ts`, ran no build scripts, and made no commit.