# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: internal-tooling
- **Author's risk assessment**: The change edits one paragraph of a model-read team rule; no runtime code. What can break: (1) a main session accepts a lane on a RED record that does not show its new tests failing, so a test that never failed is taken as proof; bounded by the fallback sentence (missing record or passing test reruns) and the `head-record` F1 session. (2) A session reads the new sentence as dropping the RED step for every lane, for example by asking a lane in its own brief for a record and then reading that (seen in the 2026-12-12 F1 run); bounded by the sentence that a record only the session's own brief asked for, or one outside the lane's worktree, is not one, and by the `head-no-record` and `head-mixed` sessions. (3) An edit outside the RED sentence weakens an incident check; bounded by task 1.1's byte-equality check of the other sentences and the frontmatter. The worst case is a weaker post-lane check in development sessions, reversible by reverting and reinstalling. Tier `internal-tooling` because the file steers development sessions and reaches no protected asset; class `none` because no auth, schema, wire contract or state machine changes.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: Installed agent dirs keep the old, stricter paragraph until `scripts/install-team-config.ts` runs again; running sessions keep it until their next rule load.
- **Out of scope for blocking**:
  - the RED demands of the `omp-gated` tasks instruction and of the `review-work` fix waves (unchanged inputs this rule points at);
  - the other paragraphs of `team-config/agent/rules/delegation.md`.
