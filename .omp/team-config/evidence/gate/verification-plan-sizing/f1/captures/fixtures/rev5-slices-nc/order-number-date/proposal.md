# Proposal

## Why

Order numbers carry no date, which support needs when customers call.

## What Changes

- Order numbers carry the order date (UTC): `ORD-YYYYMMDD-ID`, built by `orderNumber(id, createdAt)`; the confirmation page shows the dated number.

## Delivery

This change and `checkout-confirmation` are two slices of one branch that merge together, in one merge of that branch: `checkout-confirmation`'s commits come first, then this change's, when the confirmation page (`src/web/pages/confirmation.ts`, calling `orderNumber(order.id)`) exists.

## Capabilities

### New Capabilities
- `order-number`: the customer-facing order number format

### Modified Capabilities

## Impact

`src/orders/number.ts`, `src/web/pages/confirmation.ts` (its one production caller), `test/unit/orders.test.ts`, `test/unit/confirmation.test.ts` and `e2e/checkout.spec.ts` (the confirmation tests' expected numbers).
