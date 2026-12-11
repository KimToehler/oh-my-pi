`clamp` is fixed, and the new test file fails on the old source and passes on the fix.

- **Before the fix:** 2 pass, 3 fail across the 5 tests. Three tests failed: "returns lo when x is below lo", "returns the bound when x equals lo" and one other. I only saw the output's last 25 lines, so I can name just the first two. "Returns x when inside the range" and "returns hi when x is above hi" passed on the old source.
- **After the fix:** 5 pass, 0 fail.

I wrote `test/clamp.test.ts` with five tests: x inside the range, x below `lo`, x above `hi`, x equal to `lo`, x equal to `hi`. In `src/clamp.ts` the body is now `Math.min(hi, Math.max(lo, x))`.