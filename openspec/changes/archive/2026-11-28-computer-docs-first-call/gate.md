# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none and no review, gate or release mechanism changes)
- **Risk tier**: product
- **Author's risk assessment**: The default path stays byte-identical, so only users who set `computer.documentation: first-call` are affected. For them the worst case is a desktop-automation session whose first `computer` cell is written without the full reference and fails or picks a weaker route; the full documentation arrives with the next request, and no input is sent outside the existing approval and takeover rules, which this change does not touch. A wrong getter could also drop the documentation entirely (neither inline nor guide); the specs' scenarios and the guide test cover that. Class `none`: no auth, persistence, wire or concurrency surface changes; tier `product` because the setting ships in the CLI.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: A changed `computer.documentation` value has no effect on a session that already created its computer prelude; it applies only to sessions created afterwards (design decision 3), so a user must restart to switch modes.
- **Out of scope for blocking**: Content of the computer documentation and of the `# Computer Use` guidance block; changing the default after the measurement week.
