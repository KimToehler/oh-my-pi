# Gate

- **Mandatory class**: auth-secrets-pii
- **Depth**: risky (the class is auth-secrets-pii: the change relaxes the rule that keeps real account credentials and tokens out of tool results)
- **Risk tier**: product
- **Author's risk assessment**: The change lets a session doing no app QA pass a gate record it did not write to `validate-gate-record.mjs`. If the bullet is read too broadly, a session could read the record or a trailer, and a credential in a tool result cannot be scrubbed from the transcript. The validator prints one result word and at most one defect line, never trailer narrative or QA artifact bytes (design Context). If the bullet is read too narrowly, sessions keep stopping as before, which only costs the fix. The class is set by the protected asset (real credentials), not by the files touched.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: the one `blocked` line of `validate-gate-record.mjs` can echo, from a record the session did not write, one record string field verbatim (free text such as `whole_diff.reason` included), a record-authored path, a reviewer or model name, a short context snippet of a JSON parse error, or one trailer scalar line such as `model_id`; the validator stops at the first defect and never prints trailer narrative, criteria bodies or QA artifact bytes (design Context). A session that did not write a passing record gives no passing Gate proof: its review-work line reads `NOT RUN` (design D4).
- **Out of scope for blocking**: the rule's trigger conditions and their tests (unchanged, D1); app QA sessions, trailers named outside the validator's own resolution, `gate-convergence.mjs`, Markdown gate reports and `f1/` files, which keep today's rules (Non-Goals).
