# Proposal

## Why

Three of the four gate agents get their model from a team agent definition, which every deploy updates. `plan-reviewer` is the exception: its definition is built into omp with `@advisor`, and the reviewing model sits in `team-config/seed/config.yml`, which is copied only into a new agent directory. A new reviewing model therefore never reaches an existing installation unless each member edits `config.yml` by hand.

Members may already run any gate agent on a model of their choice through `task.agentModelOverrides` and `modelRoles`, but the README explains this only for members signed in to Anthropic alone.

## What Changes

- The built-in `plan-reviewer` definition names the reviewing model itself, `openai-codex/gpt-6.1-sol:high`, instead of `@advisor`. The file stays where it is and remains the only copy of the prompt.
- The team-config installer also installs that same file as `agents/plan-reviewer.md`, with the checks, backup and removal every team agent definition gets. The installed file takes precedence over the built-in one.
- The seed no longer sets `task.agentModelOverrides.plan-reviewer`.
- A deploy prints a notice when an existing `config.yml` still holds the `plan-reviewer` value an earlier seed shipped, because that entry hides the team's model. It changes nothing in the file. A value or role the member chose prints no notice.
- `team-config/README.md` gets a section on choosing your own review models for all four gate agents, through a role or one by one. The passages that describe the seed entry are updated.
- A `plan-reviewer` that someone dispatches without the team config, without an override, now runs on the named model instead of the `advisor` role. The automatic plan review in plan mode keeps choosing its model from `plan.review.models`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `openspec-plan-review`: the pinned model of `plan-reviewer` comes from its installed definition, not from the seed.
- `team-config-install`: the installer installs omp's built-in `plan-reviewer` definition as a managed file and points out a leftover seed override.
- `reviewer-model-pins`: the README documents how a member chooses the model of each gate agent.

## Impact

- `packages/coding-agent/src/prompts/agents/plan-reviewer.md` (one frontmatter line) and `packages/coding-agent/CHANGELOG.md`.
- `scripts/install-team-config.ts`, `scripts/team-config-models.ts`, `scripts/team-config-settings.ts` and their test.
- `team-config/seed/config.yml`, `team-config/README.md`, `team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts`.
- Existing installations: the next deploy adds `~/.omp/agent/agents/plan-reviewer.md`. Whoever still has the old seed entry keeps its model until they remove the line.
- No pin resolver, review brief or gate rule changes.

## Follow-ups taken

- `team-config/README.md`: - The "shipped pins" test helper drops an empty diagnostic, so an `architecture-oracle` definition with `tools: []` or `tools: ""` breaks its read-only tool rule without failing the test. `scripts/install-team-config.test.ts:897`. Source: `spec-model-neutral` `.omp/team-config/evidence/gate/spec-model-neutral/f2/trailer-implementation-audit.txt`, N1
- `team-config/README.md`: - The "shipped pins" test helper accepts a model written as a YAML list with one entry, while `reviewer-pin.mjs` refuses every list, so such a pin would pass the test and stop the gate. `scripts/install-team-config.test.ts:871`. Source: `spec-model-neutral` `.omp/team-config/evidence/gate/spec-model-neutral/f2/trailer-implementation-audit.txt`, N2

## Follow-ups destination

`team-config/README.md`
