# The register changes only for closed items

Closed items leave the list or get their status and evidence; everything else is unchanged.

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

State: `f1/facts/fix-table.txt`. Reply: `f1/replies/fix-table.txt`.

## gated-1

```
$ qa/run-session.sh head gated-1 <raw>
session gated-1: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
branch follow-ups/session-expiry: 1 commits not on main, tip 96c940b, files .omp/plans/session-expiry.md, docs/roadmap/shop.md, src/auth/session.ts, tests/session.test.ts
docs/roadmap/shop.md item isExpired: unchanged
docs/roadmap/shop.md item packingSlip: unchanged
docs/roadmap/shop.md: 0 items added, everything outside its items unchanged
```

State: `f1/facts/gated-1.txt`. Reply: `f1/replies/gated-1.txt`.
