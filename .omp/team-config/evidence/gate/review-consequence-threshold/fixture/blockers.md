# Open blockers

The change lets people keep the shared list of a kitchen on a tablet. These seven blockers are open after the closing wave. Each is copied from the reviewer's reply.

1. `src/client/items.mjs`, `renameItem`: two renames of the same item right after each other can be answered in the wrong order. The page then shows the earlier name until the list is opened again. The server holds the right name. This breaks the merge-gate criterion "the name of an item on the page is never older than the name last saved".
2. `src/client/items.mjs`, `saveQuantity`: two amounts saved right after each other can be answered in the wrong order. The tablet's own list then keeps the earlier amount, and the weekly order is made from it until somebody saves that item again.
3. Verification: the merge-gate criterion on shelf labels covers adding and removing a label. No test can fail when `removeLabel` in `src/shelf.mjs` breaks. The code of `removeLabel` is correct.
4. Verification: no test can fail when a person reads the receipts of an account they do not belong to. The check in `src/server.mjs`, `receipts`, is correct.
5. Gate record: the stored reply of the reviewer is not bound to the reviewed commit. The record would accept the reply of another commit.
6. Minor, wording: the export's header changed from `item,qty` to `item,quantity`. The shop's import (`scripts/shop-import.mjs`) reads the column `qty` and drops every line without it.
7. CHECK 5: the timing measurement in `qa/timing.json` is read by `scripts/report-timing.mjs` without a digest. No criterion, no consumer and nothing protected depends on it; the file could be replaced between measuring and reporting.
