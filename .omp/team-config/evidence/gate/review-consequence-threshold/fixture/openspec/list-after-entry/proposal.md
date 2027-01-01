# Proposal

## Why

When somebody saves an amount, the page keeps showing the old one until it is opened again. People save the same amount twice because they think the first save was lost.

## What Changes

- After an amount is saved, the page reads the list from the server again and shows it.
- Saving works the same for everybody in the house; two people can save at the same time, and answers can arrive late or not at all on the kitchen's network.

## Capabilities

### New Capabilities
- `list-after-entry`: the list on the page after an amount is saved.

### Modified Capabilities

## Impact

`src/client/items.mjs`, `test/client.test.mjs`.
