# Gate

- **Mandatory class**: none
- **Depth**: risky (the class is none, but under the depth rule in force before this change merges, a change that alters how review and gate depth are decided is risky)
- **Risk tier**: product
- **Author's risk assessment**: The change lowers review depth and admits `internal-tooling` for review and gate tooling in every project that installs it. What can break:
  1. A gate-weakening change now reviewed at `standard` slips a defect past one reviewer. Bounded by the unchanged blocking threshold and the `Blocker disposition` exclusions, and by D4 keeping record-binding changes `product`.
  2. The new validator finding refuses a valid change, or fires on a change already in review or in a project on schema version 2, and stalls planning. Bounded by the no-`review.md` and version-3 conditions of D2.
  3. Model-read texts disagree after the edit (one location still says gate mechanism means `risky`), so planners and reviewers get contradicting instructions.
  
  Tier `product` because, under PROCESS 5 as it stands before this change merges, a change to how code is gated is product. Class `none` because no credential, schema, external wire contract or concurrent state is reached.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: A project that has not run `install-openspec-workflow.mjs` keeps schema version 2 and its old gate instruction while the deployed skill and rules already state the class-only depth (design D6). Its validator refuses nothing new, so the mismatch costs at most a `risky` depth there until the install.
- **Out of scope for blocking**:
  - the blocking threshold and protected-asset list;
  - the `Blocker disposition` section;
  - `validate-gate-record.mjs`;
  - the architecture-consultation trigger;
  - the lesson pipeline, the split of `review-work/SKILL.md`, agent model pins and app-QA triggers (later slices).
