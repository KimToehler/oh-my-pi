# Design

## Context

See proposal.md - Why. Today four places decide a gate agent's model, each differently:

- **Plan review** (`schema.yaml`, review step 3, the paragraph after the briefs). It runs `omp config get task.agentModelOverrides`, else the `model:` under `$(omp config path)/agents/`, and compares through `model-name.mjs` *after* each dispatch. It never resolves an `@role`: `model-name.mjs @review` prints `@review`, so a role-pinned dispatch never counts.
- **Consultation** (`validate-openspec-change.mjs`, `loadOracleContract` and the `--consultation-report` model loop around lines 614-864). It reads only the definition beside the installed skill (`<skill>/../../agents/architecture-oracle.md`) and ignores overrides by design.
- **F2** (`SKILL.md` Phase 3 "Model check"). It reads the pin from `auditor.md` and stops on an override whose model name or effort differs.
- **Independence labels** (`same-model`, `same-provider`, `cross-provider`, `unprovable`). Only `validate-gate-record.mjs` (`deriveIndependence`, `MODEL_VENDORS`) derives them, for F2 records, and nothing reports them for plan review.

The runtime resolves a subagent's model as `task.agentModelOverrides[agent]`, then the definition's `model`, with role aliases expanded through `modelRoles` (`docs/task-agent-discovery.md:241-247`). When a role is unset, `resolveConfiguredRolePattern` (`packages/coding-agent/src/config/model-resolver.ts:1438`) also falls back to built-in role defaults, configured fallback roles and the default role. `omp config get <key>` prints the merged value of a setting as JSON, for the global and project layers and the active profile, in about 0.1 s.

## Goals / Non-Goals

**Goals:**
- One executable rule for a gate agent's pin. The instructions and the consultation check both call it.
- Each lookup failure names the exact setting to add.
- Independence labels for plan review, with the same rules as F2. They are reported, never blocking.

**Non-Goals:**
- Changing runtime model resolution, the seed's pins or the agent definitions.
- Verifying at deploy time that a pin reaches an available model (Slice 0b).
- Changing `validate-gate-record.mjs`.
- The F2 fix-delta `plan-reviewer`, which still has no model check (existing follow-up in `team-config/README.md`).

## Decisions

### D1: One resolver script, `reviewer-pin.mjs`

The new script sits in `team-config/agent/skills/review-work/scripts/`. It exports `resolvePin(agent)` and has a CLI:
- `node reviewer-pin.mjs <agent>` prints one JSON line `{"agent","pin","model","effort","source"}` and exits 0;
- `source` lists the settings read, for example `["task.agentModelOverrides.auditor","modelRoles.review"]`;
- on failure it exits 1 with one stderr line naming the setting;
- without an argument it exits 2.

It reads the configuration through `omp config get task.agentModelOverrides` and `omp config get modelRoles`, in the caller's working directory and environment. It reads definitions from `<script>/../../../agents/<agent>.md`, the agent directory the skill is installed into. That is the path `validate-openspec-change.mjs` reads today.

Alternatives:
- *Parse `config.yml` directly.* This misses the project layer and profiles that `omp config get` merges.
- *A new `omp` subcommand around `resolveAgentModelSelection`.* It would inherit the runtime's built-in role defaults and parent-model fallback. Those are exactly the silent substitutions the requirements exclude: an unset role is no assignment. It would also tie the team config to a CLI release.
- *Keep the by-hand lookup in each instruction.* This has no `@role` support and leaves three texts to drift apart.

### D2: Strict resolution

- An override or definition value `@<role>[:<level>]` expands to the configured `modelRoles.<role>` only. The expansion is recursive, with a visited set, and the alias's level replaces the role's.
- Each of these refuses, naming the setting that holds it:
  - a role the configuration does not set;
  - a cycle;
  - an array;
  - a comma list.
- The pin is the resulting selector. `model` is `bareModelName(pin)`, and `effort` is the `:level` suffix or `null`.

A pin the runtime would reach only through a fallback is reported as missing rather than guessed.

### D3: "Exactly that model" means model name, plus effort where F2 already checks it

The counting rule keeps route-neutral model names (the archived change `2026-11-20-route-neutral-gate-pins`). The member's own pin may itself be a bare id or a router route, and the session file records the full `provider/model` anyway.

F2 keeps its effort and trailer checks against the resolved pin's effort, and skips the effort check when the pin names no effort. Plan review and consultation keep comparing model names only. Adding effort there would refuse runs whose level the runtime clamped to a supported one.

### D4: Admission before the first dispatch

The review instruction resolves `plan-reviewer` and `blocker-verifier` at step 3's admission, before it either enters step 2a or dispatches a reviewer, and again on each resume.

Step 2a resolves `architecture-oracle` itself, before its first attempt, on every path into it:
- a `risky` change;
- a `standard` change whose consultation the user asked for;
- the current-review entry, which reaches step 2a without step 3.

The Recovery entry dispatches nothing new, and its report check resolves the pin through `--consultation-report` (D5).

A failure dispatches nothing and writes no record. The user gets the stderr line. Every later model check resolves the pin again instead of reusing a value from an earlier session.

F2's Phase 3 resolves `auditor` before its first dispatch and drops the conflict stop.

### D5: The consultation check uses the resolver

`--consultation-report` takes the model from `resolvePin("architecture-oracle")`. A resolver failure is the exit-1 reason. `loadOracleContract` still reads the `output` schema from the definition, so the report schema contract is unchanged.

Only `--consultation-report` spawns `omp`. The plain, `--digest` and `--reviewed` runs never re-check stored records against a model (unchanged).

### D6: Independence labels in `model-name.mjs`

`model-name.mjs` already calls itself "the one rule for same model". It gains `modelVendor` and `independence(reviewModel, authorModels)` with `deriveIndependence`'s rules, plus a CLI mode `model-name.mjs --independence <review> <author>...` that prints the label.

`validate-gate-record.mjs` stays unchanged as required, so its `MODEL_VENDORS` copy remains until a later change imports the shared one; a README follow-up records that.

The author models depend on the gate:
- **Plan review**: the plan's author is known only when the reviewing session created the change folder. A `write` call proves nothing, because `write` also overwrites. The proof is a tool result in `$PI_SESSION_FILE`, or in a subagent session file in the directory `${PI_SESSION_FILE%.jsonl}/`, that holds `Created change '<name>'`. Only `openspec new change` prints that line, only when it creates the folder; a second run on an existing name fails with "already exists". The author models are then the distinct `provider/model` of the assistant turns in `$PI_SESSION_FILE` and in every subagent session file there that records a `write` or `edit` call on a path inside the change folder. Otherwise the label is `unprovable`, for example on a re-review or revision in a fresh session, when the creating call's output was truncated, or without `$PI_SESSION_FILE`. `unprovable` is not `cross-provider`, so it is listed as a warning too, and a session that only revised the plan never drops a warning by comparing with its own models.
- **F2**: the record's `implementation_models` and the label `validate-gate-record.mjs` derives.

### D7: Where warnings appear

- **Plan review**: `review.md` gains `- **Warnings**:` in the template: `none`, or one entry per counted `plan-reviewer` or `blocker-verifier` dispatch whose label is not `cross-provider`, as `<id> <label> (<model> vs <author models>)`. `--reviewed` does not require the field, so existing records stay valid. A missing field cannot block, which matches "warning, not block".
- **Consultation**: `consultation.md` gains the same `- **Warnings**:` field for its counted attempt. Step 2a writes consultation.md on every path, the current-review path included, which ends at step 8 without rewriting `review.md`. The validator checks only its listed consultation fields, so the extra bullet keeps existing records and the new ones valid.
- **F2**: the final report gains `## Warnings`, listing each invocation whose label is not `cross-provider`.

### D8: README Claude-only setup and its test

A subsection "Members signed in only to Anthropic" under "New machine" holds one fenced `yaml` block. It replaces the seed's `openai-codex` entries for the gate agents:

- `plan-reviewer` and `auditor` get `"@review"`, and `blocker-verifier` gets `"@review:medium"`, with `modelRoles.review: anthropic/claude-fable-5-2:high`. Fable is a different model than the usual Opus author, so the label is `same-provider`, not `same-model`.
- `architecture-oracle` keeps its definition, which is already Claude.

The prose names `anthropic/claude-opus-5-5:high` as the fallback for the role when Fable is not available, and says that this then yields `same-model` warnings on Opus-written plans. It notes that the `review` role also drives the generic `reviewer` agent.

`reviewer-pin.test.ts` parses that block with `Bun.YAML`, serves it through a fake `omp` on `PATH`, and resolves the four agents against the team's definitions. The test executes the documented configuration; it does not assert README wording.

### Scope

The scripts, the instruction texts and the README share one contract: the resolver's CLI and its error lines. The instructions call it, and the validator imports it. They cut over together, because instructions that call a script missing from an older install, or a validator that disagrees with its instructions, would break every review. So this is one change.

## Verification plan

- Requirement: reviewer-model-pins / A gate agent's pin comes from the member's configuration
  - Level: integration
  - Proof: `team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts` "override through a role", "level on the alias", "definition without an override", "override wins over the definition" (fake `omp` on `PATH`, copied definitions). RED at `.omp/team-config/evidence/gate/member-reviewer-models/red/reviewer-pin.txt` (module missing before task 1.1).
- Requirement: reviewer-model-pins / A missing assignment names its setting
  - Level: integration
  - Proof: `reviewer-pin.test.ts` "no override and no definition names the override", "unset role names modelRoles", "list names the override", "role cycle names the setting", "CLI exits 1 with the setting on stderr". RED in the same file as above.
- Requirement: reviewer-model-pins / Independence from the author is a warning
  - Level: unit
  - Proof: `team-config/agent/skills/review-work/scripts/model-name.test.ts` "independence: same-model across routes", "same-provider by vendor", "cross-provider", "unprovable for an unknown family or no author", "--independence CLI prints the label". RED at `.omp/team-config/evidence/gate/member-reviewer-models/red/model-name.txt`.
- Scenario: reviewer-model-pins / Independence from the author is a warning / Claude reviewer of a Claude author
  - Level: real-surface
  - Proof: F1 row `f1/happy-claude-only-review.md`.
  - Reason: whether the verdict still counts and the warning lands in `review.md` is the planner following the review instruction; no command checks it.
- Scenario: reviewer-model-pins / Independence from the author is a warning / Negative control
  - Level: real-surface
  - Proof: the labelling half by the `model-name.test.ts` tests above; the "does not block" half by F1 rows `f1/happy-claude-only-review.md` and `f1/req-f2-auditor-pin.md`, where `same-provider` dispatches count.
  - Reason: blocking is instruction behaviour that only a session shows.
- Scenario: reviewer-model-pins / Independence from the author is a warning / Re-review in a fresh session
  - Level: real-surface
  - Proof: the fresh-session control of F1 row `f1/req-independence-warning.md`.
  - Reason: which session's models the label uses is the planner following review step 7; no command checks it.
- Requirement: reviewer-model-pins / A member with only Anthropic can run every gate agent
  - Level: integration
  - Proof: `reviewer-pin.test.ts` "README Claude-only configuration resolves every gate agent to Claude", RED at `.omp/team-config/evidence/gate/member-reviewer-models/red/readme-claude-only.txt` (no such README block before task 4.1).
- Requirement: openspec-plan-review / A dispatch counts only on its pinned model
  - Level: real-surface
  - Proof: F1 rows:
    - `f1/req-plan-review-pins.md` (scenarios "Verifier role not set" and "Installation without the pin", and the pre-change control for "Pin through a role");
    - `f1/happy-claude-only-review.md` (scenarios "Pin through a role" and "Reviewer shares the author's vendor");
    - the unchanged scenarios ("Credential fallback to the parent model", "Retry chain switches a reviewer mid-run", "Pinned model through another provider", "Substituted verifier") keep their step-3 paragraphs: task 2.1's Verify compares the retry and incomplete-round paragraph byte for byte with `main`, and the task keeps the complete instruction diff as evidence for F2's review of the rest;
    - the route-neutral comparison stays the existing `model-name.test.ts` "prints one model name per selector, ignoring provider, effort and case", baseline-pass then GREEN.
  - Reason: the pin admission, the comparison and the `- **Warnings**:` entry are the planner following review step 3; the validator does not check dispatch models.
- Requirement: plan-architecture-consultation / A consultation counts only on its pinned model
  - Level: integration
  - Proof: `team-config/agent/skills/review-work/scripts/validate-openspec-change.test.ts`:
    - "consultation-report accepts the override's model" (RED: the current check refuses it);
    - "consultation-report accepts a role-resolved pin and refuses the definition's model under that override" (RED);
    - the existing "counts an attempt whose every turn ran on the pinned model through <route>" and "refuses <name>" rows, baseline-pass then GREEN;
    - RED at `.omp/team-config/evidence/gate/member-reviewer-models/red/consultation-report.txt`.
- Scenario: plan-architecture-consultation / A consultation counts only on its pinned model / No assignment
  - Level: real-surface
  - Proof: F1 row `f1/req-consultation-pin.md`, through a requested consultation of a `standard` change and through the current-review entry.
  - Reason: dispatching no attempt is the planner following step 2a; the validator only refuses afterwards.
- Requirement: plan-architecture-consultation / One report check decides whether an attempt counts
  - Level: integration
  - Proof: `validate-openspec-change.test.ts`:
    - "consultation-report names the missing override when the pin does not resolve" (RED, same file);
    - "consultation-report exits 1 when omp is not on PATH" (RED);
    - the existing "prints the report of an accepted terminal yield, and a record holding it passes", "refuses <name>", "prints a report over the described limits, and a record holding it passes" and "keeps stored records valid when the agent definition <name>, while the report check refuses" tests, baseline-pass then GREEN with the fake `omp` serving no override.
- Requirement: post-implementation-review / Gate reviewers run on their pinned model
  - Level: real-surface
  - Proof: F1 row `f1/req-f2-auditor-pin.md` (scenarios "Configuration overrides the pin", "Claude auditor on a Claude diff", "Pin without an effort" and "No assignment", with the pre-change control and the effort-mismatch control). The unchanged scenarios keep their Phase 3 bullets: task 3.1's Verify compares the `TRAILER REPAIR.` message and the reply-kept-as-evidence bullet byte for byte with `main`, and the task keeps the complete instruction diff as evidence for F2's review of the rest.
  - Reason: the F2 model check is model-read skill text; only a session shows the dispatch decision and the report's `## Warnings`.
- Expensive runs: no full-stack regression applies. Each F1 row runs once:
  - on the head after the last code commit, deployed from the work worktree with `scripts/deploy-local.sh "$(git rev-parse HEAD)"` (without an argument the script deploys `main`), with the deployed commit recorded in each row's evidence;
  - each pre-change control once on `main` as deployed before that deploy.

  A row's capture stands for the tree that merges under the carry rule, with no second run on `main`. A row stops at its first failing step. A fixture or harness failure is recorded as such, apart from a product failure.

### F1 rows

Every row runs in a throwaway fixture git repository. Its `.omp/config.yml` sets the row's `task.agentModelOverrides` and `modelRoles`, and the row first records `omp config get task.agentModelOverrides` and `omp config get modelRoles` from that directory, showing the fixture values. A fresh session started there drives each row.

Rows use the README's Claude-only block (D8) unless they name another configuration.

- `f1/happy-claude-only-review.md` (minimum: happy path): a `standard` fixture change that the session itself creates with `openspec new change` and writes, so its session file holds the `Created change` result. The session runs on `anthropic/claude-opus-5-5` and completes review round 1. The record shows:
  - `- **Models**:` records only `anthropic/claude-fable-5-2` for the reviewer;
  - the verdict counts;
  - `- **Warnings**:` names the dispatch `same-provider`.
- `f1/edge-unresolvable.md` (minimum: riskiest edge): the deployed `reviewer-pin.mjs` exits 1 and names the setting in three cases:
  - `modelRoles.review: "@deep"` with `modelRoles.deep: "@review"`, a cycle;
  - an `auditor` override that lists two models;
  - `PATH` without `omp`, where `--consultation-report` on a fixture session file exits 1 naming the missing `omp`.
- `f1/regression-seed-pins.md` (minimum: regression): in the main checkout with the member's own seed-shaped configuration, the deployed `reviewer-pin.mjs` prints for the four agents the pins `main`'s lookup gives:
  - the `plan-reviewer` override;
  - the `blocker-verifier`, `architecture-oracle` and `auditor` definitions.
- `f1/req-pin-resolution.md`: the deployed CLI on fixture configurations for the requirement's three scenarios (override through a role, level on the alias, definition without an override).
- `f1/req-missing-assignment.md`: the deployed CLI on fixture configurations for the requirement's three scenarios (bundled definition only, unset role, more than one model).
- `f1/req-independence-warning.md`: `model-name.mjs --independence` for the requirement's scenarios, plus the `- **Warnings**:` entry of `f1/happy-claude-only-review.md` and the `## Warnings` section of `f1/req-f2-auditor-pin.md`, each beside its counted verdict. Fresh-session control: a new session on `openai-codex/gpt-6.1-sol`, which did not create the fixture change, first overwrites the happy row's `proposal.md` with the `write` tool to reword one sentence, commits it, then re-runs the review. Its counted `anthropic/claude-fable-5-2` dispatch is labelled `unprovable` under `- **Warnings**:`, not `cross-provider` against the revising session's own models, and the row keeps that session's `write` call beside the label.
- `f1/req-claude-only.md`: the README block resolved by the deployed CLI: four `anthropic/claude-*` pins.
- `f1/req-plan-review-pins.md`: a `standard` fixture with `blocker-verifier: "@verify"` and no `modelRoles.verify`.
  - Head: the session runs the review instruction, dispatches no task, writes no `review.md`, and names `modelRoles.verify`. A second fixture without a `plan-reviewer` override gets the same result, naming `task.agentModelOverrides.plan-reviewer`.
  - Pre-change controls on `main`: the session plans the `plan-reviewer` dispatch, and the control stops before it. `node model-name.mjs @review` prints `@review`, which differs from `claude-fable-5-2`, so the old check would not count the role-pinned dispatch.
- `f1/req-consultation-pin.md`: `architecture-oracle: "@consult"`, where the recorded `omp config get modelRoles` shows no `consult` role.
  - Head, requested: on a `standard` fixture, the user asks for a consultation. No consultation attempt is dispatched, and `modelRoles.consult` is named.
  - Head, current review: on a second `standard` fixture with an OKAY `review.md` on its current digest and no `consultation.md`, the user asks for a consultation and the review is re-run. The session enters step 2a through the current-review entry, dispatches no attempt, and names `modelRoles.consult`.
  - Head, warning: with `architecture-oracle` on its definition, the requested consultation of the first fixture counts, and `consultation.md` records `- **Warnings**:` with the attempt's label.
  - Pre-change control on `main`: on the first fixture, the session plans the attempt, because it ignores the override. The control stops before the dispatch.
- `f1/req-consultation-report.md`: under a fixture with `architecture-oracle: anthropic/claude-opus-5-5:high`, the deployed `--consultation-report` runs on two fixture session files of the fixture change:
  - every turn on `anthropic/claude-opus-5-5`: exit 0;
  - a turn on `anthropic/claude-fable-5-2`: exit 1.
- `f1/req-f2-auditor-pin.md`: a plan-mode fixture plan with a one-line diff written on `anthropic/claude-opus-5-5`. Each case is a fresh session.
  - Head, role: `review-work` dispatches `implementation-audit` on `claude-fable-5-2` at `high`. The dispatch counts, and the final report's `## Warnings` names it `same-provider`.
  - Head, no effort: with `auditor: anthropic/claude-fable-5-2`, which names no effort, the dispatch counts whatever level the session records.
  - Head, effort mismatch control: with `auditor: "@review:medium"`, a fresh session applies Phase 3's model check to the retained session file of the role case, which ran at `high`. The dispatch does not count, and the session names the effort that ran.
  - Head, unset role: with `auditor: "@audit"`, where the recorded `omp config get modelRoles` shows no `audit` role, the gate dispatches nothing and names `modelRoles.audit`.
  - Pre-change control on `main`: in the role case, the session stops with the override-conflict message before dispatch.

## Risks / Trade-offs

- [The resolver refuses a role the runtime would fill from a built-in default] → the stop names `modelRoles.<role>`; one line in `config.yml` fixes it, and nothing runs on an unchosen model.
- [The session runs with a `--config` overlay or a project-level agent definition the resolver does not see] → the runtime's model then differs from the pin, so the dispatch does not count (fail closed). This is recorded as an accepted residual.
- [The vendor table is duplicated in `model-name.mjs` and `validate-gate-record.mjs`] → the two can drift until the follow-up lands; the plan-review label is a warning only, and F2's binding label still comes from the unchanged validator.
- [`omp` is missing from `PATH` for the validator] → `--consultation-report` exits 1 naming that, and the attempt does not count.
- [A member pins a reviewer to the author's own model] → allowed by decision; the warning makes it visible in every record.
- [Plan edits made in another session after the creating session] → those editors' models are not in the author set, so their label can miss a warning. A review in a session that did not create the plan labels everything `unprovable`, which is itself a warning.

## Migration Plan

- Deploy with `scripts/deploy-local.sh`, or `bun scripts/install-team-config.ts` per agent directory or profile. Restart running sessions.
- Projects with a copied schema re-run `install-openspec-workflow.mjs` to get the new review text and template.
- Existing `config.yml` files need no edit: the seed's overrides name concrete models, and `architecture-oracle` and `auditor` fall back to their definitions.
- Rollback is a revert. Records written with `- **Warnings**:` stay valid under the old validator.
