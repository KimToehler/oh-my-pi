# Gate

- **Mandatory class**: auth-secrets-pii
- **Depth**: risky (the class is auth-secrets-pii)
- **Risk tier**: product
- **Author's risk assessment**: A wrong digest misleads members about stale issues; a failed run leaves last week's digest. The delivered workflow scopes and uses a credential: the run's built-in token with `contents: write` pushes unreviewed commits to the fork's unprotected `main`, so a defect in the commit step could push something other than the digest; D2 commits only `docs/issue-digest.md`. No personal token exists.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: none (the digest is informational and regenerated weekly)
- **Out of scope for blocking**: issues of other repositories (the digest covers the fork only)
