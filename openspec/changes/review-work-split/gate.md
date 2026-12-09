# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: internal-tooling
- **Author's risk assessment**: The change moves model-read gate instructions into reference files, deletes two lesson rules, rewrites the references into the skill and adds one test; the only script changes are a comment and the path added to one printed hint. What can break: (1) a gate session acts on the core without reading a phase's reference file and skips a step, so a merge gate runs weaker than specified; bounded by the phase map, the stop lines and F1 row `req-phase-reads`. (2) Moving or deduplicating drops or alters an instruction; bounded by the preservation check against the merge base. (3) A reference left pointing at a heading or step that moved; bounded by the reference test. (4) Planning sessions lose the gate pitfalls the rules listed; bounded by the `openspec-change-artifacts` rule, the `openspec` skill's pointer and the two schema pointer lines. The worst case is a weaker gate or planning instruction for development sessions until the next fix, reversible by reverting and reinstalling. Tier `internal-tooling` because the files steer development, CI and proof sessions and reach no protected asset; class `none` because no auth, schema, wire contract or concurrent state changes.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: Installed agent directories keep the single-file skill and the two lesson rules, without the `openspec-change-artifacts` rule, until `scripts/install-team-config.ts` runs again, and projects with a copied `omp-gated` schema keep the old references until `install-openspec-workflow.mjs` runs there; running sessions keep their skill text and rule listing until restarted. The reference test misses a reference to a review-work phase number whose sentence does not say `review-work` (design Risks). Whether a session follows a pointer or a map row is model behaviour: F1's three runs per session row bound it, they do not exclude a later session skipping it. The carried lane item asks for a lane check before editing, not a stop (design Risks).
- **Out of scope for blocking**:
  - any change to what the gate requires (steps, thresholds, briefs, record fields, script behaviour);
  - QA rule triggers (slice 4);
  - the content of the `team-config/README.md` Follow-ups list beyond the four `path:line` pointers (design D6);
  - main specs that name a review-work section by skill and heading (design Non-Goals).
