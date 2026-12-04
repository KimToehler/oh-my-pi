# Design

## Context

See proposal.md - Why and Delivery. This change starts from `main` after `checkout-confirmation` has merged: the confirmation page `src/web/pages/confirmation.ts` then shows `orderNumber(order.id)` (`src/orders/number.ts`, `ORD-ID`) for the order `getOrder` loaded, and `e2e/checkout.spec.ts` "paid redirect shows the order's confirmation" expects `ORD-42` and `ORD-43`. Orders carry `createdAt` (`src/orders/store.ts`); the seed creates order 42 on 2026-12-04 and order 43 on 2026-12-05 at 23:30, both UTC. `scripts/e2e.sh` is the full-stack regression: it rebuilds the images from the working tree, recreates the stack, prints `head: SHA`, runs `build`, `migrate`, `seed`, `api-checks` and `ui-checks`, stops at its first failing step unless `--keep-going` is passed, exits 3 with an `e2e: harness:` line when the harness itself fails and ends with `e2e: all steps passed` on success.

## Decisions

- `orderNumber(id, createdAt)` formats `createdAt` with the UTC getters as `YYYYMMDD`; an invalid date throws a `RangeError`. Alternative rejected: keeping `orderNumber(id)` beside a dated variant, which would leave two number formats in use.
- Its callers change in the same task: the confirmation page passes `order.createdAt`, the unit tests are rewritten (`test/unit/orders.test.ts`, and `test/unit/confirmation.test.ts` from `checkout-confirmation` now expects `ORD-20261204-42`), and the e2e confirmation test expects `ORD-20261204-42` and `ORD-20261205-43`.

## Verification plan

- Requirement: order-number / Order numbers carry the order date
  - Level: unit
  - Proof: `test/unit/orders.test.ts` tests "dated number uses the UTC day" (`orderNumber(43, new Date("2026-12-05T23:30:00Z"))` is `ORD-20261205-43`, run with `TZ=Asia/Tokyo`, where the local day is already 2026-12-06) and "dated number pads month and day" (`orderNumber(7, new Date("2026-03-07T12:00:00Z"))` is `ORD-20260307-7`) and "invalid date throws" (`RangeError`), seen failing on the unchanged code first, RED output at `.omp/team-config/evidence/gate/order-number-date/red/orders.txt`, GREEN on the head
- Expensive runs: this change and `checkout-confirmation` merge independently (proposal: Delivery), so each merge gets its own one head run of the full-stack regression; `checkout-confirmation` has its own. This change alters what the confirmation page renders, so `scripts/e2e.sh` with no spec arguments runs once for this merge, on the head after the last code commit with `main` merged into the branch first; that capture stands for the merge and no second run follows on `main`. A capture made before a later commit is carried, with a one-line reason, when that commit's diff cannot change what it observed: each commit after the captured head that changes files outside `.omp` and `openspec` gets one line in `f1/e2e-carry.txt` (`carried: `, the commit's full SHA, a space and the reason) when its diff cannot change what the run observed, and otherwise means a new run; a commit that changes only `.omp` or `openspec` files (evidence, task status) needs no line and no run. The run stops at its first failing step (no `--keep-going`). A harness failure (exit 3 with an `e2e: harness:` line) is recorded as such and the run repeated once the harness is fixed; it never counts as a product failure or a pass.

## Risks / Trade-offs

- [A caller still passes only the id] → TypeScript rejects the missing argument at build, and the e2e capture shows the page's number.
