# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: internal-tooling
- **Author's risk assessment**: The change edits the model-read text of review-work's F2 fix-delta step and the README paragraph describing it. What can break:
  1. **A check too loose or skipped.** An orchestrator that misreads or skips the new bullets still writes a substituted model's verdict to `verdict.json`, and `GC delta` records it. This is today's behaviour, so the change cannot make it worse.
  2. **A check too strict.** A dispatch that ran on the pin is refused, for example from a misread effort or model name. Its delta review then stops after one retry with the models named, and the gate stays `NOT READY`. The member can re-run the step, or fix the pin.
  3. **Collateral text damage.** An edit that alters Phase 3, the delta brief or steps 5a, 5c and 5d changes other gate behaviour; task 1.1's Verify byte-compares Phase 3 and the brief with `main`, and F1's regression row runs a REJECT and re-review through the changed step.

  Severity is a wrongly stopped or wrongly passed fix-delta review in a team member's own gate, recoverable by revert and redeploy. Tier `internal-tooling`: review tooling for the team's own repositories. The added commands (`reviewer-pin.mjs`, `model-name.mjs`, `read history://`, `jq` over the session file) read only local configuration and the dispatch's own session file. They write only git-ignored evidence under `.omp/team-config/gate-deltas/`, start no new process kind and reach no production data, credential, tenant, money or audit history. Class `none`: no credential handling (the dispatch uses the session's existing provider authentication, as today), no persisted schema (`GC delta`, the ledger and the gate record are unchanged), no external contract, no concurrent state.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**:
  1. **Prompt-level enforcement.** `GC delta` still accepts any structured `verdict.json`, so an orchestrator that ignores step 5b's check is not stopped by a script. The same holds for Phase 3 and plan review today.
  2. **Gates in flight.** A gate whose F2 baseline predates the deploy finishes under the text it started with, so its fix-delta reviews keep running without the check.
  3. **Recorded effort only.** The check compares the effort the session records in `thinking_level_change`, not what the provider applied, so a provider that clamps a level is not detected.
- **Out of scope for blocking**:
  - `gate-convergence.mjs` and `validate-gate-record.mjs`, including any script-side check of the delta dispatch's model;
  - the Phase 3 `auditor` check and the plan-review checks of the `omp-gated` schema, including whether plan review should also compare effort;
  - `reviewer-pin.mjs`, `model-name.mjs` and the runtime's model resolution and fallback behaviour.
