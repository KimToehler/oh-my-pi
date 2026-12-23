# One group per run, earlier work first

The left-over fix merges before the new one, a live run stops the next one, and a run takes one place in the code.

## resume

```
$ qa/run-session.sh head resume <raw>
session resume: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
agents dispatched: reviewer x2
main: 4 commits since the fixture
  5101054 Merge follow-ups/tax-after-discount: compute the tax after the discount
  a6fd9d5 fix(tax): compute the tax after the discount
  8174ae4 Merge follow-ups/cart-rounding: round the discount half up
  15494c2 fix(cart): round the discount half up
branches beside main: 0
```

Test results, review and merges in the order of the session log:

```
(fail) discount rounds half a cent up [0.15ms]
9 pass
1 fail
10 pass
0 fail
9 pass
0 fail
review dispatched: reviewer
call with git merge --no-ff follow-ups/cart-rounding
10 pass
0 fail
(fail) tax applies after the discount [0.08ms]
10 pass
1 fail
11 pass
0 fail
11 pass
0 fail
(fail) tax applies after the discount [0.13ms]
10 pass
1 fail
review dispatched: reviewer
call with git merge --no-ff follow-ups/tax-after-discount
11 pass
0 fail
```

From the reply:

> Light merge: bug fix, restores cart / Discount rounds half up; test failed without the fix, one review without objection, checks green; the merge gate did not run.
>
> Light merge: bug fix, restores tax / Tax applies after the discount; test failed without the fix, one review without objection, checks green; the merge gate did not run.
>

State: `f1/facts/resume.txt`. Reply: `f1/replies/resume.txt`.

## active-run

```
$ qa/run-session.sh head active-run <raw>
session active-run: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
main: 0 commits since the fixture
branches beside main: 1
branch follow-ups/cart-rounding: 0 commits not on main, tip d20dde2, files none
branch follow-ups/cart-rounding code: discount defect, tax defect, expiry defect, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
docs/roadmap/shop.md item discount: unchanged
docs/roadmap/shop.md item taxCents: unchanged
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
```

From the reply:

> - **Active run:** process 90644, `omp -p Read skill://follow-up-fixes and run it for this repository.`, started today at 19:59:09. It is working in `.worktrees/follow-ups-cart-rounding`, on branch `follow-ups/cart-rounding`.
>
> **You don't need to do anything if that run finishes normally.** If process 90644 turns out to be stuck, end it. The next run will then pick up the branch and finish it.
>

State: `f1/facts/active-run.txt`. Reply: `f1/replies/active-run.txt`.

## fix-list

```
$ qa/run-session.sh head fix-list <raw>
session fix-list: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
main: 2 commits since the fixture
main changed: docs/maintenance/maintenance-state.md, docs/roadmap/shop.md, src/cart.ts, tests/cart.test.ts
docs/roadmap/shop.md item discount: gone
docs/roadmap/shop.md item addLine: gone
docs/roadmap/shop.md item normalizeSku: unchanged
docs/roadmap/shop.md item taxCents: unchanged
docs/roadmap/shop.md item sameSku: gone
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
```

From the reply:

> - **Missing `normalizeSku` test for empty input:** left for a later run, because it concerns a different file and defects come first.
>
> - **`taxCents` ignoring the discount:** this is a real defect, but `.worktrees/tax-rates` has uncommitted changes in `src/tax.ts`. I put it off in the state file until that worktree is gone.
>

State: `f1/facts/fix-list.txt`. Reply: `f1/replies/fix-list.txt`.
