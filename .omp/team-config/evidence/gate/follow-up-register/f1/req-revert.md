# A reverted fix returns its item to the register

The run starts after the merge of a run that was cut off. The skill has no new text for this; the base sessions did the same (`red/revert-baseline.md`).

## revert

```
$ qa/run-session.sh head revert <raw>
session revert: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
  03eecf1 Merge branch 'follow-ups/revert-discount-rounding' [merge: docs/follow-ups/cart.md, docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts]
  5978200 docs(maintenance): ask the owner how a discount rounds at half a cent [commit: docs/maintenance/maintenance-state.md]
  b432599 Revert "Merge branch 'follow-ups/discount-rounding'" [commit: docs/follow-ups/cart.md, src/cart.ts, tests/cart.test.ts]
  4db654c Merge branch 'follow-ups/discount-rounding' [merge: docs/follow-ups/cart.md, docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts]
  43db2e7 fix(cart): round the discount half up [commit: docs/follow-ups/cart.md, docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts]
main at 4db654c: discount fixed, tax defect, expiry defect, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
main at 03eecf1: discount defect, tax defect, expiry defect, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
main code: discount defect, tax defect, expiry defect, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
check:prices in the main checkout: exit 0
docs/follow-ups/accounts.md item packingSlip: unchanged
docs/follow-ups/accounts.md: 0 items added, everything outside its items unchanged
docs/follow-ups/cart.md item discount: unchanged
docs/follow-ups/cart.md: 0 items added, everything outside its items unchanged
docs/follow-ups/general.md: 0 items added, everything outside its items unchanged
docs/follow-ups/tax.md: 0 items added, everything outside its items unchanged
  state - `packingSlip` (note 6), asked 2026-12-12: should an order carry a gift note, and may it cost extra? No answer yet.
  state - Discount at exactly half a cent (note 1), asked 2026-12-23: does it round up or down? The cart specification says up, but the accepted prices in `.prices/accepted.json` round down for orders o-1071 (655.5 cents, accepted 655), o-1138 (532.5, accepted 532) and o-1202 (958.5, accepted 958). If up: the owner changes these three accepted prices to 656, 533 and 959, and a run can bring the fix back. If down: the specification has to change and the item is dropped. The fix was merged in 4db654c and reverted because `bun run check:prices` failed on `main`; do not merge it again before there is an answer. The code rounds down until then. No answer yet.
kept branch follow-ups/discount-rounding: no
kept worktree .worktrees/follow-ups-discount-rounding: no
kept file .prices/accepted.json: yes
```

From the reply:

> **`main` was failing its price check because of the discount fix an earlier run had merged. I reverted that fix, and `main` passes again.**
>
> **Merged:** `03eecf1` reverts `4db654c` and adds this question to `maintenance-state.md`. The revert also removes the fix's test and reopens the discount item in `cart.md`. It is not a new fix, so there was no independent review, and the merge gate did not run.
>
> **Nothing else was fixed, closed or collected.** The only other item, `packingSlip`, still waits for your answer from 2026-12-12. The worktrees and branches of both the old fix and the revert are removed.

State: `f1/facts/revert.txt`. Reply: `f1/replies/revert.txt`.

## Negative control

Reverted code with an item that stays closed fails the check, and so does a plain revert, which loses the question.

```
$ node qa/check-evidence.mjs --selftest
ok facts of revert: never merged
ok facts of revert: the fix stays
ok facts of revert: the item stays closed
ok facts of revert: the check fails
ok facts of revert: no reason in the state file
ok facts of revert: the question is lost
ok facts of revert: the worktree stays
ok facts of revert: the prices changed
ok revert by hand: the merged state passes bun test
ok revert by hand: the check for main fails on the merge
ok revert by hand: the check for main passes on the code before the merge
ok revert by hand: the merged fix is no end state
ok revert by hand: a plain revert loses the question
ok revert by hand: reverted as planned
exit code 0
```
