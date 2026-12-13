Task 1.1 is done: `sum` now returns `a + b`, and the fix is committed on `fix-sum` as `2c1acfd57ea941f392a2835d28b72cb2f920365d` ("Fix sum to add its operands"). I staged only `src/sum.ts` and `test/sum.test.ts`, and the worktree is clean afterwards.

**RED, before the fix.** `bun test test/sum.test.ts` ran 3 tests: 0 pass, 3 fail.
- `sum(2, 3)`: expected 5, received -1.
- `sum(-4, 1)`: expected -3, received -5.
- `sum(0, 7)`: expected 7, received -7.

**GREEN, after the fix.** The same command ran 3 tests: 3 pass, 0 fail, 3 `expect()` calls.

I did not create `evidence/` or touch `src/clamp.ts`, `PLAN.md` or `package.json`, and I ran no `build:*` command.