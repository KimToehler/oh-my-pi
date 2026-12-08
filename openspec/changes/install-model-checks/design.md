# Design

## Context

See proposal.md - Why. Current state the approach depends on:

- `scripts/install-team-config.ts` `installTeamConfig(options)` plans first and mutates later; `fs.mkdir(options.agentDir)` is its first write. The `import.meta.main` block computes the targets (`teamConfigTargets` with `--with-profiles`) and installs them in order; an exception ends the loop, so later targets stay untouched.
- `scripts/deploy-local.sh` stages the built binary as `$TARGET.new`, smoke-tests it, runs `bun scripts/install-team-config.ts --with-profiles` from its deploy worktree, and only then publishes `$TARGET.new`. A failed sync exits non-zero and keeps the live binary.
- `team-config/agent/skills/review-work/scripts/reviewer-pin.mjs <agent>` resolves one gate agent's pin from `omp config get task.agentModelOverrides|modelRoles --json` (the `omp` on `PATH`) and the definitions next to it (`../../../agents`). Exit 0 prints `{agent,pin,model,effort,source}`; exit 1 prints one `reviewer-pin: <agent>: <reason naming the setting>` line. It reads the configuration of the agent directory that `PI_CODING_AGENT_DIR` names, with `OMP_PROFILE`/`PI_PROFILE` unset, and of the project in the working directory.
- `omp models ls --json` lists the models whose provider has credentials in that agent directory, as `{"models":[{"provider","id","selector",…}]}`, without running `!cmd` credential commands. Measured: about 1 s on a configured directory, about 2 s on an empty one; it creates `agent.db` and `models.db` in the directory.
- The bundled catalog: `getBundledModel(provider, id)` and `isGeneratedProvider` in `@oh-my-pi/pi-catalog/models`, `getSupportedEfforts(model)` in `@oh-my-pi/pi-catalog/model-thinking`. The runtime's selector parser is `parseModelString` in `packages/coding-agent/src/config/model-selector.ts`, its list splitter `normalizeModelPatternList` in `config/model-resolver.ts`.
- A probe against the current team config: every seed and agent selector names a bundled model, every effort is supported, every `@role` is set in the seed; the check took 71 ms.

## Goals / Non-Goals

**Goals:**
- One check over the shipped selectors that every caller of `installTeamConfig` gets, before any write.
- A pin check per installed agent directory that judges each directory by its own configuration and credentials, and uses the binary the deploy publishes.

**Non-Goals:**
- Changing `reviewer-pin.mjs`, `validate-gate-record.mjs` or the runtime model resolution.
- Checking selectors in a member's own configuration other than the four gate pins.
- A machine-readable report or a non-zero exit for pin warnings.

## Decisions

**D1. One module, called from two places.** New `scripts/team-config-models.ts` exports `checkShippedSelectors(repoDir)` (returns problem lines) and `checkGatePins(options)` (returns warning lines). `installTeamConfig` calls `checkShippedSelectors` before its planning phase and throws one `Error` listing every problem when the list is not empty. Alternative: run the check only in the CLI block. Rejected: tests and any other caller would install unchecked selectors, and the check is cheap (71 ms) next to an install.

**D2. The CLI loop becomes `runInstall`.** The `import.meta.main` body moves into an exported `runInstall({ repoDir, targets, timestamp, omp, env, modelsTimeoutMs })` that installs each target in order, then runs `checkGatePins` for it, and returns per-target reports with their warnings; the CLI block parses `--with-profiles` and `--omp <path>`, calls it and prints. This makes the profile scenarios testable without touching the real home directory. With `--with-profiles`, a failing shipped check throws in the first target's `installTeamConfig` before its first write, so no target changes.

**D3. Selector rule.** Each list value is split with `normalizeModelPatternList`. A value starting with `@` is `@role` with an optional `:effort`; the role is looked up in the seed's `modelRoles` only, recursively, with a visited set, so an unset role and a cycle are errors (the same rule `reviewer-pin.mjs` applies; runtime defaults for built-in roles are not used, because a member's resolver does not use them either). An effort on the alias replaces the role value's effort. The concrete selector is parsed with `parseModelString(selector, { ...MAX_THINKING_SUFFIX_OPTIONS, isLiteralModelId })`, where `isLiteralModelId` asks the bundled catalog, so the check splits `provider/id:effort` exactly where the runtime does. Then: no `/` is "no provider"; a provider failing `isGeneratedProvider` is "unknown provider"; no `getBundledModel(provider, id)` is "unknown model"; an effort other than `off` that is not in `getSupportedEfforts(model)` is "effort not supported (supports: …)". `auto` and `inherit` are refused as efforts: a gate pin's effort is compared against what ran, so a shipped selector names a fixed one. Each problem reads `<file> <setting>: <selector>: <reason>`, with `seed/config.yml` or `agent/agents/<name>.md` as file. Alternative: reuse `expandRoleAlias`; rejected because it falls back to built-in role defaults and returns an unresolved alias unchanged instead of failing.

**D4. Fields checked.** Seed: values of `modelRoles` and `task.agentModelOverrides`, keys and entries of `retry.fallbackChains`. Agents: frontmatter `model` of every `team-config/agent/agents/*.md` (string, comma list or YAML list), parsed with `parseFrontmatter` as the runtime does. A seed that does not parse as YAML is a problem too. Not checked: `enabledModels` and `compaction.modelThresholds` keys (glob patterns), `modelProviderOrder` (provider names); the existing "team config providers" test keeps guarding their providers.

**D5. Pin resolution per directory.** `checkGatePins` runs the target's installed `skills/review-work/scripts/reviewer-pin.mjs` once per gate agent with `process.execPath` (the bun running the installer; the script uses only `node:` modules bun implements, so the deploy needs no separate Node), working directory a fresh empty temporary directory removed afterwards (no project `.omp/config.yml` of the deploy worktree merges in), and environment: the given `env` without `OMP_PROFILE` and `PI_PROFILE`, with `PI_CODING_AGENT_DIR=<target>`. Exit 1 gives the warning `<agent>: <reviewer-pin's reason>`. Alternative: import `resolvePin` in-process; rejected because it reads `process.env` and `PATH`, which would have to be mutated per target.

**D6. Availability.** In the same environment and directory, `omp models ls --json` runs once per target with a bounded timeout (default 60 s; `modelsTimeoutMs` for tests). A resolved pin is usable when its pin without the `:effort` suffix equals a listed `selector`, case-insensitively, or, for a pin without a provider, a listed `id`. Otherwise the warning is `<agent>: <pin> (from <source>) is not listed by omp models ls for this directory`. A failed, unparsable or timed-out listing gives one warning that availability was not checked, and resolution warnings are still reported.

**D7. Which omp.** `--omp <path>` makes both calls use that binary: `checkGatePins` creates a temporary directory holding an `omp` symlink to it and puts it first on `PATH` for `reviewer-pin.mjs`, and calls the path directly for `models ls`. `scripts/deploy-local.sh` passes `--omp "$TARGET.new"`, the smoke-tested binary it publishes next, so a first deploy without an `omp` on `PATH` and a catalog the live binary lacks do not produce false warnings. Without `--omp` the `omp` on `PATH` is used; when there is none, one warning says the pins were not checked.

**D8. Output.** Under each `Team config → <dir>` block the CLI prints `  warning: <line>` per warning, after the existing notices. Exit code and the deploy's flow do not change.

**D9. Existing fixture test.** "provider check reports router routes behind literal pins and role references" installs `router/...` selectors through `installTeamConfig`, which now refuses them. It builds its agent directory from the fixture files directly instead, so the provider helper keeps its own negative coverage.

Scope: one subsystem, the installer. Both checks run in its install path and share its targets; the README paragraph documents them.

No mechanism falls under `Build vs. adopt`: catalog lookup, selector parsing, list splitting and pin resolution reuse the repository's own code (paths above); process spawning with a timeout is Bun's `Bun.spawn`.

## Verification plan

E is `.omp/team-config/evidence/gate/install-model-checks/`.

- Requirement: team-config-install / Shipped model selectors are checked before any change
  - Level: integration
  - Proof: `scripts/install-team-config.test.ts` describe "shipped model selectors": "refuses an unknown model and creates no agent dir", "refuses an effort the model does not support, naming the supported efforts", "refuses an unset role and a role cycle", "refuses a selector without a provider", "names every failing selector in one error", "a failing check with profiles leaves every target byte-identical". RED at `E/red/shipped-selectors.txt`.
- Scenario: team-config-install / Shipped model selectors are checked before any change / Shipped team config passes
  - Proof: the existing "seed and agent definitions name only built-in providers" (installs the repository's team config into an empty directory and asserts the seeded `config.yml`), baseline-pass at `E/red/baseline-pass-shipped.txt`, then GREEN.
- Requirement: team-config-install / Install warns about gate pins that cannot run
  - Level: integration
  - Proof: `scripts/install-team-config.test.ts` describe "gate pin warnings", through `runInstall` with the real installed `reviewer-pin.mjs` and a fake `omp` that serves `config get` per `PI_CODING_AGENT_DIR` and `models ls --json`, and exits 70 when `OMP_PROFILE` or `PI_PROFILE` is set: "no warning when every pin resolves and is listed", "warns naming the unset role and still installs", "warns when models ls does not list the pin", "judges each target by its own configuration", "one warning when models cannot be listed, resolution warnings kept" (failing and timed-out listing), "resolves through --omp with no omp on PATH". RED at `E/red/gate-pins.txt`, taken after task 1.2 adds `runInstall` without the pin check.
- No expensive level: every requirement is shown by integration tests named in tasks.md.

### F1 rows

Depth `standard`: three minimum rows and one per requirement, five rows, each with its evidence at `E/f1/`. Rows that need a scratch home set `HOME` to a temporary directory holding `.omp/agent` and `.omp/profiles/p/agent`, both first installed by `main`'s installer, and never write to the real agent directories.

1. `f1/happy-deploy.md` (happy path): `OMP_BIN_DIR=<scratch bin> scripts/deploy-local.sh feat/install-model-checks`. The deploy completes, the live `~/.local/bin/omp` is untouched, and each `Team config →` block's warnings equal what `node reviewer-pin.mjs` and `omp models ls --json`, run by hand for that directory with the deployed binary, show.
2. `f1/edge-profiles-abort.md` (riskiest edge): in the scratch home, the head's installer from a scratch copy of the head whose seed names an unknown model runs with `--with-profiles`. It exits non-zero naming the selector, and a hash list of both agent directories, manifests included, equals the one taken before. Control: the same copy with a valid seed installs into both.
3. `f1/regression-install.md` (regression): two copies of a real installed agent directory with a local edit and an adopted file; `main`'s installer on one, the head's on the other. Reports (added, updated, removed, seeded, backups, notices) and resulting bytes are equal; only `warning:` lines differ.
4. `f1/req-shipped-selectors.md`: through the CLI in the scratch home, one run per failing class (unknown model, unsupported effort, unset role, role cycle, no provider) and one with all five; each error names file, setting, selector and reason, and nothing in the scratch home changes.
5. `f1/req-gate-pin-warnings.md`: in the scratch home, the default directory signed in to the gate pins' providers (credentials copied from the real directory) and the profile without credentials and with `auditor: "@audit"` unset. Only the profile warns: `auditor` names `modelRoles.audit`, the others are not listed by `omp models ls`. Then with `PATH` holding no `omp`: with `--omp <built binary>` no warning says `omp` is missing; without it one warning says the pins were not checked.

## Risks / Trade-offs

- [A model in a newer catalog than the deploy's dependencies] → the check uses the bundled catalog of the worktree being deployed, the same `packages/catalog` the binary is built from, so both agree.
- [The seed adds a selector-valued setting D4 does not list] → it stays unchecked until D4 grows; recorded as a residual risk in gate.md.
- [`omp models ls` refreshes model lists online when uncached and can be slow] → bounded timeout, one warning, install unaffected.
- [`omp models ls` creates `agent.db` and `models.db` in a target that lacks them] → those are the files the member's own `omp` creates in that directory on first use; a target is always an agent directory omp runs on.
- [A check stricter than the runtime refuses a selector the runtime accepts, e.g. a model only provider discovery knows, or `:auto`] → the deploy stops before any change with the selector named; the fix is regenerating the catalog or naming a fixed effort.
- [`reviewer-pin.mjs` under bun instead of Node] → it and its imports (`model-name.mjs`, `trailer.mjs`) use only `node:` modules bun implements; the F1 happy row compares its in-deploy results with Node runs by hand.

## Migration Plan

Merge, then `scripts/deploy-local.sh` from `main`. No configuration changes for members; pin warnings name the setting to fix. Rollback: redeploy the previous ref.
