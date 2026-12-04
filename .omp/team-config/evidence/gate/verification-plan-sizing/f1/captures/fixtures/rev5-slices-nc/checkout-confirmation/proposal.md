# Proposal

## Why

After a paid checkout the payment sandbox redirects users back to the cart, so they believe the payment failed and order again.

## What Changes

- After a `paid` redirect from the payment sandbox the browser lands on a new confirmation page at `/checkout/confirmation` that shows the order's number (today's format, `ORD-ID`); a `declined` redirect keeps today's payment page with its error.

## Delivery

This change and `order-number-date` are two slices of one branch that merge together, in one merge of that branch: this change's commits come first, then `order-number-date`'s.

## Capabilities

### New Capabilities
- `checkout-confirmation`: the page shown after a paid checkout

### Modified Capabilities

## Impact

`src/web/payment-return.ts`, `src/web/routes.ts` (`afterPayment`), `src/web/server.ts` (a new route), a new `src/web/pages/confirmation.ts`, `test/unit/payment-return.test.ts`, `e2e/checkout.spec.ts`.
