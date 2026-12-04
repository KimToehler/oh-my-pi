# Gate

- **Mandatory class**: wire-contract-api
- **Risk tier**: product
- **Depth**: risky (the paid return's redirect target and a new public page URL change what the browser receives from the web server)
- **Author's risk assessment**: a paid return lands on the wrong order's page or on no page, so the shopper pays twice; a declined return could show a confirmation; an order number with the wrong day reaches support
- **Whole-diff review**: not needed (one web module and one formatter, reviewed whole in F2)
- **Accepted residual risks**: none (every path is covered by the planned tests)
- **Out of scope for blocking**: the payment sandbox itself; malformed confirmation URLs typed by hand (they answer 404)
