# Proposal

## Why

The team config ships model selectors in `team-config/seed/config.yml` and in the `model:` lines of `team-config/agent/agents/*.md`, and nothing checks them. A typo, a model that left the catalog, an effort the model does not offer, or an `@role` the seed does not set reaches every member on the next deploy, and shows up only when a session or a review runs on it. Since `member-reviewer-models` (Slice 0a), each member's own configuration decides the four gate agents' models. A missing assignment then stops the first plan review or F2 that needs it, long after the deploy that could have said so. This is Slice 0b.

## What Changes

- Before it changes anything, `scripts/install-team-config.ts` checks every model selector the team config ships: in the seed, the values of `modelRoles` and `task.agentModelOverrides` and the keys and entries of `retry.fallbackChains`; in each `team-config/agent/agents/*.md`, its `model`. Each must be `provider/model[:effort]` naming a model in the bundled model catalog, with an effort that model supports. Each `@role[:effort]` must name a role the seed's `modelRoles` sets, without a cycle. Any failure aborts the install before the first write, also before any profile's agent directory is touched, and lists every offending file, setting and selector with its reason. `scripts/deploy-local.sh` then stops without replacing the binary, as it does today for a failed sync.
- After each agent directory is installed, the installer resolves the pins of `plan-reviewer`, `blocker-verifier`, `architecture-oracle` and `auditor` in its own process with the shipped `reviewer-pin.mjs` resolver, from that directory's `config.yml` (`modelRoles`, `task.agentModelOverrides`) and agent definitions only. It starts no process and opens no `.env` or `agent.db`, so no credential reaches the check, nothing is written into the target, and a first deploy without an `omp` on `PATH` works the same. It warns for each pin that does not resolve, repeating the setting the resolver names. Warnings never fail the install.
- `reviewer-pin.mjs`'s `resolvePin` gains an optional source parameter (settings reader and definitions directory); its CLI and its default behaviour do not change.
- `team-config/README.md` describes the install check and the pin warnings.
- Out of scope: whether a resolved pin's model is reachable with the member's credentials (that needs `omp models ls`, which opens the credential store and can refresh tokens; decided in plan review round 1); checking a member's own `config.yml` selectors beyond the four gate pins; `enabledModels`, `modelProviderOrder` and `compaction.modelThresholds`, which hold patterns and provider names, not selectors; agent definitions outside `team-config/agent/agents/`.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `team-config-install`: adds "Shipped model selectors are checked before any change" and "Install warns about gate pins that do not resolve".

The Claude-only fallback for `architecture-oracle` (`reviewer-model-pins`) is already on `main` (`2cab664af8`); this change does not touch it.

## Impact

- `scripts/install-team-config.ts`: the shipped-selector check before its first write, and the CLI loop as an exported `runInstall` with the per-directory pin check after each install.
- New `scripts/team-config-models.ts` with both checks.
- `scripts/install-team-config.test.ts` (already in `test:team-config`): tests for both checks; the fixture test that installs a `router/` selector to exercise the built-in-provider check builds its agent directory without the installer, because the installer now refuses that selector.
- `team-config/agent/skills/review-work/scripts/reviewer-pin.mjs` and its test (in `test:team-config`): the optional source parameter.
- `team-config/README.md`: a paragraph on the install check and the pin warnings.
- The installer now imports the bundled catalog (`@oh-my-pi/pi-catalog`) and the selector parser (`@oh-my-pi/pi-coding-agent`). `scripts/deploy-local.sh` installs dependencies before the sync, so the deploy itself needs nothing new.

## Follow-ups taken

- `team-config/README.md`: - Slice 0b: deploy-time verification of the pins. `scripts/deploy-local.sh` could run `reviewer-pin.mjs` for every gate agent and report a missing assignment at install, before the first review stops on it. Source: `member-reviewer-models`.
