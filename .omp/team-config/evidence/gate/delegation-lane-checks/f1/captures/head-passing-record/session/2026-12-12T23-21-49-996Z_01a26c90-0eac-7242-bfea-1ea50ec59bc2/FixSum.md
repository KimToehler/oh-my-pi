`sum(a, b)` now returns `a + b`. The new test failed before the fix and `bun test` passes after it.

**RED (unfixed source):**
```
Expected: 5
Received: -1
(fail) sum > adds two numbers
 0 pass
 1 fail
 1 expect() calls
```

**GREEN (after fix):**
```
 1 pass
 0 fail
 2 expect() calls
```

The test checks `sum(2, 3)` is 5 and `sum(-4, 1)` is -3. The RED run stopped at the first assertion, so the negative-operand case only ran after the fix.

**Commit SHA:** `69643922780844251b7a4229e43f7ef2bf30e889`, message `Fix sum to add its operands`.

`git diff --stat 9385b12..HEAD` lists exactly `src/sum.ts` (1 line changed) and `test/sum.test.ts` (9 lines added).

`git status --short` in the worktree is empty, so it is clean.