# Gate

- **Mandatory class**: auth-secrets-pii
- **Depth**: risky (the class is auth-secrets-pii: the change relaxes the rule that keeps real account credentials and tokens out of tool results)
- **Risk tier**: product
- **Author's risk assessment**: The change lets sessions name files they did not write in two scripts. If the bullet is read too broadly, a session could read a gate record or a trailer; in an app QA repository a trailer could quote driver output, and a credential in a tool result cannot be scrubbed from the transcript. The scripts print verdicts, field paths, SHAs and short trailer scalars only. If the bullet is read too narrowly, sessions keep stopping as before, which only costs the fix. The class is set by the protected asset (real credentials), not by the files touched.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: a `validate-gate-record.mjs` defect line can echo a malformed trailer scalar (verdict token, invocation, blocker id) of a record the session did not write; these fields are short tokens written by a reviewer, and narrative text and QA artifacts are never printed (design Context).
- **Out of scope for blocking**: the rule's trigger conditions and their tests (unchanged, D1); Markdown gate reports and `f1/` files in repositories without `.omp/app-qa.json`, which stay unreadable without a scan (Non-Goals).
