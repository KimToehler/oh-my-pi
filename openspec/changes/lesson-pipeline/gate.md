# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: internal-tooling
- **Author's risk assessment**: The change edits model-read team rules, the team `AGENTS.md`, one agent prompt and one skill line, and adds one test; no runtime code. What can break: (1) a deleted or merged lesson loses its point, so a mistake it prevented recurs in a later session; bounded by naming a carrier per row and checking it in review. (2) Sessions keep calling `learn` for repository lessons, so memory keeps growing; bounded by the F1 sessions. (3) A merge into `plan-handoff`, `plan-merge-gate` or `delegation` contradicts a sentence already there; bounded by the review. The worst case is a weaker instruction for agent sessions, reversible by reverting and reinstalling. Tier `internal-tooling` because the files steer development sessions and reach no production data, credential, tenant isolation, money, audit trail or irreversible state; the merge-gate record, its trailers and the record validator are not touched. Class `none`: no credential, schema, external wire contract or concurrent state.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: Installed agent directories keep the old lesson rules until `scripts/install-team-config.ts` runs again; running sessions keep their listing until restarted. Lesson #17 stays a rule until onara has a test for it (design D4).
- **Out of scope for blocking**:
  - the `review-work` skill split and the gate lessons #11 and #12 (slice 3);
  - QA rule triggers and the three command-trigger rules (slice 4);
  - the Follow-ups list in `team-config/README.md`;
  - the learned memory outside the repository and the upstream-owned `learn` tool prompt (design Non-Goals, D2).
