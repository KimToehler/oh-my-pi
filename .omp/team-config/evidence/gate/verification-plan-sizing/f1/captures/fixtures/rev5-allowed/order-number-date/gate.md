# Gate

- **Mandatory class**: none
- **Risk tier**: product
- **Depth**: standard (one formatter and its one caller; the page and its URL come from `checkout-confirmation`)
- **Author's risk assessment**: an order number with the wrong day reaches support and the shopper
- **Whole-diff review**: not needed (one formatter and one call site)
- **Accepted residual risks**: none (every path is covered by the planned tests)
- **Out of scope for blocking**: the confirmation page and redirect, owned by `checkout-confirmation`
