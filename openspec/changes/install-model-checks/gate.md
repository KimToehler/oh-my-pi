# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: internal-tooling
- **Author's risk assessment**: The change runs in every member's deploy. What can break:
  1. **A check too strict.** A valid shipped selector is refused, so every deploy stops before the sync with the live binary kept; recoverable by a fix or by `OMP_SKIP_TEAM_CONFIG=1`.
  2. **A check too loose.** A bad shipped selector still reaches members, which is today's behaviour.
  3. **A partial write.** The check runs after a first write, so a refused install leaves an agent directory half changed; the design places it before planning and the profile scenario pins it.
  4. **Misleading pin warnings.** Warnings judged against the wrong directory, profile, environment or binary send members to fix settings that are fine, or miss real gaps; they never block.

  Severity is a stopped deploy or a wrong warning, recoverable by revert and redeploy. Tier `internal-tooling`: dev and deploy tooling for the team's own machines; it reads configuration and the bundled catalog and spawns `reviewer-pin.mjs` (which runs `omp config get` only) against a temporary home whose agent directory holds just the target's `modelRoles` and `task.agentModelOverrides`, in an allowlisted environment (design D6). The child therefore loads no real `.env`, carries no credential in its environment, opens no real `agent.db` and writes nothing into the target; the change never calls `omp models ls`, and reaches no production data, tenant, money or audit history. Class `none`: no credential handling, no persisted schema, no external contract, no concurrent state.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**:
  1. **Unlisted settings.** A selector-valued seed setting added later and not in design D4 is not checked until D4 grows.
  2. **Bundled catalog only.** A model that only provider discovery knows is refused in shipped config even though the runtime would find it; the deploy stops with the selector named.
  3. **Gate agents only.** A member's own selectors outside the four gate pins are not checked at install.
  4. **Reachability not checked.** A gate pin that resolves to a model the member has no credentials for is not warned at install (scope answer A, plan review round 1); it shows at its first dispatch, as today.
- **Out of scope for blocking**:
  - `reviewer-pin.mjs` and `validate-gate-record.mjs`, which this change only calls;
  - runtime model resolution and selector parsing;
  - `enabledModels`, `modelProviderOrder` and `compaction.modelThresholds`, already covered by the "team config providers" test;
  - project-level agent definitions under `.omp/agents/`.
