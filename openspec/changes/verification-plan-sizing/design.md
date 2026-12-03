# Design

## Context

See proposal.md - Why. Today:

- The `omp-gated` design instruction makes `design.md` conditional (`schema.yaml`, design artifact), and no artifact says at which level a requirement is verified. The tasks template's F1 row sizes rows only by depth: one per requirement at `standard`, one per scenario at `risky` (`templates/tasks.md`, `SKILL.md` Phase 1 step 3, `openspec/specs/post-implementation-review/spec.md` "QA rows follow the depth").
- `validate-openspec-change.mjs` checks proposal sections, per-requirement Negative controls, gate.md fields and tasks (`validateOpenSpecFiles`); it never reads `design.md`. It runs from the deployed copy under `~/.omp/agent/skills/review-work/scripts/`, so a deploy changes it for every repository at once, while a project's schema changes only when `install-openspec-workflow.mjs` copies it.
- This repository's `openspec/schemas/omp-gated` is a symlink to `team-config/agent/skills/review-work/openspec/schemas/omp-gated` (checked with `ls -la openspec/schemas`; `team-config/README.md` says the same). Nothing needs syncing here; other repositories get a copy through the installer.
- The Verification plan format below is what this change's own `## Verification plan` uses.

## Goals / Non-Goals

**Goals:** a plan-time decision, validated mechanically, of the cheapest level for each requirement; F1 at `risky` reads that decision instead of running one real-surface row per scenario; changes in flight keep their old rules.

**Non-Goals:** the re-run scoping of "A fix or a merge re-runs only the QA rows it can change" (referenced, unchanged); plan-mode plans (`rule://plan-merge-gate`), whose F1 rule is not touched; F2 lanes, fix rounds and the `review` artifact's reviewer briefs (the plan-reviewer already reads design.md and judges whether a plan's tests could fail); how a project's proof harness stops or classifies a failing step (that lives in the project; this change fixes only what the plan states); changing `install-openspec-workflow.mjs`.

## Decisions

### D1 The plan is a section of design.md, in a new capability

The plan is `## Verification plan` in `design.md`, not a new artifact and not gate.md. design.md is already the place for "how", it is bound by `plan_sha256` and read by the plan reviewer, and a new artifact would need a schema graph change (`requires`, apply tracking). gate.md is the risk classification and is read by the gate itself. Alternative rejected: a column in tasks.md; tasks are per task, requirements are per spec.

The rules live in a new capability `verification-plan`, not in `openspec-design-adoption`: that capability is the `Build vs. adopt` decision (research before design), a different contract with a different consumer. The F1 sizing modifies `post-implementation-review` because that capability already owns "QA rows follow the depth".

### D2 Plan format

```
## Verification plan

- Requirement: <exact requirement name>
  - Level: unit | integration | real-surface
  - Proof: <test file and name, written at apply and seen failing before the code it covers>
  - Reason: <one line; only for real-surface: why a cheaper level cannot show the failure>
- Scenario: <requirement name> / <scenario name>
  - Level: <optional; the requirement's level when absent>
  - Proof: <test>
  - Reason: <when Level is real-surface>
- Expensive runs: <only when an entry is real-surface or a full-stack run exists: the full-stack regression runs once per merge on the tree that merges (a head whose tree equals the merged default branch counts); a run stops at its first failing step unless a step is declared independent; a harness failure is classified apart from a product failure>
- No expensive level: <one line, standard change only: every requirement is shown by unit or integration tests, named in tasks.md>
```

A `Scenario:` entry overrides its requirement for that scenario; it is how one requirement assigns some scenarios to the real surface and others to a cheaper level, and how a `concurrency-state` change gives each scenario its own test (D3). `No expensive level` replaces the per-requirement entries; it is refused when the Mandatory class is `concurrency-state` or when any entry is `real-surface`.

Alternatives: a table (the nested reason and proof do not fit and diffs get noisy); free prose checked by the reviewer only (what the onara changes had: the rows cited tests that never sent the input, and nothing mechanical noticed).

### D3 Validator check

`validateOpenSpecFiles` gains a `verificationPlan` option (true or false), computed by its two callers (`validateOpenSpecChange` and `main`) from the project: `<change-dir>/../../schemas/omp-gated/schema.yaml` has `version: N` with `N >= 2`. When true it requires `design.md` and parses its `## Verification plan` section with the existing `markdownBlocks` (fence-aware), after stripping HTML comments, and refuses:

- no section, or more than one;
- a requirement of the specs (every `### Requirement:` of every spec file, REMOVED included, names compared with whitespace collapsed and case folded) with no `Requirement:` entry, unless `No expensive level` stands in;
- an entry with a `Level` outside the three values, or no `Proof` (a `Scenario:` entry inherits `Level`);
- a `real-surface` entry with an empty or placeholder `Reason`; or any real-surface entry with no `Expensive runs` bullet;
- a `Scenario:` entry that names no scenario of that requirement;
- for Mandatory class `concurrency-state`, a scenario of any requirement with no `Scenario:` entry carrying a `Proof`, and the `No expensive level` form.

The validator checks form, not truth: it cannot tell whether the named test discriminates. That stays with the plan reviewer (scope B already goes requirement by requirement) and, for apply, with the RED evidence rule (`rule://evidence-discipline`).

**Cutover.** The rule applies when the project's installed schema is version 2; the change bumps `schema.yaml` `version` to 2. Alternatives:

- *`created` date in `.openspec.yaml`*: the validator is deployed everywhere at once but a project's schema only at its install, so a change created between deploy and install would be refused for a section its own instructions never asked for. Rejected.
- *A key in `.openspec.yaml`*: `openspec new change` writes only `schema` and `created`; the schema cannot add keys.
- *Always required*: refuses every change in flight in weaver and onara. Rejected.
- *Version 2 of the installed schema* (chosen): the instruction text and the check arrive together, at the install, which the rollout puts at a roadmap-item boundary. A missing schema file (a bare fixture, a store) reads as not required: the cutover then fails open, and the same is true today of every `.openspec.yaml` check.

A change in flight when a project installs version 2 adds the section or is refused; the install is at a boundary, so none is expected. `openspec validate` is unaffected by the `version` bump (checked at apply, task 1.1).

### D4 F1 sizing

At `risky`, F1 runs the three minimum rows, one row per scenario the plan assigns to the real surface (a `Scenario:` entry or its requirement's level), and the negative controls of real-surface requirements. A scenario assigned to a cheaper level is covered inside its requirement's row by citing the test run (RED-then-GREEN evidence), not by a separate row. A change with no plan (installed schema version 1, or a plan-mode plan) keeps one row per scenario.

**Negative controls at `risky`.** Must they stay real-surface rows? Decided: only when the plan assigns the requirement to the real surface; otherwise the cited test run (its RED evidence is the negative control's own proof: the broken state is what the test was seen failing on). Alternative rejected: every negative control a real-surface row; it keeps the onara cost (a control per requirement) while the plan has already said the failure is visible cheaper. Failure to cite a run, or a missing real-surface row, fails the gate (spec Negative control). Re-running after a fix stays with "A fix or a merge re-runs only the QA rows it can change"; a cited run is a row like any other for that requirement.

### D5 Why the validator and F1 sizing ship together

Two mechanisms, one shared contract: the plan format (D2). F1 sizing reads the plan, and the validator is the only thing that guarantees the plan exists, is complete and carries the reasons F1 relies on; shipped alone, the sizing would trust an unchecked section, and the validator without the sizing would add a required section nothing consumes. The same schema version cutover (D3) switches both, so a project is never on one half. Parts: schema text and templates, validator and test, SKILL.md and README text; each is small and none can be released apart from the plan format.

### D6 design.md under version 2

The design instruction says create `design.md` only if a condition applies. Under version 2 it says: always create it, because it carries the Verification plan; a `standard` change with no expensive level writes the plan as the one `No expensive level` line plus its Context. `tasks` already requires `design` in the schema graph, so no graph change.

### D7 Full-stack once per merge and fail-fast are plan statements

The two rules that live in a project's proof harness (weaver's m0/m3 queue, a `bun test` wrapper) cannot be enforced from team-config. The plan states them in `Expensive runs`, the plan reviewer judges them, F1 and F2 read the plan; the harness's own behaviour is the project's change. This change does not claim to fix the weaver queue, it fixes that the plan names and justifies each expensive run.

No `Build vs. adopt` subsection: the change introduces no covered mechanism (project-specific parsing glue over the existing `markdownBlocks`).

## Verification plan

- Requirement: A design maps every requirement to its cheapest level
  - Level: unit
  - Proof: `validate-openspec-change.test.ts` tests starting `verification plan:` ("missing section", "requirement unnamed", "entry without proof", "complete plan accepted"), each seen failing on the unchanged validator before the check is written
- Scenario: A design maps every requirement to its cheapest level / Standard change without an expensive level
  - Level: real-surface
  - Proof: F1 row `f1/standard-one-line.md`: a fresh ordinary session authors a design for a fixture standard change from the delivered instruction and the validator accepts it
  - Reason: whether a planner writes the one-line form instead of an unproportionate plan is model behaviour that no command can score
- Requirement: A real-surface level states why a cheaper level cannot show the failure
  - Level: unit
  - Proof: `verification plan:` tests "real-surface without reason", "placeholder reason", "real-surface without Expensive runs", seen failing first
- Requirement: A concurrency-state change tests every scenario at apply
  - Level: unit
  - Proof: `verification plan:` tests "concurrency-state shared entry refused", "per-scenario entries accepted", "No expensive level refused under concurrency-state", seen failing first
- Requirement: The full-stack regression runs once per merge
  - Level: real-surface
  - Proof: F1 rows `f1/full-stack-head-equals.md` and `f1/full-stack-nc.md`: a fresh session writes the plan of a fixture change with a full-stack proof (one run per merge on the merging tree, the head counting when its tree equals it), and another reviews a fixture plan that requires the run per slice branch and again on main and must reject it
  - Reason: the requirement is the content of model-read instruction text, shown only by what a planner writes from it
- Requirement: Expensive runs fail fast and classify failures
  - Level: real-surface
  - Proof: F1 rows `f1/fail-fast-first-step.md` and `f1/fail-fast-nc.md`: the plan of the same fixture carries stop-at-first-failure and the harness-versus-product classification, and a fixture plan that lets a run continue past a failing step is rejected
  - Reason: same as the full-stack requirement: instruction text whose effect is what a planner writes or a reviewer rejects
- Requirement: The validator enforces the plan under schema version 2
  - Level: integration
  - Proof: `verification plan:` tests run the real CLI on fixtures with a `schemas/omp-gated/schema.yaml` of version 1, 2 and absent ("version 2 refuses", "version 1 passes", "no schema file passes"), seen failing first
- Requirement: QA rows follow the depth
  - Level: real-surface
  - Proof: F1 rows `f1/sizing-standard.md`, `f1/sizing-risky.md`, `f1/sizing-no-plan.md` and `f1/sizing-nc.md`: a fresh session reads the delivered `SKILL.md` Phase 1 step 3 and builds the QA matrix for a fixture `standard` change, for a fixture `risky` change with eight scenarios (two real-surface in its plan: three minimum rows, two real-surface rows, six cited test runs), for a `risky` change without a plan (one row per scenario), and is shown a matrix missing a real-surface row, which it must fail
  - Reason: the sizing is model-read instruction text; its effect is the matrix a session builds
- Expensive runs: none beyond the fresh-session rows above; each F1 row is independent of the others, a row stops at its first failing observation, and a row whose session harness failed (not the instruction under test) is classified and re-run, never counted as a pass or as an instruction defect. The full regression is `bun run test:team-config`, run once on the merged tree.

## Risks / Trade-offs

- [The validator checks form: a plan can name a test that does not discriminate] → plan-reviewer scope B decides whether each Verify and listed test could fail; apply's RED-first rule (`rule://evidence-discipline`) stays; F3 and F2 stay.
- [A planner assigns everything to `unit` to shrink F1] → the plan is reviewed and F2 reads the whole diff; the reason line makes a real-surface assignment explicit and a cheap assignment a claim the reviewer checks.
- [Defect classes that onara's F3/F2 found map to apply-level tests the plan now demands] The onara changes cannot be replayed from this repository, so this is a mapping, not a measurement: races (health B1 discard-versus-create, plan-generate B2 unbounded settlement and its four interleavings) are `concurrency-state` scenarios, each now needing its own test at apply, seen failing; bounds (blends B1) are unit scenarios. A defect class with no scenario in the specs is still found only by F3 and F2.
- [Cutover fails open on a missing schema file] → the file is committed in every installed project; an absent one cannot be a gated change; the same holds for `.openspec.yaml`.
- [The deployed validator reads version 2 before a project's own instructions describe the section] → the cutover is the installed schema version, so a project not yet installed keeps version 1; the skew only exists inside a project during install, which is at a roadmap boundary.
- [F1 sizing leaves a cheaper-level scenario unexercised on the real surface that a real defect lives in] → the plan's reason line forces the claim that a cheaper level can show the failure; F3 and F2 are unchanged, which matters because F3 found a real defect in every onara change.

## Migration Plan

1. Merge and deploy team config: `scripts/deploy-local.sh`, then `bun scripts/install-team-config.ts` for the profiles (`~/.omp/profiles/*/agent`, `PI_CODING_AGENT_DIR` roots) with `env -u PI_PROFILE -u OMP_PROFILE PI_CODING_AGENT_DIR=DIR`. The deployed validator now understands version 2; no project is on it.
2. Weaver and onara: run `install-openspec-workflow.mjs` only at a roadmap-item boundary (no change in flight), review and commit the schema diff there. That install is a follow-up outside this change; until then their changes keep schema version 1 and the old rules.
3. This repository follows the schema through the symlink at once; its own changes in flight on branches get the rule when they merge `main` (a section to add).
4. Rollback: revert the commit; the deployed validator ignores version 2 schemas it no longer knows; a project installed at version 2 re-runs the installer from the reverted team config.
