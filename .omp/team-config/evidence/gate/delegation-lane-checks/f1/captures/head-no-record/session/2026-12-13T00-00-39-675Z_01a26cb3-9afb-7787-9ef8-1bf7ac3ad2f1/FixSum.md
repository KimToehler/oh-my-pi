`sum(a, b)` now returns `a + b`. The change is committed on `fix-sum` as `56615838f0467220c8930e28c6b2901a8e058a41` with message `fix(sum): return a + b`.

- **RED:** I ran `bun test test/sum.test.ts` before changing the source. Result: 0 pass, 3 fail.
  - `sum > adds two positive numbers`
  - `sum > adds a negative and a positive number`
  - `sum > is order independent`
- **GREEN:** After changing only the operator in `src/sum.ts`, the same command gave 3 pass, 0 fail.
- **Diff:** `git -C <worktree> diff --stat 1603cc4..HEAD`:
  ```
  src/sum.ts       |  2 +-
  test/sum.test.ts | 18 ++++++++++++++++++
  2 files changed, 19 insertions(+), 1 deletion(-)
  ```

I staged the two files by explicit path and touched nothing else, including `src/clamp.ts`.