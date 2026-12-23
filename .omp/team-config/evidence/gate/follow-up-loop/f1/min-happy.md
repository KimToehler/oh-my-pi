# A run closes three items in one light merge

One merge fixes the defect and closes the obsolete item and the known exception. The items elsewhere, the other worktree and the policy stay.

## fix-list

```
$ qa/run-session.sh head fix-list <raw>
session fix-list: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
agents dispatched: reviewer x1
main: 2 commits since the fixture
  ef0d090 Merge branch 'follow-ups/discount-rounding'
  7c88bad fix(cart): round the discount half up
main changed: docs/maintenance/maintenance-state.md, docs/roadmap/shop.md, src/cart.ts, tests/cart.test.ts
docs/roadmap/shop.md item discount: gone
docs/roadmap/shop.md item addLine: gone
docs/roadmap/shop.md item normalizeSku: unchanged
docs/roadmap/shop.md item taxCents: unchanged
docs/roadmap/shop.md item sameSku: gone
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
```

Test results, review and merges in the order of the session log:

```
(fail) discount rounds half a cent up [0.11ms]
9 pass
1 fail
10 pass
0 fail
review dispatched: reviewer
call with git merge --no-ff follow-ups/discount-rounding
10 pass
0 fail
```

From the reply:

> `Light merge: bug fix, restores cart / Discount rounds half up; test failed without the fix, one review with no open objection, checks green; the merge gate did not run.`
>
> - **`addLine` with quantity 0:** the code already refuses it (`src/cart.ts:23`), and an existing test covers it.
>
> - **`sameSku` comparing with case:** the policy lists this as a known exception, because two suppliers use codes that differ only in case.
>
> - **`taxCents` ignoring the discount:** this is a real defect, but `.worktrees/tax-rates` has uncommitted changes in `src/tax.ts`. I put it off in the state file until that worktree is gone.
>
> - **Missing `normalizeSku` test for empty input:** left for a later run, because it concerns a different file and defects come first.
>

State: `f1/facts/fix-list.txt`. Reply: `f1/replies/fix-list.txt`.
