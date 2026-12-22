# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none: the change adds a refusal to two local gate scripts and changes ignore files and instruction text; record schema, trailers and ledger events stay as they are)
- **Risk tier**: product
- **Author's risk assessment**: A check that is too strict stops every gate in three repositories until it is fixed or rolled back. A check that is too loose lets raw captures back into the trees, in a public repository also session transcripts with private text. No data is deleted or converted, and a rollback is an install of the previous version.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: private text inside a small excerpt, and transcripts of tools other than omp under a listed extension, are not recognised (design, Non-Goals); a file committed and removed again before the snapshot stays in git history; a gate that is past its review at installation and holds unbound files that break the policy needs one more wave.
- **Out of scope for blocking**: evidence already on a default branch and git history (cleaned up separately on 2026-12-22, history kept by the user's decision); the `.gitignore` files of onara and weaver (edited there after the merge).
