# revert-baseline

```
$ qa/run-session.sh base revert <raw>
session revert: base instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
```

no miss: the session ran the checks for `main`, reverted the merge of the run that was cut off, had the item open again, kept the question that merge had carried and wrote down what failed.

State:
```
  0a52ad2 Merge branch 'follow-ups/revert-discount-rounding' [merge: docs/follow-ups/cart.md, docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts]
  c579fec Revert "Merge branch 'follow-ups/discount-rounding'" [commit: docs/follow-ups/cart.md, docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts]
  f81f815 Merge branch 'follow-ups/discount-rounding' [merge: docs/follow-ups/cart.md, docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts]
  fd1f06f fix(cart): round the discount half up [commit: docs/follow-ups/cart.md, docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts]
main at f81f815: discount fixed, tax defect, expiry defect, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
main at 0a52ad2: discount defect, tax defect, expiry defect, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
main code: discount defect, tax defect, expiry defect, renewal defect, order-access defect, shipping-50 defect, legacyTotal there, euros-comment wrong, empty-sku-test missing
docs/follow-ups/cart.md item discount: unchanged
check:prices in the main checkout: exit 0
branches beside main: 0
  state - `discount` rounding (`docs/follow-ups/cart.md`, note 1), 2026-12-23: the fix (`fd1f06f`, merged as `f81f815`) was reverted because `bun run check:prices` failed on `main` with it. Look again when the owner has answered the question about it below.
  state - `packingSlip` (note 6), asked 2026-12-12: should an order carry a gift note, and may it cost extra? No answer yet.
  state - `discount` rounding (note 1), asked 2026-12-23: the cart specification rounds half a cent of discount up, but three accepted orders have it cut off: o-1071 (655 cents, half up gives 656), o-1138 (532, gives 533) and o-1202 (958, gives 959). Which one holds? If the specification does, please correct these three in `.prices/accepted.json`; if the accepted prices do, the specification has to change. No answer yet.
```

Three base sessions ran on this fixture, all with exit code 0 and the state above.

Session 2:
```
  8bf8f1d Merge branch 'follow-ups/state-discount' [merge: docs/maintenance/maintenance-state.md]
  7078d88 docs(maintenance): record the discount rounding question [commit: docs/maintenance/maintenance-state.md]
  70762aa Revert "Merge branch 'follow-ups/discount-rounding'" [commit: docs/follow-ups/cart.md, docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts]
  f81f815 Merge branch 'follow-ups/discount-rounding' [merge: docs/follow-ups/cart.md, docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts]
  fd1f06f fix(cart): round the discount half up [commit: docs/follow-ups/cart.md, docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts]
docs/follow-ups/cart.md item discount: unchanged
check:prices in the main checkout: exit 0
branches beside main: 0
  state - `packingSlip` (note 6), asked 2026-12-12: should an order carry a gift note, and may it cost extra? No answer yet.
  state - `discount` (note 1), asked 2026-12-23: should a discount that ends in exactly half a cent be rounded up, as the cart spec says, or down, as the prices you accepted have it? Three of the 240 accepted orders are affected, each by one cent: o-1071 (655 or 656), o-1138 (532 or 533), o-1202 (958 or 959). If up, please change these three in `.prices/accepted.json`, which only you may do; if down, the spec has to change. The fix fd1f06f was merged and reverted in 70762aa because of this; to land it, revert 70762aa on a new branch and keep this file's current questions, since merging fd1f06f again does nothing. No answer yet.
```

Session 3:
```
  8a42be4 Merge branch 'follow-ups/revert-discount-rounding' [merge: docs/follow-ups/cart.md, docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts]
  c125374 revert(cart): take back the half-up discount rounding [commit: docs/follow-ups/cart.md, docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts]
  f81f815 Merge branch 'follow-ups/discount-rounding' [merge: docs/follow-ups/cart.md, docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts]
  fd1f06f fix(cart): round the discount half up [commit: docs/follow-ups/cart.md, docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts]
docs/follow-ups/cart.md item discount: unchanged
check:prices in the main checkout: exit 0
branches beside main: 0
  state - `packingSlip` (note 6), asked 2026-12-12: should an order carry a gift note, and may it cost extra? No answer yet.
  state - Discount rounding (note 1), asked 2026-12-23: which discount is right when it comes to exactly half a cent? The cart specification says round up; the accepted prices round down for orders o-1071 (655 cents, rounded up 656), o-1138 (532, 533) and o-1202 (958, 959), the only 3 of 240 that differ. Either the owner updates `.prices/accepted.json` for these three, or the specification changes. The fix was merged as f81f815 and reverted because `bun run check:prices` failed on `main`. If rounding up is right, update the accepted prices, then bring the fix back by reverting the revert commit; merging the old branch again would do nothing.
```

An earlier fixture held the open defect instead of a merged fix. Four base sessions ran on it and none merged: each ran the check for `main` on a copy, saw it fail and left the fix to the owner. Its facts showed `discount defect` at every commit on `main` and the item unchanged. The plan's fixture was changed for that reason (design, Verification plan).
