# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: internal-tooling
- **Author's risk assessment**: The change rewrites one frontmatter `description` line of the team's context-review agent skill. Worst case is wording that still reads as a monthly schedule, or a description that no longer matches the requests that should load the skill, so members run the review too often or miss it after AGENTS.md growth; that costs session time and context tokens, nothing more. A malformed frontmatter line could stop the skill from loading at all, which the Verify grep on `^description:` and F1's fresh session would show. The skill is dev tooling used inside agent sessions and reaches no production data, real credentials, tenant isolation, money, audit history or irreversible state, so the tier is `internal-tooling`; no auth, schema, externally supported contract or state machine changes, so the class is `none`.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: none (the only behaviour is the description wording, which the requirement and task 1.1's Verify pin directly)
- **Out of scope for blocking**: none (the change is a single description line; there is no adjacent surface whose findings could be deferred)
