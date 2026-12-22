# Proposal

## Why

Three requirements repeat the model versions that `team-config/seed/config.yml` and the agent definitions already pin, so every model update also needs a spec change: the Opus 5.6 update (`d631594853`) had to edit `openspec/specs/team-config-install/spec.md`. The scenarios of eight more requirements use real model versions as examples, which age and read like pins. The specs should state the rule, and the configuration alone should name the model.

## What Changes

- The three requirements state the rule instead of a version: the seed pins `plan-reviewer`, and the definition pins `architecture-oracle`, to exactly one `provider/model` with an effort; the seeded roles `default`, `slow` and `plan` name one `provider/model` each, at `medium`, `xhigh` and `xhigh`. A model update then edits the seed or the definition only. The efforts stay fixed, because they come from a measurement.
- The seed requirement's stale clauses go: "SHALL change no other seed key in the same change" and "the seed check from tasks.md" describe the archived change that introduced it.
- Scenario examples in eight more requirements use neutral names of the same vendor family: `gpt-a` and `gpt-b` for OpenAI models, `claude-a` to `claude-d` for Anthropic models, `gpt-unknown` for a model the catalog lacks. What those requirements demand does not change.
- `scripts/install-team-config.test.ts` gains one check of the shipped team config for these three rules, with broken fixtures as its negative control.
- `team-config/README.md` gains one short paragraph on how to move the seed or a gate agent to a newer model.
- Pins stay exact. No seed value, agent definition, resolver or gate script changes: a class-only selector such as `anthropic/claude-opus` matches no model in omp's resolver, and a reviewer counts only on its exact pinned model.

## Capabilities

### New Capabilities

### Modified Capabilities
- `openspec-plan-review`: the seed's `plan-reviewer` pin is stated as a rule; examples are neutral.
- `plan-architecture-consultation`: the `architecture-oracle` pin is stated as a rule; examples are neutral.
- `team-config-install`: the seeded roles are stated as one model each at a fixed effort; examples are neutral.
- `post-implementation-review`: examples are neutral.
- `reviewer-model-pins`: examples are neutral.

## Impact

- Affected files: the five specs above, `scripts/install-team-config.test.ts`, `team-config/README.md`.
- Affected users: whoever updates a team model; agents then need no spec change for it.
- Not affected: installed agent directories, which model any role or gate agent runs on, archived changes, evidence and review records, which keep the versions that really ran.

## Follow-ups destination

`team-config/README.md`
