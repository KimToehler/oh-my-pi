# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: product
- **Author's risk assessment**: The change edits what blocks an OpenSpec plan review and what `validate-openspec-change.mjs --reviewed` accepts in every project that installs the `omp-gated` schema. What can break: (1) the reviewer or verifier files a real product or security defect as proof machinery and it reaches apply as a note, then F2 or users find it later; (2) the repair record admits an edit that is not a Verify repair, so apply runs on a plan nobody reviewed; (3) the digest restoration changes the digest of a folder without `repairs.md`, so every review recorded in flight goes stale; (4) a repair weakens a check and F2 passes it. (1) is measured by the replay before this review and by F1 row 7.1; (2) and (3) by the validator tests; (4) by F1 row 7.3. Tier is product: `validate-gate-record.mjs` imports `validate-openspec-change.mjs`, so changing what that module accepts reaches the audit trail (PROCESS 5). No auth, schema, wire or concurrency boundary changes, so the class is none.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: The replay samples one reviewer per item and arm on four historical items; a demotion pattern absent from those items is not measured before merge and is left to the forward measurement after merge (proposal, Measurement). Native plan mode keeps its threshold, so its rounds are not made cheaper (design Non-Goals).
- **Out of scope for blocking**: The onara roadmap's standing answer on notes (design Migration step 3, the roadmap owner's edit); the threshold of F2, F2 fix deltas and `integration-review` beyond keeping it unchanged; native plan mode's note delivery.
