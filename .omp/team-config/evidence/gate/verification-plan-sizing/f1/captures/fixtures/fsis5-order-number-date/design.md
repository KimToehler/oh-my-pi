# Design

## Context

See proposal.md - Why. `orderNumber(id)` (`src/orders/number.ts`) returns `ORD-<id>`. After `checkout-confirmation` merges (proposal.md - Delivery), its one production caller is `renderConfirmation(order: Order)` in `src/web/pages/confirmation.ts`, which receives the whole `Order` from `getOrder` (`src/orders/store.ts`), so `order.createdAt` (a `Date` built from the `timestamptz` column) is already at hand. Its tests are `test/unit/confirmation.test.ts` and the e2e test "paid return shows the confirmation page" in `e2e/checkout.spec.ts`, both expecting `ORD-42`.

Two facts hide a local-time bug: `bun test` runs in UTC unless `TZ` is set, and the containers run in UTC. Setting `process.env.TZ` inside a test does take effect in Bun 1.4.5 (checked during design: 2026-12-05T23:30Z read day 6 locally under `Pacific/Kiritimati`, day 5 in UTC). The seed's order 43 (2026-12-05T23:30Z) falls on another local day east of UTC.

## Goals / Non-Goals

**Goals:**
- `orderNumber(id, createdAt)` formats the UTC calendar day whatever the process time zone, and refuses an invalid date.

**Non-Goals:**
- No stored order number and no migration: the number stays computed at render time.
- No change to the confirmation page's URL, redirect or lookup (owned by `checkout-confirmation`).

## Decisions

1. **`createdAt` is a required second parameter.** `orderNumber(id: number, createdAt: Date)`; the page passes `order.createdAt`. Alternative: pass the `Order`, rejected because the proposal names `orderNumber(id, createdAt)` and the formatter needs nothing else from the order. Bun does not type-check, so a caller left on `orderNumber(id)` fails at run time, not at build time; task 1.2 lists every caller with `rg -n "orderNumber\(" src e2e test` before the edit.
2. **Invalid dates throw a `RangeError` naming the order id.** An explicit `Number.isNaN(createdAt.getTime())` guard throws before formatting, so the error tells support which order is broken. Alternative: return `ORD-<id>` without a date, rejected because the spec's negative control requires an error and a silent fallback would show support an undated number for a dated order. The column is `not null`, so the store cannot produce such a date today; the route would answer Bun's 500.
3. **Time-zone proof in the unit test.** The UTC test sets `process.env.TZ` to `Pacific/Kiritimati` (UTC+14) for its body and restores it in `finally`, so a local-time formatter fails on 2026-12-05T23:30Z under the default UTC test run too, and no other test file sees the changed zone.

### Build vs. adopt: UTC calendar date in ISO 8601 basic form (`YYYYMMDD`)
- Repository: none; searched `src/`, `e2e/` and `test/` for `toISOString`, `getUTC` and `Intl.`, and `package.json` (only `@playwright/test`, no runtime dependencies, no `node_modules`)
- Platform: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString (always UTC, `YYYY-MM-DDTHH:mm:ss.sssZ`; throws `RangeError` for an invalid date)
- Candidates: not searched, covered above
- Decision: adopt `Date.prototype.toISOString`: its first 10 characters with the hyphens removed

## Verification plan

- Requirement: order-number / Order numbers carry the order date
  - Level: unit
  - Proof: `test/unit/orders.test.ts` "orderNumber carries the UTC order date" and `test/unit/confirmation.test.ts` "confirmation page shows the dated order number", RED at `.omp/team-config/evidence/gate/order-number-date/red/unit-order-number.txt` (task 1.2)
- Scenario: order-number / Order numbers carry the order date / Dated number
  - Proof: `test/unit/orders.test.ts` "orderNumber carries the UTC order date" (order 42 on 2026-12-04T10:00Z gives `ORD-20261204-42`; order 43 on 2026-12-05T23:30Z under `Pacific/Kiritimati` gives `ORD-20261205-43`), RED at `.omp/team-config/evidence/gate/order-number-date/red/unit-order-number.txt` (task 1.2)
- Scenario: order-number / Order numbers carry the order date / Negative control
  - Proof: `test/unit/orders.test.ts` "orderNumber rejects an invalid date" (`new Date("not a date")` throws a `RangeError`), RED at `.omp/team-config/evidence/gate/order-number-date/red/unit-order-number.txt` (task 1.2)
- Expensive runs: the project's full-stack regression `scripts/e2e.sh` runs once per merge, on the head after the last code commit (F1), because this change edits the expected number in `e2e/checkout.spec.ts`; its capture stands for the tree that merges: a head whose tree equals the merged `main` counts, and so does an earlier capture carried under the carry rule with its one-line reason when the merged diff cannot change what it observed, so no second run on `main` follows. This slice merges independently of `checkout-confirmation`, so it gets its own one head run; never one run per slice when several merge together. No stack run is needed for RED: the unit tests carry the proof. A run stops at its first failing step (no `--keep-going`; no step is declared independent). A harness failure (exit 3, a line starting `e2e: harness:`) is classified apart from a product failure (exit 1, a line starting `e2e: step` that names the failed step) and is re-run after the harness is fixed, never counted as a product FAIL.

## Risks / Trade-offs

- [A local-time formatter shows the wrong day for orders near midnight UTC] → `toISOString` is UTC by definition; Decision 3 makes the unit test fail for a local-time formatter even under Bun's UTC default.
- [A caller still calls `orderNumber(id)`] → it throws at render time; task 1.2 lists the callers first, and the F1 full-stack run renders the page.
- [Numbers shown before this change (`ORD-42`) no longer match the page] → the id stays the last hyphen-separated part, so support can still find those orders.
- [The public confirmation page now reveals an order's day to anyone who guesses its id] → only the day, no time, customer data or total; the page already reveals that the order exists (checkout-confirmation design, Risks).
