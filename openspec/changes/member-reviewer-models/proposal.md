# Proposal

## Why

The plan review, the architecture consultation and the F2 merge gate read their reviewer models from the team's pins, not from the member running them. The consultation and F2 check only the agent definition (`architecture-oracle.md` on `claude-fable-5-2`, `auditor.md` on `gpt-6.1-sol`). F2 stops when a member's override names another model, and the consultation refuses every report from an overridden model. A member who is signed in only to Anthropic therefore cannot pass F2, cannot get a consultation counted, and gets a plan review only by rewriting the seed's `openai-codex` override with no documented setup. An `@role` override such as the seed's `reviewer: "@review"` is not resolved by any check. This is Slice 0a: each member's own configuration decides the reviewer models. Slice 0b, deploy-time verification of those pins, is a separate change.

## What Changes

- One pin resolution for the four gate agents `plan-reviewer`, `blocker-verifier`, `architecture-oracle` and `auditor`. It uses the member's `task.agentModelOverrides.<agent>`, else the `model:` of the agent's definition in the agent directory. An `@role` value (optionally `@role:<level>`) resolves through the member's `modelRoles`. A new script in the review-work skill implements it. The instructions and the consultation report check call that script instead of reading the configuration by hand.
- A dispatch counts only when every turn ran on the model that resolution yields. The model-name rule stays: the provider takes no part.
- **BREAKING** for F2: an `auditor` override no longer stops the gate as a conflict with the definition. The override is the pin, and the effort check uses its effort.
- **BREAKING** for the consultation: `--consultation-report` compares against the resolved pin, so an override counts instead of being refused.
- No assignment (no override, no definition model, an `@role` that `modelRoles` does not set, or a value naming more than one model): nothing is dispatched, and the user is told which setting is missing. The plan review resolves every agent it may dispatch before its first dispatch, not after a run that cannot count.
- When a reviewer, verifier or consultant runs on the same model or the same model vendor as the author, or the author is unknown, the report carries a warning instead of a block. The report is the `review.md` `- **Warnings**:` line for the plan review, the `consultation.md` `- **Warnings**:` line for its consultation, and the F2 final report's `## Warnings` section. `validate-gate-record.mjs` stays unchanged, including its independence labels.
- `team-config/README.md` documents the setup for a member signed in only to Anthropic: the overrides and roles to set, and the warnings to expect.
- Out of scope: deploy-time verification that the configured pins resolve to an available model (Slice 0b); the F2 fix-delta `plan-reviewer`'s missing model check (existing follow-up).

## Capabilities

### New Capabilities
- `reviewer-model-pins`: resolves a gate agent's pin from the member's own configuration, names the missing setting when there is none, labels a review's independence from its author as a warning, and holds the documented Claude-only setup.

### Modified Capabilities
- `openspec-plan-review`: "A dispatch counts only on its pinned model". The pin comes from the shared resolution with `@role`, a missing assignment stops before the first dispatch, and `review.md` records independence warnings.
- `plan-architecture-consultation`: "A consultation counts only on its pinned model" and "One report check decides whether an attempt counts". The consultation compares against the resolved pin, so a member's override counts and no longer refuses the attempt.
- `post-implementation-review`: "Gate reviewers run on their pinned model". The `auditor` pin is the resolved one, an override is no longer a conflict, no assignment stops before dispatch, and same-model or same-vendor labels appear as report warnings.

## Impact

- `team-config/agent/skills/review-work/scripts/`:
  - new `reviewer-pin.mjs` and its test;
  - `model-name.mjs` gains the vendor rule and an independence mode;
  - in `validate-openspec-change.mjs`, the consultation report check takes its model from `reviewer-pin.mjs`;
  - `validate-gate-record.mjs` is unchanged.
- `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml`: the review artifact's model check, consultation counting and pre-dispatch admission. The review and consultation templates gain `- **Warnings**:`.
- `team-config/agent/skills/review-work/SKILL.md`: the F2 model check and the final report's `## Warnings`.
- `team-config/README.md`: the Claude-only setup under "New machine", plus the plan-review, consultation and F2 descriptions.
- Members must reinstall the team config for the new script and texts (`bun scripts/install-team-config.ts`). Existing `config.yml` files keep working: the seed overrides already name concrete models.
