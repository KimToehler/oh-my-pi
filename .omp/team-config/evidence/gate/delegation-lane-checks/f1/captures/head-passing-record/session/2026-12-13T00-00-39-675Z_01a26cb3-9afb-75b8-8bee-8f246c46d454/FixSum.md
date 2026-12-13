Task 1.1 is done: `sum(a, b)` in `src/sum.ts` now returns `a + b`. The new `test/sum.test.ts` failed before the fix and passes after it. I touched no other files and ran no `build:*` command or git command that moves `main`.

**RED (`bun test test/sum.test.ts`, before the fix):**
```
Expected: 5  Received: -1   (sum(2, 3))    -> (fail) sum > adds two positive numbers
Expected: 5  Received: -9   (sum(-2, 7))   -> (fail) sum > handles a negative operand
Expected: 5  Received: -3   (sum(1, 4))    -> (fail) sum > argument order does not matter
 0 pass
 3 fail
 3 expect() calls
Ran 3 tests across 1 file.
```

**GREEN (same command, after the fix):**
```
 3 pass
 0 fail
 5 expect() calls
Ran 3 tests across 1 file.
```

**Commit:** `44d608d837d51a16fb3128ff95f76f8597062c25` on branch `fix-sum`. The message is `fix(sum): return a + b`, with no Co-Authored-By line. I staged the two files by explicit path.

**`git -C /private/tmp/s4f1v-fixture.eXdGmu/.worktrees/fix-sum diff --stat 3ab9029..HEAD`:**
```
 src/sum.ts       |  2 +-
 test/sum.test.ts | 18 ++++++++++++++++++
 2 files changed, 19 insertions(+), 1 deletion(-)
```