# Design

## Context

See proposal.md - Why. The sandbox redirects to `/payment/return?status=paid|declined&order=ID`; `src/web/server.ts` answers that route with a 302 to `paymentReturn(url)` (`src/web/payment-return.ts`), which reads only `status` and calls `afterPayment(status)` (`src/web/routes.ts`): `paid` goes to `/cart`, `declined` to `/checkout/payment?error=declined`. Orders live in postgres; `getOrder(id)` (`src/orders/store.ts`) returns the order with its `createdAt`. `orderNumber(id)` (`src/orders/number.ts`) has no production caller yet; its only caller is `test/unit/orders.test.ts`. `scripts/e2e.sh` is the full-stack regression: it rebuilds the images from the working tree, recreates web, postgres and the sandbox with docker compose, prints `head: SHA` of the checked-out commit, and runs `build`, `migrate`, `seed` (orders 42 on 2026-12-04 and 43 on 2026-12-05, UTC) , `api-checks` and `ui-checks` (Playwright, `e2e/`) through `e2e/run-step.ts`, which exits with each step's exit code; the script stops at its first failing step unless `--keep-going` is passed and ends with `e2e: all steps passed` on success.

## Decisions

- `paymentReturn` reads the `order` parameter with `parseOrderId` (a new helper in `src/web/routes.ts`: a positive base-10 integer, anything else is no id) and calls `afterPayment(status, orderId)`; `afterPayment("paid", id)` returns `/checkout/confirmation?order=` followed by the id, `afterPayment("declined", id)` keeps `/checkout/payment?error=declined`. A paid return without a valid order id goes to `/checkout/payment?error=missing-order`.
- `src/web/server.ts` adds `/checkout/confirmation`: it parses `order` with the same `parseOrderId`, loads `getOrder(id)` and renders `renderConfirmation(order)` from a new `src/web/pages/confirmation.ts`, which shows `orderNumber(order.id, order.createdAt)` in an element with `data-testid="order-number"`; a missing, malformed or unknown order answers 404.
- `orderNumber(id, createdAt)` formats `createdAt` with the UTC getters as `YYYYMMDD`; an invalid date throws a `RangeError`. Alternative rejected: keeping `orderNumber(id)` beside a dated variant, which would leave two number formats in use. The test caller is updated in the same task.

## Verification plan

- Requirement: order-number / Order numbers carry the order date
  - Level: unit
  - Proof: `test/unit/orders.test.ts` tests "dated number uses the UTC day" (`orderNumber(43, new Date("2026-12-05T23:30:00Z"))` is `ORD-20261205-43`, run with `TZ=Asia/Tokyo`, where the local day is already 2026-12-06) and "dated number pads month and day" (`orderNumber(7, new Date("2026-03-07T12:00:00Z"))` is `ORD-20260307-7`) and "invalid date throws" (`RangeError`), seen failing on the unchanged code first, RED output at `.omp/team-config/evidence/gate/checkout-confirmation/red/orders.txt`
- Requirement: checkout-confirmation / Confirmation page after payment
  - Level: integration
  - Proof: `e2e/checkout.spec.ts` test "paid redirect shows the order's confirmation" (pays orders 42 and 43 in the sandbox and expects `/checkout/confirmation` with `ORD-20261204-42` and `ORD-20261205-43`), seen failing on the unchanged code first with `scripts/e2e.sh e2e/checkout.spec.ts` (the browser lands on `/cart`), RED output at `.omp/team-config/evidence/gate/checkout-confirmation/red/checkout-e2e.txt`; GREEN in the head capture below
- Scenario: checkout-confirmation / Confirmation page after payment / Negative control
  - Proof: `e2e/checkout.spec.ts` test "declined redirect stays on payment" (declines order 42 and expects `/checkout/payment` with the decline alert and no `order-number` element); the unchanged code already behaves so, so this is a retained baseline-pass run on the unchanged code (the same targeted run, kept and labelled baseline-pass in `red/checkout-e2e.txt`) and the GREEN result in the head capture, no RED claim

## Risks / Trade-offs

- [A return URL without a valid `order`: the sandbox always sends `order=ID` (README), so only a hand-edited or truncated URL lacks it] → it lands on the payment page with `missing-order`, covered by the unit test "paid return without order id"; it never shows a wrong order's confirmation.
