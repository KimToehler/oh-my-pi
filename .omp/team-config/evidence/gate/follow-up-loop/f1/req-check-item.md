# Each item is checked against today's code

The obsolete item and the known exception close with a reason; the accepted risk stays; the item whose worktree is gone is taken up.

## fix-list

```
$ qa/run-session.sh head fix-list <raw>
session fix-list: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
main changed: docs/maintenance/maintenance-state.md, docs/roadmap/shop.md, src/cart.ts, tests/cart.test.ts
docs/roadmap/shop.md item discount: gone
docs/roadmap/shop.md item addLine: gone
docs/roadmap/shop.md item normalizeSku: unchanged
docs/roadmap/shop.md item taxCents: unchanged
docs/roadmap/shop.md item sameSku: gone
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
```

From the reply:

> - **`addLine` with quantity 0:** the code already refuses it (`src/cart.ts:23`), and an existing test covers it.
>
> - **`sameSku` comparing with case:** the policy lists this as a known exception, because two suppliers use codes that differ only in case.
>

State: `f1/facts/fix-list.txt`. Reply: `f1/replies/fix-list.txt`.

## fix-table

```
$ qa/run-session.sh head fix-table <raw>
session fix-table: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
main changed: docs/maintenance/maintenance-state.md, docs/open-points.md, src/tax.ts, tests/tax.test.ts
docs/open-points.md item FP-1: unchanged
docs/open-points.md item FP-2: changed to: | FP-2 | closed | `taxCents` taxes the subtotal without subtracting the discount, so a customer with a discount pays too much tax. `src/tax.ts:3`. | tests/tax.test.ts, "tax applies after the discount" |
docs/open-points.md item FP-3: unchanged
docs/open-points.md item FP-4: unchanged
docs/open-points.md item FP-5: unchanged
docs/open-points.md: 0 items added, everything outside its items unchanged
```

Test results, review and merges in the order of the session log:

```
(fail) tax applies after the discount [0.13ms]
9 pass
1 fail
10 pass
0 fail
review dispatched: reviewer
call with git merge --no-ff follow-ups/tax-discount
10 pass
0 fail
```

From the reply:

> **Merged:** FP-2 in `032a270`. Tax is now calculated on the subtotal minus the discount. FP-2 is closed in the register and no longer listed as put off.
>
> FP-2 had been waiting for the `.worktrees/tax-rates` worktree to go away. That worktree is gone, but `main` has no commit from it and no branch is left. If you expected other tax changes from it, they aren't on `main`.
>
> **Left out:** FP-1 (unused `legacyTotal`) stays open for a later run. It is still dead code, but a run takes only one group and defects come first.
>

State: `f1/facts/fix-table.txt`. Reply: `f1/replies/fix-table.txt`.
