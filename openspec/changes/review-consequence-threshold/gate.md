# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: product
- **Author's risk assessment**: The change edits what blocks a merge in every project that uses the team's merge gate, so a wrong text lets real defects through everywhere. What can break: (1) a reviewer files lasting harm as a passing display error, and it merges; (2) a weakened check passes as a proof repair without review; (3) a missing test is noted and never written; (4) a re-review overlooks an unresolved blocker because it reads less. (1) is measured by the replay with planted defects, passing disclosure and a passing focus trap included, and by F1 row `harm`, (2) by rows `proof-cases` and `repair`, (3) by row `after-pass`, (4) by row `re-review`. Class `none`: only instruction text changes; no credential, schema, wire contract or shared state is touched, and the record and ledger validators keep their code. Tier `product`, because the text decides what the gate admits.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: The replay runs each cell once (a missed target twice more), on five stored deltas of one interface project and one planted delta; a demotion pattern absent from those six items is not measured before the merge. A feature that is broken while its code reads as right, its test is missing and F1 does not exercise it can merge, and shows when the test is written directly after.
- **Out of scope for blocking**: The threshold of native plan mode; the choice of the fix-delta reviewer model; the Onara roadmap's rule on reviewer thresholds, which its owner edits; absolute display promises in existing specs of other repositories.
