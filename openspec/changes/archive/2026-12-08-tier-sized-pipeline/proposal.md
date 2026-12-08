# Proposal

## Why

Changes to the review and gate workflow get the heaviest path by rule, whatever they can damage. Among the 33 archived changes, 29 were Risk tier `product`. Fourteen had Mandatory class `none`; of the eleven of those that recorded a Depth, six ran at `risky`, because two rules apply to every change of a review, gate or release mechanism:
- the depth rule sets `risky` for any such change (`openspec-plan-review` "Review depth follows the change's risk", `post-implementation-review` "Gate depth follows the change's risk");
- PROCESS 5 refuses `internal-tooling` for a change that "changes how product code is gated".

Those changes took 1 to 10 plan-review rounds each, and `risky` adds an architecture consultation plus two reviewers per round. External feedback on the team setup (2026-12-08) asked for the light path as the default; this change makes the risk classification decide the path, not the topic of the change.

## What Changes

- **Depth follows the Mandatory class alone.** `risky` exactly when the class is not `none`; `standard` otherwise. The second trigger, "alters a review, gate or release mechanism", is removed:
  - from the plan-review depth rule and the F2 depth rule;
  - from Phase 0.5 of `review-work` (the plan-mode derivation);
  - from the `omp-gated` schema's gate and review instructions, the `gate.md` template, `plan-merge-gate.md` and the team-config README.
- **Raising the depth now means reclassifying.** The F2 orchestrator no longer raises the depth on its own judgment: a final diff that shows a mandatory class changes the class, and the class sets the depth.
- **The validator enforces the rule.** `validate-openspec-change.mjs` refuses `gate.md` Depth `risky` with Mandatory class `none` while the change has no `review.md`; its plain mode now reads `review.md` to tell. A change already in review keeps its recorded depth.
- **The `omp-gated` schema goes to version 3.** The new validator finding applies only under version 3 or later, so a project on version 2 sees no new refusal until it installs the update.
- **Risk tier follows protected-asset reach.** Review and gate tooling may declare `Risk tier: internal-tooling` when it reaches no protected asset:
  - PROCESS 5 drops "does not change how product code is gated";
  - `lesson-size-gate-to-audience.md` drops the same clause.
  
  A change to what the merge-gate record, its trailers or the record validator (with the modules it imports) bind or accept still reaches the audit trail and stays `product`. The blocking threshold and the `Blocker disposition` exclusions are unchanged, so a gate-weakening finding still blocks and can never be accepted.
- **The re-tier ask follows the depth.** The `review-work` paragraph "Risky is product work" fires for an `internal-tooling` plan that has or reaches depth `risky`, whether `gate.md` records it (still possible in a project on schema version 2) or a reclassification sets it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `openspec-plan-review`: the review depth is derived from the Mandatory class alone, and the change validator refuses Depth `risky` with class `none` before the first review round.
- `post-implementation-review`: the F2 depth and the plan-mode derivation follow the class alone, the depth is raised only by reclassifying, and the Risk tier follows protected-asset reach instead of whether the change touches a gate mechanism.

## Impact

- `team-config/agent/skills/review-work/scripts/validate-openspec-change.mjs` and its test file `validate-openspec-change.test.ts`.
- `team-config/agent/skills/review-work/SKILL.md`, Phase 0.5: the Depth, Risky-is-product-work and Risk tier paragraphs.
- `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` and `templates/gate.md`, plus their installed copies in `openspec/schemas/omp-gated/`.
- `team-config/agent/rules/plan-merge-gate.md`, `plan-review-process.md` (PROCESS 5) and `lesson-size-gate-to-audience.md`.
- `team-config/README.md` (review depth and gate depth paragraphs).
- Cutover:
  - `scripts/deploy-local.sh` installs the rules and skill into the agent dir.
  - Other projects (onara, weaver) take the schema with `install-openspec-workflow.mjs` at a slice boundary.
  - Changes already in review keep their depth.
