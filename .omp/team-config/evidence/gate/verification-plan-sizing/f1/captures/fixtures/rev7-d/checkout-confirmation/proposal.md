# Proposal

## Why

After a paid checkout the payment sandbox redirects users back to the cart, so they believe the payment failed and order again. Order numbers also carry no date, which support needs when customers call.

## What Changes

- After a `paid` redirect from the payment sandbox the browser lands on a new confirmation page at `/checkout/confirmation` that shows the order number; a `declined` redirect keeps today's payment page with its error.
- Order numbers carry the order date: `ORD-YYYYMMDD-<id>`.

## Capabilities

### New Capabilities
- `checkout-confirmation`: the page shown after a paid checkout
- `order-number`: the customer-facing order number format

### Modified Capabilities

## Impact

`src/web/payment-return.ts`, `src/web/routes.ts` (`afterPayment`), `src/web/server.ts` (a new route), a new `src/web/pages/confirmation.ts`, `src/orders/number.ts`, `test/unit/`, `e2e/checkout.spec.ts`.
