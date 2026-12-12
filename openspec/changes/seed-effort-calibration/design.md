# Design

## Context

See proposal.md, Why. The seed is `team-config/seed/config.yml`; `scripts/install-team-config.ts` copies each file below `team-config/seed/` into an agent directory only when the target does not exist yet (`installTeamConfig`, seed phase), so the change reaches agent directories created after the merge and no existing one. Before any write the installer checks every shipped model selector (`checkShippedSelectors`): `anthropic/claude-opus-5-5:medium` must name a bundled model and an effort it supports, which `bun run test:team-config` exercises through the repository install in `scripts/install-team-config.test.ts` ("seed and agent definitions name only built-in providers").

The change's own check is `openspec/changes/seed-effort-calibration/check-seed.ts`, written before the seed edit:

- `--selftest` runs its seed comparison on fixture pairs (base seed, head seed) and exits non-zero unless each broken fixture is refused naming its key: `default` still `:high`, `slow` or `plan` changed, another key changed (for example `modelRoles.task`), and the calibrated seed accepted.
- Without flags it compares the seed at the head with the seed at `git merge-base HEAD main` (so a later merge of `main` into the branch does not count `main`'s own seed edits), then installs the repository's team config into a new temporary agent directory and reads the seeded `config.yml`, then installs into a second temporary agent directory that already holds a `config.yml` with `default: anthropic/claude-opus-5-5:high` and checks that nothing was seeded and the bytes are unchanged. It prints one `PASS` or `FAIL` line per part and exits non-zero on any `FAIL`.

On the unchanged seed the new-directory part and the comparison fail (`default` is `:high`) and the existing-directory part passes; that run is the RED and baseline-pass record of task 1.1.

The README note goes next to the paragraph about a `config.yml` seeded before the built-in providers, which already tells members that their own `config.yml` is not rewritten.

## Verification plan

- No expensive level: every requirement is shown by the integration check `check-seed.ts` and `bun run test:team-config`, both named in tasks.md.
