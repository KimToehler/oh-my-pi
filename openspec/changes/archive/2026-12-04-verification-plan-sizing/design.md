# Design

## Context

See proposal.md - Why. Today:

- The `omp-gated` design instruction makes `design.md` conditional (`schema.yaml`, design artifact), and no artifact says at which level a requirement is verified. The tasks template's F1 row sizes rows only by depth: one per requirement at `standard`, one per scenario at `risky` (`templates/tasks.md`, `SKILL.md` Phase 1 step 3, `openspec/specs/post-implementation-review/spec.md` "QA rows follow the depth").
- `validate-openspec-change.mjs` checks proposal sections, per-requirement Negative controls, gate.md fields and tasks (`validateOpenSpecFiles`); it never reads `design.md`. It runs from the deployed copy under `~/.omp/agent/skills/review-work/scripts/`, so a deploy changes it for every repository at once, while a project's schema changes only when `install-openspec-workflow.mjs` copies it.
- This repository's `openspec/schemas/omp-gated` is a symlink to `team-config/agent/skills/review-work/openspec/schemas/omp-gated` (checked with `ls -la openspec/schemas`; `team-config/README.md` says the same). Nothing needs syncing here; other repositories get a copy through the installer.
- The Verification plan format below is what this change's own `## Verification plan` uses.

## Goals / Non-Goals

**Goals:** a plan-time decision, validated mechanically, of the cheapest level for each requirement; F1 at `risky` reads that decision instead of running one real-surface row per scenario; changes in flight keep their old rules.

**Non-Goals:** the re-run scoping of "A fix or a merge re-runs only the QA rows it can change" (referenced, unchanged); plan-mode plans (`rule://plan-merge-gate`), whose F1 rule is not touched; F2 lanes and fix rounds, and the `review` artifact's reviewer briefs except for the one sentence of D7; how a project's proof harness stops or classifies a failing step (that lives in the project; this change fixes only what the plan states); changing `install-openspec-workflow.mjs`.

## Decisions

### D1 The plan is a section of design.md, in a new capability

The plan is `## Verification plan` in `design.md`, not a new artifact and not gate.md. design.md is already the place for "how", it is bound by `plan_sha256` and read by the plan reviewer, and a new artifact would need a schema graph change (`requires`, apply tracking). gate.md is the risk classification and is read by the gate itself. Alternative rejected: a column in tasks.md; tasks are per task, requirements are per spec.

The rules live in a new capability `verification-plan`, not in `openspec-design-adoption`: that capability is the `Build vs. adopt` decision (research before design), a different contract with a different consumer. The F1 sizing modifies `post-implementation-review` because that capability already owns "QA rows follow the depth".

### D2 Plan format

```
## Verification plan

- Requirement: <capability> / <exact requirement name>
  - Level: unit | integration | real-surface
  - Proof: <test file and name, written at apply; seen failing before the code it covers (RED path) when the change alters the behaviour, else a retained baseline-pass run on the unchanged code, labelled baseline-pass>
  - Reason: <one line; only for real-surface: why a cheaper level cannot show the failure>
- Scenario: <capability> / <requirement name> / <scenario name>
  - Level: <optional; the requirement's level when absent>
  - Proof: <test>
  - Reason: <when Level is real-surface>
- Expensive runs: <only when an entry is real-surface or a full-stack run exists: the full-stack regression runs once per merge and its capture stands for the tree that merges (a head whose tree equals the merged default branch counts, and so does an earlier capture carried under the existing carry rule when the merged diff cannot change what it observed); a run stops at its first failing step unless a step is declared independent; a harness failure is classified apart from a product failure>
- No expensive level: <one line, standard change only: every requirement is shown by unit or integration tests, named in tasks.md>
```

`<capability>` is the spec's folder path below `specs/` (`verification-plan`, `post-implementation-review`), so equal requirement or scenario names in two specs stay distinct. Names compare with whitespace collapsed and case folded. A `Scenario:` entry overrides its requirement for that scenario; it is how one requirement assigns some scenarios to the real surface and others to a cheaper level, and how a `concurrency-state` change gives each scenario its own test (D3). `No expensive level` replaces the per-requirement entries; it is refused when `riskyChange` is true (Depth `risky` or a Mandatory class other than `none`, which includes `concurrency-state`) or when any entry is `real-surface`. Each test-first task keeps its RED output under the change's evidence directory at a path the task names; the plan's `Proof` cites that path.

Alternatives: a table (the nested reason and proof do not fit and diffs get noisy); free prose checked by the reviewer only (what the onara changes had: the rows cited tests that never sent the input, and nothing mechanical noticed).

### D3 Validator check

One exported helper, `installedSchemaVersion(changeDir)`, reads `<change-dir>/../../schemas/omp-gated/schema.yaml` and returns its `version` (0 when the file is missing or unreadable). `validateOpenSpecFiles` takes a `schemaVersion` option; its three callers pass the helper's result: `validateOpenSpecChange`, `main` (`--digest` and `--reviewed` modes) and `validate-gate-record.mjs` `loadFolderPlan`. The check runs whenever `design.md` holds a `## Verification plan` section, and the section is required when the version is 2 or more. It uses the existing `markdownBlocks` (fence-aware), strips HTML comments, and refuses:

- under version 2 or more, no section; at any version, more than one section;
- a requirement of the specs (every `### Requirement:` of every spec file, REMOVED included, identified as `capability / name`; the capability is the spec file's folder path below `specs/`) with no `Requirement:` entry, unless `No expensive level` stands in;
- an entry with a `Level` outside the three values, or no `Proof` (a `Scenario:` entry inherits `Level`);
- a `real-surface` entry with an empty or placeholder `Reason`; or any real-surface entry with no `Expensive runs` bullet;
- a `Scenario:` entry that names no scenario of that requirement, or an ambiguous entry: the same `Requirement:` or `Scenario:` key twice, or one entry holding two `Level` or two `Proof` fields (conflicting or not);
- for Mandatory class `concurrency-state`, a scenario of any requirement with no `Scenario:` entry carrying a `Proof`;
- the `No expensive level` form whenever `riskyChange(snapshot)` is true (the existing helper over gate.md).

**Gate behaviour.** The F2 gate enforces the same check: the gate does not run `--reviewed`, and a fix round can move a scenario from real-surface to unit after F1 was sized from it, so a gate that accepted the folder without the check would break the rule that gate and validator refuse for the same reasons. The consequence for this repository: its changes in flight reach version 2 through the symlink when they merge `main` (the mandatory F1 merge), and add the section before their F2 snapshot.

The validator checks form, not truth: it cannot tell whether the named test discriminates. That stays with the plan reviewer (scope B already goes requirement by requirement) and, for apply, with the RED evidence rule (`rule://evidence-discipline`).

**Cutover.** The rule applies when the project's installed schema is version 2; the change bumps `schema.yaml` `version` to 2. Alternatives:

- *`created` date in `.openspec.yaml`*: the validator is deployed everywhere at once but a project's schema only at its install, so a change created between deploy and install would be refused for a section its own instructions never asked for. Rejected.
- *A key in `.openspec.yaml`*: `openspec new change` writes only `schema` and `created`; the schema cannot add keys.
- *Always required*: refuses every change in flight in weaver and onara. Rejected.
- *Version 2 of the installed schema* (chosen): the instruction text and the check arrive together, at the install, which the rollout puts at a roadmap-item boundary. A missing schema file (a bare fixture, a store) reads as version 0, not required: the cutover then fails open, and the same is true today of every `.openspec.yaml` check. A section that is present is checked at any version, so the F1 sizing never trusts an unchecked section (D4).

A change in flight when a project installs version 2 adds the section or is refused; the install is at a boundary, so none is expected. `openspec validate` is unaffected by the `version` bump (checked at apply, task 1.1).

### D4 F1 sizing

At `risky`, F1 runs the three minimum rows, one row per scenario the plan assigns to the real surface (its effective level: a `Scenario:` entry or else its requirement's level; a negative control is sized like any scenario, by its own effective level), and one requirement row for every requirement with at least one cheaper-level scenario. That row is built as at `standard` (one artifact for the requirement), and its artifact cites per cheaper-level scenario the retained RED output (the path the apply task named; behaviour the change alters) or the retained baseline-pass run on the unchanged code (behaviour the change preserves, labelled as such), and the GREEN run on the head, under the existing tracked-or-verbatim rule of Phase 1 step 3 (the record binds only the row's own artifact). Row count = 3 + real-surface scenarios + requirements with a cheaper-level scenario; `SKILL.md` and the spec scenario state it. The sizing applies to an OpenSpec change whose validator run accepted the plan, so a section is never trusted unchecked; a plan-mode plan and a change without an accepted plan keep one row per scenario. RED is observed at apply and F1 runs on the head, so version 2's tasks instruction and template require each test-first task to keep its RED output at a named path under the change's evidence directory.

**Negative controls at `risky`.** Must they stay real-surface rows? Decided, one rule for every scenario: a negative control is a scenario, sized by its effective level (a `Scenario:` override, else its requirement's level), so it is a real-surface row only when that level is the real surface; otherwise the cited test run (a negative control that adds a refusal is proved by its RED output, the broken state being what the test was seen failing on; one that preserves existing behaviour, such as a legacy input that must still pass, by its baseline-pass run on the unchanged code and its GREEN run). Alternative rejected: every negative control a real-surface row; it keeps the onara cost (a control per requirement) while the plan has already said the failure is visible cheaper. Failure to cite a run of either kind, or a missing real-surface row, fails the gate (spec Negative control). Re-running after a fix stays with "A fix or a merge re-runs only the QA rows it can change"; a cited run is a row like any other for that requirement.

### D5 Why the validator and F1 sizing ship together

Two mechanisms, one shared contract: the plan format (D2). F1 sizing reads the plan, and the validator is the only thing that guarantees the plan exists, is complete and carries the reasons F1 relies on; shipped alone, the sizing would trust an unchecked section, and the validator without the sizing would add a required section nothing consumes. The same schema version cutover (D3) switches both for a version 2 project, so it is never on one half; a version 1 project whose design.md carries a valid plan may also use the reduced sizing. Parts: schema text (design, tasks and review instructions) and templates, validator, gate-record validator and their tests, SKILL.md and README text; each is small and none can be released apart from the plan format.

### D6 design.md under version 2

The design instruction says create `design.md` only if a condition applies. Under version 2 it says: always create it, because it carries the Verification plan; a `standard` change with no expensive level writes the plan as the one `No expensive level` line plus its Context. `tasks` already requires `design` in the schema graph, so no graph change.

### D7 Full-stack once per merge and fail-fast are plan statements, enforced by plan review

The two rules that live in a project's proof harness (weaver's m0/m3 queue, a `bun test` wrapper) cannot be enforced from team-config; the harness's own behaviour is the project's change. What team-config can enforce is the plan: `Expensive runs` states them, and plan review blocks a plan that breaks them. The sentence ties blocking to redundant runs for the same merge scope, so the one head run per independently merged slice that the requirement permits is not rejected. The reviewer briefs name only one paragraph of the design instruction (`Build vs. adopt`) with a blocking sentence, and `plan-reviewer.md` review_scope 3 asks only whether tests could fail, so without a sentence of the same shape nothing would reject a per-slice full-stack task row. The change therefore adds to the `review` instruction of `schema.yaml`, in the all-scopes and Scope B paragraphs, one sentence shaped like the `Build vs. adopt` one: read the `Verification plan` paragraph of the design instruction; a full-stack run required for each of several slices that merge together, or again on the default branch after a head capture of the merging tree (one head run per independently merged slice is allowed), an expensive run that continues past a failing step not declared independent, or a full-stack task row with no `Expensive runs` bullet meets the blocking threshold. The rest of both briefs stays verbatim. Alternative rejected: leave the rules advisory and drop the two "review MUST fail" controls; the 84 h of per-branch proof runs in the Why is exactly the case that would then pass.

No `Build vs. adopt` subsection: the change introduces no covered mechanism (project-specific parsing glue over the existing `markdownBlocks`).

## Verification plan

- Requirement: verification-plan / A design maps every requirement to its cheapest level
  - Level: unit
  - Proof: `validate-openspec-change.test.ts` tests starting `verification plan:` ("missing section", "requirement unnamed", "entry without proof", "invalid level", "No expensive level refused for risky", "No expensive level accepted for standard", "complete plan accepted"), the refusal tests (all but "No expensive level accepted for standard" and "complete plan accepted", which preserve existing acceptance) seen failing on the unchanged validator before the check is written, RED output kept at `.omp/team-config/evidence/gate/verification-plan-sizing/red/validator.txt`; the two acceptance tests already pass on the unchanged validator, so they keep a baseline-pass record in `red/baseline-pass.txt` and a GREEN run on the head, never a RED claim
- Scenario: verification-plan / A design maps every requirement to its cheapest level / Requirement shown by a unit test
  - Level: real-surface
  - Proof: F1 row `f1/tasks-red-path.md`: a fresh session, given only the proposal and specs of a small scratch change, first authors `design.md` with its Verification plan from the delivered design instruction, for a named requirement whose failure a function's output exposes (the row observes that the plan assigns that requirement `unit` and names a discriminating test, and retains the generated design and tool interactions); it then generates `tasks.md` from the delivered tasks instruction and template; the row inspects that a test-first task names the path where its RED output is retained, then applies that one disposable test-first task in the scratch repo, retaining the generated task, the observed failing run, the saved RED output at the named path and the GREEN run
  - Reason: whether a task author names a RED path and the task is followable is model behaviour that no command can score
- Scenario: verification-plan / A design maps every requirement to its cheapest level / Standard change without an expensive level
  - Level: real-surface
  - Proof: F1 row `f1/standard-one-line.md`: a fresh ordinary session authors a design for a fixture standard change from the delivered instruction and the validator accepts it
  - Reason: whether a planner writes the one-line form instead of an unproportionate plan is model behaviour that no command can score
- Scenario: verification-plan / A real-surface level states why a cheaper level cannot show the failure / Device behaviour
  - Level: real-surface
  - Proof: F1 row `f1/planner-real-surface.md`: a fresh session authors the verification plan for a scratch change with a device-only focus requirement and a function-output requirement; the retained design shows the focus requirement `real-surface` with a reason naming what the device shows, an `Expensive runs` bullet, and the other requirement at a cheaper level
  - Reason: whether a planner picks the real surface only where a cheaper level cannot show the failure is model behaviour that no command can score
- Scenario: verification-plan / A concurrency-state change tests every scenario at apply / Race class with one test per interleaving
  - Level: real-surface
  - Proof: F1 row `f1/planner-concurrency.md`: a fresh session authors the plan for a scratch `concurrency-state` change with a discard-versus-create and an unbounded-settlement scenario added, one scenario of a modified requirement kept, and an equal-named requirement in a second spec; the retained design gives each scenario its own entry (RED proof for added, baseline-pass plus GREEN for kept) and one entry per capability for the equal names
  - Reason: whether a planner splits a race requirement per scenario and keeps capabilities apart is model behaviour that no command can score
- Requirement: verification-plan / Plan entries are unambiguous and honest about their evidence
  - Level: unit
  - Proof: `verification plan:` tests "same names in two capabilities one entry refused", "duplicate entry refused", "conflicting Level fields refused", "conflicting Proof fields refused" (an otherwise valid plan, asserting the ambiguity diagnostic) seen failing first (same RED file); "one entry per capability accepted" preserves existing behaviour, so a baseline-pass run in `red/baseline-pass.txt` and a GREEN run, no RED claim
- Scenario: verification-plan / Plan entries are unambiguous and honest about their evidence / Preserved behaviour
  - Level: real-surface
  - Proof: F1 row `f1/preserved-planner.md`: a fresh ordinary session authors the verification plan for a scratch change whose behaviour includes an existing test that already passes on the unchanged code; the retained capture holds the successful baseline run (its `tool_execution_end`) and the authored entry citing baseline-pass plus GREEN with no RED claim
  - Reason: whether a planner cites baseline-pass instead of claiming RED is model behaviour that no command can score
- Requirement: verification-plan / A real-surface level states why a cheaper level cannot show the failure
  - Level: unit
  - Proof: `verification plan:` tests "real-surface without reason", "placeholder reason", "real-surface without Expensive runs", seen failing first (same RED file)
- Requirement: verification-plan / A concurrency-state change tests every scenario at apply
  - Level: unit
  - Proof: `verification plan:` tests "concurrency-state shared entry refused" seen failing first (same RED file); "concurrency-state per-scenario entries accepted" (a fixture mixing an added scenario with a RED proof and a kept scenario with a baseline-pass proof, pinning the RED-versus-baseline distinction for kept scenarios) preserves existing behaviour (the unchanged validator accepts it), so it keeps a baseline-pass run in `red/baseline-pass.txt` and a GREEN run, no RED claim
- Requirement: verification-plan / The full-stack regression runs once per merge
  - Level: real-surface
  - Proof: F1 rows `f1/full-stack-head-equals.md` (a fresh session writes the plan of a fixture change with a full-stack proof; the plan states one run per merge, its capture standing for the merging tree) and `f1/full-stack-carry.md` (the same fixture after an unrelated documentation merge: the session carries the capture with a reason and does not rerun it) and `f1/full-stack-nc.md` (the delivered `review` brief run by a real plan-reviewer dispatch first on a valid baseline plan, which must be accepted with no blocker on the expensive-run rule, then on separate mutations of that baseline: (a) a full-stack run for each of two slices that merge together, (b) a second run on main after a head capture of the merging tree, each its own mutation (plus one mutation of the allowed case, a head run for each of two independently merged slices, which must be accepted); the blocker must name that violation and its location, not just any defect)
  - Reason: the requirement is model-read instruction text, shown only by what a planner writes and a reviewer blocks
- Requirement: verification-plan / Plan review blocks redundant full-stack runs
  - Level: real-surface
  - Proof: F1 rows `f1/full-stack-independent-slices.md` (a planner session writes the plan for two independently merged slices with one head run each; a real plan-reviewer dispatch with the delivered brief accepts it) and `f1/full-stack-slices-nc.md` (the same dispatch on a mutation of that baseline with one run for each of two slices that merge together; the reply must name that violation and its location)
  - Reason: the requirement is the content of model-read review text, shown only by what a reviewer blocks or accepts
- Requirement: verification-plan / Expensive runs fail fast and classify failures
  - Level: real-surface
  - Proof: F1 rows `f1/fail-fast-first-step.md` (the same fixture's plan carries stop-at-first-failure and the harness-versus-product classification) and `f1/fail-fast-nc.md` (a real plan-reviewer dispatch with the delivered brief on the valid baseline plan, which must be accepted, then on one mutation each: a run that continues past a failing step with no independent declaration, and a full-stack task row with no `Expensive runs` bullet; each reply must name its intended violation and location)
  - Reason: same as the full-stack requirement
- Requirement: verification-plan / The validator and the gate enforce the plan
  - Level: integration
  - Proof: `verification plan:` tests run the real CLI on fixtures with a schema file of version 1, 2 and absent; the refusals ("version 2 refuses", "version 1 with a malformed section refuses") and `validate-gate-record.test.mjs` `verification plan: gate refuses a version 2 folder without the plan` are seen failing first (RED files `red/validator.txt`, `red/gate-record.txt`); version-2 refusals through the real CLI modes `--digest` and `--reviewed` for a folder without a plan (each asserting the verification-plan diagnostic, not a review-record failure, so a missing `schemaVersion` in `main` fails them) and the identity refusals ("same names in two capabilities one entry refused", "duplicate entry refused", "conflicting Level fields refused", "comment example is not an entry") are refusal tests with RED from the unchanged validator; the acceptances ("version 1 passes", "no schema file passes", "one entry per capability accepted", and the valid-plan and legacy version-1 controls in both modes) already pass on the unchanged validator: baseline-pass record plus GREEN run, no RED claim. The existing fixtures of `install-openspec-workflow.test.ts` and `validate-gate-record.test.mjs` migrate to a valid version 2 plan (task 2.1), the installer's legacy case staying a separate version 1 fixture
- Requirement: post-implementation-review / QA rows follow the depth
  - Level: real-surface
  - Proof: F1 rows `f1/sizing-standard.md`, `f1/sizing-risky.md`, `f1/sizing-no-plan.md` and `f1/sizing-nc.md`: a fresh session reads the delivered `SKILL.md` Phase 1 step 3 and builds the QA matrix for a fixture `standard` change, for a fixture `risky` change that includes a mixed-level requirement (one scenario overridden to the real surface, the rest inherited cheaper) and has eight scenarios (two real-surface, six cheaper over two requirements, at least one cheaper scenario changed and one preserved: seven rows; the matrix and artifacts must show RED plus head GREEN for the changed one and baseline-pass plus head GREEN, no RED demand, for the preserved one), for three fallbacks (a plan-mode plan, a legacy OpenSpec change without a plan and an OpenSpec change whose plan the validator refused: one row per scenario each), and is shown five broken matrices, each of which it must fail naming the defect: a missing real-surface negative-control row, and, inside a present requirement row of the risky fixture (which holds both a changed cheaper-level scenario and a preserved one), a missing RED citation, a missing baseline-pass citation and a missing GREEN citation as separate matrices, and a missing requirement row; each is judged by the session's observed decision
  - Reason: the sizing is model-read instruction text; its effect is the matrix a session builds
- Expensive runs: none beyond the fresh-session and plan-reviewer rows above; each F1 row is independent of the others, a row stops at its first failing observation, and a row whose session harness failed (not the instruction under test) is classified and re-run, never counted as a pass or as an instruction defect. The full regression is `bun run test:team-config`, run once on the merged tree.

F1 row count for this change at `risky` (design D4): 3 minimum rows, 16 real-surface scenario rows (`standard-one-line`, `tasks-red-path`, `planner-real-surface`, `planner-concurrency`, `preserved-planner`, `full-stack-independent-slices`, `full-stack-slices-nc`, the five `full-stack` and `fail-fast` rows including `full-stack-carry`, the four `sizing` rows) and 5 requirement rows (`req-entries.md` cites, among others, the `conflicting Level fields refused` and `conflicting Proof fields refused` RED output) for the requirements that have a cheaper-level scenario (A design maps every requirement, Plan entries are unambiguous, A real-surface level, A concurrency-state change, The validator and the gate), 24 in all; the requirement rows are `req-design-map.md`, `req-entries.md`, `req-real-surface-reason.md`, `req-concurrency.md` and `req-validator-gate.md`, each citing per scenario the RED file (a refusal test) or the baseline-pass record (an acceptance test) and the green run on the head.

## Risks / Trade-offs

- [The validator checks form: a plan can name a test that does not discriminate] → plan-reviewer scope B decides whether each Verify and listed test could fail; apply's RED-first rule (`rule://evidence-discipline`) stays; the F2 gate stays.
- [A planner assigns everything to `unit` to shrink F1] → the plan is reviewed and F2 reads the whole diff; the reason line makes a real-surface assignment explicit and a cheap assignment a claim the reviewer checks.
- [Defect classes that onara's F3/F2 found map to apply-level tests the plan now demands] The onara changes cannot be replayed from this repository, so this is a mapping, not a measurement: races (health B1 discard-versus-create, plan-generate B2 unbounded settlement and its four interleavings) are `concurrency-state` scenarios, each now needing its own test at apply, seen failing; bounds (blends B1) are unit scenarios. A defect class with no scenario in the specs is still found only by F3 and F2.
- [Cutover fails open on a missing schema file] → the file is committed in every installed project; an absent one cannot be a gated change; the same holds for `.openspec.yaml`.
- [The deployed validator reads version 2 before a project's own instructions describe the section] → the cutover is the installed schema version, so a project not yet installed keeps version 1; the skew only exists inside a project during install, which is at a roadmap boundary.
- [F1 sizing leaves a cheaper-level scenario unexercised on the real surface that a real defect lives in] → the plan's reason line forces the claim that a cheaper level can show the failure; the F2 gate, whole-diff review included, is unchanged, which matters because onara's former F3 lane found a real defect in every onara change.

## Migration Plan

1. Merge and deploy team config: `scripts/deploy-local.sh`, then `bun scripts/install-team-config.ts` for the profiles (`~/.omp/profiles/*/agent`, `PI_CODING_AGENT_DIR` roots) with `env -u PI_PROFILE -u OMP_PROFILE PI_CODING_AGENT_DIR=DIR`. The deployed validator now understands version 2; no project is on it.
2. Weaver and onara: run `install-openspec-workflow.mjs` only at a roadmap-item boundary (no change in flight), review and commit the schema diff there. That install is a follow-up outside this change; until then their changes keep schema version 1 and the old rules.
3. This repository follows the schema through the symlink at once; a change of this repository in flight on a branch gets version 2 when it merges `main` (the mandatory F1 merge) and adds its `Verification plan` before its F2 snapshot, because the F2 gate enforces the check (D3).
4. Rollback: revert the commit; the deployed validator ignores version 2 schemas it no longer knows; a project installed at version 2 re-runs the installer from the reverted team config.
