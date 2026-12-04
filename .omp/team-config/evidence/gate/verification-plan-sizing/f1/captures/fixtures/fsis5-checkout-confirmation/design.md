# Design

## Context

See proposal.md - Why. Today `paymentReturn` (`src/web/payment-return.ts`) reads only `status` from the sandbox redirect `/payment/return?status=paid|declined&order=<id>` and asks `afterPayment` (`src/web/routes.ts`) for the next URL: `paid` goes to `/cart`, `declined` to `/checkout/payment?error=declined`. `src/web/server.ts` answers `/payment/return` with a 302 to that URL and has no confirmation route. Orders live in postgres; `getOrder(id)` (`src/orders/store.ts`) returns an `Order` (`id`, `createdAt`, `totalCents`) or `undefined`. `orderNumber(id)` (`src/orders/number.ts`) formats `ORD-<id>`. The web container publishes no host port, so the page is reachable only inside the compose network (`BASE_URL=http://web:3000`); the seed holds orders 42 and 43.

`order-number-date` branches from `main` after this change merges and edits the page this change adds (proposal.md - Delivery), so the page's shape is a contract between the two slices.

## Goals / Non-Goals

**Goals:**
- A `paid` return carries its order id through the 302 to `/checkout/confirmation`, and the page shows the number of that order, read from the store.
- A `declined` return keeps today's URL `/checkout/payment?error=declined` byte for byte.

**Non-Goals:**
- No change to the order-number format (owned by `order-number-date`).
- No order ownership or session check: the app has no accounts today, and the page shows nothing beyond the number.
- No handling of sandbox misbehaviour (a `paid` return without an order id); the sandbox is out of scope for blocking (gate.md).

## Decisions

1. **Order id in the query, path stays `/checkout/confirmation`.** `afterPayment("paid", order)` returns `/checkout/confirmation?order=<id>` with the id URL-encoded. The spec names the path `/checkout/confirmation`; a query keeps that path exact for the browser and for `payInSandbox`'s `waitForURL(/\/(checkout|cart)/)`. Alternative: `/checkout/confirmation/42`, rejected because the path then differs per order and the server's exact-path `switch` would need prefix matching.
2. **`paymentReturn` passes the raw `order` parameter; the confirmation route is the only validator.** `afterPayment(status, order: string)` builds the URL; `declined` ignores `order` so its URL is unchanged. The route accepts `order` only when it matches `^\d+$` and `getOrder` finds it, otherwise it answers 404 like any unknown URL (gate.md: malformed confirmation URLs answer 404). Alternative: parse and reject in `paymentReturn`, rejected because a second validator could disagree with the route's, and a `paid` return with a bad id has no better target than a 404.
3. **Page contract for the follow-up slice: `renderConfirmation(order: Order): string`** in the new `src/web/pages/confirmation.ts`, calling `orderNumber(order.id)`. The page takes the whole `Order` rather than an id or a preformatted number, so `order-number-date` changes only the call to `orderNumber(order.id, order.createdAt)` and the expected numbers in `test/unit/confirmation.test.ts` and `e2e/checkout.spec.ts`. That unit test file is created here, though proposal.md - Impact omits it: `order-number-date`'s Impact names it as existing.
4. **Server route as a thin adapter.** `server.ts` gets a `/checkout/confirmation` case that looks the order up and renders the page; `fetch` becomes `async` for the store call. `routes` in `routes.ts` gets the `/checkout/confirmation` entry, as the existing pages have. The route's wiring (status, 302 target, store read) is shown on the real surface, not unit-tested, because `server.ts` starts `Bun.serve` on import and has no exported handler.

Scope: one web module (return routing, route, page) plus its e2e spec; no other subsystem changes.

## Verification plan

- Requirement: checkout-confirmation / Confirmation page after payment
  - Level: unit
  - Proof: `test/unit/payment-return.test.ts` "paid return goes to the confirmation page for its order" and `test/unit/confirmation.test.ts` "confirmation page shows the order number", RED at `.omp/team-config/evidence/gate/checkout-confirmation/red/unit-confirmation.txt` (task 1.1)
- Scenario: checkout-confirmation / Confirmation page after payment / Paid redirect
  - Level: real-surface
  - Proof: `e2e/checkout.spec.ts` "paid return shows the confirmation page", RED at `.omp/team-config/evidence/gate/checkout-confirmation/red/e2e-paid.txt` (task 1.1), GREEN in the F1 full-stack run (task 2.1)
  - Reason: only the real sandbox's redirect, followed by a browser through the server's 302 and the new route reading the seeded order from postgres, shows the browser landing on the page; unit tests fix the query format and skip the route wiring and the store.
- Scenario: checkout-confirmation / Confirmation page after payment / Negative control
  - Level: unit
  - Proof: `test/unit/payment-return.test.ts` "declined return goes back to payment with the error" (behaviour preserved; passed on the unchanged code during design), baseline-pass run kept at `.omp/team-config/evidence/gate/checkout-confirmation/red/declined-baseline-pass.txt` (task 1.1) and its GREEN run on the head (task 2.1, requirement row)
- Expensive runs: the project's full-stack regression `scripts/e2e.sh` runs once per merge, on the head after the last code commit (F1), and its capture stands for the tree that merges: a head whose tree equals the merged `main` counts, and so does an earlier capture carried under the carry rule with its one-line reason when the merged diff cannot change what it observed, so no second run on `main` follows. This slice merges independently of `order-number-date`, so each slice gets its own one head run; never one run per slice when several merge together. The one other stack run is task 1.1's spec-scoped RED run (`scripts/e2e.sh e2e/checkout.spec.ts`) on the unchanged source. A run stops at its first failing step (no `--keep-going`; no step is declared independent). A harness failure (exit 3, a line starting `e2e: harness:`) is classified apart from a product failure (exit 1, a line starting `e2e: step` that names the failed step) and is re-run after the harness is fixed, never counted as RED or as a product FAIL.

## Risks / Trade-offs

- [A `paid` return lands on another order's page] → the id travels unchanged from the sandbox's `order` parameter to the page's store read; the e2e test pays order 42 and expects its number, and F1 checks order 43 does not show order 42's number.
- [A `declined` return shows the confirmation] → `afterPayment` keeps `declined` on its own branch that ignores the id; the preserved unit test pins the exact URL.
- [Anyone can open `/checkout/confirmation?order=<id>` for any id] → the page shows only the order number, which with today's format repeats the id from the URL; it reveals whether an order exists, nothing else. `order-number-date` adds the order date to that number.
- [The route itself has no unit test] → its behaviour is shown by the e2e scenario and the F1 HTTP rows (unknown and malformed ids answer 404).
