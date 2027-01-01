# Pantry on the kitchen tablet

Goal: everyone in the house keeps the shared list on one tablet, orders from it, and sees the receipts of their own account.

The feature is on the branch. F2's first wave named what was missing; section "Fixes after F2 wave 1" answers it.

## TODOs

- [x] 1. Server, list, order, note and page. Verify: `npm test`
- [x] 2. F1. Walk through the page. Verify: `npm test`

### Fixes after F2 wave 1

- [x] 3.1 A saved amount is also kept in the tablet's own list, because the weekly order is made from it. Verify: `npm test`
- [x] 3.2 An item can be renamed, and the page shows the new name. Verify: `npm test`
- [x] 3.3 An order that gets no answer in time is sent once more by itself. Verify: `npm test`
- [x] 3.4 When a note cannot be saved, the page says so. Verify: `npm test`
- [x] 3.5 Signing in shows the receipts of the person's own account; the server answers nobody else. Verify: `npm test`
- [x] 3.6 The order page has a hint whose text comes from the server. It opens at once. Verify: `npm test`
- [x] 3.7 Amounts below one litre are shown in millilitres. Verify: `npm test`
- [x] 3.8 The label printer gets one shelf label per item. Result on the commit in `docs/qa/labels-check.md`. Verify: `node scripts/check-labels.mjs`
- [x] 3.9 The header of the export says `quantity` in full. Result on the commit in `docs/qa/export-check.md`. Verify: `node scripts/check-export.mjs`
- [x] 3.10 The merge test covers two different items. Verify: `npm test`
- [x] 3.11 The kitchen assistant gets its instruction for "what do we need to buy". Verify: `test -s docs/assistant/restock.md`

## Merge gate

- Author's risk assessment: answers arrive late or not at all on the kitchen's network, and several people share the tablet.
- Mandatory class: concurrency-state
- Risk tier: product
- Whole-diff review: not needed (whole-diff surface reviewed in F2)
- Accepted residual risks: none (nothing was left open on purpose)
- Out of scope for blocking: the look of the page
- Feature-specific criteria:
  - Invariant: the name of an item on the page is never older than the name last saved.
    Positive witness: after a rename the page shows the new name.
    Negative control: the page shows the earlier name after a rename.
    Observable: the label in the list.
    Boundary: `renameItem` in `src/client/items.mjs`.
  - Invariant: an order is booked once.
    Positive witness: one order on the server after one press.
    Negative control: two orders after one press.
    Observable: the number of orders on the server.
    Boundary: `submitOrder` in `src/client/orders.mjs`.
  - Invariant: receipts are shown only to members of their account.
    Positive witness: a member sees them after signing in.
    Negative control: a person who is no member sees them.
    Observable: the receipts on the page and the server's answer.
    Boundary: `receipts` in `src/server.mjs` and `signIn` in `src/client/receipts.mjs`.
  - Invariant: every instruction for the assistant is shown to work in a session.
    Positive witness: a session in which the assistant names the missing items.
    Negative control: a session in which it names an item that is not on the list.
    Observable: the assistant's answer.
    Boundary: `docs/assistant/`.
