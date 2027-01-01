# Proposal

## Why

People cannot tell from the order page whether their order went out, and they cannot give an item another name there.

## What Changes

- The order page gets an Order button. When no answer comes within five seconds, the page sends the order again by itself.
- The order page lets people rename an item in place.

## Capabilities

### New Capabilities
- `order-page`: the order button and the rename field of the order page.

### Modified Capabilities

## Impact

`src/client/orders.mjs`, `src/client/items.mjs`, `test/order-page.test.mjs`.
