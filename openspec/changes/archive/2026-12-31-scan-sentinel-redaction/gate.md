# Gate

- **Mandatory class**: auth-secrets-pii
- **Depth**: risky (the class is auth-secrets-pii)
- **Risk tier**: product
- **Author's risk assessment**: `cmdScan` reads the real dev credentials file and this change rewrites how it sets the values its output redaction uses. A mistake there would print a real username or password from a path into an agent transcript, where it cannot be removed, or would mix sentinels into the matching and change which evidence counts as clean. The change is a few lines in `cmdScan` and a branch of `redact` that only the scan reaches, reads no new secret and adds no output.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: A username directly beside a password or token, not a sentinel, stays readable after the replacement, as in every command today. The marker `[redacted]` can contain a configured sentinel such as `redacted`; the owner's request fixes the marker. A short or common sentinel hides parts of the fixed text of a diagnostic.
- **Out of scope for blocking**: the redaction and sweep of `flow` and the output of every command other than `scan`; errors printed before a configuration is loaded; credential values of the configured file when `--credentials` names another readable file; the timing problems of existing tests under load.
