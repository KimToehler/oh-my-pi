# Proposal

## Why

The team seed runs the `default` model role, `anthropic/claude-opus-5-5`, at `high` effort. The S2 measurement (`docs/roadmap-unhobbling/s2-effort.md`, `Decision: adopt medium`) ran the same 10 SWE-bench Pro tasks three times per arm: `medium` passed 8.67 of 10 tasks, as `high` did, for 36 % less money per task ($1.08 against $1.67) and 25 % less agent time. New team members should start at the measured effort.

## What Changes

- `team-config/seed/config.yml`: `modelRoles.default` becomes `anthropic/claude-opus-5-5:medium` (was `:high`). No other key of the seed changes; `slow` and `plan` stay `anthropic/claude-opus-5-5:xhigh`, since S2 measured only `default`.
- `team-config/README.md`: one note that the installer seeds `config.yml` only into a new agent directory, so an existing `~/.omp/agent/config.yml` keeps its own `modelRoles.default`; members who want the calibrated effort set `:medium` by hand, with a link to the S2 record.
- A checker in the change folder proves the seed value and that the diff against the change's base touches no other seed key.

## Capabilities

### New Capabilities

### Modified Capabilities
- `team-config-install`: the seeded `config.yml` runs the `default` role at the effort the S2 measurement adopted, and leaves `slow` and `plan` at `xhigh`.

## Impact

- Affected file: `team-config/seed/config.yml` (one value), `team-config/README.md` (one note).
- Affected users: agent directories seeded after the merge (`scripts/install-team-config.ts`, `scripts/deploy-local.sh`). Existing agent directories are not rewritten; the installer never overwrites a seeded `config.yml`.
- Not affected: other model roles, task-agent overrides, retry fallback chains, the installer code.
