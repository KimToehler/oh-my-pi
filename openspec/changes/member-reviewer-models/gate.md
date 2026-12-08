# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: product
- **Author's risk assessment**: The change decides which plan-review, consultation and F2 dispatches count, for every member and every gated change. What can break:
  1. **A check too loose.** A verdict from a model other than the member's resolved pin counts: a role resolved through a default the member never set, an override ignored in favour of the definition, a lost F2 effort or trailer check, or a `--consultation-report` that accepts a turn off the resolved pin.
  2. **A check too strict.** A member whose configuration does name a model gets stops or refused attempts: a resolver that misreads `omp config get`, a role chain, or a level suffix.
  3. **Disagreement.** The review instruction, the F2 skill text and the validator disagree on the pin, so one gate counts what another refuses.

  Severity is a blocked or a falsely passed merge gate. It is recoverable by revert and touches no data, credential or tenant boundary.

  Tier `product`: the change alters what `validate-openspec-change.mjs --consultation-report` accepts and what the F2 gate counts, for every member's merges. It also adds exports to `model-name.mjs`, which `validate-gate-record.mjs` imports, although it leaves the imported function unchanged.

  Class `none`: provider authentication is unchanged, no persisted schema or external wire contract changes, and the resolver reads configuration without concurrent state.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**:
  1. **Settings the resolver cannot see.** A session started with a `--config` overlay or a project-level agent definition (`.omp/agents/`) can run on a model the resolver does not see. The dispatch then fails its check and does not count. This fails closed, at the cost of a retry and an ask.
  2. **Duplicated vendor table.** `MODEL_VENDORS` exists in both `validate-gate-record.mjs` and `model-name.mjs` until a later change lets the record validator import it; the user ruled out changing it here. The plan-review label is a warning only, and F2's binding label still comes from the unchanged validator.
  3. **Reviewer on the author's own model.** A member can pin a reviewer to the author's own model. The user decided this gets a warning, not a block.
  4. **Model-applied checks.** The pre-dispatch admission and the warning entries are instruction-only and model-applied. F1 exercises them in real sessions, but no command enforces them.
  5. **Author provenance.** The plan-review author set holds the models of the session that created the change folder (its `openspec new change` result) and of its subagents. Edits from another session after that are not in the set, so a warning for such an editor's model can be missing. A review in a session that did not create the folder, even one that rewrote its files, labels every dispatch `unprovable`, which is listed as a warning.
- **Out of scope for blocking**:
  - `validate-gate-record.mjs`, its `model_id` against `resolution.model` comparison and its independence labels;
  - deploy-time verification that a configured pin reaches an available model (Slice 0b);
  - the F2 fix-delta `plan-reviewer` without a model check (existing README follow-up);
  - the `measurement-*` experiment agents and the generic `oracle` agent;
  - runtime model resolution (`resolveAgentModelSelection`, `resolveConfiguredRolePattern`);
  - the seed's pins and members' existing `config.yml` files.
