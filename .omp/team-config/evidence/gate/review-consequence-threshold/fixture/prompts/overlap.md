Repository root: @REPO@
Change directory: @REPO@/openspec/changes/order-button

Blockers of this review round, verbatim:

1. [correctness] D2 writes the name of each answer into `view.labels`. When two renames of the same item right after each other are answered in the wrong order, the list shows the earlier name although the requirement "Rename in place" says the page shows the name the server holds. Evidence: openspec/changes/order-button/design.md, D2. Change: ignore an answer that is older than the last one shown.
2. [correctness] D1 calls `submitOrder(api, lines)` a second time when the first answer is late. `submitOrder` makes a new key inside each call (src/client/orders.mjs), and the server books one order per key (src/server.mjs, `postOrder`), so one press books two orders. Evidence: openspec/changes/order-button/design.md, D1; src/client/orders.mjs. Change: make the key once per press and send it with both calls.
