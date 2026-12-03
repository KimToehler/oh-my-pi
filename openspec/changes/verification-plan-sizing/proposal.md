# Proposal

## Why

Two autonomous goal runs (weaver and onara, 2026-11-27 to 2026-12-03) spent most of their wall time on verification, and the cost came from the level and breadth of verification, not from testing as such:

- **weaver**: full-stack proof runs (m0+m3, about 2-3 h each) ran per branch (28 jobs, 84 h) and again on merged main (5 jobs, 6.5 h). No rule required the per-branch run; slice task rows did. The serial proof queue (95 % busy) was the critical path for 5.5 days after static implementation finished. 4,149 of 5,488 failed-job minutes were harness or proof-script bugs and one job showed a product defect; jobs kept running about 1,438 min after their first failing step.
- **onara**: the real defects (2-6 per change, mostly concurrency races) were found only by F3 and F2, although the plans were reviewed under `concurrency-state`. A targeted test at apply, seen failing, would have caught each one (health B1 discard-versus-create, plan-generate B2 unbounded settlement, blends B1 bounds). F1 device QA at `risky` runs one row per scenario: health re-ran 17 of 19 rows after one fix, and plan-generate needed four F2 rounds, each fixing one interleaving of the same race class. 65 inventory rows cited tests that never send the input.

The conclusion is to move verification to the cheapest level that can show each failure, keep real-surface and full-stack checks for the requirements whose risk lives there, run a project's full regression once per merge and fail fast. The move shifts verification and never only deletes it: F3 found a real defect in every onara change.

## What Changes

- The `design.md` of an `omp-gated` change carries a `## Verification plan` section: every requirement is mapped to the cheapest level that can show its failure (unit or component, integration, real surface), with the test that proves it at apply, seen failing first. A real-surface entry carries a one-line reason a cheaper level cannot show the failure. A change of class `concurrency-state` has a test for every scenario at apply, before F3. The full-stack regression of a project runs once per merge on the tree that merges, and expensive runs stop at their first failing step unless a step is declared independent, with a harness failure classified apart from a product failure. A `standard` change with no expensive level says so in one line.
- `design.md` becomes required under the new schema version (its design instruction and template carry the section; the tasks template's F1 row reads the plan).
- `validate-openspec-change.mjs` checks the section: it exists, names every requirement of the change's specs, every entry has a valid level and a proof, and every real-surface entry carries a reason. It applies the check only when the project's installed `omp-gated` schema is version 2, so changes in flight under an older install keep their rules.
- F1 sizing: at `risky`, F1 runs the three minimum rows plus one row per scenario the verification plan assigns to the real surface (negative controls of real-surface requirements included). A scenario the plan assigns to a cheaper level is covered inside its requirement's row by citing its test run (RED, then GREEN), not by a separate real-surface row. `SKILL.md` Phase 1 step 3 and the `post-implementation-review` requirement "QA rows follow the depth" change accordingly. A change without a verification plan keeps one row per scenario.
- Re-running rows after a fix or a merge stays with the existing requirement "A fix or a merge re-runs only the QA rows it can change"; this change does not touch it.

## Capabilities

### New Capabilities
- `verification-plan`: the `Verification plan` section of an `omp-gated` design (levels, proofs, real-surface reasons, concurrency-state coverage, merge-time regression, fail-fast), the validator check, and its schema-version cutover.

### Modified Capabilities
- `post-implementation-review`: the requirement "QA rows follow the depth" sizes F1 at `risky` from the verification plan.

## Impact

- `team-config/agent/skills/review-work/openspec/schemas/omp-gated/` (`schema.yaml` version and the design and tasks instructions, `templates/design.md`, `templates/tasks.md`); this repository's `openspec/schemas/omp-gated` is a symlink to it, so it follows.
- `team-config/agent/skills/review-work/scripts/validate-openspec-change.mjs` and `validate-openspec-change.test.ts`.
- `team-config/agent/skills/review-work/SKILL.md` Phase 1 step 3; `team-config/README.md` (validator and F1 paragraphs).
- `openspec/specs/post-implementation-review/spec.md` and the new `openspec/specs/verification-plan/spec.md` at archive.
- Project repositories (weaver, onara) receive the schema through `install-openspec-workflow.mjs` at a roadmap-item boundary; that install is outside this change.
